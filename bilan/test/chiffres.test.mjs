// cd bilan && npm test
import test from 'node:test';
import assert from 'node:assert/strict';
import { sansAdresse, sansMontant, ideesSansAdresse, serieCompacte } from '../chiffres.mjs';

test('aucune adresse des payés en attente ne sort au journal', () => {
  const t = sansAdresse({ attente: [{ id: 'abcd1234', email: 'quelqu.un@exemple.fr', lang: 'fr', etape_b: 'invitation' }], total_payes: 3 });
  assert.equal(JSON.stringify(t).includes('@'), false);
  assert.deepEqual(t.attente[0], { id: 'abcd1234', lang: 'fr', etape_b: 'invitation' });
  assert.equal(sansAdresse(null), null);
});

test('une journée par ligne, sans ses compteurs à zéro', () => {
  assert.deepEqual(serieCompacte([{ jour: '2026-10-24', vues: 120, ctas: 0, payes: 1, revenu: 792 }, { jour: '2026-10-25', vues: 0 }]),
    ['{"jour":"2026-10-24","vues":120,"payes":1,"revenu":792}', '{"jour":"2026-10-25"}']);
  assert.deepEqual(serieCompacte(undefined), []);
});

test('aucun montant ne sort au journal, les ventes se comptent toujours', () => {
  const t = sansMontant({
    serie: [{ jour: '2026-12-01', vues: 120, payes: 2, revenu: 1580, rembourse_montant: 0 }],
    total_payes: 30, total_revenu: 21000, sources: [{ src: 'menu', payes: 1, revenu: 790 }],
    modes: { duo: { payes: 2, montant: 1580 } }, cas: 3, carte_vue: 9,
  });
  assert.deepEqual(t, {
    serie: [{ jour: '2026-12-01', vues: 120, payes: 2 }],
    total_payes: 30, sources: [{ src: 'menu', payes: 1 }], modes: { duo: { payes: 2 } }, cas: 3, carte_vue: 9,
  });
  assert.equal(sansMontant(null), null);
  assert.deepEqual(sansMontant([{ montant_total: 5, n: 1 }]), [{ n: 1 }]);
});

test('une adresse tapée dans une idée de célibataire ne sort pas au journal', () => {
  const t = ideesSansAdresse({ reponses: 2, autres: [{ texte: 'écrivez-moi à moi.meme+test@exemple.fr svp', lang: 'fr' }, { texte: 'un test sur les ex', lang: 'fr' }] });
  assert.equal(JSON.stringify(t).includes('@'), false);
  assert.equal(t.autres[0].texte, 'écrivez-moi à [adresse] svp');
  assert.equal(t.autres[1].texte, 'un test sur les ex');
  assert.equal(ideesSansAdresse(null), null);
});

test("l'analyse compte les visites par langue d'arrivée et l'entonnoir sans lire de réponse", async () => {
  const { traficParLangue, entonnoir, arretsCreateur, langueDuChemin } = await import('../chiffres.mjs');
  assert.equal(langueDuChemin('/es/test-de-pareja/'), 'es');
  assert.equal(langueDuChemin('/test-purete-couple/'), 'fr');
  assert.deepEqual(traficParLangue([{ path: '/', entrees: 10, pages_vues: 30 }, { path: '/en/', entrees: 5, pages_vues: 9 }, { path: '/en/x/', entrees: 1, pages_vues: 2 }]),
    { fr: { entrees: 10, vues: 30 }, en: { entrees: 6, vues: 11 } });
  const lignes = [
    { lang: 'fr', mode: 'duo', a_etape: 'temps', a_fini: null },
    { lang: 'fr', mode: 'duo', a_etape: 'fini', a_fini: '2026-10-26T10:00:00Z', b_consent: '2026-10-26T10:05:00Z', b_fini: '2026-10-26T11:00:00Z', renonciation_le: '2026-10-26T11:05:00Z', paye_le: '2026-10-26T11:06:00Z' },
    { lang: 'es', mode: 'solo', a_etape: null, a_fini: null },
  ];
  const t = entonnoir(lignes, (l) => `${l.lang} ${l.mode}`);
  assert.deepEqual(t['fr duo'], { creees: 2, a_repondu: 2, a_fini: 1, b_rejoint: 1, b_fini: 1, completes: 1, paiement_ouvert: 1, payees: 1 });
  assert.deepEqual(t['es solo'], { creees: 1, a_repondu: 0, a_fini: 0, b_rejoint: 0, b_fini: 0, completes: 0, paiement_ouvert: 0, payees: 0 });
  assert.deepEqual(arretsCreateur(lignes), { temps: 1, aucune: 1 });
});

test('à deux, le rythme : partenaire arrivé dans l\'heure, le même jour ou un autre jour', async () => {
  const { rythmeDuo } = await import('../chiffres.mjs');
  const t = rythmeDuo([
    { lang: 'en', mode: 'duo', cree_le: '2026-10-24T17:55:00Z', b_consent: '2026-10-24T17:56:00Z', a_fini: '2026-10-24T18:15:00Z', b_fini: '2026-10-24T18:17:00Z', renonciation_le: '2026-10-24T18:18:00Z', paye_le: '2026-10-24T18:19:00Z' },
    { lang: 'es', mode: 'duo', cree_le: '2026-10-24T02:00:00Z', b_consent: '2026-10-25T20:00:00Z', a_fini: '2026-10-24T02:30:00Z', b_fini: '2026-10-25T20:30:00Z' },
    { lang: 'es', mode: 'solo', cree_le: '2026-10-24T02:00:00Z' },
    { lang: 'fr', mode: 'duo', cree_le: '2026-10-24T02:00:00Z' },
  ]);
  assert.deepEqual(t, {
    "en partenaire en moins d'une heure": { rejoints: 1, completes: 1, paiement_ouvert: 1, payees: 1 },
    'es partenaire un autre jour': { rejoints: 1, completes: 1, paiement_ouvert: 0, payees: 0 },
  });
});

test('completesDansLOrdre : les évaluations allées au bout, dans l\'ordre, avec ce qui a suivi', async () => {
  const { completesDansLOrdre } = await import('../chiffres.mjs');
  const l = completesDansLOrdre([
    { lang: 'en', mode: 'duo', src: 'accueil', a_fini: '2026-10-24T16:40:00Z', b_fini: '2026-10-24T16:55:00Z', renonciation_le: '2026-10-24T17:10:00Z', paye_le: '2026-10-24T17:19:00Z', paiement_montant: 792 },
    { lang: 'es', mode: 'duo', src: null, a_fini: '2026-10-23T10:00:00Z', b_fini: null },
    { lang: 'es', mode: 'solo', src: 'menu', a_fini: '2026-10-22T09:30:00Z' },
    { lang: 'fr', mode: 'duo', src: 'menu', a_fini: '2026-10-26T20:00:00Z', b_fini: '2026-10-26T19:00:00Z' },
  ]);
  assert.deepEqual(l, [
    '22/10 11:30 · es · solo · source menu',
    '24/10 18:55 · en · duo · source accueil · paiement ouvert 24/10 19:10 · payée 24/10 19:19',
    '26/10 21:00 · fr · duo · source menu',
  ]);
});

test('parTranche : par tranche de trois heures de la création, ce qui va au bout et où l\'on s\'arrête', async () => {
  const { parTranche } = await import('../chiffres.mjs');
  const l = parTranche([
    // 19/11 à 4 h 10 et 5 h 50 à Paris : la même tranche ; l'une au bout, l'autre arrêtée sur « temps » après 25 minutes.
    { mode: 'duo', cree_le: '2026-11-19T03:10:00Z', maj_le: '2026-11-19T04:00:00Z', a_etape: null, a_fini: '2026-11-19T03:40:00Z', b_consent: '2026-11-19T03:15:00Z', b_fini: '2026-11-19T03:59:00Z' },
    { mode: 'duo', cree_le: '2026-11-19T04:50:00Z', maj_le: '2026-11-19T05:15:00Z', a_etape: 'temps', a_fini: null, b_consent: null, b_fini: null },
    { mode: 'solo', formule: 'point', cree_le: '2026-11-19T04:55:00Z', maj_le: '2026-11-19T05:00:00Z', a_etape: 'besoins', a_fini: null },
    // Avant la date de départ : laissée de côté.
    { mode: 'duo', cree_le: '2026-11-15T10:00:00Z', maj_le: '2026-11-15T10:10:00Z', a_etape: 'temps', a_fini: null },
  ], '2026-11-16T00:00:00Z');
  assert.deepEqual(l, [
    "19/11 03-06 h · deux         créées   2 · créateur au bout  1 · partenaire arrivé  1, au bout  1 · arrêts : temps 1 · médiane avant l'arrêt 25 min",
    "19/11 03-06 h · point        créées   1 · créateur au bout  0 · partenaire arrivé  0, au bout  0 · arrêts : besoins 1 · médiane avant l'arrêt 5 min",
  ]);
});

test('duoParJour : les évaluations à deux, jour par jour (heure de Paris) et langue par langue', async () => {
  const { duoParJour } = await import('../chiffres.mjs');
  const l = duoParJour([
    { lang: 'en', mode: 'duo', cree_le: '2026-10-28T23:30:00Z', a_fini: 'x', b_fini: 'y', paye_le: 'z' },
    { lang: 'en', mode: 'duo', cree_le: '2026-10-28T10:00:00Z', a_fini: 'x', b_fini: null },
    { lang: 'es', mode: 'duo', cree_le: '2026-10-28T09:00:00Z' },
    { lang: 'fr', mode: 'solo', cree_le: '2026-10-28T09:00:00Z', a_fini: 'x' },
  ]);
  // 23 h 30 UTC le 28 octobre, c'est déjà le 29 à Paris (heure d'hiver depuis le 25).
  assert.deepEqual(l, ['2026-10-28 · en 1/0/0 · es 1/0/0', '2026-10-29 · en 1/1/1']);
});

test('visitesParJour : la différence de deux fenêtres voisines donne les visites d\'un jour', async () => {
  const { visitesParJour } = await import('../chiffres.mjs');
  const fenetres = [null,
    [{ path: '/en/relationship-assessment/', visites: 5 }],
    [{ path: '/en/relationship-assessment/', visites: 25 }, { path: '/en/', visites: 3 }],
    [{ path: '/en/relationship-assessment/', visites: 60 }, { path: '/en/', visites: 10 }]];
  assert.deepEqual(visitesParJour(fenetres, [['éval en', '/en/relationship-assessment/'], ['accueil en', '/en/']], '2026-11-02'), [
    '2026-10-31 · éval en 35 · accueil en 7',
    '2026-11-01 · éval en 20 · accueil en 3',
    '2026-11-02 · éval en 5 · accueil en 0',
  ]);
});
