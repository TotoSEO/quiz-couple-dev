// L'offre personnelle (30 novembre 2026) de bout en bout dans la fonction
// `bilan`, avec une base en mémoire, un faux Stripe et une fausse boîte aux
// lettres : la case de l'accord, l'envoi six heures après le rapport prêt,
// une seule fois, le prix de l'offre sur la page et sur la page de paiement,
// le paiement noté, la fin au bout de 48 heures, et chaque cas où rien ne
// doit partir. Depuis le 4 décembre 2026, l'offre à 25 % s'ouvre aussi sur
// la page au retour, sans e-mail (ouvrirOffre), une heure après le rapport
// prêt depuis le 7 décembre 2026 : ses cas sont à la fin.
// Lancer : node --test supabase/functions/_shared/bilan/test/*.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as C from '../coeur.mjs';
import { creerServeur, OFFRES_ACTIVES, OFFRE_AU_RETOUR, OFFRES_PAR_JOUR, JETONS_MAIL_MAX, ENVOIS_MAX } from '../serveur.mjs';
import { creerStockageMemoire } from '../stockage-rest.mjs';
import { messageOffre } from '../courriel.mjs';

const SIT = { ensemble: 'oui', engagement: 'pacses', enfants: 'non', enfantsAvant: 'non', proprio: 'non', animal: 'oui' };
const H = 3600e3;

function fauxStripe(promo) {
  const sessions = new Map();
  let n = 0;
  return {
    sessions,
    async creerSession(p) {
      if (p.discounts && p.allow_promotion_codes) throw new Error('stripe: You may only specify one of these parameters: allow_promotion_codes, discounts.');
      const id = 'cs_test_' + String(++n).padStart(12, '0');
      const brut = p.line_items[0].price_data.unit_amount;
      const montant = p.discounts && promo && p.discounts[0].promotion_code === promo.stripe ? brut - Math.round(brut * promo.pourcent / 100) : brut;
      const s = { id, url: 'https://checkout.stripe.com/c/pay/' + id, payment_status: 'unpaid', amount_total: montant, metadata: p.metadata, client_reference_id: p.client_reference_id, params: p };
      sessions.set(id, s);
      return { id: s.id, url: s.url, amount_total: s.amount_total };
    },
    async lireSession(id) { return sessions.get(id); },
    payer(id) { sessions.get(id).payment_status = 'paid'; },
  };
}

function fausseBoite() {
  const envoyes = [];
  return {
    envoyes,
    panne: null,
    async envoyer(m) {
      if (this.panne) throw new Error(this.panne);
      if (m.a.startsWith('rebond')) throw new Error('resend 422 {"message":"adresse refusée"}');
      envoyes.push(m);
      return { ok: true, id: 'em_' + envoyes.length };
    },
  };
}

function monter(options = {}) {
  const stockage = creerStockageMemoire();
  const stripe = fauxStripe(options.promo || null);
  const courriel = fausseBoite();
  const horloge = { t: new Date() };
  const serveur = creerServeur({ stockage, stripe, courriel, sel: 'sel', maintenant: () => horloge.t, ...(options.promo ? { promo: options.promo } : {}), offres: options.offres ?? true, retour: options.retour ?? true });
  const appel = (corps, ip = '1.2.3.4', ctx = {}) => serveur.traiter(corps, { ip, ...ctx });
  const relancer = async () => (await appel({ action: 'relancer' }, '1.2.3.4', { interne: true })).json;
  return { stockage, stripe, courriel, appel, serveur, relancer, horloge, avancer: (h) => { horloge.t = new Date(horloge.t.getTime() + h * H); } };
}

function toutRepondre(situation, choix) {
  const rep = {};
  for (let passe = 0; passe < 3; passe++) {
    for (const { id, q } of C.questionsPour(situation, rep)) if (rep[id] === undefined) rep[id] = choix(q, id);
  }
  return rep;
}
const RA = toutRepondre(SIT, (q) => (q.type === 'qui' ? 1 : 0));
const RB = toutRepondre(SIT, (q) => (q.type === 'qui' ? 1 : q.o && q.o.length > 2 ? 2 : 0));
const jetonDe = (m) => (m.texte.match(/#b=[0-9a-f-]+&t=([A-Za-z0-9_-]+)/) || [])[1];

// Une évaluation à deux, les adresses données à la fin de ses questions avec
// la case de l'offre (ou pas), puis les deux qui finissent.
async function couple(m, { ea = 'lea@exemple.fr', eb = 'tom@exemple.fr', oa = true, ob = false, lang = 'fr', finir = true } = {}) {
  const { appel } = m;
  const c = (await appel({ action: 'creer', lang, situation: SIT, moi: { prenom: 'Léa', genre: 'f' }, autre: { prenom: 'Tom', genre: 'h' }, consentement: true, majeur: true })).json;
  const B = (await appel({ action: 'consentir', id: c.id, jeton: c.invitation, consentement: true, majeur: true })).json;
  const A = { id: c.id, jeton: c.jeton };
  const Bj = { id: c.id, jeton: B.jeton };
  assert.equal((await appel({ action: 'email', ...A, email: ea, rappel: true, ...(oa === null ? {} : { offres: oa }) })).statut, 200);
  if (eb) assert.equal((await appel({ action: 'email', ...Bj, email: eb, rappel: true, ...(ob === null ? {} : { offres: ob }) })).statut, 200);
  if (finir) {
    assert.equal((await appel({ action: 'repondre', ...A, reponses: RA, nn: [], fini: true })).json.fini, true);
    assert.equal((await appel({ action: 'repondre', ...Bj, reponses: RB, nn: [], fini: true, ensemble: true })).json.fini, true);
  }
  return { id: c.id, A, B: Bj };
}

// Les 50 réponses d'un point, sans danger.
function cinquante() {
  const r = {};
  for (const id of C.POINT_ORDRE) {
    const q = C.POINT_INDEX[id].q;
    r[id] = q.type === 'plusieurs' ? 0b101 : q.type === 'qui' ? 1 : C.POINT_INDEX[id].partie === 'securite' ? 0 : 2;
  }
  r.pd1 = 3; r.pd2 = 2; r.pp3 = 3;
  return r;
}

test('les règles de l\'offre et ses prix', () => {
  // Arrêtée le 21 décembre 2026 : les tests du mécanisme l'allument (monter).
  assert.equal(OFFRES_ACTIVES, false);
  assert.equal(OFFRE_AU_RETOUR, false);
  assert.equal(C.OFFRE_POURCENT, 25);
  assert.equal(C.OFFRE_HEURES, 48);
  // Au retour sur la page : une heure (7 décembre 2026). Par e-mail, pour les
  // accords d'avant le 4 décembre : six heures, comme bilan_relances_dues().
  assert.equal(C.OFFRE_APRES_H, 1);
  assert.equal(C.OFFRE_MAIL_APRES_H, 6);
  assert.ok(C.OFFRE_JUSQUA_H > C.OFFRE_MAIL_APRES_H);
  // Les prix annoncés à Thomas le 4 décembre 2026, arrondis au centime
  // inférieur : 5,92 € (2,96 € chacun), 3,67 €, 2,98 € (1,49 € chacun), 1,49 €.
  assert.equal(C.prixOffre(C.PRIX_CENTIMES), 592);
  assert.equal(C.prixOffre(C.PRIX_POINT_CENTIMES), 367);
  assert.equal(C.prixOffre(C.PRIX_REGIONS.latam), 298);
  assert.equal(C.prixOffre(C.prixPoint('latam')), 149);
  assert.equal(C.prixOffre(C.PRIX_CENTIMES) % 2, 0, 'pair : les deux moitiés font le total');
  assert.equal(C.prixOffre(C.PRIX_REGIONS.latam) % 2, 0, 'pair aussi en Amérique latine');
  // Jamais moins que la réduction annoncée.
  for (const c of [C.PRIX_CENTIMES, C.PRIX_POINT_CENTIMES, C.PRIX_REGIONS.latam, C.prixPoint('latam')]) {
    assert.ok(C.prixOffre(c) <= c * (100 - C.OFFRE_POURCENT) / 100, c + ' : au moins -' + C.OFFRE_POURCENT + ' %');
  }
  // La place des liens des e-mails : rapport, prêt, rappel, reprise et offre.
  assert.equal(JETONS_MAIL_MAX, ENVOIS_MAX + 7);
});

test('la case : l\'accord daté, retiré quand on la décoche, jamais sans adresse, compté une fois', async () => {
  const m = monter();
  const { appel, stockage } = m;
  const c = await couple(m, { finir: false, oa: true, ob: null });
  const l = () => stockage.lignes.get(c.id);
  assert.ok(l().a_offres && !Number.isNaN(Date.parse(l().a_offres)));
  assert.equal(l().b_offres, null, 'sans la case, rien');
  assert.equal((await appel({ action: 'etat', ...c.A })).json.moi.offres, true);
  assert.equal((await appel({ action: 'etat', ...c.B })).json.moi.offres, false);
  const date = l().a_offres;
  // Redonnée cochée : la date du premier accord reste, pas de second compte.
  await appel({ action: 'email', ...c.A, email: 'lea@exemple.fr', rappel: true, offres: true });
  assert.equal(l().a_offres, date);
  assert.equal(stockage.compteurs.filter((x) => x.evenement === 'offre_accord').length, 1);
  assert.deepEqual(stockage.compteurs.find((x) => x.evenement === 'offre_accord'), { evenement: 'offre_accord', cle: 'duo', montant: 0 });
  // Une page qui ne montre pas la case (après le paiement, une ancienne page)
  // n'y touche pas.
  await appel({ action: 'email', ...c.A, email: 'lea2@exemple.fr' });
  assert.equal(l().a_offres, date);
  // Décochée : l'accord est retiré.
  await appel({ action: 'email', ...c.A, email: 'lea@exemple.fr', rappel: true, offres: false });
  assert.equal(l().a_offres, null);
  // Cochée sans adresse : rien.
  await appel({ action: 'email', ...c.B, email: '', offres: true });
  assert.equal(l().b_offres, null);
  // Une valeur qui n'est pas un booléen ne compte pas.
  await appel({ action: 'email', ...c.B, email: 'tom@exemple.fr', offres: 'oui' });
  assert.equal(l().b_offres, null);
});

test('l\'offre : six heures après le rapport prêt, à qui a coché, une seule fois, puis le prix de l\'offre jusqu\'au paiement', async () => {
  const m = monter();
  const { appel, stockage, courriel, stripe, relancer, avancer } = m;
  const c = await couple(m, { oa: true, ob: false });
  const pret = m.horloge.t.getTime();
  assert.equal(courriel.envoyes.length, 0, 'ensemble sur un téléphone : pas de « prêt »');
  // Pas avant six heures.
  avancer(5.9);
  assert.equal((await relancer()).offres, 0);
  assert.equal(courriel.envoyes.length, 0);
  avancer(0.2);
  const majAvant = stockage.lignes.get(c.id).maj_le;
  const r1 = await relancer();
  assert.equal(r1.offres, 1);
  assert.equal(r1.offresMails, 1);
  assert.equal(courriel.envoyes.length, 1);
  const mail = courriel.envoyes[0];
  assert.equal(mail.a, 'lea@exemple.fr', 'seulement à qui a coché');
  assert.equal(mail.sujet, '−25 % sur votre rapport, pendant 48 heures');
  assert.ok(mail.texte.includes('Bonjour Léa'));
  assert.ok(mail.texte.includes('celles de Tom'));
  assert.ok(mail.texte.includes('Après 48 heures, le prix habituel revient'));
  assert.ok(!/€/.test(mail.texte), 'aucun montant en euros dans l\'e-mail');
  assert.ok(/&amp;arret=1|&arret=1/.test(mail.html), 'le lien pour ne plus rien recevoir');
  const l = stockage.lignes.get(c.id);
  assert.ok(l.offre_le);
  assert.equal(Date.parse(l.offre_fin) - Date.parse(l.offre_le), 48 * H);
  assert.ok(Date.parse(l.offre_le) - pret >= 6 * H);
  assert.equal(l.maj_le, majAvant, 'l\'e-mail n\'est pas une activité de la personne');
  const cles = stockage.compteurs.filter((x) => x.evenement.startsWith('offre_')).map((x) => x.evenement + ':' + x.cle);
  assert.ok(cles.includes('offre_mail:duo') && cles.includes('offre_envoyee:duo'));
  // Une seule fois, même si l'on repasse.
  avancer(0.5);
  assert.equal((await relancer()).offres, 0);
  assert.equal(courriel.envoyes.length, 1);
  // Le lien de l'e-mail ouvre l'évaluation de Léa.
  const jm = jetonDe(mail);
  const E = { id: c.id, jeton: jm };
  assert.equal((await appel({ action: 'etat', ...E })).json.role, 'a');
  // Le prix : celui de l'offre, pour Léa comme pour Tom, avec le prix sans elle.
  for (const qui of [E, c.B]) {
    const r = await appel({ action: 'resultat', ...qui });
    assert.equal(r.statut, 402);
    assert.equal(r.json.prix, 592);
    assert.equal(r.json.offre.pourcent, 25);
    assert.equal(r.json.offre.avant, 790);
    assert.equal(r.json.promo, null);
    assert.ok(r.json.offre.restant > 47 * 3600 && r.json.offre.restant <= 48 * 3600);
    assert.equal(r.json.offre.fin, new Date(Date.parse(l.offre_fin)).toISOString());
  }
  // En Amérique latine : -25 % sur le prix de la région.
  const rl = await appel({ action: 'etat', ...c.B, zone: 'latam' });
  assert.equal(rl.json.prix, 298);
  assert.equal(rl.json.offre.avant, 398);
  assert.equal(rl.json.region, 'latam');
  // La page de paiement : au prix de l'offre, sans réduction ni champ des codes.
  const p = await appel({ action: 'payer', ...E, renonciation: true });
  assert.equal(p.statut, 200);
  assert.equal(p.json.offre, true);
  assert.equal(p.json.total, 592);
  const sid = new URL(p.json.url).pathname.split('/').pop();
  const s = stripe.sessions.get(sid);
  assert.equal(s.params.line_items[0].price_data.unit_amount, 592);
  assert.equal(s.params.discounts, undefined);
  assert.equal(s.params.allow_promotion_codes, undefined);
  assert.equal(s.params.metadata.offre, '25');
  assert.equal(s.params.payment_intent_data.metadata.offre, '25');
  // Au prix de la région, l'offre aussi.
  const pl = await appel({ action: 'payer', ...c.B, renonciation: true, zone: 'latam' });
  assert.equal(stripe.sessions.get(new URL(pl.json.url).pathname.split('/').pop()).params.line_items[0].price_data.unit_amount, 298);
  // Payé : noté avec l'offre, et plus d'offre ensuite.
  stripe.payer(sid);
  assert.equal((await appel({ action: 'verifier', ...E, session: sid })).json.paye, true);
  const lp = stockage.lignes.get(c.id);
  assert.equal(lp.paiement_offre, true);
  assert.equal(lp.paiement_montant, 592);
  const ep = (await appel({ action: 'etat', ...E })).json;
  assert.equal(ep.paye, true);
  assert.equal(ep.offre, null);
});

test('l\'offre finit au bout de 48 heures : le prix habituel revient, sur la page et au paiement', async () => {
  const m = monter();
  const { appel, stripe, relancer, avancer } = m;
  const c = await couple(m, { oa: true, ob: true });
  avancer(6.5);
  const r = await relancer();
  assert.equal(r.offres, 1);
  assert.equal(r.offresMails, 2, 'chacun a coché : un e-mail chacun');
  avancer(47.9);
  assert.equal((await appel({ action: 'etat', ...c.A })).json.prix, 592);
  avancer(0.2);
  const e = (await appel({ action: 'etat', ...c.A })).json;
  assert.equal(e.offre, null);
  assert.equal(e.prix, 790);
  const p = await appel({ action: 'payer', ...c.A, renonciation: true });
  const s = stripe.sessions.get(new URL(p.json.url).pathname.split('/').pop());
  assert.equal(s.params.line_items[0].price_data.unit_amount, 790);
  assert.equal(s.params.metadata.offre, undefined);
  assert.equal(p.json.offre, false);
  // Payé au prix habituel : pas noté comme une vente de l'offre.
  stripe.payer(s.id);
  await appel({ action: 'verifier', ...c.A, session: s.id });
  assert.equal(m.stockage.lignes.get(c.id).paiement_offre, false);
  // Et aucune seconde offre.
  avancer(1);
  assert.equal((await relancer()).offres, 0);
});

test('aucune offre : sans la case, après « ne plus recevoir », une fois payé, trop tard, ou l\'autre pas fini', async () => {
  const m = monter();
  const { appel, stockage, courriel, stripe, relancer, avancer } = m;
  const sansCase = await couple(m, { oa: false, ob: false });
  const ancienne = await couple(m, { oa: null, ob: null, ea: 'x@exemple.fr', eb: 'y@exemple.fr' });
  const arretee = await couple(m, { ea: 'z@exemple.fr', eb: 'w@exemple.fr' });
  assert.equal((await appel({ action: 'rappels', ...arretee.A, off: true })).json.arret, true);
  const payee = await couple(m, { ea: 'p@exemple.fr', eb: 'q@exemple.fr' });
  const pp = await appel({ action: 'payer', ...payee.A, renonciation: true });
  const sid = new URL(pp.json.url).pathname.split('/').pop();
  stripe.payer(sid);
  await appel({ action: 'verifier', ...payee.A, session: sid });
  const pasFini = await couple(m, { ea: 'r@exemple.fr', eb: 's@exemple.fr', finir: false });
  await appel({ action: 'repondre', ...pasFini.A, reponses: RA, nn: [], fini: true });
  avancer(7);
  const r = await relancer();
  assert.equal(r.offres, 0);
  assert.equal(courriel.envoyes.length, 0);
  for (const c of [sansCase, ancienne, arretee, payee, pasFini]) assert.equal(stockage.lignes.get(c.id).offre_le, null);
  // Trop tard : un rapport prêt depuis plus de 72 heures ne reçoit plus d'offre.
  const tard = await couple(m, { ea: 't@exemple.fr', eb: 'u@exemple.fr' });
  avancer(73);
  assert.equal((await relancer()).offres, 0);
  assert.equal(stockage.lignes.get(tard.id).offre_le, null);
  // Le point avec un signal de sécurité : rappels_off, donc rien non plus
  // (vérifié dans le test du point).
});

test('l\'offre : une adresse commune reçoit un seul e-mail, et seulement l\'autre quand lui seul a coché', async () => {
  const m = monter();
  const { courriel, relancer, avancer } = m;
  await couple(m, { ea: 'nous@exemple.fr', eb: 'NOUS@exemple.fr', oa: true, ob: true });
  const c2 = await couple(m, { ea: 'a2@exemple.fr', eb: 'b2@exemple.fr', oa: false, ob: true });
  avancer(6.2);
  const r = await relancer();
  assert.equal(r.offres, 2);
  assert.equal(r.offresMails, 2);
  assert.deepEqual(courriel.envoyes.map((x) => x.a.toLowerCase()).sort(), ['b2@exemple.fr', 'nous@exemple.fr']);
  // Le lien de Tom ouvre l'évaluation de Tom.
  const mb = courriel.envoyes.find((x) => x.a === 'b2@exemple.fr');
  assert.equal((await m.appel({ action: 'etat', id: c2.id, jeton: jetonDe(mb) })).json.role, 'b');
  assert.ok(mb.texte.includes('Bonjour Tom') && mb.texte.includes('celles de Léa'));
});

test('l\'offre : une adresse refusée ferme l\'offre, une panne la laisse repartir, le plafond du jour la retient', async () => {
  const m = monter();
  const { stockage, courriel, relancer, avancer } = m;
  const refusee = await couple(m, { ea: 'rebond@exemple.fr', eb: 'b@exemple.fr', oa: true, ob: false });
  const enPanne = await couple(m, { ea: 'c@exemple.fr', eb: 'd@exemple.fr', oa: true, ob: false });
  avancer(6.1);
  // Une panne de Resend sur tout le passage : rien ne part.
  courriel.panne = 'resend 503 indisponible';
  let r = await relancer();
  assert.equal(r.offres, 0);
  // Avec la panne, les deux réservations sont rendues et repasseront.
  assert.equal(stockage.lignes.get(enPanne.id).offre_le, null, 'la panne rend la réservation');
  assert.equal(stockage.lignes.get(refusee.id).offre_le, null);
  courriel.panne = null;
  avancer(0.5);
  r = await relancer();
  assert.equal(r.offres, 1, 'repartie après la panne');
  assert.ok(stockage.lignes.get(enPanne.id).offre_le);
  const lr = stockage.lignes.get(refusee.id);
  assert.ok(lr.offre_le, 'adresse refusée : offre fermée');
  assert.equal(lr.offre_fin, lr.offre_le, 'sa fin à son début');
  assert.equal((await m.appel({ action: 'etat', ...refusee.A })).json.offre, null, 'aucun prix réduit pour une offre jamais partie');
  assert.equal((await m.appel({ action: 'etat', ...refusee.A })).json.prix, 790);
  avancer(0.5);
  assert.equal((await relancer()).offres, 0, 'et elle ne repart pas');
  assert.equal(courriel.envoyes.length, 1);
  // Le plafond du jour : rien de plus quand il est atteint.
  for (let i = 0; i < OFFRES_PAR_JOUR; i++) await stockage.compter('offre_mail', 'duo', 0);
  const plein = await couple(m, { ea: 'e@exemple.fr', eb: 'f@exemple.fr' });
  avancer(6.1);
  r = await relancer();
  assert.equal(r.offresPlafond, true);
  assert.equal(stockage.lignes.get(plein.id).offre_le, null, 'retenue, pas fermée');
});

test('l\'offre du point : 3,67 € au lieu de 4,90 €, 1,49 € en Amérique latine, et jamais quand les réponses parlent de peur', async () => {
  const m = monter();
  const { appel, stockage, courriel, stripe, relancer, avancer } = m;
  const creer = async (prenom) => (await appel({ action: 'creer', lang: 'en', mode: 'solo', formule: 'point', moi: { prenom, genre: 'f' }, autre: { prenom: 'Sam', genre: 'h' }, consentement: true, majeur: true })).json;
  const p = await creer('Kim');
  const P = { id: p.id, jeton: p.jeton };
  assert.equal((await appel({ action: 'email', ...P, email: 'kim@example.com', rappel: true, offres: true })).statut, 200);
  assert.deepEqual(stockage.compteurs.filter((x) => x.evenement === 'offre_accord').map((x) => x.cle), ['point']);
  assert.equal((await appel({ action: 'repondre', ...P, reponses: cinquante(), fini: true })).json.fini, true);
  // Un point dont les réponses parlent de peur : rappels_off, aucune offre.
  const q = await creer('Ana');
  const Q = { id: q.id, jeton: q.jeton };
  await appel({ action: 'email', ...Q, email: 'ana@example.com', rappel: true, offres: true });
  const peur = cinquante();
  const idPeur = C.POINT_ORDRE.find((id) => C.POINT_INDEX[id].partie === 'securite' && C.POINT_INDEX[id].q.type !== 'plusieurs');
  peur[idPeur] = 3;
  await appel({ action: 'repondre', ...Q, reponses: peur, fini: true });
  assert.equal(stockage.lignes.get(q.id).rappels_off, true);
  avancer(6.3);
  const r = await relancer();
  assert.equal(r.offres, 1);
  assert.deepEqual(courriel.envoyes.map((x) => x.a), ['kim@example.com']);
  const mail = courriel.envoyes[0];
  assert.equal(mail.sujet, '25% off your report, for 48 hours');
  assert.ok(mail.texte.includes('you answered the 50 questions'));
  assert.ok(mail.texte.includes('Stop emails about this check-up'));
  const e = (await appel({ action: 'resultat', ...P })).json;
  assert.equal(e.prix, 367);
  assert.equal(e.offre.avant, 490);
  assert.equal((await appel({ action: 'etat', ...P, zone: 'latam' })).json.prix, 149);
  // Le point qui parle de peur : pas d'offre non plus en revenant sur la page.
  const eq = (await appel({ action: 'resultat', ...Q })).json;
  assert.equal(eq.offre, null);
  assert.equal(eq.prix, 490);
  assert.equal(stockage.lignes.get(q.id).offre_le, null);
  const pay = await appel({ action: 'payer', ...P, renonciation: true });
  const s = stripe.sessions.get(new URL(pay.json.url).pathname.split('/').pop());
  assert.equal(s.params.line_items[0].price_data.unit_amount, 367);
  assert.equal(s.params.metadata.formule, 'point');
  assert.equal(s.params.metadata.offre, '25');
});

test('pendant une réduction pour tous : aucune offre ne part, et celles qui seraient dues sont fermées', async () => {
  const PROMO = { code: 'ESSAI10', stripe: 'promo_essai10', pourcent: 10, fin: '' };
  const m = monter({ promo: PROMO });
  const { appel, stockage, courriel, relancer, avancer } = m;
  const c = await couple(m, { oa: true, ob: true });
  avancer(6.2);
  const r = await relancer();
  assert.equal(r.offres, 0);
  assert.equal(r.offresPromo, true);
  assert.equal(r.offresFermees, 1);
  assert.equal(courriel.envoyes.length, 0);
  const l = stockage.lignes.get(c.id);
  assert.ok(l.offre_le && l.offre_fin === l.offre_le);
  const e = (await appel({ action: 'etat', ...c.A })).json;
  assert.equal(e.offre, null);
  assert.equal(e.prix, C.prixPromo(10));
  avancer(1);
  assert.equal((await relancer()).offresFermees, 0);
});

test('une offre déjà partie quand une réduction pour tous commence : la moins chère des deux, jamais les deux', async () => {
  // Une réduction moins forte que l'offre : l'offre reste, sans la réduction
  // par-dessus ; à prix égal (25 %, 5,92 € des deux côtés), la réduction pour
  // tous.
  for (const [pourcent, gagne] of [[10, 'offre'], [20, 'offre'], [25, 'promo'], [30, 'promo']]) {
    const PROMO = { code: 'ESSAI', stripe: 'promo_essai', pourcent, fin: '' };
    const m = monter();
    const { stockage, relancer, avancer, courriel } = m;
    const c = await couple(m, { oa: true });
    avancer(6.2);
    assert.equal((await relancer()).offres, 1);
    assert.equal(courriel.envoyes.length, 1);
    // La réduction pour tous commence pendant les 48 heures : un serveur neuf
    // sur la même base, comme au déploiement qui la déclare (et un Stripe qui
    // connaît son code).
    const stripe = fauxStripe(PROMO);
    const s2 = creerServeur({ stockage, stripe, courriel, sel: 'sel', maintenant: () => m.horloge.t, promo: PROMO, offres: true, retour: true });
    const appel2 = (corps) => s2.traiter(corps, { ip: '1.2.3.4' });
    const e = (await appel2({ action: 'resultat', ...c.A })).json;
    if (gagne === 'offre') {
      assert.equal(e.prix, 592);
      assert.ok(e.offre);
      assert.equal(e.promo, null);
    } else {
      assert.equal(e.prix, C.prixPromo(pourcent));
      assert.equal(e.offre, null);
      assert.ok(e.promo);
    }
    const pay = (await appel2({ action: 'payer', ...c.A, renonciation: true })).json;
    const sess = stripe.sessions.get(new URL(pay.url).pathname.split('/').pop());
    if (gagne === 'offre') {
      assert.equal(sess.params.line_items[0].price_data.unit_amount, 592);
      assert.equal(sess.params.discounts, undefined);
      assert.equal(sess.params.metadata.offre, '25');
      assert.equal(pay.total, 592);
    } else {
      assert.equal(sess.params.line_items[0].price_data.unit_amount, C.PRIX_CENTIMES);
      assert.equal(sess.params.discounts[0].promotion_code, 'promo_essai');
      assert.equal(sess.params.metadata.offre, undefined);
      assert.equal(pay.total, C.prixPromo(pourcent));
    }
  }
});

test('les trente jours après une réduction pour tous : aucune offre ne part, puis elles reprennent', async () => {
  const m = monter();
  const jour = (decalageJours) => C.jourParis(new Date(m.horloge.t.getTime() + decalageJours * 24 * H));
  // Une réduction finie depuis dix jours : l'offre attend encore.
  const finie = { code: 'ESSAI', stripe: 'promo_essai', pourcent: 20, fin: jour(-10) };
  assert.equal(C.promoEnCours(m.horloge.t, 12, finie.fin, finie.pourcent, finie.stripe), false);
  assert.equal(C.offresEnPause(m.horloge.t, 12, finie.fin, finie.pourcent, finie.stripe), true);
  // Finie depuis trente et un jours : plus de pause.
  assert.equal(C.offresEnPause(m.horloge.t, 12, jour(-32), 20, 'promo_essai'), false);
  // Sans réduction déclarée (le cas du 30 novembre 2026) : pas de pause.
  assert.equal(C.offresEnPause(m.horloge.t, 12, C.PROMO_FIN, C.PROMO_POURCENT, C.PROMO_STRIPE), false);
  assert.equal(C.offresEnPause(m.horloge.t, 12, jour(-10), 0, 'promo_essai'), false, 'un pourcentage à zéro');
  assert.equal(C.offresEnPause(m.horloge.t, 12, jour(-10), 20, ''), false, 'sans code chez Stripe');
  // Une réduction sans fin déclarée : en pause tant qu'elle l'est.
  assert.equal(C.offresEnPause(m.horloge.t, 12, '', 20, 'promo_essai'), true);
  // Dans le serveur : l'offre due est fermée sans envoi, le prix reste le prix habituel.
  const m2 = monter({ promo: finie });
  const c = await couple(m2, { oa: true });
  m2.avancer(6.2);
  const r = await m2.relancer();
  assert.equal(r.offres, 0);
  assert.equal(r.offresPromo, true);
  assert.equal(r.offresFermees, 1);
  assert.equal(m2.courriel.envoyes.length, 0);
  const e = (await m2.appel({ action: 'resultat', ...c.A })).json;
  assert.equal(e.prix, C.PRIX_CENTIMES);
  assert.equal(e.offre, null);
  assert.equal(e.promo, null);
  // Trente et un jours après la fin : une nouvelle évaluation reçoit son offre.
  const m3 = monter({ promo: { ...finie, fin: jour(-32) } });
  await couple(m3, { oa: true });
  m3.avancer(6.2);
  assert.equal((await m3.relancer()).offres, 1);
  assert.equal(m3.courriel.envoyes.length, 1);
});

test('les e-mails autres que celui de l\'offre ne disent jamais le prix de l\'offre', async () => {
  const m = monter();
  const { appel, relancer, avancer, courriel } = m;
  const c = await couple(m, { oa: true });
  avancer(6.2);
  await relancer();
  assert.equal(courriel.envoyes.length, 1);
  // Un lien demandé pendant l'offre (« Recevoir mon lien par e-mail ») : aucun prix de l'offre.
  const r = await appel({ action: 'lien', ...c.A, email: 'lea@exemple.fr' });
  assert.equal(r.statut, 200);
  const dernier = courriel.envoyes[courriel.envoyes.length - 1];
  assert.ok(!/5,92/.test(dernier.texte) && !/5,92/.test(dernier.html));
});

test('l\'offre arrêtée (OFFRES_ACTIVES faux) : rien ne part', async () => {
  const m = monter({ offres: false });
  const { courriel, relancer, avancer } = m;
  await couple(m, { oa: true, ob: true });
  avancer(6.2);
  const r = await relancer();
  assert.equal(r.offres, 0);
  assert.equal(r.offresArretees, true);
  assert.equal(courriel.envoyes.length, 0);
});

test('une base sans les colonnes de l\'offre : l\'adresse et le paiement passent quand même', async () => {
  const m = monter();
  const { appel, stockage, stripe } = m;
  const c = await couple(m, { finir: false, oa: null, ob: null });
  // La fonction déployée avant la migration : la base refuse les colonnes
  // qu'elle ne connaît pas (PGRST204).
  const maj = stockage.maj.bind(stockage);
  stockage.maj = async (id, champs) => {
    const inconnue = Object.keys(champs).find((k) => /_offres$|^paiement_offre$/.test(k));
    if (inconnue) throw new Error('base 400 {"code":"PGRST204","message":"Could not find the \'' + inconnue + '\' column of \'bilans\' in the schema cache"}');
    return maj(id, champs);
  };
  const e = await appel({ action: 'email', ...c.A, email: 'lea3@exemple.fr', rappel: true, offres: true });
  assert.equal(e.statut, 200);
  assert.equal(stockage.lignes.get(c.id).a_email, 'lea3@exemple.fr');
  assert.equal(stockage.compteurs.filter((x) => x.evenement === 'offre_accord').length, 0, 'rien de compté sans la colonne');
  // Un paiement marqué avec l'offre, sans la colonne : payé quand même.
  await appel({ action: 'repondre', ...c.A, reponses: RA, nn: [], fini: true });
  await appel({ action: 'repondre', ...c.B, reponses: RB, nn: [], fini: true });
  const ok = await m.serveur.marquerPaye({ id: 'cs_test_x', payment_status: 'paid', amount_total: 592, metadata: { bilan: c.id, role: 'a', offre: '25' } });
  assert.equal(ok, true);
  assert.ok(stockage.lignes.get(c.id).paye_le, 'payé');
  void stripe;
});

test('l\'e-mail de l\'offre : sept langues, trois formules, sujet qui dit l\'offre, aucun reste de variable ni montant', () => {
  for (const lang of ['fr', 'en', 'es', 'de', 'it', 'nl', 'ja']) {
    for (const [mode, formule] of [['duo', null], ['solo', null], ['solo', 'point']]) {
      const msg = messageOffre({ lang, mode, formule, moi: 'Léa', autre: 'Tom', url: 'https://quiz-couple.com/x#b=1&t=2', arret: 'https://quiz-couple.com/x#b=1&t=2&arret=1', pourcent: C.OFFRE_POURCENT, heures: 48 });
      const tout = msg.sujet + '\n' + msg.texte;
      assert.ok(!/\{[a-zA-Z]+\}|undefined|NaN|\bnull\b/.test(tout), lang + ' ' + mode + ' ' + formule + ' : ' + tout.slice(0, 200));
      assert.ok(/25/.test(msg.sujet) && /48/.test(msg.sujet), 'le sujet dit la réduction et sa durée : ' + msg.sujet);
      assert.ok(!/€/.test(tout), 'aucun montant');
      assert.ok(msg.html.includes('arret=1'));
      assert.ok(/48/.test(msg.texte.split('\n').filter((x) => /25/.test(x) || /48/.test(x)).join(' ')));
      if (mode === 'duo') assert.ok(tout.includes('Tom'), 'à deux, le prénom de l\'autre');
    }
  }
});

// ── L'offre au retour (4 décembre 2026) ─────────────────────────────────
// Plus de case : l'offre s'ouvre quand on revient sur l'écran du rapport
// (action `resultat`), une heure au moins après qu'il est prêt (six jusqu'au
// 7 décembre 2026), sans e-mail.

test('l\'offre arrêtée le 21 décembre 2026 : le serveur tel qu\'il est déployé n\'ouvre plus rien, une offre déjà ouverte garde son prix', async () => {
  const m = monter();
  const { appel, stockage, stripe, courriel, horloge } = m;
  const c = await couple(m, { oa: true, ob: null });
  m.avancer(1.5);
  // Ouverte avant l'arrêt, par le serveur d'avant.
  assert.equal((await appel({ action: 'resultat', ...c.A })).json.prix, 592);
  // Le serveur déployé, sans les options des tests, sur la même base.
  const s2 = creerServeur({ stockage, stripe, courriel, sel: 'sel', maintenant: () => horloge.t });
  const appel2 = (corps, ctx = {}) => s2.traiter(corps, { ip: '1.2.3.4', ...ctx });
  m.avancer(1);
  assert.equal((await appel2({ action: 'resultat', ...c.B })).json.prix, 592, 'l\'offre ouverte reste valable');
  const p = await appel2({ action: 'payer', ...c.A, renonciation: true });
  assert.equal(p.json.total, 592);
  // Une autre évaluation, prête après l'arrêt : aucune offre, au retour ni par e-mail.
  const d = await couple({ ...m, appel: appel2 }, { ea: 'zoe@exemple.fr', eb: 'max@exemple.fr', oa: true, ob: true });
  m.avancer(7);
  const r = await appel2({ action: 'resultat', ...d.A });
  assert.equal(r.json.offre, null);
  assert.equal(r.json.prix, 790);
  assert.equal(stockage.lignes.get(d.id).offre_le ?? null, null);
  const avant = courriel.envoyes.length;
  const rel = (await appel2({ action: 'relancer' }, { interne: true })).json;
  assert.equal(rel.offres, 0);
  assert.equal(rel.offresArretees, true);
  assert.equal(courriel.envoyes.length, avant, 'aucun e-mail d\'offre');
});

test('l\'offre au retour : rien avant une heure, puis -25 % pendant 48 heures, une seule fois, pour les deux, sans e-mail', async () => {
  const m = monter();
  const { appel, stockage, courriel, stripe, relancer, avancer } = m;
  const c = await couple(m, { oa: null, ob: null });
  const l = () => stockage.lignes.get(c.id);
  const ouvertes = () => stockage.compteurs.filter((x) => x.evenement === 'offre_ouverte');
  // Tout de suite, puis juste avant une heure : le prix habituel.
  for (const h of [0, 0.9]) {
    avancer(h);
    const r = await appel({ action: 'resultat', ...c.A });
    assert.equal(r.statut, 402);
    assert.equal(r.json.offre, null);
    assert.equal(r.json.prix, 790);
  }
  assert.equal(l().offre_le, null);
  // Une heure passée : Léa revient, l'offre s'ouvre pour 48 heures.
  avancer(0.2);
  const majAvant = l().maj_le;
  const r = await appel({ action: 'resultat', ...c.A });
  assert.equal(r.statut, 402);
  assert.equal(r.json.deuxFinis, true);
  assert.equal(r.json.prix, 592);
  assert.deepEqual({ pourcent: r.json.offre.pourcent, avant: r.json.offre.avant }, { pourcent: 25, avant: 790 });
  assert.ok(r.json.offre.restant > 47.9 * 3600 && r.json.offre.restant <= 48 * 3600);
  assert.ok(r.json.apercu, 'l\'aperçu chiffré reste là');
  assert.equal(Date.parse(l().offre_fin) - Date.parse(l().offre_le), 48 * H);
  assert.equal(l().maj_le, majAvant, 'ouvrir l\'offre n\'est pas une réponse');
  assert.deepEqual(ouvertes().map((x) => x.cle), ['duo']);
  assert.equal(courriel.envoyes.length, 0, 'aucun e-mail');
  assert.equal((await relancer()).offres, 0, 'et rien par e-mail ensuite, faute d\'accord');
  // Tom voit la même offre, sans en ouvrir une seconde.
  avancer(1);
  const rb = await appel({ action: 'resultat', ...c.B });
  assert.equal(rb.json.prix, 592);
  assert.equal(rb.json.offre.fin, r.json.offre.fin);
  assert.equal((await appel({ action: 'etat', ...c.B })).json.offre.fin, r.json.offre.fin);
  assert.equal(ouvertes().length, 1);
  // En Amérique latine, sur le prix de la région.
  assert.equal((await appel({ action: 'resultat', ...c.B, zone: 'latam' })).json.prix, 298);
  // La page de paiement : au prix de l'offre, marquée.
  const p = await appel({ action: 'payer', ...c.B, renonciation: true });
  assert.equal(p.json.offre, true);
  assert.equal(p.json.total, 592);
  const s = stripe.sessions.get(new URL(p.json.url).pathname.split('/').pop());
  assert.equal(s.params.line_items[0].price_data.unit_amount, 592);
  assert.equal(s.params.metadata.offre, '25');
  // Après 48 heures : le prix habituel, et aucune seconde offre au retour.
  avancer(47.5);
  const fin = await appel({ action: 'resultat', ...c.A });
  assert.equal(fin.json.offre, null);
  assert.equal(fin.json.prix, 790);
  avancer(30);
  assert.equal((await appel({ action: 'resultat', ...c.A })).json.offre, null);
  assert.equal(ouvertes().length, 1);
  // Payé au prix de l'offre pendant l'offre : noté comme tel.
  const m2 = monter();
  const c2 = await couple(m2, { oa: null, ob: null });
  m2.avancer(7);
  await m2.appel({ action: 'resultat', ...c2.A });
  const p2 = await m2.appel({ action: 'payer', ...c2.A, renonciation: true });
  const sid = new URL(p2.json.url).pathname.split('/').pop();
  m2.stripe.payer(sid);
  assert.equal((await m2.appel({ action: 'verifier', ...c2.A, session: sid })).json.paye, true);
  assert.equal(m2.stockage.lignes.get(c2.id).paiement_offre, true);
  assert.equal(m2.stockage.lignes.get(c2.id).paiement_montant, 592);
  const apres = await m2.appel({ action: 'resultat', ...c2.A });
  assert.equal(apres.statut, 200);
  assert.equal(apres.json.offre, null);
});

test('l\'offre au retour à une heure, avant l\'e-mail des anciens accords : une seule offre, et pas d\'e-mail ensuite', async () => {
  const m = monter();
  const { appel, stockage, courriel, relancer, avancer } = m;
  // Léa a coché la case avant le 4 décembre : l'e-mail lui est dû à six heures.
  const c = await couple(m, { oa: true, ob: false });
  avancer(2);
  assert.equal((await relancer()).offres, 0, 'pas d\'e-mail avant six heures');
  // Elle revient sur la page à deux heures : l'offre s'ouvre là.
  const r = await appel({ action: 'resultat', ...c.A });
  assert.equal(r.json.prix, 592);
  const ouverte = stockage.lignes.get(c.id).offre_le;
  assert.ok(ouverte);
  // À six heures passées, l'e-mail ne part plus : l'offre est déjà ouverte.
  avancer(4.5);
  assert.equal((await relancer()).offres, 0);
  assert.equal(courriel.envoyes.length, 0);
  assert.equal(stockage.lignes.get(c.id).offre_le, ouverte, 'la même offre, pas une seconde');
  assert.equal(stockage.compteurs.filter((x) => x.evenement === 'offre_ouverte').length, 1);
  assert.equal(stockage.compteurs.filter((x) => x.evenement === 'offre_mail').length, 0);
});

test('l\'offre au retour : un rapport prêt depuis longtemps l\'ouvre aussi, et « ne plus recevoir » n\'y change rien', async () => {
  const m = monter();
  const { appel, stockage, avancer } = m;
  const c = await couple(m, { oa: null, ob: null });
  assert.equal((await appel({ action: 'rappels', ...c.A, off: true })).json.arret, true);
  avancer(24 * 9);
  const r = await appel({ action: 'resultat', ...c.B });
  assert.equal(r.json.prix, 592, 'ce n\'est pas un e-mail : le lien d\'arrêt ne la retient pas');
  assert.ok(stockage.lignes.get(c.id).offre_le);
});

test('l\'offre au retour : jamais avant que les deux aient fini, une fois payé, pendant une réduction pour tous, ni arrêtée', async () => {
  // L'autre n'a pas fini : pas de rapport prêt, pas d'offre.
  const m = monter();
  const pasFini = await couple(m, { oa: null, ob: null, finir: false });
  await m.appel({ action: 'repondre', ...pasFini.A, reponses: RA, nn: [], fini: true });
  m.avancer(10);
  const r = await m.appel({ action: 'resultat', ...pasFini.A });
  assert.equal(r.statut, 402);
  assert.equal(r.json.deuxFinis, false);
  assert.equal(r.json.offre, null);
  assert.equal(m.stockage.lignes.get(pasFini.id).offre_le, null);
  // Payé avant une heure : plus jamais d'offre.
  const payee = await couple(m, { ea: 'p@exemple.fr', eb: 'q@exemple.fr', oa: null, ob: null });
  const pp = await m.appel({ action: 'payer', ...payee.A, renonciation: true });
  const sid = new URL(pp.json.url).pathname.split('/').pop();
  m.stripe.payer(sid);
  await m.appel({ action: 'verifier', ...payee.A, session: sid });
  m.avancer(7);
  assert.equal((await m.appel({ action: 'resultat', ...payee.A })).statut, 200);
  assert.equal(m.stockage.lignes.get(payee.id).offre_le, null);
  // Une réduction pour tous en cours, ou finie depuis moins de trente jours.
  const jour = (j) => C.jourParis(new Date(Date.now() + j * 24 * H));
  for (const promo of [{ code: 'ESSAI', stripe: 'promo_essai', pourcent: 20, fin: '' }, { code: 'ESSAI', stripe: 'promo_essai', pourcent: 20, fin: jour(-10) }]) {
    const mp = monter({ promo });
    const c = await couple(mp, { oa: null, ob: null });
    mp.avancer(7);
    const e = (await mp.appel({ action: 'resultat', ...c.A })).json;
    assert.equal(e.offre, null);
    assert.equal(mp.stockage.lignes.get(c.id).offre_le, null);
  }
  // L'offre au retour arrêtée (option du serveur) : rien.
  const ma = monter({ retour: false });
  const ca = await couple(ma, { oa: null, ob: null });
  ma.avancer(7);
  assert.equal((await ma.appel({ action: 'resultat', ...ca.A })).json.offre, null);
  assert.equal(ma.stockage.lignes.get(ca.id).offre_le, null);
});

test('l\'offre au retour : deux téléphones en même temps n\'en ouvrent qu\'une, et une erreur de la base laisse le prix habituel', async () => {
  const m = monter();
  const { appel, stockage, avancer } = m;
  const c = await couple(m, { oa: null, ob: null });
  avancer(6.5);
  const [ra, rb] = await Promise.all([appel({ action: 'resultat', ...c.A }), appel({ action: 'resultat', ...c.B })]);
  assert.equal(ra.json.prix, 592);
  assert.equal(rb.json.prix, 592);
  assert.equal(ra.json.offre.fin, rb.json.offre.fin);
  assert.equal(stockage.compteurs.filter((x) => x.evenement === 'offre_ouverte').length, 1);
  // La base refuse la réservation : l'écran s'affiche au prix habituel.
  const m2 = monter();
  const c2 = await couple(m2, { oa: null, ob: null });
  m2.stockage.reserverOffre = async () => { throw new Error('base 503 indisponible'); };
  m2.avancer(6.5);
  const r2 = await m2.appel({ action: 'resultat', ...c2.A });
  assert.equal(r2.statut, 402);
  assert.equal(r2.json.offre, null);
  assert.equal(r2.json.prix, 790);
  assert.equal(m2.stockage.compteurs.filter((x) => x.evenement === 'offre_ouverte').length, 0);
});

test('l\'offre au retour du point : 3,67 €, comptée « point », jamais quand les réponses parlent de peur ou que la personne a préféré ne pas répondre', async () => {
  const m = monter();
  const { appel, stockage, courriel, avancer } = m;
  const creer = async (prenom) => {
    const p = (await appel({ action: 'creer', lang: 'fr', mode: 'solo', formule: 'point', moi: { prenom, genre: 'f' }, autre: { prenom: 'Sam', genre: 'h' }, consentement: true, majeur: true })).json;
    const P = { id: p.id, jeton: p.jeton };
    assert.equal((await appel({ action: 'email', ...P, email: prenom.toLowerCase() + '@exemple.fr', rappel: true })).statut, 200);
    return P;
  };
  const sain = await creer('Kim');
  await appel({ action: 'repondre', ...sain, reponses: cinquante(), fini: true });
  const peur = await creer('Ana');
  const rp = cinquante();
  const idPeur = C.POINT_ORDRE.find((id) => C.POINT_INDEX[id].partie === 'securite' && C.POINT_INDEX[id].q.type !== 'plusieurs');
  rp[idPeur] = 3;
  await appel({ action: 'repondre', ...peur, reponses: rp, fini: true });
  avancer(6.2);
  const e = (await appel({ action: 'resultat', ...sain })).json;
  assert.equal(e.prix, 367);
  assert.equal(e.offre.avant, 490);
  assert.equal((await appel({ action: 'resultat', ...sain, zone: 'latam' })).json.prix, 149);
  assert.deepEqual(stockage.compteurs.filter((x) => x.evenement === 'offre_ouverte').map((x) => x.cle), ['point']);
  const ep = (await appel({ action: 'resultat', ...peur })).json;
  assert.equal(ep.offre, null);
  assert.equal(ep.prix, 490);
  assert.equal(stockage.lignes.get(peur.id).offre_le, null);
  assert.equal(courriel.envoyes.filter((x) => /25/.test(x.sujet)).length, 0, 'aucun e-mail d\'offre');
});
