// Les reels « émotion » de Quiz Couple (22 décembre 2026) : le contrôle de la
// recette, le rendu par leur propre projet, le son imposé et ses secours, et
// tous les posts du dépôt.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { BaseMemoire } from './memoire.mjs';
import { controlerEmotion, DOSSIER, rendreEmotion, versionVideo } from '../lib/emotion.mjs';
import { controlerPost } from '../lib/controle.mjs';
import { categorieAttendue, MELANGE_DEFAUT } from '../lib/calendrier.mjs';
import { publier } from '../publication.mjs';
import { synchroniser } from '../synchro.mjs';

// la grille ouverte de ces essais, celle du dépôt étant fermée depuis le 22
// décembre 2026 au soir
const GRILLE = { matin: { 1: null, 2: null, 3: null, 4: null, 5: null, 6: null, 7: null }, midi: 'emotion', soir: 'emotion' };
const son = { id: '533512836228415', titre: 'Sailor Song', artiste: 'Gigi Perez', volume: 24, impose: true, secours: [{ id: '708509865587914', titre: 'Sailor Song', volume: 24 }] };
const recette = (plus = {}) => ({ gabarit: 'emotion', langue: 'en', theme: 'dark', video: 'e01', version: versionVideo('e01'), son, ...plus });
const post = (plus = {}, r = {}) => ({ langue: 'en', jour: '2026-12-23', creneau: 'midi', format: 'reel', gabarit: 'emotion', categorie: 'emotion', sujet: 'e01', publier_a: '2026-12-23T13:02:00+01:00', variantes: { en: { recette: recette(r), legende: 'A line.\n\nSend this to someone.\n\nTest your relationship on quiz-couple.com (link in bio)', hashtags: ['#love'] } }, ...plus });

test('le contrôle : une vidéo qui existe, son empreinte, un son imposé au volume raisonnable', () => {
  assert.deepEqual(controlerPost(post()), []);
  assert.match(controlerEmotion(recette({ video: 'e99' })).join(' '), /e99 : cues\.ts/);
  assert.match(controlerEmotion(recette({ video: '../x' })).join(' '), /vidéo invalide/);
  assert.match(controlerEmotion(recette({ version: undefined })).join(' '), /version absente/);
  assert.match(controlerEmotion(recette({ son: { ...son, volume: 100 } })).join(' '), /son imposé/);
  assert.match(controlerEmotion(recette({ son: { ambiance: 'triste' } })).join(' '), /son imposé/);
  assert.match(controlerEmotion(recette({ son: { ...son, secours: [{ id: 'abc' }] } })).join(' '), /secours invalide/);
});

test('le rendu passe par le projet émotion, dans l’ordre, et rend le reel et sa couverture', () => {
  const faux = fs.mkdtempSync(path.join(os.tmpdir(), 'emotion-'));
  fs.cpSync(path.join(DOSSIER, 'src', 'videos', 'e01'), path.join(faux, 'src', 'videos', 'e01'), { recursive: true });
  fs.cpSync(path.join(DOSSIER, 'assets', 'voix', 'e01'), path.join(faux, 'assets', 'voix', 'e01'), { recursive: true });
  const sortie = path.join(faux, 'sortie');
  const commandes = [];
  const lancer = (bin, args) => {
    commandes.push(args.includes('-i') ? 'ffmpeg' : args.slice(1).join(' '));
    fs.mkdirSync(path.join(faux, 'out'), { recursive: true });
    if (args[1] === 'rendu') fs.writeFileSync(path.join(faux, 'out', 'e01.mp4'), 'mp4');
    if (args[1] === 'couverture') fs.writeFileSync(path.join(faux, 'out', 'e01-couverture.png'), 'png');
    if (args.includes('-i')) fs.writeFileSync(args.at(-1), 'jpg');
    return { status: 0, stdout: '', stderr: '' };
  };
  assert.deepEqual(rendreEmotion(recette(), sortie, { dossier: faux, lancer }), ['couverture.jpg', 'reel.mp4']);
  assert.deepEqual(commandes, ['voix monter e01', 'son e01', 'rendu e01', 'controle e01', 'revue e01', 'couverture e01', 'ffmpeg']);
  assert.deepEqual(fs.readdirSync(sortie).sort(), ['couverture.jpg', 'reel.mp4']);
  // un contrôle qui échoue arrête tout, avec ses dernières lignes
  assert.throws(() => rendreEmotion(recette(), sortie, { dossier: faux, lancer: (b, a) => (a[1] === 'controle' ? { status: 1, stderr: '', stdout: 'ERREUR : son absent' } : lancer(b, a)) }), /v controle e01 : ERREUR : son absent/);
  fs.rmSync(faux, { recursive: true, force: true });
});

const base = (r = recette()) => new BaseMemoire({
  social_comptes: [{ id: 'c1', langue: 'en', ig_user_id: '178', actif: true, facebook: true, page_id: 'p1', fuseau: 'Europe/Paris' }],
  social_jetons: [{ compte_id: 'c1', jeton: 'J' }],
  social_reglages: [{ cle: 'melange', valeur: GRILLE }],
  social_posts: [{ id: 'p', langue: 'en', format: 'reel', categorie: 'emotion', statut: 'valide', jour: '2026-12-23', creneau: 'midi' }],
  social_variantes: [{ id: 'v', post_id: 'p', langue: 'en', statut: 'rendu', publier_a: '2026-12-23T12:02:00Z', fichiers: { reel: 'a/reel.mp4', couverture: 'a/couverture.jpg', duree: 33.1 }, legende: 'x', hashtags: ['#love'], essais: 0, recette: r }],
});
const ig = (refuses = []) => {
  const demandes = [];
  return { demandes, sons: async () => { throw new Error('la bibliothèque ne doit pas être lue'); }, conteneurReel: async (p) => { demandes.push(p.son); if (p.son && refuses.includes(p.son.id)) throw new Error('audio refusé'); return { id: 'k' }; }, etat: async () => ({ code: 'FINISHED' }), publier: async () => ({ id: 'm' }), lien: async () => 'https://instagram.com/reel/x' };
};
const maintenant = new Date('2026-12-23T12:03:00Z');
const facebookPour = () => ({ reel: async () => ({ id: 'f', lien: 'x' }), story: async () => { throw new Error('pas de story'); } });

test('le son imposé part tel quel, à son volume ; ni story ni bibliothèque', async () => {
  const b = base(), i = ig();
  await publier(b, { maintenant, instagramPour: () => i, facebookPour });
  assert.deepEqual(i.demandes, [{ id: son.id, volume: 24, volumeVideo: 100, boucle: undefined }]);
  const [v] = b.tables.social_variantes;
  assert.equal(v.statut, 'publie');
  assert.equal(v.story_statut, null);
  assert.equal(v.fb_statut, 'publie');
});

test('un son refusé laisse la place à son secours, et la synchro ne le remet pas', async () => {
  const b = base(), i = ig([son.id]);
  await publier(b, { maintenant, instagramPour: () => i, facebookPour });
  assert.deepEqual(i.demandes.map((s) => s.id), [son.id, '708509865587914']);
  const [v] = b.tables.social_variantes;
  assert.equal(v.recette.son.id, '708509865587914');
  assert.equal(v.recette.son.demande, son.id);
  assert.ok(b.tables.social_journal.some((j) => /à la place/.test(j.message)));
});

test('tous les sons refusés : le reel part avec sa voix seule plutôt que de manquer son créneau', async () => {
  const b = base(), i = ig([son.id, '708509865587914']);
  await publier(b, { maintenant, instagramPour: () => i, facebookPour });
  assert.ok(!i.demandes.at(-1));
  assert.equal(i.demandes.length, 3);
  assert.equal(b.tables.social_variantes[0].statut, 'publie');
});

test('la synchro : une autre chanson ou un autre volume se pose sans refaire le rendu, une vidéo retouchée le refait', async () => {
  const b = new BaseMemoire({ social_comptes: [{ id: 'c1', langue: 'en', actif: true, fuseau: 'Europe/Paris' }], social_reglages: [{ cle: 'melange', valeur: GRILLE }], social_posts: [], social_variantes: [] });
  const quand = { maintenant: new Date('2026-12-22T08:00:00Z') };
  await synchroniser(b, [{ fichier: '2026-12-23-midi.json', post: post() }], quand);
  const v = () => b.tables.social_variantes[0];
  assert.equal(b.tables.social_posts.length, 1);
  v().statut = 'rendu';
  await synchroniser(b, [{ fichier: '2026-12-23-midi.json', post: post() }], quand);
  assert.equal(v().statut, 'rendu');
  await synchroniser(b, [{ fichier: '2026-12-23-midi.json', post: post({}, { son: { ...son, volume: 18 } }) }], quand);
  assert.equal(v().statut, 'rendu');
  assert.equal(v().recette.son.volume, 18);
  await synchroniser(b, [{ fichier: '2026-12-23-midi.json', post: post({}, { version: 'abcdefabcdef' }) }], quand);
  assert.equal(v().statut, 'a_rendre');
});

test('les posts du dépôt : contrôlés, sur un créneau ouvert, à l’heure de leur créneau, une vidéo chacun, empreinte à jour', () => {
  const dossier = path.join(DOSSIER, 'posts');
  const videos = new Set();
  for (const f of fs.existsSync(dossier) ? fs.readdirSync(dossier).filter((x) => x.endsWith('.json')) : []) {
    const p = JSON.parse(fs.readFileSync(path.join(dossier, f), 'utf8'));
    assert.equal(f, `${p.jour}-${p.creneau}.json`);
    assert.deepEqual(controlerPost(p), [], f);
    assert.equal(categorieAttendue(MELANGE_DEFAUT, p.jour, p.creneau), 'emotion', f);
    assert.ok(p.publier_a.startsWith(p.jour), f);
    const h = Number(p.publier_a.slice(11, 13));
    assert.ok(p.creneau === 'midi' ? h === 12 || h === 13 : h === 21, `${f} : ${p.publier_a}`);
    const r = p.variantes.en.recette;
    assert.ok(!videos.has(r.video), `${r.video} deux fois`);
    videos.add(r.video);
    assert.equal(r.version, versionVideo(r.video), `${f} : relancer outils/posts.mjs`);
  }
});
