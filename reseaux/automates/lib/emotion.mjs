// Les reels « émotion » de Quiz Couple (refaits le 22 décembre 2026 au soir) :
// de vraies images étalonnées et ralenties, la voix, une chanson d'Instagram,
// deux par jour. La recette d'un post ne décrit pas l'image comme celles du
// studio des mascottes : elle nomme un reel déjà monté dans
// reseaux/emotion/reels/<id>.json (projet à part), que le rendu fabrique ici,
// et la chanson choisie pour lui.
//   { gabarit: 'emotion', langue: 'en', theme: 'dark', video: 'r05',
//     version: '<empreinte du montage>', son: { id, titre, artiste, volume,
//     impose: true, secours: [{ id, titre, volume }] } }
// `version` change quand le montage change : la synchro refait alors le rendu.
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

export const DOSSIER = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..', 'emotion');
const fichiers = (id) => [`reels/${id}.json`, `voix/${id}.mp3`];

// L'empreinte d'un reel : son montage et sa prise de voix. La fabrique
// commune (fabrique/, src/) n'y est pas : une retouche ne doit pas refaire
// des reels déjà vérifiés.
export function versionVideo(id, dossier = DOSSIER) {
  const h = createHash('sha256');
  for (const f of fichiers(id)) h.update(fs.readFileSync(path.join(dossier, f)));
  return h.digest('hex').slice(0, 12);
}

// Le volume d'un extrait. Les extraits sont mis en ligne par d'autres comptes,
// chacun à sa force : à volume égal (24), « Another Love » s'entendait sous la
// voix, « Past Lives » du 23 décembre 2026 à midi, 11 dB plus faible, pas du
// tout, et « Young and Beautiful », 8 dB plus fort, aurait couvert la voix. On
// vise donc le même niveau pour tous, celui des deux premiers reels : la
// chanson à -26 dB, la voix vers -14. Instagram ajoute environ 0,9 dB au
// volume demandé (mesuré en retirant notre fichier de la vidéo diffusée).
// niveaux : le niveau de l'extrait, seconde par seconde, en dB (niveaux.json).
const VISE = -26, GAIN_INSTAGRAM = 0.9;
export function volumeSon(niveaux, duree) {
  const n = (niveaux || []).slice(0, Math.max(1, Math.round(duree)));
  if (!n.length) return null;
  const niveau = 10 * Math.log10(n.reduce((s, x) => s + 10 ** (x / 10), 0) / n.length);
  const volume = Math.round(100 * 10 ** ((VISE - GAIN_INSTAGRAM - niveau) / 20));
  const audible = n.filter((x) => x >= niveau - 10).length / n.length;
  const debut = Math.max(...n.slice(0, 5)) - niveau;
  // trop faible même au volume le plus haut, plein de trous, ou qui commence
  // dans le silence : la chanson ne s'entendrait pas
  return { volume: Math.min(100, Math.max(5, volume)), niveau, bon: volume <= 100 && audible >= 0.75 && debut >= -8 };
}

const sonValide = (s) => s && typeof s === 'object' && /^\d{6,}$/.test(String(s.id)) && String(s.titre || '').trim() && Number.isInteger(s.volume) && s.volume >= 5 && s.volume <= 100;

export function controlerEmotion(r, dossier = DOSSIER) {
  const f = [];
  if (!/^r\d{2,3}$/.test(r.video || '')) return [`reel invalide : ${r.video} (r01 à r999)`];
  const manque = fichiers(r.video).filter((x) => !fs.existsSync(path.join(dossier, x)));
  if (manque.length) f.push(`reel ${r.video} : ${manque.join(', ')} absent de reseaux/emotion`);
  if (!/^[0-9a-f]{12}$/.test(r.version || '')) f.push('version absente (empreinte du montage, posée par outils/posts.mjs)');
  if (r.theme !== 'dark') f.push('un reel « émotion » a le thème dark');
  if (!sonValide(r.son) || r.son.impose !== true) f.push('son imposé attendu : { id, titre, volume de 5 à 100, impose: true }');
  for (const s of r.son?.secours ?? []) if (!sonValide(s)) f.push(`son de secours invalide : ${JSON.stringify(s)}`);
  return f;
}

// Fabrique le reel dans son propre projet (clips, couleur, ralenti, son,
// image, contrôle), puis range les deux fichiers que la publication attend.
export function rendreEmotion(recette, sortie, { dossier = DOSSIER, lancer = spawnSync } = {}) {
  const id = recette.video;
  const fautes = controlerEmotion(recette, dossier);
  if (fautes.length) throw new Error(fautes.join(' ; '));
  const r = lancer(process.execPath, ['fabrique/rendre.mjs', id], { cwd: dossier, encoding: 'utf8', env: process.env, maxBuffer: 64 * 1024 * 1024 });
  const dit = `${r.stdout || ''}\n${r.stderr || ''}`.trim();
  if (r.status !== 0) throw new Error(`reel ${id} : ${(dit.match(/Error: [^\n]*/)?.[0] || dit.slice(-400)).slice(0, 400)}`);
  console.log(dit);
  fs.mkdirSync(sortie, { recursive: true });
  for (const [de, vers] of [[`${id}.mp4`, 'reel.mp4'], [`${id}.jpg`, 'couverture.jpg']]) {
    fs.copyFileSync(path.join(dossier, 'out', de), path.join(sortie, vers));
  }
  return ['couverture.jpg', 'reel.mp4'];
}
