// Tests de la lecture de Google Analytics (GA4) pour la page Trafic de
// l'admin, avec une doublure de l'API Google Analytics Data. Lancer depuis la
// racine du dépôt :
//   node --test supabase/functions/_shared/adsense/test/*.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import * as A from '../adsense.mjs';
import * as G from '../analytics.mjs';

function reponse(statut, corps) {
  return { ok: statut >= 200 && statut < 300, status: statut, json: async () => corps };
}
const ligne = (d, m) => ({ dimensionValues: d.map((value) => ({ value })), metricValues: m.map((value) => ({ value: String(value) })) });

// Ce que répondrait Google pour chaque demande, d'après ses dimensions.
function reponseGA(corps, opts) {
  const d = (corps.dimensions || []).map((x) => x.name);
  const m = (corps.metrics || []).map((x) => x.name);
  const tete = (noms) => noms.map((name) => ({ name }));
  if (!d.length && corps.dateRanges && corps.dateRanges.length === 2) {
    const rows = [ligne(['periode'], [154.5, 1200, 980, 0.62])];
    if (!opts.sansAvant) rows.push(ligne(['avant'], [140.25, 1100, 900, 0.6]));
    return { dimensionHeaders: tete(['dateRange']), metricHeaders: tete(m), rows, rowCount: rows.length, metadata: { timeZone: 'Europe/Paris' } };
  }
  if (d[0] === 'countryId' && corps.dateRanges) {
    return { dimensionHeaders: tete(d), metricHeaders: tete(m), rows: [
      ligne(['FR', 'France'], [700, 860, 160.2]),
      ligne(['ES', 'Spain'], [180, 220, 120]),
      ligne(['(not set)', '(not set)'], [5, 5, 30]),
      ligne(['IT', 'Italy'], [0, 0, 0]),
    ], rowCount: 4, metadata: { timeZone: 'Europe/Paris' } };
  }
  if (d[0] === 'city' && corps.dateRanges) {
    return { dimensionHeaders: tete(d), metricHeaders: tete(m), rows: [
      ligne(['Paris', 'FR'], [120]), ligne(['(not set)', 'FR'], [90]), ligne(['Madrid', 'ES'], [40]),
    ], rowCount: 3 };
  }
  if (d[0] === 'minutesAgo') {
    if (opts.personne) return { dimensionHeaders: tete(d), metricHeaders: tete(m), rowCount: 0 };
    const rows = [ligne(['00'], [4]), ligne(['01'], [6]), ligne(['29'], [2]), ligne(['45'], [9])];
    const r = { dimensionHeaders: tete(d), metricHeaders: tete(m), rows, rowCount: rows.length };
    if (!opts.sansTotal) r.totals = [ligne(['RESERVED_TOTAL'], [11])];
    return r;
  }
  if (d[0] === 'countryId') {
    if (opts.personne) return { dimensionHeaders: tete(d), metricHeaders: tete(m), rowCount: 0 };
    return { dimensionHeaders: tete(d), metricHeaders: tete(m), rows: [ligne(['FR', 'France'], [8]), ligne(['BE', 'Belgium'], [3])], rowCount: 2 };
  }
  if (d[0] === 'city') {
    return { dimensionHeaders: tete(d), metricHeaders: tete(m), rows: [ligne(['Lyon', 'FR'], [3]), ligne(['(not set)', 'BE'], [3])], rowCount: 2 };
  }
  return null;
}

function doublure(opts = {}) {
  const appels = [];
  const appelGoogle = async (url, init = {}) => {
    appels.push({ url, init });
    const u = new URL(url);
    assert.equal(u.origin, 'https://analyticsdata.googleapis.com');
    assert.equal(init.method, 'POST');
    if (opts.statut) return reponse(opts.statut, opts.erreur || { error: { message: 'non' } });
    const corps = JSON.parse(init.body);
    if (opts.refuserVilles && (corps.dimensions || [])[0] && corps.dimensions[0].name === 'city') {
      return reponse(400, { error: { code: 400, message: 'Field city is not a valid dimension', status: 'INVALID_ARGUMENT' } });
    }
    const r = reponseGA(corps, opts);
    return r ? reponse(200, r) : reponse(400, { error: { message: 'inattendu' } });
  };
  return { g: G.creerAnalytics({ appelGoogle, maintenant: () => Date.parse('2026-12-09T18:30:00Z') }), appels };
}

test('les périodes de la page Trafic, et la période d\'avant de même longueur', () => {
  assert.deepEqual(G.plages(1), {
    periode: { startDate: 'today', endDate: 'today', name: 'periode' },
    avant: { startDate: 'yesterday', endDate: 'yesterday', name: 'avant' },
  });
  assert.deepEqual(G.plages(7), {
    periode: { startDate: '6daysAgo', endDate: 'today', name: 'periode' },
    avant: { startDate: '13daysAgo', endDate: '7daysAgo', name: 'avant' },
  });
  assert.deepEqual(G.plages(365).avant, { startDate: '729daysAgo', endDate: '365daysAgo', name: 'avant' });
  for (const n of [0, -1, 1.5, 401, 'x', null]) assert.equal(G.joursValides(n), null);
  assert.equal(G.joursValides(30), 30);
});

test('les demandes ne lisent que la propriété de Quiz Couple, et seulement ce dont la page a besoin', async () => {
  const { g, appels } = doublure();
  await g.trafic(7);
  assert.equal(appels.length, 3);
  for (const a of appels) assert.equal(a.url, 'https://analyticsdata.googleapis.com/v1beta/properties/525651350:runReport');
  const corps = appels.map((a) => JSON.parse(a.init.body));
  const noms = corps.map((c) => (c.dimensions || []).map((x) => x.name).join(',') + '|' + c.metrics.map((x) => x.name).join(','));
  assert.deepEqual(noms.sort(), [
    '|averageSessionDuration,sessions,activeUsers,engagementRate',
    'city,countryId|activeUsers',
    'countryId,country|activeUsers,sessions,averageSessionDuration',
  ].sort());
  const { g: d, appels: a2 } = doublure();
  await d.direct();
  assert.equal(a2.length, 3);
  for (const a of a2) assert.equal(a.url, 'https://analyticsdata.googleapis.com/v1beta/properties/525651350:runRealtimeReport');
  for (const a of a2) assert.equal(JSON.parse(a.init.body).dateRanges, undefined, 'le direct ne prend pas de dates');
});

test('la durée moyenne, la période d\'avant, les pays et les villes', async () => {
  const { g } = doublure();
  const r = await g.trafic(7);
  assert.equal(r.propriete, '525651350');
  assert.equal(r.fuseau, 'Europe/Paris');
  assert.deepEqual(r.totaux, { duree: 154.5, sessions: 1200, visiteurs: 980, engagement: 0.62 });
  assert.deepEqual(r.avant, { duree: 140.25, sessions: 1100, visiteurs: 900, engagement: 0.6 });
  assert.deepEqual(r.pays.map((p) => p.code), ['FR', 'ES', ''], 'le pays inconnu reste compté, une ligne à zéro sort');
  assert.equal(r.pays[2].nom, '');
  assert.deepEqual(r.pays[0], { code: 'FR', nom: 'France', visiteurs: 700, sessions: 860, duree: 160.2 });
  assert.deepEqual(r.villes, [{ nom: 'Paris', pays: 'FR', visiteurs: 120 }, { nom: 'Madrid', pays: 'ES', visiteurs: 40 }], 'une ville inconnue sort de la liste');
  assert.deepEqual(r.erreurs, {});
  const sans = await doublure({ sansAvant: true }).g.trafic(1);
  assert.equal(sans.avant, null, 'pas de période d\'avant sans session');
});

test('le direct : minute par minute, le total de Google, puis la somme des pays sans lui', async () => {
  const r = await doublure().g.direct();
  assert.equal(r.total, 11);
  assert.equal(r.minutes.length, 30);
  assert.equal(r.minutes[29], 4, 'la minute en cours est la dernière');
  assert.equal(r.minutes[28], 6);
  assert.equal(r.minutes[0], 2, 'il y a 29 minutes est la première');
  assert.equal(r.minutes.reduce((s, x) => s + x, 0), 12, 'une minute hors des 30 est ignorée');
  assert.deepEqual(r.pays.map((p) => [p.code, p.visiteurs]), [['FR', 8], ['BE', 3]]);
  assert.deepEqual(r.villes, [{ nom: 'Lyon', pays: 'FR', visiteurs: 3 }]);
  assert.equal(r.lu, '2026-12-09T18:30:00.000Z');
  assert.equal((await doublure({ sansTotal: true }).g.direct()).total, 11, 'somme des pays');
  const vide = await doublure({ personne: true }).g.direct();
  assert.equal(vide.total, 0);
  assert.deepEqual(vide.pays, []);
  assert.equal(vide.minutes.every((x) => x === 0), true);
});

test('une lecture qui échoue laisse les autres', async () => {
  const r = await doublure({ refuserVilles: true }).g.trafic(30);
  assert.deepEqual(r.villes, []);
  assert.equal(r.erreurs.villes.code, 'google');
  assert.equal(r.totaux.duree, 154.5);
});

test('les erreurs de Google Analytics sont rangées par ce qu\'on peut y faire', async () => {
  const portee = { error: { code: 403, message: 'Request had insufficient authentication scopes.', status: 'PERMISSION_DENIED', details: [{ '@type': 'type.googleapis.com/google.rpc.ErrorInfo', reason: 'ACCESS_TOKEN_SCOPE_INSUFFICIENT' }] } };
  const api = { error: { code: 403, message: 'Google Analytics Data API has not been used in project 123 before or it is disabled.', status: 'PERMISSION_DENIED', details: [{ reason: 'SERVICE_DISABLED' }] } };
  const prop = { error: { code: 403, message: 'User does not have sufficient permissions for this property.', status: 'PERMISSION_DENIED' } };
  assert.equal(G.erreurAnalytics(403, portee).code, 'ga_portee');
  assert.equal(G.erreurAnalytics(403, api).code, 'ga_api');
  assert.equal(G.erreurAnalytics(403, prop).code, 'ga_propriete');
  assert.equal(G.erreurAnalytics(429, {}).code, 'quota');
  assert.equal(G.erreurAnalytics(500, null).code, 'google');
  assert.doesNotMatch(G.erreurAnalytics(403, api).message, /123/, 'le numéro du projet ne sort pas');
  // Toutes les lectures échouent de la même façon : une seule erreur.
  await assert.rejects(doublure({ statut: 403, erreur: portee }).g.trafic(7), (e) => e instanceof A.ErreurAdsense && e.code === 'ga_portee');
  await assert.rejects(doublure({ statut: 403, erreur: prop }).g.direct(), (e) => e.code === 'ga_propriete');
  await assert.rejects(doublure().g.trafic(0), (e) => e.code === 'periode');
});

test('pas connecté : l\'erreur de la connexion remonte telle quelle', async () => {
  const s = A.creerAdsense({
    fetch: async () => reponse(500, {}),
    identifiants: () => ({ clientId: 'id-client', clientSecret: 'secret-client' }),
    secretEtat: () => 'secret',
    redirection: 'https://projet.supabase.co/functions/v1/admin-adsense',
    lireJeton: async () => null,
    ecrireJeton: async () => {},
    effacerJeton: async () => {},
  });
  const g = G.creerAnalytics({ appelGoogle: s.appelGoogle });
  await assert.rejects(g.trafic(7), (e) => e.code === 'non_connecte');
  await assert.rejects(g.direct(), (e) => e.code === 'non_connecte');
});

test('appelGoogle ajoute le jeton et le renouvelle une fois après un 401', async () => {
  const vus = [];
  let premier = true;
  const s = A.creerAdsense({
    fetch: async (url, init = {}) => {
      if (url === 'https://oauth2.googleapis.com/token') return reponse(200, { access_token: 'at-' + vus.length, expires_in: 3600 });
      vus.push((init.headers || {}).Authorization);
      if (premier) { premier = false; return reponse(401, {}); }
      return reponse(200, { rows: [] });
    },
    identifiants: () => ({ clientId: 'id-client', clientSecret: 'secret-client' }),
    secretEtat: () => 'secret',
    redirection: 'https://projet.supabase.co/functions/v1/admin-adsense',
    lireJeton: async () => 'rt-1234567890abcdefghijklmnop',
    ecrireJeton: async () => {},
    effacerJeton: async () => {},
  });
  const r = await s.appelGoogle('https://analyticsdata.googleapis.com/v1beta/properties/525651350:runRealtimeReport', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' });
  assert.equal(r.status, 200);
  assert.equal(vus.length, 2);
  assert.match(vus[0], /^Bearer at-/);
  assert.notEqual(vus[0], vus[1], 'un nouveau jeton après le 401');
});
