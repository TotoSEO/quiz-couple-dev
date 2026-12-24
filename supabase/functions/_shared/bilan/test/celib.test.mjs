// « Le bilan célibataire » (24 décembre 2026) : le calcul, les textes de
// chaque langue, le rapport, et la vente de bout en bout dans la fonction
// `bilan` avec une base en mémoire, un faux Stripe et une fausse boîte.
// Lancer : node --test supabase/functions/_shared/bilan/test/*.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as C from '../coeur.mjs';
import { rapportCelibHtml } from '../rapport-celib.mjs';
import { creerServeur, CHEMINS_CELIB } from '../serveur.mjs';
import { messageCelibSortie, messageRapport, nomFichier } from '../courriel.mjs';
import { creerStockageMemoire } from '../stockage-rest.mjs';

const RACINE = new URL('../../../../../', import.meta.url);
const LANGUES = ['fr', 'en', 'es', 'de', 'it', 'nl', 'ja'].filter((l) => fs.existsSync(new URL(l + '/bilan-celib.json', RACINE)));
const textes = (l) => JSON.parse(fs.readFileSync(new URL(l + '/bilan-celib.json', RACINE), 'utf8'));
const S = C.SERIES.celib;

function hasard(g) { let x = g; return () => { x = (x * 1103515245 + 12345) % 2147483648; return x / 2147483648; }; }
function reponses(graine) {
  const h = hasard(graine);
  const r = {};
  for (const id of S.ordre) {
    const q = S.index[id].q;
    if (q.type === 'plusieurs') { let v = 0; const k = 1 + Math.floor(h() * q.max); for (let i = 0; i < k; i++) v |= 1 << Math.floor(h() * q.n); r[id] = v; } else r[id] = Math.floor(h() * q.n);
  }
  return r;
}

test('quarante questions, sept parties, aucun identifiant pris ailleurs', () => {
  assert.equal(S.total, 40);
  assert.equal(C.CELIB_PARTIES.length, 7);
  for (const id of S.ordre) assert.ok(!C.POINT_INDEX[id] && !(C.INDEX && C.INDEX[id]), id);
  const r = reponses(1);
  assert.ok(S.complet(r));
  assert.deepEqual(S.valideReponses(r), r);
  assert.equal(S.valideReponses({ ...r, cd1: 9 }), null);
  assert.equal(S.valideReponses({ ...r, ce2: 0b11111 }), null, 'quatre réponses au plus');
});

test('chaque règle du profil est atteinte, et le plan a toujours quatre semaines', () => {
  const vus = new Set();
  for (let g = 1; g < 4000; g++) {
    const a = C.analyserCelib(reponses(g));
    vus.add(a.profil);
    assert.equal(a.semaines.length, 4);
    assert.equal(new Set(a.semaines).size, 4);
    for (const n of [a.place, a.confiance, a.occasions]) assert.ok(n >= 0 && n <= 100);
    assert.equal(a.chapitres[0], 'essentiel');
    assert.equal(a.chapitres.at(-1), 'methode');
  }
  const bien = Object.fromEntries(S.ordre.map((id) => [id, S.index[id].q.type === 'plusieurs' ? 1 : id === 'ca6' ? 3 : 0]));
  bien.cd2 = 3; bien.cd3 = 3;
  assert.equal(C.analyserCelib(bien).profil, 'pret');
  assert.equal(C.analyserCelib(bien).freins.length, 0);
  assert.equal(C.analyserCelib({ ...bien, cf1: 3, cf9: 3 }).profil, 'occasions');
  assert.equal(C.analyserCelib({ ...bien, cf5: 3 }).profil, 'ailleurs');
  vus.add('pret').add('occasions');
  assert.deepEqual([...vus].sort(), [...C.CELIB_PROFILS].sort());
});

test('l\'aperçu gratuit ne dit que des chiffres et le profil', () => {
  const ap = C.apercuCelib(reponses(7));
  assert.deepEqual(Object.keys(ap).sort(), ['confiance', 'freins', 'histoires', 'occasions', 'place', 'priorite', 'profil']);
  assert.equal(typeof ap.freins, 'number');
});

const forme = (o, ou = '') => (Array.isArray(o) ? o.flatMap((x, i) => forme(x, ou + '[' + i + ']'))
  : o && typeof o === 'object' ? Object.keys(o).sort().flatMap((k) => forme(o[k], ou + '.' + k)) : [ou]);
for (const l of LANGUES) {
  test(`${l} : les mêmes clés que le français, et un rapport sans trou`, () => {
    const T = textes(l);
    if (l !== 'fr') assert.deepEqual(forme(T), forme(textes('fr')));
    for (const id of S.ordre) assert.equal((T.questions[id].o || []).length, S.index[id].q.n, l + ' ' + id);
    for (let g = 1; g < 120; g++) {
      const genre = [null, 'f', 'h'][g % 3];
      const { html } = rapportCelibHtml({ lang: l, finiLe: '2026-12-24T10:00:00Z', a: { prenom: 'Noa', genre, reponses: reponses(g) } }, T, { format: 'ecran' });
      const texte = html.replace(/<svg[\s\S]*?<\/svg>/g, '').replace(/<[^>]+>/g, '\n');
      assert.doesNotMatch(texte, /undefined|\[object|\{\{|\{[^}\n]*\|/, l + ' graine ' + g);
      assert.doesNotMatch(html, /<(p|li|h3)[^>]*>\s*<\/\1>/, l + ' : une ligne vide, graine ' + g);
      if (genre !== null) assert.doesNotMatch(texte, /\w\(e\)/, l + ' : un accord entre parenthèses alors que le genre est connu');
    }
  });
}

test('la vente de bout en bout : 4,90 €, aucun contenu avant, le rapport après', async () => {
  const stockage = creerStockageMemoire();
  const sessions = new Map();
  const stripe = {
    async creerSession(p) { const id = 'cs_test_' + String(sessions.size + 1).padStart(12, '0'); const s = { id, url: 'https://checkout.stripe.com/c/pay/' + id, payment_status: 'unpaid', amount_total: p.line_items[0].price_data.unit_amount, metadata: p.metadata, client_reference_id: p.client_reference_id, params: p }; sessions.set(id, s); return s; },
    async lireSession(id) { return sessions.get(id); },
  };
  const boite = [];
  const serveur = creerServeur({ stockage, stripe, courriel: { async envoyer(m) { boite.push(m); return { ok: true }; } }, sel: 's', maintenant: () => new Date('2026-12-24T10:00:00Z') });
  const appel = (c, ctx = {}) => serveur.traiter(c, { ip: '1.1.1.1', ...ctx });
  assert.equal((await appel({ action: 'creer', lang: 'fr', mode: 'duo', formule: 'celib', moi: { prenom: 'Noa' }, consentement: true, majeur: true })).statut, 400);
  const c = await appel({ action: 'creer', lang: 'fr', mode: 'solo', formule: 'celib', src: 'resultat-crush', moi: { prenom: 'Noa', genre: 'f' }, consentement: true, majeur: true });
  assert.equal(c.statut, 200, JSON.stringify(c.json));
  const cle = { id: c.json.id, jeton: c.json.jeton };
  assert.equal(c.json.etat.formule, 'celib');
  assert.equal(c.json.etat.prix, 490);
  assert.equal(stockage.lignes.get(cle.id).rappels_off, true);
  const rep = reponses(12);
  const moitie = Object.fromEntries(Object.entries(rep).slice(0, 20));
  const un = await appel({ action: 'repondre', ...cle, reponses: moitie });
  assert.deepEqual(un.json.progression, { repondu: 20, total: 40 });
  const deux = await appel({ action: 'repondre', ...cle, reponses: rep, fini: true });
  assert.equal(deux.json.emailManque, true);
  await appel({ action: 'email', ...cle, email: 'noa@exemple.fr' });
  assert.equal((await appel({ action: 'repondre', ...cle, reponses: rep, fini: true })).json.fini, true);
  const avant = await appel({ action: 'resultat', ...cle });
  assert.equal(avant.statut, 402);
  assert.deepEqual(avant.json.apercu, C.apercuCelib(rep));
  assert.equal(avant.json.a.reponses, undefined);
  assert.equal((await appel({ action: 'resultat', ...cle, zone: 'latam' })).json.prix, 199);
  const p = await appel({ action: 'payer', ...cle, renonciation: true, lang: 'fr' });
  assert.equal(p.json.total, 490);
  const s = [...sessions.values()][0];
  assert.equal(s.metadata.formule, 'celib');
  assert.ok(s.params.success_url.includes('/bilan-celibataire/?paiement='));
  assert.equal(s.params.line_items[0].price_data.product_data.name, 'Le bilan célibataire : le rapport');
  s.payment_status = 'paid';
  assert.equal((await appel({ action: 'verifier', ...cle, session: s.id })).json.paye, true);
  const apres = await appel({ action: 'resultat', ...cle });
  assert.equal(apres.statut, 200);
  assert.deepEqual(apres.json.a.reponses, rep);
  assert.equal(apres.json.a.percu, undefined);
  const evts = stockage.compteurs.map((x) => x.evenement);
  assert.ok(evts.includes('celib_profil') && evts.includes('celib_frein') && evts.includes('celib_partie_finie'));
  // Les écrans ne se comptent que sous le nom du bilan célibataire.
  const n = stockage.compteurs.length;
  await appel({ action: 'vue', quoi: 'page', src: 'menu', formule: 'celib' });
  assert.deepEqual(stockage.compteurs.slice(n).map((x) => x.evenement), ['vue_celib']);
});

test('l\'annonce de la sortie : une seule fois par adresse, réservée à la clé de service', async () => {
  const stockage = creerStockageMemoire();
  const boite = [];
  let panne = false;
  const serveur = creerServeur({ stockage, courriel: { async envoyer(m) { if (panne) throw new Error('panne'); boite.push(m); } }, sel: 's', maintenant: () => new Date('2026-12-24T10:00:00Z') });
  for (const [e, l] of [['a@x.fr', 'fr'], ['b@x.com', 'en'], ['c@x.jp', 'ja']]) await stockage.enregistrerCelib({ lang: l, interets: ['point'], email: e, maj_le: '2026-11-10T00:00:00Z' });
  await stockage.enregistrerCelib({ lang: 'fr', interets: ['point'], email: null, maj_le: '2026-11-10T00:00:00Z' });
  assert.equal((await serveur.traiter({ action: 'prevenir_celib' }, {})).statut, 403);
  assert.deepEqual((await serveur.traiter({ action: 'prevenir_celib', essai: true }, { interne: true })).json.envoyes, 0);
  panne = true;
  assert.equal((await serveur.traiter({ action: 'prevenir_celib' }, { interne: true })).json.envoyes, 0);
  panne = false;
  assert.deepEqual((await serveur.traiter({ action: 'prevenir_celib' }, { interne: true })).json, { envoyes: 3, echecs: 0, attente: 0 });
  assert.equal((await serveur.traiter({ action: 'prevenir_celib' }, { interne: true })).json.envoyes, 0);
  assert.deepEqual(boite.map((m) => m.a), ['a@x.fr', 'b@x.com', 'c@x.jp']);
});

for (const l of Object.keys(CHEMINS_CELIB)) {
  test(`${l} : les e-mails du bilan célibataire`, () => {
    const m = messageCelibSortie({ lang: l, prix: 490 });
    assert.ok(m.html.includes('https://quiz-couple.com' + CHEMINS_CELIB[l]));
    assert.doesNotMatch(m.html + m.texte + m.sujet, /undefined|\{[a-z]+\}/);
    const r = messageRapport({ lang: l, a: 'Noa', b: 'Noa', mode: 'solo', formule: 'celib', url: 'https://quiz-couple.com' + CHEMINS_CELIB[l] + '#b=1&t=2', moi: 'Noa' });
    assert.doesNotMatch(r.html + r.texte + r.sujet, /undefined|\{[a-z]+\}/);
    assert.match(nomFichier(l, 'Noa', 'Noa', 'solo', 'celib'), /-noa\.pdf$/);
  });
}
