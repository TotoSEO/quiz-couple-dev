#!/usr/bin/env node
// Écrit les posts du planning (reseaux/emotion/posts/<jour>-<creneau>.json) des vidéos prêtes, d'après
// atelier/publication.mjs et atelier/sons.json :   node outils/posts.mjs [--tout]
// Une vidéo est prête quand son cues.ts et son index.tsx existent. --tout montre aussi la place de celles qui manquent.
// Deux reels par jour : vers 13 h et vers 21 h 30 à Paris (le matin et le milieu d'après-midi sur la côte Est, midi et
// le soir au Royaume-Uni). La minute change d'un jour à l'autre, toujours la même pour une date donnée.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { versionVideo } from '../../automates/lib/emotion.mjs';
import { controlerPost } from '../../automates/lib/controle.mjs';
import { ajouterJours } from '../../automates/lib/calendrier.mjs';
import { DEBUT, REELS, SIGNATURE } from '../atelier/publication.mjs';

const RACINE = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
process.chdir(RACINE);
const SONS = JSON.parse(fs.readFileSync('atelier/sons.json', 'utf8'));
const HEURES = { midi: [12 * 60 + 52, 20], soir: [21 * 60 + 18, 26] };
const prise = new Map(REELS.filter((r) => r[5]).map((r) => [r[5], r[0]]));

// 1. les places : les dates imposées, puis l'ordre de la liste dans les créneaux libres
const places = [];
for (let i = 0; places.length < REELS.length; i++) for (const c of ['midi', 'soir']) places.push(`${ajouterJours(DEBUT, i)} ${c}`);
const libres = places.filter((p) => !prise.has(p));
const plan = REELS.map((r) => ({ r, place: r[5] ?? libres.shift() })).sort((a, b) => places.indexOf(a.place) - places.indexOf(b.place));

// 2. les durées des vidéos prêtes : IMAGES de cues.ts, exporté par « v verif »
const pret = (id) => fs.existsSync(`src/videos/${id}/cues.ts`) && fs.existsSync(`src/videos/${id}/index.tsx`);
const duree = (id) => {
  const f = `.travail/${id}.json`;
  if (!fs.existsSync(f) || fs.statSync(f).mtimeMs < fs.statSync(`src/videos/${id}/cues.ts`).mtimeMs) execFileSync(process.execPath, ['scripts/v.mjs', 'verif', id], { stdio: 'ignore' });
  return JSON.parse(fs.readFileSync(f, 'utf8')).images / 30;
};

// 3. les sons : à chaque usage d'une chanson, son extrait suivant assez long ; les autres et un morceau voisin en secours
const usages = {};
fs.mkdirSync('posts', { recursive: true });
let ecrits = 0, fautes = 0, avant = [];
for (const { r: [id, cle, texte, demande, tags], place } of plan) {
  const [jour, creneau] = place.split(' ');
  const n = (usages[cle] = (usages[cle] ?? -1) + 1);
  if (!SONS[cle]) throw new Error(`${id} : chanson inconnue ${cle}`);
  if (avant.slice(-4).includes(cle)) console.log(`(${id} : ${cle} déjà entendue dans les quatre reels d'avant)`);
  avant.push(cle);
  if (!pret(id)) { if (process.argv.includes('--tout')) console.log(`${place}  ${id}  à faire`); continue; }
  const d = duree(id), S = SONS[cle];
  const longs = S.ids.filter(([, s]) => s >= d - 0.5), base = longs.length ? longs : [...S.ids].sort((a, b) => b[1] - a[1]).slice(0, 1);
  const son = ([x, s], T = S) => ({ id: x, titre: T.titre, artiste: T.artiste, volume: T.volume, ...(s < d - 0.5 ? { boucle: true } : {}) });
  const choisi = base[n % base.length], voisin = cle === 'daylight' ? 'space' : 'daylight';
  const secours = [...S.ids.filter((x) => x[0] !== choisi[0] && x[1] >= d - 0.5).map((x) => son(x)), son(SONS[voisin].ids[0], SONS[voisin])].slice(0, 3);
  const [base0, ecart] = HEURES[creneau], g = [...`${jour}${creneau}`].reduce((a, c) => Math.imul(a ^ c.charCodeAt(0), 16777619) >>> 0, 2166136261), m = base0 + (g % ecart);
  const heure = `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
  const post = {
    langue: 'en', jour, creneau, format: 'reel', gabarit: 'emotion', categorie: 'emotion', theme: 'dark', sujet: id, publier_a: `${jour}T${heure}:00+01:00`,
    variantes: { en: { recette: { gabarit: 'emotion', langue: 'en', theme: 'dark', video: id, version: versionVideo(id), son: { ...son(choisi), impose: true, secours } }, legende: `${texte}\n\n${demande}\n\n${SIGNATURE}`, hashtags: tags.split(' ') } },
  };
  const f = controlerPost(post);
  if (f.length) { fautes++; console.log(`KO ${id} : ${f.join(' ; ')}`); }
  fs.writeFileSync(`posts/${jour}-${creneau}.json`, JSON.stringify(post, null, 2) + '\n');
  ecrits++;
  console.log(`${place} ${heure}  ${id}  ${d.toFixed(1)} s  ${S.titre}${choisi[1] < d - 0.5 ? ' (en boucle)' : ''}  + ${secours.length} secours`);
}
console.log(`${ecrits} posts écrits, ${fautes} en faute`);
process.exit(fautes ? 1 : 0);
