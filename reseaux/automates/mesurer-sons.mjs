// Les extraits de chansons s'entendent-ils encore ?
//
// Un extrait « son original » appartient à un autre compte : Instagram peut le
// couper pour droits d'auteur, ou son propriétaire le retirer, sans que l'API
// refuse l'identifiant. Le reel part alors sans sa chanson et rien ne le dit
// (« Past Lives », le 23 décembre 2026 à midi). Ce script cherche chaque
// extrait de reseaux/emotion/atelier/sons.json, écoute le lien que rend l'API
// et mesure son niveau, seconde par seconde. Rien n'est publié ni préparé, et
// le journal n'écrit que des titres, des identifiants et des décibels.
//
//   node reseaux/automates/mesurer-sons.mjs [clé,clé…] [autres]
//
// « autres » mesure aussi les extraits que la recherche rend et que la liste
// n'a pas, pour remplacer une chanson dont tous les extraits sont trop faibles.
import { execFile } from 'node:child_process';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import { connexion } from './lib/supabase.mjs';
import { Instagram } from './lib/instagram.mjs';

const lance = promisify(execFile);
const HZ = 8000;

// Le niveau de chaque seconde, en dB sous la pleine échelle.
export function niveaux(pcm) {
  const x = new Float32Array(pcm.buffer.slice(pcm.byteOffset, pcm.byteOffset + pcm.byteLength - (pcm.byteLength % 4)));
  const sortie = [];
  for (let i = 0; i + HZ <= x.length; i += HZ) {
    let s = 0;
    for (let k = i; k < i + HZ; k++) s += x[k] * x[k];
    sortie.push(Math.round(10 * Math.log10(s / HZ + 1e-12)));
  }
  return sortie;
}

export async function ecouter(url, secondes = 30) {
  const { stdout } = await lance('ffmpeg', ['-v', 'error', '-t', String(secondes), '-i', url, '-vn', '-ac', '1', '-ar', String(HZ), '-f', 'f32le', '-'], { encoding: 'buffer', maxBuffer: 1 << 26, timeout: 60000 });
  return niveaux(stdout);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const liste = JSON.parse(await readFile(new URL('../emotion/atelier/sons.json', import.meta.url), 'utf8'));
  const cles = String(process.argv[2] || '').split(',').filter(Boolean);
  const autres = process.argv[3] === 'autres';
  const base = await connexion();
  const [compte] = await base.select('social_comptes', 'select=id,ig_user_id&langue=eq.en');
  const [jeton] = await base.select('social_jetons', `select=jeton&compte_id=eq.${compte.id}`);
  if (process.env.GITHUB_ACTIONS) console.log(`::add-mask::${jeton.jeton}`);
  const ig = new Instagram(jeton.jeton, compte.ig_user_id);
  for (const [cle, c] of Object.entries(liste)) {
    if (cle === '_' || (cles.length && !cles.includes(cle))) continue;
    const trouves = new Map();
    for (const q of [`${c.titre} ${c.artiste}`, c.titre]) {
      const sons = await ig.sons({ type: 'original_sound', recherche: q }).catch((e) => (console.log(`  recherche « ${q} » : ${e.message}`), []));
      for (const s of sons) if (!trouves.has(s.id)) trouves.set(s.id, s);
    }
    console.log(`\n${cle}  ${c.titre} | ${c.artiste}  (${trouves.size} extraits rendus par la recherche)`);
    const connus = new Set(c.ids.map(([id]) => id));
    const plus = autres ? [...trouves.values()].filter((s) => !connus.has(s.id)).map((s) => [s.id, Math.round(s.dureeMs / 1000), s.titre]) : [];
    for (const [id, s, titre] of [...c.ids, ...plus]) {
      const t = trouves.get(id);
      let mot = t ? '' : 'plus dans la recherche';
      if (t && !t.extrait) mot = 'aucun lien d\'écoute';
      if (t?.extrait) {
        if (process.env.GITHUB_ACTIONS) console.log(`::add-mask::${t.extrait}`);
        mot = await ecouter(t.extrait).then((n) => n.join(' '), (e) => `illisible (${String(e.message).split('\n')[0].slice(0, 40)})`);
      }
      console.log(`  ${id} | ${s} s | ${mot}${titre ? ` | autre : ${titre.slice(0, 60)}` : ''}`);
    }
  }
}
