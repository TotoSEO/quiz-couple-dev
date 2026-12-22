// Les reels « émotion » de Quiz Couple (22 décembre 2026) : une vidéo sombre,
// une voix, une musique, deux par jour. La recette d'un post ne décrit pas
// l'image comme celles du studio des mascottes : elle nomme une vidéo déjà
// écrite dans reseaux/emotion/src/videos/<id> (projet Remotion à part), que le
// rendu fabrique ici, et le son Instagram choisi pour elle.
//   { gabarit: 'emotion', langue: 'en', theme: 'dark', video: 'e05',
//     version: '<empreinte des sources>', son: { id, titre, artiste, volume,
//     impose: true, boucle?, secours: [{ id, titre, volume }] } }
// `version` change quand la vidéo change : la synchro refait alors le rendu.
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

export const DOSSIER = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..', 'emotion');
const FICHIERS = ['cues.ts', 'index.tsx', 'mots.json', 'voix.json'];

// L'empreinte d'une vidéo : ses fichiers et sa prise de voix. Le décor commun
// (src/nuit) n'y est pas : une retouche de la bibliothèque ne doit pas refaire
// des reels déjà vérifiés.
export function versionVideo(id, dossier = DOSSIER) {
  const h = createHash('sha256');
  for (const f of FICHIERS) h.update(fs.readFileSync(path.join(dossier, 'src', 'videos', id, f)));
  h.update(fs.readFileSync(path.join(dossier, 'assets', 'voix', id, 'a.mp3')));
  return h.digest('hex').slice(0, 12);
}

const sonValide = (s) => s && typeof s === 'object' && /^\d{6,}$/.test(String(s.id)) && String(s.titre || '').trim() && Number.isInteger(s.volume) && s.volume >= 5 && s.volume <= 60;

export function controlerEmotion(r, dossier = DOSSIER) {
  const f = [];
  if (!/^e\d{2}$/.test(r.video || '')) return [`vidéo invalide : ${r.video} (e01 à e99)`];
  const manque = FICHIERS.filter((x) => !fs.existsSync(path.join(dossier, 'src', 'videos', r.video, x)));
  if (manque.length) f.push(`vidéo ${r.video} : ${manque.join(', ')} absent de reseaux/emotion/src/videos`);
  if (!fs.existsSync(path.join(dossier, 'assets', 'voix', r.video, 'a.mp3'))) f.push(`vidéo ${r.video} : prise de voix absente`);
  if (!/^[0-9a-f]{12}$/.test(r.version || '')) f.push('version absente (empreinte de la vidéo, posée par outils/posts.mjs)');
  if (r.theme !== 'dark') f.push('un reel « émotion » a le thème dark');
  if (!sonValide(r.son) || r.son.impose !== true) f.push('son imposé attendu : { id, titre, volume de 5 à 60, impose: true }');
  for (const s of r.son?.secours ?? []) if (!sonValide(s)) f.push(`son de secours invalide : ${JSON.stringify(s)}`);
  return f;
}

// Fabrique la vidéo dans son propre projet : la voix montée depuis sa prise,
// le mixage (voix, bruitages, fonds), l'image, le contrôle complet, la
// couverture ; puis les deux fichiers que la publication attend.
export function rendreEmotion(recette, sortie, { dossier = DOSSIER, lancer = spawnSync } = {}) {
  const id = recette.video;
  const fautes = controlerEmotion(recette, dossier);
  if (fautes.length) throw new Error(fautes.join(' ; '));
  const v = (...a) => {
    const r = lancer(process.execPath, ['scripts/v.mjs', ...a], { cwd: dossier, encoding: 'utf8', env: process.env, maxBuffer: 64 * 1024 * 1024 });
    if (r.status !== 0) throw new Error(`v ${a.join(' ')} : ${((r.stderr || '') + (r.stdout || '')).trim().split('\n').slice(-3).join(' ').slice(-400)}`);
  };
  v('voix', 'monter', id);
  v('son', id);
  v('rendu', id);
  v('controle', id);
  // la planche de relecture, jamais au prix du rendu
  try { v('revue', id); } catch (e) { console.log(`planche de ${id} : ${e.message}`); }
  v('couverture', id);
  fs.mkdirSync(sortie, { recursive: true });
  fs.renameSync(path.join(dossier, 'out', `${id}.mp4`), path.join(sortie, 'reel.mp4.tmp'));
  fs.renameSync(path.join(sortie, 'reel.mp4.tmp'), path.join(sortie, 'reel.mp4'));
  const r = lancer('ffmpeg', ['-v', 'error', '-y', '-i', path.join(dossier, 'out', `${id}-couverture.png`), '-q:v', '2', path.join(sortie, 'couverture.jpg')], { encoding: 'utf8' });
  if (r.status !== 0) throw new Error(`couverture : ${(r.stderr || '').slice(-300)}`);
  return ['couverture.jpg', 'reel.mp4'];
}
