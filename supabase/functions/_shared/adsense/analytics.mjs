// Google Analytics (GA4) dans la page Trafic de l'admin (9 décembre 2026).
//
// Thomas : « ne fait pas d'onglet analytics, utilise la page "Trafic" de
// l'admin pour mettre les trucs principaux dedans, durée de session moyenne,
// et une carte du monde 3D avec le trafic géographique, et genre je veux
// pouvoir cliquer sur "Direct" pour voir ou se situe les gens actuellement
// sur quiz couple dans le monde », puis « En vrai je demande pas à récupérer
// beaucoup de datas de GA4, seulement celles que tu juges pertinentes ».
//
// Ce qu'on lit, et rien d'autre :
// - sur la période de la page Trafic : la durée moyenne d'une session, les
//   sessions et les visiteurs, avec la période d'avant pour l'écart ; les
//   visiteurs par pays (le globe) et les quinze premières villes ;
// - en direct (les 30 dernières minutes) : les visiteurs minute par minute,
//   par pays et par ville.
// Notre propre mesure (page_views) reste celle des visites et des pages
// vues : Google Analytics ne voit que les visiteurs qui ont accepté ses
// cookies, ses chiffres sont plus bas. Il donne ce qu'elle n'a pas : la
// durée des sessions et le pays.
//
// La connexion est celle de l'onglet AdSense : le même client OAuth, le même
// accord (la portée analytics.readonly est demandée avec adsense.readonly),
// le même jeton de renouvellement. creerAdsense rend appelGoogle, qui ajoute
// le jeton d'accès et réessaie une fois quand il a expiré.
//
// Lu à la source le 9 décembre 2026 :
// - https://developers.google.com/analytics/devguides/reporting/data/v1/rest/v1beta/properties/runReport
//   (POST .../v1beta/properties/{id}:runReport ; dateRanges, dont le format
//   NdaysAgo, yesterday ou today, dans le fuseau de la propriété ; limit ;
//   metricAggregations ; portée analytics.readonly) ;
// - .../rest/v1beta/properties/runRealtimeReport : « from the present moment
//   to 30 minutes ago » pour une propriété standard ; réponse
//   dimensionHeaders, metricHeaders, rows, totals, rowCount ;
// - .../devguides/reporting/data/v1/realtime-api-schema (en direct : city,
//   country, countryId, minutesAgo ; activeUsers) et .../api-schema (countryId,
//   country, city ; activeUsers, sessions, averageSessionDuration en
//   secondes, engagementRate en fraction) ;
// - .../devguides/reporting/data/v1/quotas : pour une propriété standard,
//   200 000 jetons par jour, 40 000 par heure, 14 000 par projet et par
//   heure, 10 demandes à la fois, et les mêmes plafonds à part pour le
//   direct ; « most requests will charge 10 or fewer tokens ». Une lecture
//   de la page Trafic fait trois demandes, le direct trois par minute tant
//   qu'on le regarde : on reste très loin des plafonds.
import { ErreurAdsense } from './adsense.mjs';

export const PROPRIETE = 'properties/525651350';
export const PROPRIETE_COURTE = '525651350';
const API = 'https://analyticsdata.googleapis.com/v1beta/';
export const JOURS_MAX = 400;
// Les valeurs que Google rend quand il ne sait pas.
const INCONNU = new Set(['', '(not set)', '(other)', 'RESERVED_TOTAL']);

function nombre(v) {
  if (v === null || v === undefined || v === '') return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
}
function dims(...noms) { return noms.map((name) => ({ name })); }
function mets(...noms) { return noms.map((name) => ({ name })); }
const PAR_VISITEURS = [{ metric: { metricName: 'activeUsers' }, desc: true }];

// Un jour compté depuis aujourd'hui, dans le fuseau de la propriété.
export function jourRelatif(n) {
  return n <= 0 ? 'today' : n === 1 ? 'yesterday' : n + 'daysAgo';
}
export function joursValides(jours) {
  const n = Number(jours);
  return Number.isInteger(n) && n >= 1 && n <= JOURS_MAX ? n : null;
}
// La période de la page Trafic (« Aujourd'hui », 7, 30, 90 jours, un an :
// les n derniers jours, aujourd'hui compris) et celle d'avant, de même
// longueur. Aujourd'hui se compare donc à hier.
export function plages(jours) {
  const n = joursValides(jours) || 1;
  return {
    periode: { startDate: jourRelatif(n - 1), endDate: 'today', name: 'periode' },
    avant: { startDate: jourRelatif(2 * n - 1), endDate: jourRelatif(n), name: 'avant' },
  };
}

export function requetesTrafic(jours) {
  const p = plages(jours);
  return {
    totaux: { dateRanges: [p.periode, p.avant], metrics: mets('averageSessionDuration', 'sessions', 'activeUsers', 'engagementRate') },
    pays: { dateRanges: [p.periode], dimensions: dims('countryId', 'country'), metrics: mets('activeUsers', 'sessions', 'averageSessionDuration'), orderBys: PAR_VISITEURS, limit: 250 },
    villes: { dateRanges: [p.periode], dimensions: dims('city', 'countryId'), metrics: mets('activeUsers'), orderBys: PAR_VISITEURS, limit: 20 },
  };
}
export function requetesDirect() {
  return {
    minutes: { dimensions: dims('minutesAgo'), metrics: mets('activeUsers'), metricAggregations: ['TOTAL'], limit: 30 },
    pays: { dimensions: dims('countryId', 'country'), metrics: mets('activeUsers'), orderBys: PAR_VISITEURS, limit: 250 },
    villes: { dimensions: dims('city', 'countryId'), metrics: mets('activeUsers'), orderBys: PAR_VISITEURS, limit: 25 },
  };
}

// Une réponse de rapport (classique ou en direct) en lignes nommées.
export function lireGA(json) {
  const j = json || {};
  const nomsD = (Array.isArray(j.dimensionHeaders) ? j.dimensionHeaders : []).map((h) => String((h && h.name) || ''));
  const nomsM = (Array.isArray(j.metricHeaders) ? j.metricHeaders : []).map((h) => String((h && h.name) || ''));
  const ligne = (r) => {
    const o = { d: {}, m: {} };
    (r && Array.isArray(r.dimensionValues) ? r.dimensionValues : []).forEach((v, i) => {
      if (nomsD[i]) o.d[nomsD[i]] = String((v && v.value) ?? '');
    });
    (r && Array.isArray(r.metricValues) ? r.metricValues : []).forEach((v, i) => {
      if (nomsM[i]) o.m[nomsM[i]] = nombre(v && v.value);
    });
    return o;
  };
  const lignes = (Array.isArray(j.rows) ? j.rows : []).map(ligne);
  const totaux = Array.isArray(j.totals) && j.totals[0] ? ligne(j.totals[0]).m : null;
  const fuseau = j.metadata && typeof j.metadata.timeZone === 'string' ? j.metadata.timeZone : null;
  return { lignes, totaux, fuseau, total: Number(j.rowCount) || lignes.length };
}

export function codePays(v) {
  const s = String(v || '').trim().toUpperCase();
  return /^[A-Z]{2}$/.test(s) && !INCONNU.has(String(v || '').trim()) ? s : '';
}
function nomConnu(v) {
  const s = String(v || '').trim();
  return INCONNU.has(s) ? '' : s.slice(0, 80);
}

// Les mesures d'une ligne de totaux.
function resume(m) {
  if (!m) return null;
  return {
    duree: m.averageSessionDuration ?? null,
    sessions: m.sessions ?? null,
    visiteurs: m.activeUsers ?? null,
    engagement: m.engagementRate ?? null,
  };
}
// Avec deux périodes, chaque ligne porte la dimension dateRange (le nom
// donné à la période). Une période sans aucune session n'a pas de ligne.
export function lireTotaux(r) {
  const sortie = { totaux: null, avant: null };
  if (!r) return sortie;
  r.lignes.forEach((l, i) => {
    const nom = l.d.dateRange || (i === 0 ? 'periode' : '');
    if (nom === 'periode') sortie.totaux = resume(l.m);
    else if (nom === 'avant') sortie.avant = resume(l.m);
  });
  return sortie;
}
export function lirePays(r) {
  if (!r) return [];
  return r.lignes.map((l) => ({
    code: codePays(l.d.countryId),
    nom: nomConnu(l.d.country),
    visiteurs: l.m.activeUsers ?? 0,
    sessions: l.m.sessions ?? null,
    duree: l.m.averageSessionDuration ?? null,
  })).filter((p) => p.visiteurs > 0);
}
// Une ville que Google ne sait pas nommer n'est pas un lieu : elle sort de
// la liste (ses visiteurs restent comptés dans leur pays).
export function lireVilles(r, max) {
  if (!r) return [];
  return r.lignes
    .map((l) => ({ nom: nomConnu(l.d.city), pays: codePays(l.d.countryId), visiteurs: l.m.activeUsers ?? 0 }))
    .filter((v) => v.nom && v.visiteurs > 0)
    .slice(0, max);
}
// Les 30 dernières minutes, de la plus ancienne (il y a 29 minutes) à la
// minute en cours.
export function lireMinutes(r) {
  const minutes = new Array(30).fill(0);
  if (!r) return minutes;
  r.lignes.forEach((l) => {
    const m = parseInt(l.d.minutesAgo, 10);
    if (Number.isInteger(m) && m >= 0 && m < 30) minutes[29 - m] = l.m.activeUsers ?? 0;
  });
  return minutes;
}

// Une erreur de l'API Google Analytics Data, rangée par ce qu'on peut y faire.
export function erreurAnalytics(statut, j) {
  const e = (j && j.error) || {};
  const message = String(e.message || ('HTTP ' + statut)).slice(0, 300);
  const tout = message + ' ' + String(e.status || '') + ' ' + JSON.stringify(e.details || e.errors || '');
  if (statut === 403 && /ACCESS_TOKEN_SCOPE_INSUFFICIENT|insufficient authentication scopes/i.test(tout)) {
    return new ErreurAdsense('ga_portee', "Google Analytics n'a pas été coché lors de la connexion à Google.", 409, statut);
  }
  if (statut === 403 && /SERVICE_DISABLED|accessNotConfigured|has not been used|is disabled/i.test(tout)) {
    return new ErreurAdsense('ga_api', "L'API Google Analytics Data n'est pas activée dans le projet Google Cloud.", 502, statut);
  }
  if (statut === 403) {
    return new ErreurAdsense('ga_propriete', "Ce compte Google n'a pas accès à la propriété Google Analytics " + PROPRIETE_COURTE + '.', 502, statut);
  }
  if (statut === 429) return new ErreurAdsense('quota', 'Trop de demandes à Google Analytics pour le moment : réessayez dans une minute.', 502, statut);
  return new ErreurAdsense('google', 'Google Analytics a répondu : ' + message, 502, statut);
}

// appelGoogle(url, init) rend la réponse brute de Google, jeton compris
// (creerAdsense). maintenant() sert à dater le direct.
export function creerAnalytics({ appelGoogle, maintenant = () => Date.now() }) {
  async function lire(methode, corps) {
    const r = await appelGoogle(API + PROPRIETE + ':' + methode, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(corps),
    });
    const j = await r.json().catch(() => null);
    if (!r.ok) throw erreurAnalytics(r.status, j);
    return lireGA(j || {});
  }
  // Les lectures en parallèle, chacune avec son erreur à elle. Si toutes
  // échouent (pas connecté, portée manquante...), on rend la première.
  async function toutes(methode, requetes) {
    const cles = Object.keys(requetes);
    const res = await Promise.allSettled(cles.map((k) => lire(methode, requetes[k])));
    const ok = {};
    const erreurs = {};
    res.forEach((x, i) => {
      if (x.status === 'fulfilled') ok[cles[i]] = x.value;
      else erreurs[cles[i]] = x.reason instanceof ErreurAdsense ? { code: x.reason.code, texte: x.reason.message } : { code: 'interne', texte: 'Erreur inattendue.' };
    });
    if (!Object.keys(ok).length) {
      const premiere = res.find((x) => x.status === 'rejected');
      if (premiere && premiere.reason instanceof ErreurAdsense) throw premiere.reason;
      throw new ErreurAdsense('google', "Aucune lecture de Google Analytics n'a abouti.", 502);
    }
    return { ok, erreurs };
  }

  async function trafic(jours) {
    const n = joursValides(jours);
    if (!n) throw new ErreurAdsense('periode', 'Période invalide.', 400);
    const { ok, erreurs } = await toutes('runReport', requetesTrafic(n));
    const t = lireTotaux(ok.totaux);
    return {
      propriete: PROPRIETE_COURTE,
      fuseau: (ok.totaux && ok.totaux.fuseau) || (ok.pays && ok.pays.fuseau) || null,
      jours: n,
      totaux: t.totaux,
      avant: t.avant,
      pays: lirePays(ok.pays),
      villes: lireVilles(ok.villes, 15),
      erreurs,
    };
  }

  async function direct() {
    const { ok, erreurs } = await toutes('runRealtimeReport', requetesDirect());
    const pays = lirePays(ok.pays);
    let total = ok.minutes && ok.minutes.totaux ? ok.minutes.totaux.activeUsers ?? null : null;
    // Sans total, chaque visiteur n'est que dans un pays : leur somme est
    // juste. La somme des minutes, elle, compterait deux fois qui reste.
    if (total === null && ok.pays) total = pays.reduce((s, p) => s + p.visiteurs, 0);
    if (total === null && ok.minutes && !ok.minutes.lignes.length) total = 0;
    return {
      propriete: PROPRIETE_COURTE,
      lu: new Date(maintenant()).toISOString(),
      total,
      minutes: lireMinutes(ok.minutes),
      pays,
      villes: lireVilles(ok.villes, 20),
      erreurs,
    };
  }

  return { trafic, direct };
}
