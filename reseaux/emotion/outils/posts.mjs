#!/usr/bin/env node
// Écrit les posts du planning (reseaux/emotion/posts/<jour>-<creneau>.json) des reels montés (reels/<id>.json), d'après
// atelier/publication.mjs et atelier/sons.json :   node outils/posts.mjs
// Deux reels par jour : vers 13 h et vers 21 h 30 à Paris (le matin et le milieu d'après-midi sur la côte Est, midi et le soir au
// Royaume-Uni). La minute change d'un jour à l'autre, toujours la même pour une date donnée.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { versionVideo, volumeSon } from '../../automates/lib/emotion.mjs';
import { controlerPost } from '../../automates/lib/controle.mjs';
import { ajouterJours } from '../../automates/lib/calendrier.mjs';
import { DEBUT, HEURES_IMPOSEES, REELS, SIGNATURE } from '../atelier/publication.mjs';

process.chdir(path.join(path.dirname(fileURLToPath(import.meta.url)), '..'));
const SONS = JSON.parse(fs.readFileSync('atelier/sons.json', 'utf8'));
const NIVEAUX = JSON.parse(fs.readFileSync('atelier/niveaux.json', 'utf8'));
const HEURES = { midi: [12 * 60 + 52, 20], soir: [21 * 60 + 18, 26] };

// 1. les places : les dates imposées, puis l'ordre de la liste dans les créneaux libres
const prise = new Map(REELS.filter((r) => r[5]).map((r) => [r[5], r[0]]));
const places = [];
for (let i = 0; places.length < REELS.length + prise.size; i++) for (const c of ['midi', 'soir']) places.push(`${ajouterJours(DEBUT, i)} ${c}`);
const libres = places.filter((p) => !prise.has(p));
const plan = REELS.map((r) => ({ r, place: r[5] ?? libres.shift() })).sort((a, b) => (a.place.replace('midi', '1') < b.place.replace('midi', '1') ? -1 : 1));

// 2. les sons : à chaque usage d'une chanson, son extrait suivant assez long et assez fort ; les autres et un morceau voisin en
// secours. Le volume de chacun vient de son niveau mesuré (volumeSon) ; un post déjà parti garde son fichier.
const usages = {};
let ecrits = 0, fautes = 0;
const avant = [];
fs.mkdirSync('posts', { recursive: true });
for (const { r: [id, cle, texte, demande, tags], place } of plan) {
  const [jour, creneau] = place.split(' ');
  const n = (usages[cle] = (usages[cle] ?? -1) + 1);
  if (!SONS[cle]) throw new Error(`${id} : chanson inconnue ${cle}`);
  if (avant.slice(-4).includes(cle)) console.log(`(${id} : ${cle} déjà entendue dans les quatre reels d'avant)`);
  avant.push(cle);
  if (!fs.existsSync(`reels/${id}.json`)) { console.log(`${place}  ${id}  à monter`); continue; }
  const d = JSON.parse(fs.readFileSync(`reels/${id}.json`, 'utf8')).film.duree, S = SONS[cle];
  const mesure = (x) => volumeSon(NIVEAUX[x], d);
  const tenables = S.ids.filter(([x, s]) => s >= d && mesure(x));
  if (!tenables.length) throw new Error(`${id} : aucun extrait mesuré de ${S.titre} ne dure ${d} s`);
  const bons = tenables.filter(([x]) => mesure(x).bon);
  // sans extrait franchement bon, le plus fort de la chanson
  const longs = bons.length ? bons : [...tenables].sort((a, b) => mesure(b[0]).niveau - mesure(a[0]).niveau).slice(0, 1);
  const son = ([x], T = S) => ({ id: x, titre: T.titre, artiste: T.artiste, volume: mesure(x).volume });
  const choisi = longs[n % longs.length], voisin = cle === 'daylight' ? 'space' : 'daylight';
  const secours = [...longs.filter((x) => x[0] !== choisi[0]).map((x) => son(x)), son(SONS[voisin].ids.find(([x]) => mesure(x)?.bon), SONS[voisin])].slice(0, 3);
  const [base0, ecart] = HEURES[creneau], g = [...`${jour}${creneau}`].reduce((a, c) => Math.imul(a ^ c.charCodeAt(0), 16777619) >>> 0, 2166136261), m = base0 + (g % ecart);
  const heure = HEURES_IMPOSEES[place] ?? `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
  const post = {
    langue: 'en', jour, creneau, format: 'reel', gabarit: 'emotion', categorie: 'emotion', theme: 'dark', sujet: id, publier_a: `${jour}T${heure}:00+01:00`,
    variantes: { en: { recette: { gabarit: 'emotion', langue: 'en', theme: 'dark', video: id, version: versionVideo(id), son: { ...son(choisi), impose: true, secours } }, legende: `${texte}\n\n${demande}\n\n${SIGNATURE}`, hashtags: tags.split(' ') } },
  };
  if (Date.parse(post.publier_a) < Date.now()) { console.log(`${place} ${heure}  ${id}  déjà parti`); continue; }
  const f = controlerPost(post);
  if (f.length) { fautes++; console.log(`KO ${id} : ${f.join(' ; ')}`); }
  fs.writeFileSync(`posts/${jour}-${creneau}.json`, JSON.stringify(post, null, 2) + '\n');
  ecrits++;
  console.log(`${place} ${heure}  ${id}  ${d.toFixed(1)} s  ${S.titre} à ${son(choisi).volume}${bons.length ? '' : ' (extrait faible)'}  + ${secours.length} secours`);
}
console.log(`${ecrits} posts écrits, ${fautes} en faute`);
process.exit(fautes ? 1 : 0);
