// Tests du module AdSense de l'admin, avec une doublure de Google (OAuth et
// API de gestion d'AdSense v2). Lancer depuis la racine du dépôt :
//   node --test supabase/functions/_shared/adsense/test/*.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import * as A from '../adsense.mjs';

const SECRET = 'secret-des-etiquettes';
const REDIRECTION = 'https://projet.supabase.co/functions/v1/admin-adsense';
const RT = 'rt-1234567890abcdefghijklmnopqrstuvwxyz';

// ── La doublure de Google ────────────────────────────────────────────────
const DONNEES = {
  DATE: [
    { DATE: '2026-12-05', ESTIMATED_EARNINGS: '3.10', PAGE_VIEWS: '2000', IMPRESSIONS: '5000', CLICKS: '30', AD_REQUESTS: '6000', MATCHED_AD_REQUESTS: '5400' },
    { DATE: '2026-12-06', ESTIMATED_EARNINGS: '10.50', PAGE_VIEWS: '5000', IMPRESSIONS: '12000', CLICKS: '70', AD_REQUESTS: '14000', MATCHED_AD_REQUESTS: '13000' },
  ],
  COUNTRY_CODE: [
    { COUNTRY_CODE: 'FR', COUNTRY_NAME: 'France', ESTIMATED_EARNINGS: '8.00', PAGE_VIEWS: '4000', IMPRESSIONS: '9000', CLICKS: '60' },
    { COUNTRY_CODE: 'ES', COUNTRY_NAME: 'Espagne', ESTIMATED_EARNINGS: '5.60', PAGE_VIEWS: '3000', IMPRESSIONS: '8000', CLICKS: '40' },
  ],
  PAGE_URL: [
    { PAGE_URL: 'https://quiz-couple.com/test-de-couple/', ESTIMATED_EARNINGS: '4.00', PAGE_VIEWS: '1500', IMPRESSIONS: '4000', CLICKS: '20' },
    { PAGE_URL: 'https://quiz-couple.com/test-de-couple/?resultat', ESTIMATED_EARNINGS: '1.00', PAGE_VIEWS: '500', IMPRESSIONS: '1200', CLICKS: '6' },
    { PAGE_URL: 'https://quiz-couple.com/es/test-de-pareja/', ESTIMATED_EARNINGS: '5.60', PAGE_VIEWS: '3000', IMPRESSIONS: '8000', CLICKS: '40' },
    { PAGE_URL: 'https://quiz-couple.com/ja/tsukiatte-nannichi', ESTIMATED_EARNINGS: '0.50', PAGE_VIEWS: '300', IMPRESSIONS: '700', CLICKS: '4' },
    { PAGE_URL: 'https://quiz--couple-com.translate.goog/test-de-couple/?_x_tr_sl=fr', ESTIMATED_EARNINGS: '0.10', PAGE_VIEWS: '40', IMPRESSIONS: '90', CLICKS: '1' },
  ],
  PLATFORM_TYPE_CODE: [
    { PLATFORM_TYPE_CODE: 'HighEndMobile', PLATFORM_TYPE_NAME: 'Appareils mobiles', ESTIMATED_EARNINGS: '9.00', PAGE_VIEWS: '5500', IMPRESSIONS: '13000', CLICKS: '80' },
    { PLATFORM_TYPE_CODE: 'Desktop', PLATFORM_TYPE_NAME: 'Ordinateurs', ESTIMATED_EARNINGS: '4.60', PAGE_VIEWS: '1500', IMPRESSIONS: '4000', CLICKS: '20' },
  ],
  AD_UNIT_ID: [
    { AD_UNIT_ID: 'ca-pub-3699606544344200:4006069782', AD_UNIT_NAME: 'QC sous le jeu', ESTIMATED_EARNINGS: '6.00', IMPRESSIONS: '7000', CLICKS: '40' },
  ],
  AD_FORMAT_CODE: [
    { AD_FORMAT_CODE: 'ANCHOR', AD_FORMAT_NAME: 'Ancrage', ESTIMATED_EARNINGS: '5.00', IMPRESSIONS: '6000', CLICKS: '35' },
    { AD_FORMAT_CODE: 'ON_PAGE', AD_FORMAT_NAME: 'Sur la page', ESTIMATED_EARNINGS: '8.60', IMPRESSIONS: '11000', CLICKS: '65' },
  ],
};
const TYPES = { ESTIMATED_EARNINGS: 'METRIC_CURRENCY', ACTIVE_VIEW_VIEWABILITY: 'METRIC_RATIO' };

function reponse(statut, corps) {
  return { ok: statut >= 200 && statut < 300, status: statut, json: async () => corps };
}

function google(opts = {}) {
  const appels = [];
  const o = {
    renouvellement: RT,
    accesExpire: 3600,
    refuser: {}, // dimension -> statut
    refuserMetrique: null, // nom d'une mesure qui provoque un 400
    comptes: [{ name: A.COMPTE }],
    portee: A.PORTEE,
    sansRenouvellement: false,
    apiDesactivee: false,
    un401: false,
    ...opts,
  };
  let deja401 = false;
  const f = async (url, init = {}) => {
    const u = new URL(url);
    appels.push({ url, methode: init.method || 'GET', corps: init.body || '' });
    if (u.host === 'oauth2.googleapis.com' && u.pathname === '/token') {
      const b = new URLSearchParams(init.body);
      if (b.get('client_id') !== 'id-client' || b.get('client_secret') !== 'secret-client') return reponse(401, { error: 'invalid_client' });
      if (b.get('grant_type') === 'refresh_token') {
        if (b.get('refresh_token') !== o.renouvellement) return reponse(400, { error: 'invalid_grant' });
        return reponse(200, { access_token: 'at-' + appels.length, expires_in: o.accesExpire, token_type: 'Bearer' });
      }
      if (b.get('grant_type') === 'authorization_code') {
        if (b.get('redirect_uri') !== REDIRECTION) return reponse(400, { error: 'redirect_uri_mismatch' });
        if (b.get('code') !== 'bon-code') return reponse(400, { error: 'invalid_grant' });
        const r = { access_token: 'at-neuf', expires_in: 3599, scope: o.portee, token_type: 'Bearer' };
        if (!o.sansRenouvellement) r.refresh_token = 'rt-neuf-1234567890abcdefghijklmnop';
        return reponse(200, r);
      }
      return reponse(400, { error: 'unsupported_grant_type' });
    }
    if (u.host === 'oauth2.googleapis.com' && u.pathname === '/revoke') return reponse(200, {});
    assert.equal(u.host, 'adsense.googleapis.com');
    const auth = (init.headers || {}).Authorization || '';
    assert.match(auth, /^Bearer at-/);
    if (o.un401 && !deja401 && u.pathname.endsWith('reports:generate')) { deja401 = true; return reponse(401, { error: { message: 'expired' } }); }
    if (o.apiDesactivee) return reponse(403, { error: { code: 403, message: 'AdSense Management API has not been used in project 123 before or it is disabled.', status: 'PERMISSION_DENIED', details: [{ reason: 'SERVICE_DISABLED' }] } });
    if (u.pathname === '/v2/accounts') return reponse(200, { accounts: o.comptes });
    if (u.pathname === '/v2/' + A.COMPTE) return reponse(200, { name: A.COMPTE, timeZone: { id: 'Europe/Paris' } });
    if (u.pathname === '/v2/' + A.COMPTE + '/payments') {
      return reponse(200, { payments: [
        { name: A.COMPTE + '/payments/unpaid', amount: '13,60 €' },
        { name: A.COMPTE + '/payments/2026-11-21', date: { year: 2026, month: 11, day: 21 }, amount: '102,00 €' },
      ] });
    }
    if (u.pathname === '/v2/' + A.COMPTE + '/sites') return reponse(200, { sites: [{ name: 'x', domain: 'quiz-couple.com', state: 'READY', autoAdsEnabled: true }] });
    if (u.pathname === '/v2/' + A.COMPTE + '/alerts') {
      assert.equal(u.searchParams.get('languageCode'), 'fr');
      return reponse(200, { alerts: [{ name: 'a', severity: 'WARNING', type: 'ads-txt', message: 'Vérifiez votre <a href="x">fichier ads.txt</a>&nbsp;!' }] });
    }
    if (u.pathname === '/v2/' + A.COMPTE + '/reports:generate') {
      const dims = u.searchParams.getAll('dimensions');
      const mets = u.searchParams.getAll('metrics');
      if (o.refuser[dims[0]]) return reponse(o.refuser[dims[0]], { error: { message: 'Refus de la doublure' } });
      if (o.refuserMetrique && mets.includes(o.refuserMetrique)) return reponse(400, { error: { message: 'Invalid metric combination' } });
      const lignes = DONNEES[dims[0]] || [];
      const headers = [...dims.map((d) => ({ name: d, type: 'DIMENSION' })), ...mets.map((m) => ({ name: m, type: TYPES[m] || 'METRIC_TALLY', ...(m === 'ESTIMATED_EARNINGS' ? { currencyCode: 'EUR' } : {}) }))];
      const rows = lignes.map((l) => ({ cells: [...dims, ...mets].map((k) => ({ value: k === 'ACTIVE_VIEW_VIEWABILITY' ? '0.64' : (l[k] ?? '0') })) }));
      const totals = { cells: [...dims.map(() => ({})), ...mets.map((m) => ({ value: m === 'ACTIVE_VIEW_VIEWABILITY' ? '0.64' : String(lignes.reduce((s, l) => s + Number(l[m] || 0), 0)) }))] };
      return reponse(200, { headers, rows, totals, totalMatchedRows: String(lignes.length) });
    }
    return reponse(404, { error: { message: 'inconnu ' + u.pathname } });
  };
  return { f, appels, o };
}

function service(g, { jeton = RT, ids = true, maintenant } = {}) {
  const coffre = { jeton, ecrit: [], efface: 0 };
  const s = A.creerAdsense({
    fetch: g.f,
    identifiants: () => (ids ? { clientId: 'id-client', clientSecret: 'secret-client' } : {}),
    secretEtat: () => SECRET,
    redirection: REDIRECTION,
    lireJeton: async () => coffre.jeton,
    ecrireJeton: async (j) => { coffre.ecrit.push(j); coffre.jeton = j; },
    effacerJeton: async () => { coffre.efface++; coffre.jeton = null; },
    maintenant: maintenant || (() => Date.parse('2026-12-09T10:00:00Z')),
  });
  return { s, coffre };
}
const jetons = (g) => g.appels.filter((a) => a.url.startsWith('https://oauth2.googleapis.com/token')).length;

// ── L'étiquette de la connexion ──────────────────────────────────────────
test('une étiquette signée vaut un quart d\'heure, et seulement avec le bon secret', async () => {
  const t0 = Date.parse('2026-12-09T10:00:00Z');
  const e = await A.signerEtat(SECRET, t0);
  assert.match(e, /^[0-9a-f]+\.[0-9a-f]{16}\.[0-9a-f]{64}$/);
  assert.equal(await A.etatValide(SECRET, e, t0 + 60000), true);
  assert.equal(await A.etatValide(SECRET, e, t0 + A.ETAT_DUREE_MS - 1000), true);
  assert.equal(await A.etatValide(SECRET, e, t0 + A.ETAT_DUREE_MS + 1000), false, 'périmée');
  assert.equal(await A.etatValide('autre-secret', e, t0), false, 'autre secret');
  const touchee = e.slice(0, -1) + (e.endsWith('0') ? '1' : '0');
  assert.equal(await A.etatValide(SECRET, touchee, t0), false, 'signature touchée');
  for (const mauvais of ['', 'abc', null, undefined, 'x'.repeat(500), e + '.0']) assert.equal(await A.etatValide(SECRET, mauvais, t0), false);
  assert.notEqual(await A.signerEtat(SECRET, t0), e, 'un aléa différent à chaque fois');
});

test('l\'adresse de l\'accord demande la lecture seule, hors ligne, avec l\'adresse de retour exacte', () => {
  const u = new URL(A.urlAutorisation({ clientId: 'id-client', redirection: REDIRECTION, etat: 'e1' }));
  assert.equal(u.origin + u.pathname, 'https://accounts.google.com/o/oauth2/v2/auth');
  assert.equal(u.searchParams.get('client_id'), 'id-client');
  assert.equal(u.searchParams.get('redirect_uri'), REDIRECTION);
  assert.equal(u.searchParams.get('response_type'), 'code');
  assert.deepEqual(u.searchParams.get('scope').split(' '), ['https://www.googleapis.com/auth/adsense.readonly', 'https://www.googleapis.com/auth/analytics.readonly']);
  assert.equal(u.searchParams.get('access_type'), 'offline');
  assert.equal(u.searchParams.get('prompt'), 'consent');
  assert.equal(u.searchParams.get('state'), 'e1');
});

// ── Période, adresse du rapport, lecture ─────────────────────────────────
test('la période est ramenée à aujourd\'hui et à 2026, et refusée quand elle n\'a pas de sens', () => {
  assert.deepEqual(A.periode('2026-12-01', '2026-12-31', '2026-12-09'), { debut: '2026-12-01', fin: '2026-12-09' });
  assert.deepEqual(A.periode('2025-06-01', '2026-01-31', '2026-12-09'), { debut: '2026-01-01', fin: '2026-01-31' });
  assert.equal(A.periode('2027-01-01', '2027-01-31', '2026-12-09'), null, 'à venir');
  assert.equal(A.periode('2026-12-09', '2026-12-01', '2026-12-09'), null, 'à l\'envers');
  assert.equal(A.periode('2026-02-30', '2026-03-01', '2026-12-09'), null, 'date impossible');
  assert.equal(A.periode('2026-01-01', '2030-01-01', '2030-01-01'), null, 'plus de trois ans');
  assert.equal(A.periode('hier', '2026-12-09', '2026-12-09'), null);
});

test('l\'adresse d\'un rapport porte les dates, les dimensions et les mesures attendues', () => {
  const u = new URL(A.requeteRapport({ debut: '2026-10-01', fin: '2026-12-09', dimensions: ['COUNTRY_CODE', 'COUNTRY_NAME'], metriques: ['ESTIMATED_EARNINGS', 'PAGE_VIEWS'], tri: '-ESTIMATED_EARNINGS', limite: 60 }));
  assert.equal(u.pathname, '/v2/accounts/pub-3699606544344200/reports:generate');
  assert.equal(u.searchParams.get('dateRange'), 'CUSTOM');
  assert.deepEqual(['startDate.year', 'startDate.month', 'startDate.day', 'endDate.year', 'endDate.month', 'endDate.day'].map((k) => u.searchParams.get(k)), ['2026', '10', '1', '2026', '12', '9']);
  assert.deepEqual(u.searchParams.getAll('dimensions'), ['COUNTRY_CODE', 'COUNTRY_NAME']);
  assert.deepEqual(u.searchParams.getAll('metrics'), ['ESTIMATED_EARNINGS', 'PAGE_VIEWS']);
  assert.equal(u.searchParams.get('orderBy'), '-ESTIMATED_EARNINGS');
  assert.equal(u.searchParams.get('limit'), '60');
  assert.equal(u.searchParams.get('languageCode'), 'fr');
  const plus = A.requeteRapport({ debut: '2026-12-01', fin: '2026-12-09', dimensions: ['DATE'], metriques: ['CLICKS'], tri: '+DATE' });
  assert.match(plus, /orderBy=%2BDATE/, 'le + est encodé');
});

test('une réponse de rapport devient des lignes de nombres, avec la devise', () => {
  const r = A.lireRapport({
    headers: [{ name: 'DATE', type: 'DIMENSION' }, { name: 'ESTIMATED_EARNINGS', type: 'METRIC_CURRENCY', currencyCode: 'EUR' }, { name: 'CLICKS', type: 'METRIC_TALLY' }],
    rows: [{ cells: [{ value: '2026-12-05' }, { value: '3.10' }, { value: '30' }] }, { cells: [{ value: '2026-12-06' }, {}, { value: '7' }] }],
    totals: { cells: [{}, { value: '3.10' }, { value: '37' }] },
    totalMatchedRows: '2',
  });
  assert.equal(r.devise, 'EUR');
  assert.deepEqual(r.lignes, [{ DATE: '2026-12-05', ESTIMATED_EARNINGS: 3.1, CLICKS: 30 }, { DATE: '2026-12-06', ESTIMATED_EARNINGS: 0, CLICKS: 7 }]);
  assert.deepEqual(r.totaux, { DATE: '', ESTIMATED_EARNINGS: 3.1, CLICKS: 37 });
  assert.equal(r.totalLignes, 2);
  assert.deepEqual(A.lireRapport(null).lignes, []);
});

test('les taux se calculent sur les sommes, et une mesure absente reste vide', () => {
  const m = A.mesures({ ESTIMATED_EARNINGS: 13.6, PAGE_VIEWS: 7000, IMPRESSIONS: 17000, CLICKS: 100 });
  assert.equal(m.revenu, 13.6);
  assert.equal(m.rpmPages, 1.942857);
  assert.equal(m.rpmImpr, 0.8);
  assert.equal(m.ctr, 0.014286);
  assert.equal(m.ctrImpr, 0.005882);
  assert.equal(m.cpc, 0.136);
  const sansPages = A.mesures({ ESTIMATED_EARNINGS: 2, IMPRESSIONS: 1000, CLICKS: 0 });
  assert.equal(sansPages.pages, null);
  assert.equal(sansPages.rpmPages, null);
  assert.equal(sansPages.ctr, null);
  assert.equal(sansPages.cpc, null, 'pas de CPC sans clic');
  assert.equal(sansPages.rpmImpr, 2);
});

test('les pages se regroupent par chemin et par langue', () => {
  assert.deepEqual(A.cheminDePage('https://quiz-couple.com/test-de-couple/?resultat#x'), { chemin: '/test-de-couple/', interne: true });
  assert.deepEqual(A.cheminDePage('https://www.quiz-couple.com/ja/tsukiatte-nannichi'), { chemin: '/ja/tsukiatte-nannichi/', interne: true });
  assert.deepEqual(A.cheminDePage('https://quiz-couple.com/'), { chemin: '/', interne: true });
  assert.deepEqual(A.cheminDePage('https://quiz-couple.com/og/image.jpg'), { chemin: '/og/image.jpg', interne: true });
  assert.deepEqual(A.cheminDePage('https://quiz--couple-com.translate.goog/a/?b=1'), { chemin: 'quiz--couple-com.translate.goog/a/', interne: false });
  assert.equal(A.langueDeChemin('/es/test-de-pareja/', true), 'es');
  assert.equal(A.langueDeChemin('/test-de-couple/', true), 'fr');
  assert.equal(A.langueDeChemin('/', true), 'fr');
  assert.equal(A.langueDeChemin('/entre-nous/', true), 'fr', 'un dossier qui commence par en n\'est pas l\'anglais');
  assert.equal(A.langueDeChemin('x.translate.goog/a/', false), 'autre');
  const g = A.regrouperPages(DONNEES.PAGE_URL.map((l) => ({ PAGE_URL: l.PAGE_URL, ESTIMATED_EARNINGS: Number(l.ESTIMATED_EARNINGS), PAGE_VIEWS: Number(l.PAGE_VIEWS), IMPRESSIONS: Number(l.IMPRESSIONS), CLICKS: Number(l.CLICKS) })), 2);
  assert.equal(g.nbPages, 4);
  assert.deepEqual(g.pages.map((p) => p.chemin), ['/es/test-de-pareja/', '/test-de-couple/']);
  assert.equal(g.pages[1].revenu, 5, 'la page et son écran de résultat ensemble');
  assert.equal(g.pages[1].pages, 2000);
  assert.deepEqual(g.langues.map((l) => l.langue), ['es', 'fr', 'ja', 'autre']);
});

test('paiements, sites et alertes', () => {
  const p = A.lirePaiements({ payments: [
    { name: A.COMPTE + '/payments/2026-10-21', date: { year: 2026, month: 10, day: 21 }, amount: '80,00 €' },
    { name: A.COMPTE + '/payments/unpaid', amount: '13,60 €' },
    { name: A.COMPTE + '/payments/2026-11-21', amount: '102,00 €' },
  ] });
  assert.equal(p.solde, '13,60 €');
  assert.deepEqual(p.derniers, [{ jour: '2026-11-21', montant: '102,00 €' }, { jour: '2026-10-21', montant: '80,00 €' }]);
  assert.deepEqual(A.lirePaiements({}), { solde: null, derniers: [] });
  assert.deepEqual(A.lireSites({ sites: [{ domain: 'quiz-couple.com', state: 'READY', autoAdsEnabled: true }] }), [{ domaine: 'quiz-couple.com', etat: 'READY', annoncesAuto: true }]);
  assert.equal(A.texteSansBalises('Vérifiez <b>ads.txt</b>&nbsp;&amp; <br/>le reste &lt;ici&gt;'), 'Vérifiez ads.txt & le reste <ici>');
  assert.equal(A.texteSansBalises('Revenus menacés : des <a href="#">problèmes de fichier ads.txt</a>.'), 'Revenus menacés : des problèmes de fichier ads.txt.');
});

test('les erreurs de Google sont rangées par ce qu\'on peut y faire', () => {
  assert.equal(A.erreurGoogle(403, { error: { message: 'AdSense Management API has not been used in project 1 before or it is disabled.' } }).code, 'api_desactivee');
  assert.equal(A.erreurGoogle(403, { error: { message: 'The caller does not have permission' } }).code, 'refuse');
  assert.equal(A.erreurGoogle(429, {}).code, 'quota');
  const e = A.erreurGoogle(500, null);
  assert.equal(e.code, 'google');
  assert.equal(e.http, 500);
});

// ── Le service, contre la doublure ───────────────────────────────────────
test('l\'état dit ce qu\'il manque', async () => {
  assert.deepEqual(await service(google(), { ids: false }).s.etat(), { configure: false, connecte: false, compte: 'pub-3699606544344200' });
  assert.deepEqual(await service(google(), { jeton: null }).s.etat(), { configure: true, connecte: false, compte: 'pub-3699606544344200' });
  assert.deepEqual(await service(google()).s.etat(), { configure: true, connecte: true, compte: 'pub-3699606544344200' });
});

test('sans identifiants, pas de lien de connexion ni de rapport', async () => {
  const { s } = service(google(), { ids: false });
  await assert.rejects(s.urlConnexion(), (e) => e.code === 'non_configure' && e.statut === 503);
  await assert.rejects(s.rapport('2026-12-01', '2026-12-09'), (e) => e.code === 'non_configure');
  await assert.rejects(s.quotidien('2026-12-01', '2026-12-09'), (e) => e.code === 'non_configure');
});

test('la connexion complète range le jeton de renouvellement', async () => {
  const g = google();
  const { s, coffre } = service(g, { jeton: null });
  await assert.rejects(s.rapport('2026-12-01', '2026-12-09'), (e) => e.code === 'non_connecte' && e.statut === 409);
  const { url } = await s.urlConnexion();
  const etat = new URL(url).searchParams.get('state');
  assert.equal(new URL(url).searchParams.get('redirect_uri'), REDIRECTION);
  assert.equal(await s.rappel(new URLSearchParams({ state: etat, code: 'bon-code', scope: A.PORTEE })), 'ok');
  assert.deepEqual(coffre.ecrit, ['rt-neuf-1234567890abcdefghijklmnop']);
  // Le jeton d'accès de l'échange sert tout de suite : aucun renouvellement.
  const avant = jetons(g);
  const q = await s.quotidien('2026-12-01', '2026-12-31');
  assert.equal(jetons(g), avant);
  assert.equal(q.fin, '2026-12-09', 'ramenée à aujourd\'hui');
  assert.equal(q.devise, 'EUR');
  assert.equal(q.fuseau, 'Europe/Paris');
  assert.deepEqual(q.jours.map((j) => [j.jour, j.revenu, j.pages]), [['2026-12-05', 3.1, 2000], ['2026-12-06', 10.5, 5000]]);
});

test('le retour de Google refuse ce qui ne va pas', async () => {
  const t = Date.parse('2026-12-09T10:00:00Z');
  const etat = await A.signerEtat(SECRET, t);
  const cas = [
    [{}, { state: 'faux', code: 'bon-code' }, 'etat'],
    [{}, { state: etat, error: 'access_denied' }, 'refus'],
    [{}, { state: etat, error: 'server_error' }, 'google'],
    [{}, { state: etat }, 'code'],
    [{}, { state: etat, code: 'mauvais-code' }, 'echange'],
    [{ portee: 'openid' }, { state: etat, code: 'bon-code' }, 'portee'],
    [{ sansRenouvellement: true }, { state: etat, code: 'bon-code' }, 'sans_renouvellement'],
    [{ comptes: [{ name: 'accounts/pub-0000000000000000' }] }, { state: etat, code: 'bon-code' }, 'compte'],
    [{ apiDesactivee: true }, { state: etat, code: 'bon-code' }, 'api'],
  ];
  for (const [opts, params, attendu] of cas) {
    const { s, coffre } = service(google(opts), { jeton: null });
    assert.equal(await s.rappel(new URLSearchParams(params)), attendu, attendu);
    assert.deepEqual(coffre.ecrit, [], 'rien de rangé : ' + attendu);
  }
  // Une étiquette périmée.
  const { s } = service(google(), { jeton: null, maintenant: () => t + A.ETAT_DUREE_MS + 5000 });
  assert.equal(await s.rappel(new URLSearchParams({ state: etat, code: 'bon-code' })), 'etat');
  // Sans identifiants.
  assert.equal(await service(google(), { ids: false }).s.rappel(new URLSearchParams({ state: etat, code: 'bon-code' })), 'config');
});

test('un seul renouvellement pour les neuf lectures d\'un rapport, puis le jeton est gardé', async () => {
  const g = google();
  const { s } = service(g);
  const r = await s.rapport('2026-12-01', '2026-12-31');
  assert.equal(jetons(g), 1);
  await s.rapport('2026-11-01', '2026-11-30');
  assert.equal(jetons(g), 1, 'le jeton d\'accès est gardé');
  assert.deepEqual(r.erreurs, {});
  assert.equal(r.devise, 'EUR');
  assert.equal(r.debut, '2026-12-01');
  assert.equal(r.fin, '2026-12-09');
  // Les totaux : ceux de Google, et les taux recalculés.
  assert.equal(r.totaux.revenu, 13.6);
  assert.equal(r.totaux.pages, 7000);
  assert.equal(r.totaux.impressions, 17000);
  assert.equal(r.totaux.clics, 100);
  assert.equal(r.totaux.rpmPages, 1.942857);
  assert.equal(r.totaux.rpmImpr, 0.8);
  assert.equal(r.totaux.demandes, 20000);
  assert.equal(r.totaux.couverture, 0.92);
  assert.equal(r.totaux.visibilite, 0.64);
  assert.equal(r.totaux.jours, 9);
  assert.equal(r.jours.length, 2);
  assert.deepEqual(r.pays.map((p) => [p.code, p.nom, p.revenu, p.rpmPages]), [['FR', 'France', 8, 2], ['ES', 'Espagne', 5.6, 1.866667]]);
  assert.deepEqual(r.pages.map((p) => p.chemin), ['/es/test-de-pareja/', '/test-de-couple/', '/ja/tsukiatte-nannichi/', 'quiz--couple-com.translate.goog/test-de-couple/']);
  assert.equal(r.pagesLues, 5);
  assert.equal(r.pagesTotal, 5);
  assert.deepEqual(r.langues.map((l) => l.langue), ['es', 'fr', 'ja', 'autre']);
  assert.deepEqual(r.appareils.map((a) => a.nom), ['Appareils mobiles', 'Ordinateurs']);
  assert.equal(r.blocs[0].nom, 'QC sous le jeu');
  assert.equal(r.blocs[0].pages, null, 'pas de pages vues par bloc');
  assert.deepEqual(r.formats.map((f) => f.code), ['ANCHOR', 'ON_PAGE']);
  assert.deepEqual(r.paiements, { solde: '13,60 €', derniers: [{ jour: '2026-11-21', montant: '102,00 €' }] });
  assert.deepEqual(r.sites, [{ domaine: 'quiz-couple.com', etat: 'READY', annoncesAuto: true }]);
  assert.deepEqual(r.alertes, [{ gravite: 'WARNING', type: 'ads-txt', message: 'Vérifiez votre fichier ads.txt !' }]);
  // Ni jeton ni secret dans la sortie.
  const texte = JSON.stringify(r);
  for (const s2 of [RT, 'secret-client', 'at-']) assert.equal(texte.includes(s2), false, s2);
});

test('une lecture qui échoue laisse les autres, et une mesure refusée se retire', async () => {
  const g = google({ refuser: { AD_UNIT_ID: 500, COUNTRY_CODE: 403 }, refuserMetrique: 'ACTIVE_VIEW_VIEWABILITY' });
  const { s } = service(g);
  const r = await s.rapport('2026-12-01', '2026-12-09');
  assert.equal(r.erreurs.blocs.code, 'google');
  assert.equal(r.erreurs.pays.code, 'refuse');
  assert.equal(r.blocs.length, 0);
  assert.equal(r.pays.length, 0);
  assert.equal(r.totaux.revenu, 13.6, 'les jours, sans la visibilité');
  assert.equal(r.totaux.visibilite, null);
  assert.equal(r.totaux.demandes, null);
  assert.equal(r.formats.length, 2);
});

test('un accès retiré chez Google demande de reconnecter', async () => {
  const { s } = service(google({ renouvellement: 'un-autre' }));
  await assert.rejects(s.rapport('2026-12-01', '2026-12-09'), (e) => e.code === 'reconnecter' && e.statut === 409);
  await assert.rejects(s.quotidien('2026-12-01', '2026-12-09'), (e) => e.code === 'reconnecter');
});

test('l\'API désactivée est dite clairement', async () => {
  const { s } = service(google({ apiDesactivee: true }));
  await assert.rejects(s.rapport('2026-12-01', '2026-12-09'), (e) => e.code === 'api_desactivee');
});

test('un 401 de Google refait le jeton d\'accès une fois', async () => {
  const g = google({ un401: true });
  const { s } = service(g);
  const q = await s.quotidien('2026-12-01', '2026-12-09');
  assert.equal(q.jours.length, 2);
  assert.equal(jetons(g), 2);
});

test('un jeton d\'accès expiré est renouvelé', async () => {
  let t = Date.parse('2026-12-09T10:00:00Z');
  const g = google({ accesExpire: 120 });
  const { s } = service(g, { maintenant: () => t });
  await s.quotidien('2026-12-01', '2026-12-09');
  assert.equal(jetons(g), 1);
  t += 61000; // il reste moins d'une minute
  await s.quotidien('2026-12-01', '2026-12-09');
  assert.equal(jetons(g), 2);
});

test('une période absurde est refusée sans rien demander de plus', async () => {
  const { s } = service(google());
  await assert.rejects(s.rapport('2027-03-01', '2027-03-31'), (e) => e.code === 'periode' && e.statut === 400);
  await assert.rejects(s.quotidien('2026-12-09', '2026-12-01'), (e) => e.code === 'periode');
});

test('se déconnecter révoque chez Google et efface le jeton', async () => {
  const g = google();
  const { s, coffre } = service(g);
  await s.quotidien('2026-12-01', '2026-12-09');
  assert.deepEqual(await s.deconnecter(), { ok: true });
  assert.equal(coffre.efface, 1);
  const rev = g.appels.find((a) => a.url.startsWith('https://oauth2.googleapis.com/revoke'));
  assert.ok(rev, 'révoqué');
  assert.equal(new URL(rev.url).searchParams.get('token'), RT);
  await assert.rejects(s.quotidien('2026-12-01', '2026-12-09'), (e) => e.code === 'non_connecte');
});

// ── L'analyse jour par jour (lue par la clé de service) ─────────────────
test('l\'analyse croise le jour avec neuf dimensions, en un seul renouvellement', async () => {
  const g = google();
  const { s } = service(g);
  const r = await s.analyse('2026-12-05', '2026-12-09');
  assert.equal(jetons(g), 1);
  assert.deepEqual(Object.keys(r.tableaux).sort(), ['acheteurs', 'appareils', 'blocs', 'ciblage', 'encheres', 'formats', 'jours', 'pays', 'servies']);
  assert.deepEqual(r.erreurs, {});
  assert.equal(r.devise, 'EUR');
  assert.equal(r.tableaux.jours.length, 2);
  assert.equal(r.tableaux.jours[1].ESTIMATED_EARNINGS, 10.5);
  const rapports = g.appels.filter((a) => a.url.includes('reports:generate')).map((a) => new URL(a.url).searchParams);
  const croises = rapports.map((p) => p.getAll('dimensions').join('+')).sort();
  assert.deepEqual(croises, ['DATE', 'DATE+AD_FORMAT_NAME', 'DATE+AD_UNIT_NAME', 'DATE+BID_TYPE_NAME', 'DATE+BUY_SIDE_NAME', 'DATE+COUNTRY_CODE', 'DATE+PLATFORM_TYPE_NAME', 'DATE+SERVED_AD_TYPE_NAME', 'DATE+TARGETING_TYPE_NAME']);
  for (const p of rapports) assert.equal(p.get('orderBy'), '+DATE');
});

test('l\'analyse retombe sur moins de mesures quand Google refuse une combinaison', async () => {
  const g = google({ refuserMetrique: 'ACTIVE_VIEW_MEASURABILITY' });
  const { s } = service(g);
  const r = await s.analyse('2026-12-05', '2026-12-09');
  assert.deepEqual(r.erreurs, {});
  assert.equal(r.tableaux.jours[0].AD_REQUESTS, 6000);
  assert.equal(Object.prototype.hasOwnProperty.call(r.tableaux.jours[0], 'ACTIVE_VIEW_MEASURABILITY'), false);
});
