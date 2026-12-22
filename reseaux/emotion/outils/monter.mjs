#!/usr/bin/env node
// Monte un reel : une prise de voix, ses mots et une liste de scènes -> reels/<id>.json (plans, textes, écrans noirs, son).
//   node outils/monter.mjs r03 [r04 ...]
// Lit atelier/scenes/<id>.mjs, voix/<id>.mp3, voix/<id>.mots.json ([[mot, début, fin], ...], les temps d'ElevenLabs) et le
// catalogue outils/clips.json.gz : 586 clips Mixkit avec leur titre (t), leur durée (d), leur lumière, leur mouvement et la place
// des visages à chaque demi-seconde. Chaque plan est cadré dessus tout seul.
//
// Une scène : { k, t, p }
//   k  'accroche' (la première), 'plan', 'noir', 'eclats' (une rafale au milieu), 'saut' (des mots dits qu'on ne garde pas)
//   t  le texte dit, mot pour mot. « / » passe à la ligne ; « | » passe à la légende suivante (dans un plan) ou à la ligne d'après
//      (accroche, noir, eclats), qui apparaît à son premier mot. « * » devant une ligne l'écrit plus grand (noir).
//   p  les clips : 'numéro@instant', puis au besoin :g ou :d (le visage de gauche ou de droite), :x0.4 :y0.5 :z1.3 (cadrage à la
//      main), :v1 (vitesse réelle), :l0.3 (lumière). Un seul clip par défaut dans un plan ; huit ou neuf dans une accroche.
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { gunzipSync } from 'node:zlib';

process.chdir(path.join(path.dirname(fileURLToPath(import.meta.url)), '..'));
const CHASSES = JSON.parse(fs.readFileSync('outils/chasses.json', 'utf8'));
const CATALOGUE = JSON.parse(gunzipSync(fs.readFileSync('outils/clips.json.gz')));
const r2 = (x) => Math.round(x * 100) / 100;
const r3 = (x) => Math.round(x * 1000) / 1000;
const largeur = (police, s) => [...s].reduce((n, c) => n + (CHASSES[police][c] ?? 0.55), 0);
const nu = (m) => m.toLowerCase().replace(/[’']/g, '').replace(/[^a-z0-9]/g, '');

const TEINTES = {
  ambre: ['rgba(255,150,40,.85)', 'rgba(24,11,2,.86)'], violette: ['rgba(190,90,255,.8)', 'rgba(14,5,30,.86)'], crepuscule: ['rgba(255,110,60,.8)', 'rgba(24,6,16,.86)'],
  petrole: ['rgba(255,190,90,.7)', 'rgba(2,14,20,.86)'], rouille: ['rgba(255,110,70,.8)', 'rgba(26,8,5,.86)'],
};

// la voix : où elle parle vraiment (les fins de mots d'ElevenLabs débordent souvent sur le silence)
function enveloppe(f) {
  const x = new Int16Array(new Uint8Array(spawnSync('ffmpeg', ['-v', 'error', '-i', f, '-ac', '1', '-ar', '16000', '-f', 's16le', '-'], { maxBuffer: 1 << 28 }).stdout).buffer);
  const e = [];
  for (let i = 0; i + 160 <= x.length; i += 160) { let s = 0; for (let k = 0; k < 160; k++) s += x[i + k] ** 2; e.push(Math.sqrt(s / 160)); }
  const max = Math.max(...e);
  return { parle: (a, b) => { const s = []; for (let i = Math.max(0, Math.floor(a * 100)); i < Math.min(e.length, b * 100); i++) if (e[i] > max * 0.022) s.push(i / 100); return s; }, duree: e.length / 100 };
}

// le cadre d'un plan, d'après les visages repérés pendant ce plan
function cadrer(spec, duree, vitesse) {
  const [tete, ...options] = spec.split(':'), [id, t] = tete.split('@'), o = {};
  for (const x of options) { if (x === 'g' || x === 'd') o.cote = x; else o[x[0]] = Number(x.slice(1)); }
  const c = CATALOGUE[id];
  if (!c) throw new Error(`clip ${id} absent du catalogue`);
  const v = o.v ?? vitesse, debut = Number(t), dure = (duree + 0.15) * v;
  if (debut + dure > c.d - 0.05) throw new Error(`clip ${id} : ${r2(debut + dure)} s demandées, il en dure ${c.d}`);
  const vus = c.v.filter(([u]) => u >= debut - 0.3 && u <= debut + dure + 0.3).map(([, f]) => f.filter((x) => x[2] > 0.035));
  const portion = (z) => (9 / 16) * (c.h / c.w) * (1184 / 2112) / (9 / 16) / z; // largeur du cadre, en part de l'image
  let x = 0.5, y = 0.5, z = 1, visage = null;
  const moyenne = (l, k) => l.reduce((n, f) => n + f[k], 0) / l.length;
  const suivis = vus.filter((f) => f.length).map((f) => { const g = [...f].sort((a, b) => a[0] - b[0]); return o.cote === 'g' ? [g[0]] : o.cote === 'd' ? [g.at(-1)] : g; });
  if (suivis.length) {
    const gros = suivis.map((f) => [...f].sort((a, b) => b[2] * b[3] - a[2] * a[3]));
    const deux = !o.cote && gros.filter((f) => f.length > 1).length >= gros.length / 2;
    const un = gros.map((f) => f[0]), h = moyenne(un, 3);
    x = moyenne(un, 0); y = moyenne(un, 1); visage = h;
    if (deux) {
      const paire = gros.filter((f) => f.length > 1), a = moyenne(paire.map((f) => f[0]), 0), b = moyenne(paire.map((f) => f[1]), 0), lv = moyenne(paire.map((f) => f[0]), 2) / 2 + moyenne(paire.map((f) => f[1]), 2) / 2;
      if (Math.abs(a - b) + lv < portion(1) * 1.04) { x = (a + b) / 2; visage = null; }
    }
    // un visage petit : on s'approche, sans dépasser ce que la 4K supporte
    if (visage && !o.z) z = Math.min(1.8, Math.max(1, 0.3 / h));
    y = y + (0.5 - 0.37) / z; // le visage dans le haut du cadre, le texte dessous
  }
  if (o.x !== undefined) x = o.x;
  if (o.y !== undefined) y = o.y;
  if (o.z !== undefined) z = o.z;
  const p = portion(z);
  return { id, in: debut, dur: r2(duree + 0.05), x: r3(Math.min(1 - p / 2, Math.max(p / 2, x))), y: r3(Math.min(1 - 0.5 / z, Math.max(0.5 / z, y))), z: r2(z), ...(v !== 0.5 ? { v } : {}), ...(o.l ? { lum: o.l } : {}) };
}

export async function monter(id) {
  const { default: S } = await import(`${pathToFileURL(`atelier/scenes/${id}.mjs`)}?${Date.now()}`);
  const couleur = S.couleur, police = S.police ?? 'serif', [teinte, voile] = TEINTES[couleur];
  const env = enveloppe(`voix/${id}.mp3`);
  const mots = JSON.parse(fs.readFileSync(`voix/${id}.mots.json`, 'utf8')).filter(([m]) => !/^\[|\]$/.test(m) && nu(m));
  let n = 0;
  // 1. chaque scène prend ses mots, dans l'ordre de la voix
  const toutes = S.scenes.map((s) => {
    const lignes = s.t.split('|').map((l) => ({ grand: l.trim().startsWith('*'), rangs: l.trim().replace(/^\*/, '').split('/').map((r) => r.trim().split(/\s+/).map((m) => ({ m }))) }));
    for (const l of lignes) for (const r of l.rangs) for (const m of r) {
      const [ecrit, dits = ecrit] = m.m.split('='); // « 69%=Sixty-nine_percent. » : un écrit, plusieurs mots dits
      m.m = ecrit.replace(/'/g, '’'); if (!/^[“"]?I\b/.test(m.m)) m.m = m.m.toLowerCase(); m.n = n;
      for (const d of dits.split('_')) {
        const dit = mots[n++];
        if (!dit || nu(dit[0]) !== nu(d)) throw new Error(`${id} : le texte dit « ${d} », la voix dit « ${dit?.[0]} » (mot ${n})`);
        m.s ??= dit[1]; m.e = dit[2]; m.f = n - 1;
      }
    }
    const tous = lignes.flatMap((l) => l.rangs.flat()), premier = tous[0], dernier = tous.at(-1), avant = mots[premier.n - 1], apres = mots[dernier.f + 1];
    // le vrai début et la vraie fin, au centième
    const actif = env.parle(avant ? Math.max(premier.s - 0.2, (avant[2] + premier.s) / 2 - 0.05) : 0, apres ? apres[1] - 0.02 : env.duree);
    if (!actif.length) throw new Error(`${id} : silence sur « ${premier.m} »`);
    return { ...s, lignes, tous, s: actif[0], e: actif.at(-1) + 0.01, borne: apres ? apres[1] - 0.03 : env.duree };
  });
  if (n !== mots.length) throw new Error(`${id} : ${mots.length - n} mots dits ne sont dans aucune scène (à partir de « ${mots[n][0]} »)`);
  const scenes = toutes.filter((s) => s.k !== 'saut');
  if (scenes[0].k !== 'accroche') throw new Error(`${id} : la première scène est l'accroche`);
  if (scenes.at(-1).k === 'noir' && !S.fin) throw new Error(`${id} : après un dernier écran noir, « fin » donne le plan de la carte de fin`);

  // 2. les instants : la voix garde son débit, les scènes règlent leurs silences
  const film = { duree: 0, fin: 0, police, taille: police === 'serif' ? 84 : 76, y: S.y ?? 1235, teinte, voile, plans: [], accroches: [], noirs: [], textes: [], fuites: [] };
  const clips = [], groupes = [], fx = [], siffle = [];
  const poser = (spec, de, a, plus = {}, vitesse = 0.5) => { clips.push(cadrer(spec, a - de, vitesse)); film.plans.push({ i: clips.length - 1, de: r2(de), a: r2(a), ...plus }); };
  const taille = (lignes, max, plafond) => Math.min(plafond, Math.floor(max / Math.max(...lignes.map((l) => largeur(police, l.rangs[0].map((m) => m.m).join(' ')) * (l.c ?? 1)))));
  let t = 0, zoom = 0;
  scenes.forEach((s, k) => {
    const avant = scenes[k - 1], fin = k === scenes.length - 1, de = r2(t);
    const pre = s.pre ?? (k === 0 ? 0.06 : s.k === 'noir' ? 0.42 : avant.k === 'accroche' ? 0.45 : 0.14);
    const d = de + pre - s.s; // de la prise au reel
    groupes.push([r2(Math.max(0, s.s - 0.05)), r2(Math.min(s.borne, s.e + 0.4)), r2(de + pre - Math.min(0.05, s.s))]);
    const parle = s.e + d, post = s.post ?? (k === 0 || s.k === 'eclats' ? 0.2 : s.k === 'noir' ? 0.75 : fin ? 0.4 : 0.3);
    let a = parle + post;
    if (s.k === 'noir') a = Math.max(a, de + 2.1);
    a = r2(a);
    const quand = (m) => r2(m.s + d);
    if (s.k === 'accroche' || s.k === 'eclats') {
      // une rafale : un plan par mot ou presque, jamais moins d'un cinquième de seconde, le dernier tient
      const coupes = [de];
      for (const m of s.tous) { const u = quand(m) - 0.02; if (u - coupes.at(-1) >= 0.2 && a - u >= 0.35) coupes.push(r2(u)); }
      for (let i = 0; i < coupes.length - 1; i++) if (coupes[i + 1] - coupes[i] > 0.42) coupes.splice(i + 1, 0, r2((coupes[i] + coupes[i + 1]) / 2));
      const specs = [].concat(s.p);
      coupes.forEach((u, i) => { const f = i === coupes.length - 1; poser(f ? specs.at(-1) : specs[i % Math.max(1, specs.length - 1)], u, coupes[i + 1] ?? a, { coup: f ? 1.3 : 1, s: 0.12, ...(f ? { z: [1.02, 1.08] } : {}) }, 1); });
      const lignes = s.lignes.map((l) => ({ mots: l.rangs.flat().map((m) => ({ m: m.m, t: k === 0 && m === s.tous[0] ? 0 : quand(m) })), rangs: l.rangs }));
      film.accroches.push({ de: s.k === 'accroche' ? de : lignes[0].mots[0].t, a, taille: taille(s.lignes, 900, s.k === 'accroche' ? 158 : 180), y: s.y ?? (lignes.length > 3 ? 1205 : 1235), lignes: lignes.map(({ mots: x }) => ({ mots: x })) });
      const g = [0.4, 0.62], c = coupes.slice(k === 0 ? 1 : 0);
      if (k === 0) fx.push(['563', 0.02, 0.72, { coupe: a, chute: 0.16 }]);
      c.forEach((u, i) => { const v = r2(g[0] + (g[1] - g[0]) * (i / Math.max(1, c.length - 1))); fx.push(['2299', u, v, { coupe: a, chute: 0.07 }], [i % 2 ? '1430' : '1438', u, r2(v * 0.4), { coupe: a, chute: 0.05 }]); });
      fx.push(['790', r2(a - 0.01), 0.24, { avant: r2(Math.min(2.2, a - de - 0.02)), coupe: a }]);
      if (k === 0 && S.siffle !== false) siffle.push([r2(a + 0.02), 1.8, 0.012]);
    } else if (s.k === 'noir') {
      const lignes = s.lignes.map((l) => ({ ...l, c: l.grand ? 1.55 : 1 }));
      film.noirs.push({ de, a, taille: taille(lignes, 860, 128), lignes: lignes.map((l) => ({ mots: l.rangs.flat().map((m) => ({ m: m.m, t: r2(quand(m) - 0.04) })), ...(l.grand ? { c: 1.55 } : {}) })), ...(s.points ? { points: r2(parle + 0.35) } : {}) });
      fx.push(['563', r2(de + 0.05), 0.78, { sortie: 0.5, coupe: r2(de + pre + 0.9), chute: 0.38 }], ['498', r2(quand(s.tous.at(-1)) + 0.02), 0.4, { sortie: 0.5, coupe: a, chute: 0.3 }]);
      if (s.points) for (const q of [0, 0.32, 0.64]) fx.push(['tic', r2(parle + 0.35 + q), 0.2]);
    } else {
      const specs = [].concat(s.p), blocs = s.lignes;
      // autant de plans que de légendes : chacun commence avec la sienne ; sinon la scène se partage
      const debuts = specs.length === blocs.length ? blocs.map((l, i) => (i ? r2(quand(l.rangs[0][0]) - 0.12) : de)) : specs.map((_, i) => r2(de + ((a - de) * i) / specs.length));
      specs.forEach((p, i) => { zoom++; poser(p, debuts[i], debuts[i + 1] ?? a, { z: zoom % 2 ? [1, 1.06] : [1.05, 1], s: 0.16 }); if (i || (avant.k === 'plan')) fx.push(zoom % 2 ? ['1492', debuts[i], 0.08, { avant: 0.5 }] : ['490', debuts[i], 0.24]); });
      for (const l of blocs) for (const r of l.rangs) if (largeur(police, r.map((m) => m.m).join(' ')) * film.taille > 890) throw new Error(`${id} : ligne trop longue « ${r.map((m) => m.m).join(' ')} »`);
      blocs.forEach((l, i) => { const suite = blocs[i + 1]; film.textes.push({ t: [r2(quand(l.rangs[0][0]) - 0.04), r2(suite ? quand(suite.rangs[0][0]) - 0.05 : a - 0.04)], l: l.rangs.map((r) => r.map((m) => m.m).join(' ')), ...(s.y ? { y: s.y } : {}), ...(s.c ? { c: s.c } : {}) }); });
      if (avant.k === 'noir' || avant.k === 'eclats') { film.fuites.push(de); fx.push(['1492', de, 0.19, { avant: 0.8 }]); }
    }
    t = a;
  });
  // 3. la carte de fin : deux secondes, sur le dernier plan ou sur celui que donne « fin »
  if (S.fin) { const de = r2(t); film.fuites.push(de); fx.push(['1492', de, 0.18, { avant: 0.7 }]); t = r2(de + 0.45); poser([].concat(S.fin)[0], de, r2(t + 2), { z: [1, 1.05], s: 0.14 }); } else {
    const p = film.plans.at(-1), c = clips.at(-1), spec = [].concat(scenes.at(-1).p).at(-1);
    clips[clips.length - 1] = cadrer(spec, t + 2 - p.de, 0.5); void c;
    p.a = r2(t + 2);
  }
  film.fin = r2(t); film.duree = r2(t + 2);
  fx.push(['498', r2(film.fin + 0.02), 0.4]);
  const o = { id, couleur, couverture: r2(film.accroches[0].a - 0.14), film, clips, audio: { groupes, fx, siffle } };
  // une ligne par élément : lisible, et comparable d'une version à l'autre
  const js = (v, k = 0) => {
    const p = '  '.repeat(k);
    if (Array.isArray(v) && v.length && typeof v[0] === 'object') return `[\n${v.map((x) => `${p}  ${JSON.stringify(x)}`).join(',\n')}\n${p}]`;
    if (v && typeof v === 'object' && !Array.isArray(v) && k < 2) return `{\n${Object.entries(v).map(([c, x]) => `${p}  ${JSON.stringify(c)}: ${js(x, k + 1)}`).join(',\n')}\n${p}}`;
    return JSON.stringify(v);
  };
  fs.writeFileSync(`reels/${id}.json`, `${js(o)}\n`);
  return o;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  for (const id of process.argv.slice(2)) {
    const o = await monter(id);
    console.log(`${id} : ${o.film.duree} s, ${o.film.plans.length} plans, accroche ${o.film.accroches[0].a} s, ${o.film.noirs.length} écrans noirs, textes ${o.film.textes.map((x) => r2(x.t[1] - x.t[0])).join(' ')}`);
  }
}
