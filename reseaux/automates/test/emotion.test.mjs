// Les reels « émotion » de Quiz Couple (22 décembre 2026) : le contrôle de la
// recette, le rendu par leur propre projet, le son imposé et ses secours, et
// tous les posts du dépôt.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { BaseMemoire } from './memoire.mjs';
import { controlerEmotion, DOSSIER, rendreEmotion, versionVideo, volumeSon } from '../lib/emotion.mjs';
import { controlerPost } from '../lib/controle.mjs';
import { categorieAttendue, MELANGE_DEFAUT } from '../lib/calendrier.mjs';
import { HEURES_IMPOSEES } from '../../emotion/atelier/publication.mjs';
import { publier } from '../publication.mjs';
import { synchroniser } from '../synchro.mjs';

const GRILLE = { matin: { 1: null, 2: null, 3: null, 4: null, 5: null, 6: null, 7: null }, midi: 'emotion', soir: 'emotion' };
const son = { id: '533512836228415', titre: 'Sailor Song', artiste: 'Gigi Perez', volume: 24, impose: true, secours: [{ id: '708509865587914', titre: 'Sailor Song', volume: 24 }] };
const recette = (plus = {}) => ({ gabarit: 'emotion', langue: 'en', theme: 'dark', video: 'r01', version: versionVideo('r01'), son, ...plus });
const post = (plus = {}, r = {}) => ({ langue: 'en', jour: '2026-12-23', creneau: 'midi', format: 'reel', gabarit: 'emotion', categorie: 'emotion', sujet: 'r01', publier_a: '2026-12-23T13:02:00+01:00', variantes: { en: { recette: recette(r), legende: 'A line.\n\nSend this to someone.\n\nTest your relationship on quiz-couple.com (link in bio)', hashtags: ['#love'] } }, ...plus });

test('le contrôle : une vidéo qui existe, son empreinte, un son imposé au volume raisonnable', () => {
  assert.deepEqual(controlerPost(post()), []);
  assert.match(controlerEmotion(recette({ video: 'r999' })).join(' '), /r999 : reels\/r999\.json, voix\/r999\.mp3 absent/);
  // une vidéo de la première version, refusée par Thomas, ne passe plus
  assert.match(controlerEmotion(recette({ video: 'e01' })).join(' '), /reel invalide/);
  assert.match(controlerEmotion(recette({ video: '../x' })).join(' '), /reel invalide/);
  assert.match(controlerEmotion(recette({ version: undefined })).join(' '), /version absente/);
  assert.match(controlerEmotion(recette({ son: { ...son, volume: 101 } })).join(' '), /son imposé/);
  assert.match(controlerEmotion(recette({ son: { ambiance: 'triste' } })).join(' '), /son imposé/);
  assert.match(controlerEmotion(recette({ son: { ...son, secours: [{ id: 'abc' }] } })).join(' '), /secours invalide/);
});

test('le volume suit le niveau de l’extrait : la chanson arrive à la même force sur tous les reels', () => {
  // les deux premiers reels, réglés à 24 et entendus : la mesure redonne ce volume
  assert.equal(volumeSon(Array(25).fill(-14.5), 23.4).volume, 24);
  // un extrait plus faible monte, un extrait plus fort descend
  assert.equal(volumeSon(Array(25).fill(-25), 25).volume, 80);
  assert.equal(volumeSon(Array(25).fill(-6), 25).volume, 9);
  // trop faible, ou muet au début : écarté
  assert.equal(volumeSon(Array(25).fill(-33), 25).bon, false);
  assert.equal(volumeSon([...Array(8).fill(-45), ...Array(17).fill(-12)], 25).bon, false);
  assert.equal(volumeSon(undefined, 25), null);
});

test('chaque post à venir porte un extrait mesuré, au volume que donne son niveau', () => {
  const niveaux = JSON.parse(fs.readFileSync(path.join(DOSSIER, 'atelier/niveaux.json'), 'utf8'));
  for (const f of fs.readdirSync(path.join(DOSSIER, 'posts')).filter((x) => x > '2026-12-23-midi.json')) {
    const r = JSON.parse(fs.readFileSync(path.join(DOSSIER, 'posts', f), 'utf8')).variantes.en.recette;
    const duree = JSON.parse(fs.readFileSync(path.join(DOSSIER, 'reels', `${r.video}.json`), 'utf8')).film.duree;
    for (const s of [r.son, ...r.son.secours]) assert.equal(s.volume, volumeSon(niveaux[s.id], duree)?.volume, `${f} : ${s.titre} ${s.id}`);
  }
});

test('le rendu passe par le projet émotion et rend le reel et sa couverture', () => {
  const faux = fs.mkdtempSync(path.join(os.tmpdir(), 'emotion-'));
  for (const f of ['reels/r01.json', 'voix/r01.mp3']) {
    fs.mkdirSync(path.join(faux, path.dirname(f)), { recursive: true });
    fs.copyFileSync(path.join(DOSSIER, f), path.join(faux, f));
  }
  const sortie = path.join(faux, 'sortie');
  const commandes = [];
  const lancer = (bin, args, options) => {
    commandes.push([args.join(' '), options.cwd]);
    fs.mkdirSync(path.join(faux, 'out'), { recursive: true });
    fs.writeFileSync(path.join(faux, 'out', 'r01.mp4'), 'mp4');
    fs.writeFileSync(path.join(faux, 'out', 'r01.jpg'), 'jpg');
    return { status: 0, stdout: 'r01 controler : bon', stderr: '' };
  };
  assert.deepEqual(rendreEmotion(recette(), sortie, { dossier: faux, lancer }), ['couverture.jpg', 'reel.mp4']);
  assert.deepEqual(commandes, [['fabrique/rendre.mjs r01', faux]]);
  assert.deepEqual(fs.readdirSync(sortie).sort(), ['couverture.jpg', 'reel.mp4']);
  // un contrôle qui échoue arrête tout, avec sa raison
  assert.throws(() => rendreEmotion(recette(), sortie, { dossier: faux, lancer: () => ({ status: 1, stdout: '', stderr: 'x\nError: contrôle : image figée à 3.2 s\n  at y' }) }), /reel r01 : Error: contrôle : image figée à 3\.2 s$/);
  fs.rmSync(faux, { recursive: true, force: true });
});

test('les montages du dépôt : plans dans l’ordre et sans trou, textes et écrans noirs dans la vidéo, jamais de musique', () => {
  const dossier = path.join(DOSSIER, 'reels');
  for (const f of fs.readdirSync(dossier).filter((x) => x.endsWith('.json'))) {
    const m = JSON.parse(fs.readFileSync(path.join(dossier, f), 'utf8')), { film } = m;
    assert.equal(f, `${m.id}.json`);
    assert.ok(film.duree >= 12 && film.duree <= 35, `${f} : ${film.duree} s`);
    // la carte de fin : deux secondes au plus (Thomas, 21 décembre 2026)
    assert.ok(film.duree - film.fin <= 2.001 && film.duree - film.fin > 1.5, `${f} : carte de fin`);
    const morceaux = [...film.plans.map((p) => [p.de, p.a]), ...film.noirs.map((n) => [n.de, n.a])].sort((x, y) => x[0] - y[0]);
    assert.equal(morceaux[0][0], 0, f);
    for (let i = 1; i < morceaux.length; i++) assert.ok(Math.abs(morceaux[i][0] - morceaux[i - 1][1]) < 0.02, `${f} : trou à ${morceaux[i - 1][1]} s`);
    assert.ok(Math.abs(morceaux.at(-1)[1] - film.duree) < 0.02, `${f} : la fin`);
    for (const p of film.plans) {
      const c = m.clips[p.i];
      assert.ok(c && c.dur >= p.a - p.de - 0.001, `${f} : le plan ${p.i} est plus court que sa place`);
    }
    for (const t of film.textes) for (const l of t.l) assert.ok(l.length <= 26, `${f} : ligne trop longue « ${l} »`);
    assert.ok(m.couverture > 0 && m.couverture < film.plans.at(-1).a, f);
    assert.ok(!JSON.stringify(m.audio).includes('piano'), f);
  }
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
const facebookPour = () => ({ reel: async () => { throw new Error('pas de Facebook'); }, story: async () => { throw new Error('pas de story'); } });

test('le son imposé part tel quel, à son volume ; ni story, ni Facebook, ni bibliothèque', async () => {
  const b = base(), i = ig();
  await publier(b, { maintenant, instagramPour: () => i, facebookPour });
  assert.deepEqual(i.demandes, [{ id: son.id, volume: 24, volumeVideo: 100, boucle: undefined }]);
  const [v] = b.tables.social_variantes;
  assert.equal(v.statut, 'publie');
  assert.equal(v.story_statut, null);
  // ni story ni Facebook : ces API ne posent pas de chanson
  assert.equal(v.fb_statut, null);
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

test('tous les sons refusés : le reel ne part pas sans sa chanson, trois essais puis l’échec et l’alerte', async () => {
  const b = base(), i = ig([son.id, '708509865587914']);
  for (let k = 0; k < 3; k++) await publier(b, { maintenant: new Date(maintenant.getTime() + k * 600000), instagramPour: () => i, facebookPour });
  assert.ok(i.demandes.length && i.demandes.every((s) => s?.id), 'jamais de demande sans son');
  const [v] = b.tables.social_variantes;
  assert.equal(v.statut, 'echec');
  assert.match(v.erreur, /ne part pas sans sa chanson/);
  assert.ok(b.tables.social_journal.some((j) => j.niveau === 'erreur' && /sans sa chanson/.test(j.message)));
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
    // une heure voulue par Thomas passe devant celle du créneau
    if (HEURES_IMPOSEES[`${p.jour} ${p.creneau}`]) assert.equal(p.publier_a.slice(11, 16), HEURES_IMPOSEES[`${p.jour} ${p.creneau}`]);
    else assert.ok(p.creneau === 'midi' ? h === 12 || h === 13 : h === 21, `${f} : ${p.publier_a}`);
    const r = p.variantes.en.recette;
    assert.ok(!videos.has(r.video), `${r.video} deux fois`);
    videos.add(r.video);
    assert.equal(r.version, versionVideo(r.video), `${f} : relancer outils/posts.mjs`);
  }
});
