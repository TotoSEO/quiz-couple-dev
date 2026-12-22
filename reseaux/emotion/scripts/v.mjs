#!/usr/bin/env node
// Une seule commande pour tout : node scripts/v.mjs <commande> <id> …   (ou npm run v -- <commande> <id> …)
import { build } from 'esbuild';
import { execFileSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const RACINE = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
process.chdir(RACINE);
const [cmd, ...reste] = process.argv.slice(2);
const CHROME = process.env.REMOTION_CHROME || (fs.existsSync('/opt/pw-browsers/chromium') ? '/opt/pw-browsers/chromium' : '');
const AIDE = `
  nouvelle <id> [modele]            crée src/videos/<id> (modèles : exemple-voix, exemple-rythme)
  studio                            Remotion Studio, toutes les vidéos
  voix estimer|generer|importer|monter|hauteur <id> …  (détail : python3 -I scripts/voix.py)
  tempo <fichier> [id] [--bpm n] [--decale 0.5]   tempo et temps forts d'un morceau
  verif <id>                        types, temps de lecture, accroche, bruitages : avant tout rendu
  images <id> 0,45,90 [--reperes] [--echelle 0.5] images choisies + planche
  planche <id> [24] [--reperes]     toute la vidéo en n images fixes, sans la rendre
  son <id> [--sfx dB] [--musique dB] [--clic]     mixage
  rendu <id> [--brouillon]          out/<id>.mp4 (brouillon : demi-taille, rapide)
  refaire <id> a-b [c-d]            refait des passages (images) du rendu, sans réencoder le reste
  remuxer <id>                      change seulement le son du rendu
  controle <id>                     contrôle complet du rendu
  revue <id>                        planches de toute la vidéo, 2 images par seconde
  couverture <id> [image]           vignette out/<id>-couverture.png
  sons                              liste des bruitages`;

const drapeau = (n, d) => {
  const i = reste.indexOf(n);
  if (i < 0) return d;
  const v = typeof d === 'boolean' ? true : reste[i + 1];
  reste.splice(i, typeof d === 'boolean' ? 1 : 2);
  return v;
};
const fini = (m) => { console.error(m); process.exit(1); };
const py = (script, ...a) => {
  const r = spawnSync('python3', ['-I', `scripts/${script}`, ...a.map(String)], { stdio: 'inherit' });
  if (r.status) process.exit(r.status);
};
const bin = (n, a, o = {}) => {
  const r = spawnSync(`node_modules/.bin/${n}`, a, { stdio: 'inherit', ...o });
  if (r.status) process.exit(r.status);
};
const lisVideos = () => fs.readdirSync('src/videos').filter((d) => fs.existsSync(`src/videos/${d}/cues.ts`));
const video = (id) => {
  if (!id) fini(`Donner l'id de la vidéo. Vidéos : ${lisVideos().join(', ')}`);
  if (!fs.existsSync(`src/videos/${id}/cues.ts`)) fini(`src/videos/${id} n'existe pas. Vidéos : ${lisVideos().join(', ')}`);
  return id;
};

/** Repères de cues.ts → .travail/<id>.json : la seule chose que lisent les scripts Python. */
const exporter = async (id) => {
  fs.mkdirSync('.travail', { recursive: true });
  const out = path.resolve(`.travail/${id}.mjs`);
  await build({
    stdin: { contents: `import * as q from './src/videos/${id}/cues'; import { FORMATS, FPS } from './src/lib/formats'; import { titreEcrit } from './src/lib/types'; export { q, FORMATS, FPS, titreEcrit };`, resolveDir: RACINE, loader: 'ts' },
    bundle: true, format: 'esm', platform: 'node', packages: 'external', logLevel: 'error', outfile: out,
  });
  const { q, FORMATS, FPS, titreEcrit } = await import(`${pathToFileURL(out)}?t=${Date.now()}`);
  const F = FORMATS[q.FORMAT] ?? fini(`cues.ts : FORMAT doit valoir ${Object.keys(FORMATS).join(', ')}`);
  if (!(q.IMAGES > 0)) fini('cues.ts : IMAGES (durée en images) manque.');
  const n = Math.round(q.IMAGES);
  const d = {
    id, L: F.L, H: F.H, fps: FPS, images: n, sfx: q.SFX ?? [], amb: q.AMB ?? [], coupes: q.CAM?.coupes ?? [],
    vitesses: q.CAM ? Array.from({ length: n }, (_, f) => { const v = q.CAM.vitesse(f, true); return [v.vx, v.vy, v.vz, v.vr]; }) : null,
    mots: q.MOTS ?? null,
    plan: q.PLAN?.map((l) => ({ debut: l.debut, fin: Number.isFinite(l.fin) ? l.fin : null, t: q.MOTS.slice(l.de, l.a + 1).map((m) => m.t).join(' ') })) ?? null,
    titres: q.TITRES?.map((l) => ({ t: [l.petit, l.t].filter(Boolean).join(' '), ecrit: Math.max(0, titreEcrit(l)), a: l.z })) ?? null,
    textes: q.TEXTES?.map((l) => ({ t: l.t, ecrit: l.de, a: l.a })) ?? null,
    musique: q.MUSIQUE ?? null, bpm: q.CARTE?.bpm ?? null, offset: q.CARTE?.offset ?? null, finMusique: q.FIN_MUSIQUE ?? null, couverture: q.COUVERTURE ?? 0,
  };
  fs.writeFileSync(`.travail/${id}.json`, JSON.stringify(d));
  return d;
};

/** Point d'entrée d'une seule vidéo : le bundle ne contient qu'elle (une vidéo cassée n'empêche pas les autres). */
const entree = (ids, nom) => {
  fs.mkdirSync('src/entrees', { recursive: true });
  const son = (id) => (fs.existsSync(`public/audio/${id}.mp3`) ? `'audio/${id}.mp3'` : 'null');
  const f = `src/entrees/${nom}.tsx`;
  fs.writeFileSync(f, `// Généré par scripts/v.mjs
import React from 'react';
import { Composition, registerRoot } from 'remotion';
import '../lib/polices';
import { FORMATS, FPS } from '../lib/formats';
${ids.map((id, i) => `import { Video as V${i} } from '../videos/${id}';\nimport * as q${i} from '../videos/${id}/cues';`).join('\n')}
registerRoot(() => (
  <>
${ids.map((id, i) => `    <Composition id="${id}" component={V${i}} durationInFrames={Math.round(q${i}.IMAGES)} fps={FPS} width={FORMATS[q${i}.FORMAT].L} height={FORMATS[q${i}.FORMAT].H} defaultProps={{ audio: ${son(id)}, reperes: false }} />`).join('\n')}
  </>
));
`);
  return f;
};

const fixes = async (id, images, dossier, { echelle = 0.5, reperes = false } = {}) => {
  const { bundle } = await import('@remotion/bundler');
  const { openBrowser, renderStill, selectComposition } = await import('@remotion/renderer');
  fs.rmSync(dossier, { recursive: true, force: true });
  fs.mkdirSync(dossier, { recursive: true });
  const serveUrl = await bundle({ entryPoint: path.resolve(entree([id], id)) });
  const puppeteerInstance = await openBrowser('chrome', { logLevel: 'error', ...(CHROME ? { browserExecutable: CHROME } : {}) });
  const o = { serveUrl, puppeteerInstance, logLevel: 'error', inputProps: { audio: null, reperes }, ...(CHROME ? { browserExecutable: CHROME } : {}) };
  const composition = await selectComposition({ ...o, id });
  for (const f of images) {
    const i = Math.min(composition.durationInFrames - 1, Math.max(0, Math.round(f)));
    await renderStill({ ...o, composition, frame: i, output: `${dossier}/${String(i).padStart(4, '0')}-${(i / 30).toFixed(1)}s.png`, scale: Number(echelle) });
  }
  await puppeteerInstance.close({ silent: true });
  fs.rmSync(serveUrl, { recursive: true, force: true });
};

const rendre = (id, sortie, plus = []) => {
  // --concurrency=1 : à plusieurs onglets, des images sortent incomplètes (décor 3D manquant)
  bin('remotion', ['render', entree([id], id), id, sortie, '--concurrency=1', '--codec=h264', '--audio-codec=aac', '--audio-bitrate=192k', '--log=error', ...(CHROME ? [`--browser-executable=${CHROME}`] : []), ...plus]);
};
const ff = (...a) => execFileSync('ffmpeg', ['-v', 'error', '-y', ...a], { stdio: ['ignore', 'inherit', 'inherit'] });
const probe = (f, ...a) => execFileSync('ffprobe', ['-v', 'error', ...a, '-of', 'csv=p=0', f], { encoding: 'utf8' }).trim().split('\n').filter(Boolean);
const remuxer = (id, src) => {
  const a = `public/audio/${id}.mp3`, tmp = `.travail/${id}-remux.mp4`;
  if (!fs.existsSync(a)) fini(`${a} absent : « v son ${id} » d'abord.`);
  ff('-i', src, '-i', a, '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', tmp);
  fs.renameSync(tmp, `out/${id}.mp4`);
};

const commandes = {
  async nouvelle() {
    const [id, modele = 'exemple-voix'] = reste;
    if (!/^[a-z0-9][a-z0-9-]*$/.test(id ?? '')) fini('Id : minuscules, chiffres et tirets.');
    if (fs.existsSync(`src/videos/${id}`)) fini(`src/videos/${id} existe déjà.`);
    fs.cpSync(`src/videos/${video(modele)}`, `src/videos/${id}`, { recursive: true });
    console.log(`src/videos/${id} créé depuis ${modele}. ${fs.existsSync(`src/videos/${id}/script.txt`) ? `Écrire script.txt, puis « v voix estimer ${id} ».` : `Mesurer la musique (« v tempo … --video ${id} »), puis écrire cues.ts.`}`);
  },
  async studio() {
    bin('remotion', ['studio', entree(lisVideos(), 'studio')]);
  },
  async voix() {
    if (reste[1]) video(reste[1]);
    py('voix.py', ...reste);
  },
  async tempo() { py('tempo.py', ...reste); },
  async verif() {
    const id = video(reste[0]);
    bin('tsc', ['--noEmit']);
    await exporter(id);
    py('controle.py', id, '--avant');
  },
  async images() {
    const o = { reperes: drapeau('--reperes', false), echelle: drapeau('--echelle', '0.5') };
    const id = video(reste[0]);
    const d = `.travail/images-${id}`;
    await fixes(id, (reste[1] ?? '0').split(',').map(Number), d, o);
    py('images.py', 'dossier', d, `.travail/${id}-images.png`);
  },
  async planche() {
    const o = { reperes: drapeau('--reperes', false), echelle: 0.35 };
    const id = video(reste[0]), n = Number(reste[1] ?? 24), { images } = await exporter(id), d = `.travail/planche-${id}`;
    await fixes(id, Array.from({ length: n }, (_, i) => (i * (images - 1)) / (n - 1)), d, o);
    py('images.py', 'dossier', d, `.travail/${id}-planche.png`);
  },
  async son() {
    const id = video(reste.shift());
    await exporter(id);
    py('son.py', id, ...reste);
  },
  async rendu() {
    const brouillon = drapeau('--brouillon', false), id = video(reste[0]);
    await exporter(id);
    if (!fs.existsSync(`public/audio/${id}.mp3`)) console.log(`(pas de son : « v son ${id} »)`);
    fs.mkdirSync('out', { recursive: true });
    const s = brouillon ? `out/${id}-brouillon.mp4` : `out/${id}.mp4`;
    rendre(id, s, brouillon ? ['--scale=0.5', '--crf=28'] : ['--crf=20', ...reste.slice(1)]);
    console.log(s);
  },
  async refaire() {
    const [id, ...plages] = [video(reste[0]), ...reste.slice(1)];
    const { images } = await exporter(id), src = `out/${id}.mp4`, T = `.travail/refaire-${id}`;
    if (!fs.existsSync(src) || !plages.length) fini('Usage : v refaire <id> a-b [c-d] (images), après un premier rendu.');
    if (Number(probe(src, '-select_streams', 'v', '-count_packets', '-show_entries', 'stream=nb_read_packets')[0].replace(',', '')) !== images) fini('La durée a changé : refaire tout le rendu (« v rendu »).');
    // on coupe aux images-clés du rendu existant : chaque plage est étendue à celles qui l'entourent
    const cles = [...new Set(probe(src, '-select_streams', 'v', '-skip_frame', 'nokey', '-show_entries', 'frame=pts_time').map((t) => Math.round(parseFloat(t) * 30)))].concat(images);
    const etendues = plages.map((p) => p.split('-').map(Number)).map(([a, b = a]) => [Math.max(...cles.filter((k) => k <= a)), Math.min(...cles.filter((k) => k > b))]).sort((x, y) => x[0] - y[0]);
    const zones = [];
    for (const [a, b] of etendues) if (zones.length && a <= zones.at(-1)[1]) zones.at(-1)[1] = Math.max(b, zones.at(-1)[1]); else zones.push([a, b]);
    fs.rmSync(T, { recursive: true, force: true });
    fs.mkdirSync(T, { recursive: true });
    const bornes = [...new Set([0, ...zones.flat(), images])].sort((x, y) => x - y), coupes = bornes.slice(1, -1);
    ff('-i', src, '-map', '0:v', '-c', 'copy', ...(coupes.length ? ['-f', 'segment', '-segment_frames', coupes.join(','), '-reset_timestamps', '1'] : []), `${T}/p${coupes.length ? '%02d' : '00'}.mp4`);
    for (const [a, b] of zones) {
      const k = String(bornes.indexOf(a)).padStart(2, '0');
      console.log(`images ${a} à ${b - 1}…`);
      rendre(id, `${T}/n${k}.mp4`, ['--crf=20', `--frames=${a}-${b - 1}`]);
      ff('-i', `${T}/n${k}.mp4`, '-map', '0:v', '-c', 'copy', `${T}/p${k}.mp4`);
    }
    const parts = bornes.slice(0, -1).map((_, i) => {
      const k = String(i).padStart(2, '0');
      ff('-i', `${T}/p${k}.mp4`, '-c', 'copy', '-video_track_timescale', '90000', `${T}/q${k}.mp4`);
      return `file '${path.resolve(`${T}/q${k}.mp4`)}'`;
    });
    fs.writeFileSync(`${T}/liste.txt`, parts.join('\n'));
    ff('-f', 'concat', '-safe', '0', '-i', `${T}/liste.txt`, '-c', 'copy', `${T}/video.mp4`);
    if (fs.existsSync(`public/audio/${id}.mp3`)) remuxer(id, `${T}/video.mp4`); else fs.copyFileSync(`${T}/video.mp4`, src);
    py('controle.py', id);
  },
  async remuxer() {
    const id = video(reste[0]);
    await exporter(id);
    remuxer(id, `out/${id}.mp4`);
    py('controle.py', id);
  },
  async controle() {
    const id = video(reste[0]);
    await exporter(id);
    py('controle.py', id);
  },
  async revue() {
    const id = video(reste[0]), b = `out/${id}-brouillon.mp4`, f = fs.existsSync(`out/${id}.mp4`) ? `out/${id}.mp4` : b;
    py('images.py', 'revue', drapeau('--brouillon', false) ? b : f, `.travail/revue-${id}`);
  },
  async couverture() {
    const id = video(reste[0]), { couverture } = await exporter(id), i = Number(reste[1] ?? couverture), d = `.travail/couverture-${id}`;
    await fixes(id, [i], d, { echelle: 1 });
    fs.mkdirSync('out', { recursive: true });
    fs.copyFileSync(path.join(d, fs.readdirSync(d)[0]), `out/${id}-couverture.png`);
    console.log(`out/${id}-couverture.png (image ${i})`);
  },
  async sons() {
    console.log(execFileSync('python3', ['-I', '-c', "import sys; sys.path.insert(0, 'scripts'); import sonlib; print('  '.join(sonlib.Banque().noms()))"], { encoding: 'utf8' }));
  },
};
if (!commandes[cmd]) fini(AIDE);
await commandes[cmd]();
process.exit(0);
