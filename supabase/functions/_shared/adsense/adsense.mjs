// AdSense dans l'admin (9 décembre 2026).
//
// Thomas : « Création d'une nouvelle partie "AdSense" actualisée via la clé
// API : je veux pouvoir voir ces métriques : RPM Impressions, RPM Pages (les
// deux par pays aussi), Pages qui rapportent le plus, Clics et CTR [...]
// Revenus évidement », et les revenus d'AdSense dans les revenus globaux.
//
// L'API de gestion d'AdSense (v2) ne lit pas les chiffres d'un compte avec
// une simple clé : il faut un client OAuth (son ID et son secret, posés chez
// Supabase en ADSENSE_CLIENT_ID et ADSENSE_CLIENT_SECRET) et une autorisation
// donnée une fois par le propriétaire du compte, en lecture seule (portée
// adsense.readonly). Google rend alors un jeton de renouvellement, rangé dans
// le Vault de Supabase (adsense_jeton_ecrire), qui donne un jeton d'accès
// d'une heure à chaque besoin.
//
// Ce module ne fait que de la logique : la fonction admin-adsense lui donne
// fetch, les secrets et la lecture du Vault. Il est testé en Node
// (test/adsense.test.mjs) avec une doublure de Google. Il n'écrit rien dans
// les journaux : ni jeton, ni montant.
//
// Ce qui a été lu à la source :
// - les rapports : https://developers.google.com/adsense/management/reference/rest/v2/accounts.reports/generate
//   (dateRange=CUSTOM, startDate.year..., dimensions et metrics répétés,
//   orderBy avec + ou -, limit, languageCode, réponse headers / rows /
//   totals, valeurs en chaînes) ;
// - les métriques et les dimensions : .../rest/v2/Metric et .../rest/v2/Dimension ;
// - les paiements, les sites et les alertes : .../accounts.payments/list,
//   .../accounts.sites/list, .../accounts.alerts/list ;
// - la connexion : https://developers.google.com/identity/protocols/oauth2/web-server
//   (access_type=offline, prompt=consent, échange du code, renouvellement,
//   révocation) et https://developers.google.com/identity/protocols/oauth2
//   (un jeton de renouvellement d'une application « Externe » restée en
//   statut « Test » expire au bout de 7 jours).

export const COMPTE = 'accounts/pub-3699606544344200';
export const COMPTE_COURT = 'pub-3699606544344200';
export const PORTEE = 'https://www.googleapis.com/auth/adsense.readonly';
// Google Analytics (GA4), en lecture seule, demandé dans la même connexion
// (9 décembre 2026, Thomas : « j'ai aussi activé Google Analytics API pour
// enrichir les données du dashboard ») : un seul bouton « Connecter », un
// seul jeton de renouvellement pour les deux. AdSense est exigé, Analytics
// facultatif (l'écran de Google permet de décocher une autorisation).
export const PORTEE_ANALYTICS = 'https://www.googleapis.com/auth/analytics.readonly';
const API = 'https://adsense.googleapis.com/v2/';
const AUTORISATION = 'https://accounts.google.com/o/oauth2/v2/auth';
const JETON = 'https://oauth2.googleapis.com/token';
const REVOCATION = 'https://oauth2.googleapis.com/revoke';
// Le lien de connexion vaut un quart d'heure : au-delà, le retour de Google
// est refusé (étiquette « state » signée et datée, contre la falsification
// de requête intersite).
export const ETAT_DUREE_MS = 15 * 60000;
// Les chiffres ne remontent pas avant 2026 (le compte a été accepté en
// décembre 2026), et une période ne dépasse pas trois ans.
export const PREMIER_JOUR = '2026-01-01';
const PLAGE_MAX_JOURS = 3 * 366;
const DELAI_MS = 25000;
// Les quotas de l'API (https://developers.google.com/adsense/management/appendix/limits,
// lus le 9 décembre 2026) : 10 000 requêtes par jour, 100 par minute pour un
// même utilisateur, et un plafond de lignes de rapport « over daily and
// shorter periods » dont Google ne publie pas le chiffre. Un onglet AdSense
// ouvert fait une dizaine de requêtes, les revenus globaux une ou deux, et
// l'admin garde chaque réponse dix minutes. Le rapport le plus lourd est
// celui des pages (une ligne par adresse) : on n'y lit que les 2 000 qui
// rapportent le plus, et la page dit quand la liste est partielle.
export const LIGNES_PAGES = 2000;
export const FUSEAU_DEFAUT = 'Europe/Paris';

// Les mesures qu'on additionne. Les taux (RPM, CTR, CPC) se calculent ici
// à partir des sommes, jamais en faisant la moyenne de taux : un RPM de la
// semaine est le revenu de la semaine sur ses pages vues, pas la moyenne
// des RPM de sept jours.
const SOMMES = ['ESTIMATED_EARNINGS', 'PAGE_VIEWS', 'IMPRESSIONS', 'CLICKS'];
// Les blocs d'annonces et les formats ne se lisent pas par page vue : on
// n'y demande que ce qui se compte par annonce.
const SOMMES_ANNONCES = ['ESTIMATED_EARNINGS', 'IMPRESSIONS', 'CLICKS'];
const ADDITIVES = ['ESTIMATED_EARNINGS', 'PAGE_VIEWS', 'IMPRESSIONS', 'CLICKS', 'AD_REQUESTS', 'MATCHED_AD_REQUESTS'];

export const LANGUES_SITE = ['en', 'es', 'de', 'it', 'nl', 'ja'];
const HOTES_SITE = new Set(['quiz-couple.com', 'www.quiz-couple.com']);

export class ErreurAdsense extends Error {
  constructor(code, message, statut = 502, http = 0) {
    super(message);
    this.code = code;
    this.statut = statut;
    this.http = http;
  }
}

// ── Petites aides ────────────────────────────────────────────────────────
function deux(n) { return String(n).padStart(2, '0'); }
function nombre(v) {
  if (v === null || v === undefined || v === '') return 0;
  const n = Number(String(v).replace(',', '.'));
  return Number.isFinite(n) ? n : 0;
}
function arrondi(x, chiffres = 6) {
  if (x === null || x === undefined || !Number.isFinite(x)) return null;
  const f = 10 ** chiffres;
  return Math.round(x * f) / f;
}
const ISO = /^\d{4}-\d{2}-\d{2}$/;
export function isoValide(s) {
  if (typeof s !== 'string' || !ISO.test(s)) return false;
  const d = new Date(s + 'T00:00:00Z');
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === s;
}
export function ecartJours(a, b) {
  return Math.round((Date.parse(b + 'T00:00:00Z') - Date.parse(a + 'T00:00:00Z')) / 86400000);
}
// Le jour d'un instant dans un fuseau, en AAAA-MM-JJ.
export function jourDans(fuseau, instant) {
  try {
    return new Intl.DateTimeFormat('en-CA', { timeZone: fuseau, year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date(instant));
  } catch (e) {
    return new Date(instant).toISOString().slice(0, 10);
  }
}
function hex(octets) {
  return Array.from(new Uint8Array(octets)).map((b) => b.toString(16).padStart(2, '0')).join('');
}
async function hmacHex(secret, message) {
  const enc = new TextEncoder();
  const cle = await crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return hex(await crypto.subtle.sign('HMAC', cle, enc.encode(message)));
}
function egaux(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) return false;
  let d = 0;
  for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
}

// ── L'étiquette « state » de la connexion ────────────────────────────────
// « horodatage.aléa.signature » : la signature HMAC-SHA256 de
// « adsense-etat:horodatage.aléa » avec un secret du serveur. Seul ce serveur
// fabrique une étiquette que son retour accepte, et elle ne vaut qu'un quart
// d'heure.
export async function signerEtat(secret, maintenant = Date.now()) {
  const t = Math.floor(maintenant / 1000).toString(16);
  const alea = hex(crypto.getRandomValues(new Uint8Array(8)));
  const corps = t + '.' + alea;
  return corps + '.' + await hmacHex(secret, 'adsense-etat:' + corps);
}
export async function etatValide(secret, etat, maintenant = Date.now()) {
  if (!secret || typeof etat !== 'string' || etat.length > 120) return false;
  const m = /^([0-9a-f]{1,12})\.([0-9a-f]{16})\.([0-9a-f]{64})$/.exec(etat);
  if (!m) return false;
  const age = maintenant - parseInt(m[1], 16) * 1000;
  if (!(age >= -60000 && age <= ETAT_DUREE_MS)) return false;
  return egaux(await hmacHex(secret, 'adsense-etat:' + m[1] + '.' + m[2]), m[3]);
}

// L'adresse où Google demande l'accord. access_type=offline et
// prompt=consent : Google rend un jeton de renouvellement à chaque
// connexion, pas seulement à la première.
export function urlAutorisation({ clientId, redirection, etat }) {
  const p = new URLSearchParams({
    client_id: clientId,
    redirect_uri: redirection,
    response_type: 'code',
    scope: PORTEE + ' ' + PORTEE_ANALYTICS,
    access_type: 'offline',
    prompt: 'consent',
    include_granted_scopes: 'true',
    state: etat,
  });
  return AUTORISATION + '?' + p.toString();
}

// ── La période ───────────────────────────────────────────────────────────
// debut et fin en AAAA-MM-JJ, la fin ramenée à aujourd'hui (dans le fuseau
// du compte), le début à 2026. null si la période n'a pas de sens (début
// après la fin, à venir, ou plus de trois ans).
export function periode(debut, fin, aujourdhui) {
  if (!isoValide(debut) || !isoValide(fin) || !isoValide(aujourdhui)) return null;
  let d = debut < PREMIER_JOUR ? PREMIER_JOUR : debut;
  let f = fin > aujourdhui ? aujourdhui : fin;
  if (d > f) return null;
  if (ecartJours(d, f) > PLAGE_MAX_JOURS) return null;
  return { debut: d, fin: f };
}

// L'adresse d'un rapport. Les dates en trois paramètres (startDate.year,
// startDate.month, startDate.day), les dimensions et les mesures répétées.
export function requeteRapport({ debut, fin, dimensions = [], metriques, tri, limite, langue = 'fr' }) {
  const p = new URLSearchParams();
  p.set('dateRange', 'CUSTOM');
  const [ay, am, ad] = debut.split('-').map(Number);
  const [by, bm, bd] = fin.split('-').map(Number);
  p.set('startDate.year', String(ay));
  p.set('startDate.month', String(am));
  p.set('startDate.day', String(ad));
  p.set('endDate.year', String(by));
  p.set('endDate.month', String(bm));
  p.set('endDate.day', String(bd));
  for (const d of dimensions) p.append('dimensions', d);
  for (const m of metriques) p.append('metrics', m);
  if (tri) p.append('orderBy', tri);
  if (limite) p.set('limit', String(limite));
  p.set('languageCode', langue);
  return API + COMPTE + '/reports:generate?' + p.toString();
}

// Une réponse de rapport en objets : une clé par colonne, les mesures en
// nombres, les dimensions en chaînes. La devise vient de l'en-tête d'une
// colonne monétaire.
export function lireRapport(json) {
  const entetes = json && Array.isArray(json.headers) ? json.headers : [];
  const noms = entetes.map((h) => String((h && h.name) || ''));
  const mesure = entetes.map((h) => !!(h && h.type && h.type !== 'DIMENSION'));
  const ligne = (r) => {
    const o = {};
    const cellules = r && Array.isArray(r.cells) ? r.cells : [];
    cellules.forEach((c, i) => {
      const n = noms[i];
      if (!n) return;
      const v = c ? c.value : undefined;
      if (mesure[i]) o[n] = nombre(v);
      else o[n] = v === undefined || v === null ? '' : String(v);
    });
    return o;
  };
  const monetaire = entetes.find((h) => h && h.type === 'METRIC_CURRENCY' && h.currencyCode);
  return {
    lignes: Array.isArray(json && json.rows) ? json.rows.map(ligne) : [],
    totaux: json && json.totals ? ligne(json.totals) : null,
    devise: monetaire ? String(monetaire.currencyCode) : null,
    totalLignes: Number((json && json.totalMatchedRows) || 0) || 0,
  };
}

// Les mesures d'une ligne (ou d'une somme) : revenu, pages vues,
// impressions, clics, et les taux calculés sur ces sommes. Une mesure que le
// rapport n'a pas demandée reste null, jamais zéro.
export function mesures(o) {
  const a = (k) => (o && Object.prototype.hasOwnProperty.call(o, k) ? nombre(o[k]) : null);
  const revenu = a('ESTIMATED_EARNINGS');
  const pages = a('PAGE_VIEWS');
  const impressions = a('IMPRESSIONS');
  const clics = a('CLICKS');
  const r = revenu || 0;
  return {
    revenu: arrondi(r),
    pages,
    impressions,
    clics,
    rpmPages: pages ? arrondi((r / pages) * 1000) : null,
    rpmImpr: impressions ? arrondi((r / impressions) * 1000) : null,
    ctr: pages && clics !== null ? arrondi(clics / pages) : null,
    ctrImpr: impressions && clics !== null ? arrondi(clics / impressions) : null,
    cpc: clics ? arrondi(r / clics) : null,
  };
}
function ajoute(cumul, o) {
  for (const k of ADDITIVES) {
    if (o && Object.prototype.hasOwnProperty.call(o, k)) cumul[k] = (cumul[k] || 0) + nombre(o[k]);
  }
  return cumul;
}
function parRevenu(a, b) {
  return (b.revenu || 0) - (a.revenu || 0) || (b.pages || b.impressions || 0) - (a.pages || a.impressions || 0);
}

// ── Les pages ────────────────────────────────────────────────────────────
// AdSense donne l'adresse complète (paramètres compris : l'écran de résultat
// ajoute ?resultat). On regroupe par chemin, sans paramètre ni ancre, et
// par langue d'après le premier dossier (/en/, /ja/...), le français
// n'en ayant pas. Une page servie ailleurs (traduction automatique, copie)
// garde son domaine et compte à part.
export function cheminDePage(adresse) {
  const s = String(adresse || '').trim();
  let hote = '';
  let chemin;
  const m = /^[a-z][a-z0-9+.-]*:\/\/([^/?#]+)([^?#]*)/i.exec(s);
  if (m) {
    hote = m[1].toLowerCase().replace(/:\d+$/, '');
    chemin = m[2] || '/';
  } else {
    chemin = s.split(/[?#]/)[0] || '/';
  }
  if (!chemin.startsWith('/')) chemin = '/' + chemin;
  chemin = chemin.replace(/\/{2,}/g, '/');
  if (!/\.[a-z0-9]{2,5}$/i.test(chemin) && !chemin.endsWith('/')) chemin += '/';
  try { chemin = decodeURI(chemin); } catch (e) { /* adresse mal encodée : telle quelle */ }
  const interne = !hote || HOTES_SITE.has(hote);
  return { chemin: interne ? chemin : hote + chemin, interne };
}
export function langueDeChemin(chemin, interne) {
  if (!interne) return 'autre';
  const premier = String(chemin).split('/')[1] || '';
  return LANGUES_SITE.includes(premier) ? premier : 'fr';
}
export function regrouperPages(lignes, max = 30) {
  const parChemin = new Map();
  const parLangue = new Map();
  for (const l of lignes || []) {
    const { chemin, interne } = cheminDePage(l.PAGE_URL);
    if (!parChemin.has(chemin)) parChemin.set(chemin, {});
    ajoute(parChemin.get(chemin), l);
    const langue = langueDeChemin(chemin, interne);
    if (!parLangue.has(langue)) parLangue.set(langue, {});
    ajoute(parLangue.get(langue), l);
  }
  const pages = [...parChemin].map(([chemin, s]) => ({ chemin, ...mesures(s) })).sort(parRevenu);
  const langues = [...parLangue].map(([langue, s]) => ({ langue, ...mesures(s) })).sort(parRevenu);
  return { pages: pages.slice(0, max), nbPages: pages.length, langues };
}

// ── Le compte : paiements, sites, alertes ─────────────────────────────────
// Les montants des paiements sont des chaînes déjà mises en forme par
// Google (« 12,34 € »), rendues telles quelles.
export function lirePaiements(json) {
  const liste = json && Array.isArray(json.payments) ? json.payments : [];
  let solde = null;
  const derniers = [];
  for (const p of liste) {
    const nom = String((p && p.name) || '');
    if (/\/payments\/unpaid$/.test(nom)) { solde = String(p.amount || ''); continue; }
    const d = (p && p.date) || {};
    let jour = d.year ? `${d.year}-${deux(d.month || 1)}-${deux(d.day || 1)}` : null;
    if (!jour) { const m = /\/payments\/(\d{4}-\d{2}-\d{2})$/.exec(nom); jour = m ? m[1] : null; }
    derniers.push({ jour, montant: String((p && p.amount) || '') });
  }
  derniers.sort((a, b) => String(b.jour || '').localeCompare(String(a.jour || '')));
  return { solde, derniers: derniers.slice(0, 6) };
}
export function lireSites(json) {
  const liste = json && Array.isArray(json.sites) ? json.sites : [];
  return liste.map((s) => ({ domaine: String(s.domain || ''), etat: String(s.state || ''), annoncesAuto: !!s.autoAdsEnabled }));
}
// Le message d'une alerte peut contenir du HTML : on n'en garde que le texte.
export function texteSansBalises(html) {
  return String(html || '')
    .replace(/<br\s*\/?>/gi, ' ')
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'")
    .replace(/&amp;/g, '&')
    .replace(/\s+/g, ' ')
    .replace(/\s+([.,)])/g, '$1')
    .trim()
    .slice(0, 600);
}
export function lireAlertes(json) {
  const liste = json && Array.isArray(json.alerts) ? json.alerts : [];
  return liste.map((a) => ({ gravite: String(a.severity || ''), type: String(a.type || ''), message: texteSansBalises(a.message) }));
}

// Une erreur de Google, rangée par ce qu'on peut y faire.
export function erreurGoogle(statut, j) {
  const e = (j && j.error) || {};
  const message = String(e.message || ('HTTP ' + statut)).slice(0, 300);
  const details = JSON.stringify(e.details || e.errors || '');
  if (statut === 403 && /SERVICE_DISABLED|accessNotConfigured|has not been used|is disabled/i.test(message + ' ' + details)) {
    return new ErreurAdsense('api_desactivee', "L'API AdSense Management n'est pas activée dans le projet Google Cloud.", 502, statut);
  }
  if (statut === 403) return new ErreurAdsense('refuse', 'Google refuse l\'accès : ' + message, 502, statut);
  if (statut === 429) return new ErreurAdsense('quota', 'Trop de demandes à Google pour le moment : réessayez dans une minute.', 502, statut);
  return new ErreurAdsense('google', 'Google a répondu : ' + message, 502, statut);
}
// Les erreurs qui touchent toutes les lectures à la fois : inutile d'en
// montrer neuf, on rend celle-là.
const ERREURS_DE_CONNEXION = new Set(['non_configure', 'non_connecte', 'reconnecter', 'client', 'api_desactivee', 'refuse']);

// ── Le service ───────────────────────────────────────────────────────────
// identifiants() rend { clientId, clientSecret } et secretEtat() le secret
// des étiquettes, lus à chaque appel : un secret posé chez Supabase sert
// tout de suite, sans attendre qu'une instance de la fonction redémarre.
export function creerAdsense({
  fetch: f,
  identifiants,
  secretEtat,
  redirection,
  lireJeton,
  ecrireJeton,
  effacerJeton,
  maintenant = () => Date.now(),
}) {
  let acces = null; // { jeton, expire, client }
  let enCours = null;
  let fuseau = null;

  function idents() {
    const i = (identifiants && identifiants()) || {};
    return { clientId: String(i.clientId || '').trim(), clientSecret: String(i.clientSecret || '').trim() };
  }
  function configure() {
    const { clientId, clientSecret } = idents();
    return !!(clientId && clientSecret && secretEtat && secretEtat());
  }
  function exigeConfiguration() {
    if (!configure()) {
      throw new ErreurAdsense('non_configure', 'Il manque ADSENSE_CLIENT_ID ou ADSENSE_CLIENT_SECRET dans les secrets de Supabase.', 503);
    }
  }
  async function appel(url, options = {}) {
    try {
      return await f(url, { ...options, signal: AbortSignal.timeout(DELAI_MS) });
    } catch (e) {
      throw new ErreurAdsense('reseau', 'Google ne répond pas (' + String((e && e.name) || 'erreur') + ').', 502);
    }
  }
  function formulaire(champs) {
    return { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams(champs).toString() };
  }

  // Le jeton d'accès, gardé jusqu'à une minute avant son expiration. Les
  // lectures lancées ensemble attendent le même renouvellement.
  async function jetonAcces() {
    exigeConfiguration();
    const { clientId, clientSecret } = idents();
    if (acces && acces.client === clientId && acces.expire - 60000 > maintenant()) return acces.jeton;
    if (enCours) return enCours;
    enCours = (async () => {
      let renouvellement = null;
      try { renouvellement = await lireJeton(); } catch (e) {
        throw new ErreurAdsense('base', 'Le jeton AdSense n\'a pas pu être lu dans Supabase.', 502);
      }
      if (!renouvellement) throw new ErreurAdsense('non_connecte', 'AdSense n\'est pas encore connecté.', 409);
      const r = await appel(JETON, formulaire({ client_id: clientId, client_secret: clientSecret, refresh_token: renouvellement, grant_type: 'refresh_token' }));
      const j = await r.json().catch(() => ({}));
      if (!r.ok || !j.access_token) {
        if (j.error === 'invalid_grant') throw new ErreurAdsense('reconnecter', 'Google a retiré l\'accès : il faut reconnecter AdSense.', 409);
        if (j.error === 'invalid_client' || j.error === 'unauthorized_client') {
          throw new ErreurAdsense('client', 'Google n\'accepte pas ADSENSE_CLIENT_ID ou ADSENSE_CLIENT_SECRET.', 502);
        }
        throw new ErreurAdsense('google', 'Google n\'a pas donné d\'accès (' + String(j.error || r.status) + ').', 502);
      }
      acces = { jeton: j.access_token, expire: maintenant() + (Number(j.expires_in) || 3600) * 1000, client: clientId };
      return acces.jeton;
    })();
    try { return await enCours; } finally { enCours = null; }
  }

  async function appelApi(url) {
    let jeton = await jetonAcces();
    let r = await appel(url, { headers: { Authorization: 'Bearer ' + jeton } });
    if (r.status === 401) {
      acces = null;
      jeton = await jetonAcces();
      r = await appel(url, { headers: { Authorization: 'Bearer ' + jeton } });
    }
    const j = await r.json().catch(() => null);
    if (!r.ok) throw erreurGoogle(r.status, j);
    return j || {};
  }

  // Pour Google Analytics (analytics.mjs) : la même connexion, le même jeton.
  // Rend la réponse brute de Google, après un second essai si le jeton a
  // expiré entre-temps ; c'est l'appelant qui lit ses erreurs.
  async function appelGoogle(url, init = {}) {
    const avec = (jeton) => ({ ...init, headers: { ...(init.headers || {}), Authorization: 'Bearer ' + jeton } });
    let r = await appel(url, avec(await jetonAcces()));
    if (r.status === 401) {
      acces = null;
      r = await appel(url, avec(await jetonAcces()));
    }
    return r;
  }

  // Un rapport, avec des mesures de moins en moins nombreuses si Google
  // refuse une combinaison (400) : une mesure qu'une dimension n'accepte pas
  // ne doit pas faire perdre tout le tableau.
  async function rapportEchelle(base, essais) {
    let derniere = null;
    for (const metriques of essais) {
      try {
        return lireRapport(await appelApi(requeteRapport({ ...base, metriques })));
      } catch (e) {
        derniere = e;
        if (!(e instanceof ErreurAdsense) || e.http !== 400) throw e;
      }
    }
    throw derniere;
  }

  // Le fuseau du compte (accounts.get), une fois par instance : les jours
  // des rapports sont ceux de ce fuseau, et « aujourd'hui » aussi.
  async function fuseauCompte() {
    if (fuseau) return fuseau;
    try {
      const c = await appelApi(API + COMPTE);
      fuseau = (c && c.timeZone && c.timeZone.id) || FUSEAU_DEFAUT;
    } catch (e) {
      if (e instanceof ErreurAdsense && ERREURS_DE_CONNEXION.has(e.code)) throw e;
      return FUSEAU_DEFAUT;
    }
    return fuseau;
  }
  async function periodeDemandee(debut, fin) {
    const fz = await fuseauCompte();
    const p = periode(debut, fin, jourDans(fz, maintenant()));
    if (!p) throw new ErreurAdsense('periode', 'Période invalide.', 400);
    return { ...p, fuseau: fz };
  }

  async function etat() {
    if (!configure()) return { configure: false, connecte: false, compte: COMPTE_COURT };
    let jeton = null;
    try { jeton = await lireJeton(); } catch (e) { jeton = null; }
    return { configure: true, connecte: !!jeton, compte: COMPTE_COURT };
  }

  async function urlConnexion() {
    exigeConfiguration();
    const { clientId } = idents();
    return { url: urlAutorisation({ clientId, redirection, etat: await signerEtat(secretEtat(), maintenant()) }) };
  }

  // Le retour de Google après l'accord : vérifie l'étiquette, échange le
  // code, vérifie la portée et le compte, puis range le jeton de
  // renouvellement. Rend un mot court que l'admin traduit.
  async function rappel(params) {
    const lit = (k) => (params && typeof params.get === 'function' ? params.get(k) : params && params[k]) || '';
    if (!configure()) return 'config';
    if (!(await etatValide(secretEtat(), lit('state'), maintenant()))) return 'etat';
    const erreur = lit('error');
    if (erreur) return erreur === 'access_denied' ? 'refus' : 'google';
    const code = lit('code');
    if (!code || code.length > 2048) return 'code';
    const { clientId, clientSecret } = idents();
    let r;
    try {
      r = await appel(JETON, formulaire({ code, client_id: clientId, client_secret: clientSecret, redirect_uri: redirection, grant_type: 'authorization_code' }));
    } catch (e) { return 'reseau'; }
    const j = await r.json().catch(() => ({}));
    if (!r.ok || !j.access_token) {
      if (j.error === 'redirect_uri_mismatch') return 'redirection';
      if (j.error === 'invalid_client' || j.error === 'unauthorized_client') return 'client';
      return 'echange';
    }
    if (j.scope && !String(j.scope).split(/\s+/).includes(PORTEE)) return 'portee';
    if (!j.refresh_token) return 'sans_renouvellement';
    let rc;
    try {
      rc = await appel(API + 'accounts', { headers: { Authorization: 'Bearer ' + j.access_token } });
    } catch (e) { return 'reseau'; }
    const jc = await rc.json().catch(() => null);
    if (!rc.ok) {
      const err = erreurGoogle(rc.status, jc);
      return err.code === 'api_desactivee' ? 'api' : 'comptes';
    }
    const comptes = (jc && Array.isArray(jc.accounts) ? jc.accounts : []).map((a) => String(a.name || ''));
    if (!comptes.includes(COMPTE)) return 'compte';
    try { await ecrireJeton(j.refresh_token); } catch (e) { return 'base'; }
    acces = { jeton: j.access_token, expire: maintenant() + (Number(j.expires_in) || 3600) * 1000, client: clientId };
    fuseau = null;
    return 'ok';
  }

  async function deconnecter() {
    let jeton = null;
    try { jeton = await lireJeton(); } catch (e) { jeton = null; }
    if (jeton) {
      // La révocation coupe aussi l'accès chez Google ; si elle échoue, le
      // jeton est tout de même effacé de notre côté.
      try {
        await appel(REVOCATION + '?token=' + encodeURIComponent(jeton), { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' } });
      } catch (e) { /* rien */ }
    }
    try { await effacerJeton(); } catch (e) {
      throw new ErreurAdsense('base', 'Le jeton AdSense n\'a pas pu être effacé dans Supabase.', 502);
    }
    acces = null;
    fuseau = null;
    return { ok: true };
  }

  // Les revenus jour par jour, pour les revenus globaux : une seule lecture.
  async function quotidien(debut, fin) {
    await jetonAcces();
    const p = await periodeDemandee(debut, fin);
    const r = await rapportEchelle({ debut: p.debut, fin: p.fin, dimensions: ['DATE'], tri: '+DATE', limite: 2000 }, [SOMMES, SOMMES_ANNONCES]);
    return {
      compte: COMPTE_COURT,
      devise: r.devise,
      fuseau: p.fuseau,
      debut: p.debut,
      fin: p.fin,
      jours: r.lignes.filter((l) => isoValide(l.DATE)).map((l) => ({ jour: l.DATE, ...mesures(l) })),
    };
  }

  // Tout l'onglet AdSense en une demande : neuf lectures en parallèle,
  // chacune avec son erreur à elle si elle échoue.
  async function rapport(debut, fin) {
    await jetonAcces();
    const p = await periodeDemandee(debut, fin);
    const base = { debut: p.debut, fin: p.fin };
    const taches = {
      jours: () => rapportEchelle({ ...base, dimensions: ['DATE'], tri: '+DATE', limite: 2000 },
        [[...SOMMES, 'AD_REQUESTS', 'MATCHED_AD_REQUESTS', 'ACTIVE_VIEW_VIEWABILITY'], SOMMES, SOMMES_ANNONCES]),
      pays: () => rapportEchelle({ ...base, dimensions: ['COUNTRY_CODE', 'COUNTRY_NAME'], tri: '-ESTIMATED_EARNINGS', limite: 60 }, [SOMMES, SOMMES_ANNONCES]),
      pages: () => rapportEchelle({ ...base, dimensions: ['PAGE_URL'], tri: '-ESTIMATED_EARNINGS', limite: LIGNES_PAGES }, [SOMMES, SOMMES_ANNONCES]),
      appareils: () => rapportEchelle({ ...base, dimensions: ['PLATFORM_TYPE_CODE', 'PLATFORM_TYPE_NAME'], tri: '-ESTIMATED_EARNINGS', limite: 20 }, [SOMMES, SOMMES_ANNONCES]),
      blocs: () => rapportEchelle({ ...base, dimensions: ['AD_UNIT_ID', 'AD_UNIT_NAME'], tri: '-ESTIMATED_EARNINGS', limite: 60 }, [SOMMES_ANNONCES]),
      formats: () => rapportEchelle({ ...base, dimensions: ['AD_FORMAT_CODE', 'AD_FORMAT_NAME'], tri: '-ESTIMATED_EARNINGS', limite: 20 }, [SOMMES_ANNONCES]),
      paiements: () => appelApi(API + COMPTE + '/payments'),
      sites: () => appelApi(API + COMPTE + '/sites'),
      alertes: () => appelApi(API + COMPTE + '/alerts?languageCode=fr'),
    };
    const cles = Object.keys(taches);
    const res = await Promise.allSettled(cles.map((k) => taches[k]()));
    const ok = {};
    const erreurs = {};
    res.forEach((x, i) => {
      if (x.status === 'fulfilled') ok[cles[i]] = x.value;
      else erreurs[cles[i]] = x.reason instanceof ErreurAdsense ? { code: x.reason.code, texte: x.reason.message } : { code: 'interne', texte: 'Erreur inattendue.' };
    });
    if (!Object.keys(ok).length) {
      const premiere = res.find((x) => x.status === 'rejected');
      if (premiere && premiere.reason instanceof ErreurAdsense) throw premiere.reason;
      throw new ErreurAdsense('google', 'Aucune lecture n\'a abouti.', 502);
    }
    const devise = (ok.jours && ok.jours.devise) || (ok.pays && ok.pays.devise) || (ok.pages && ok.pages.devise) || null;

    const sortie = {
      compte: COMPTE_COURT,
      devise,
      fuseau: p.fuseau,
      debut: p.debut,
      fin: p.fin,
      totaux: null,
      jours: [],
      pays: [],
      pages: [],
      pagesTotal: 0,
      pagesLues: 0,
      langues: [],
      appareils: [],
      blocs: [],
      formats: [],
      paiements: null,
      sites: [],
      alertes: [],
      erreurs,
    };
    if (ok.jours) {
      const lignes = ok.jours.lignes.filter((l) => isoValide(l.DATE));
      sortie.jours = lignes.map((l) => ({ jour: l.DATE, ...mesures(l) }));
      const somme = lignes.reduce((c, l) => ajoute(c, l), {});
      const t = ok.jours.totaux && Object.keys(ok.jours.totaux).length ? { ...somme, ...pick(ok.jours.totaux, ADDITIVES) } : somme;
      const totaux = mesures(t);
      totaux.demandes = has(t, 'AD_REQUESTS') ? nombre(t.AD_REQUESTS) : null;
      totaux.demandesServies = has(t, 'MATCHED_AD_REQUESTS') ? nombre(t.MATCHED_AD_REQUESTS) : null;
      totaux.couverture = totaux.demandes ? arrondi(totaux.demandesServies / totaux.demandes) : null;
      const vis = ok.jours.totaux && has(ok.jours.totaux, 'ACTIVE_VIEW_VIEWABILITY') ? nombre(ok.jours.totaux.ACTIVE_VIEW_VIEWABILITY) : null;
      totaux.visibilite = vis === null ? null : arrondi(vis > 1 ? vis / 100 : vis);
      totaux.jours = ecartJours(p.debut, p.fin) + 1;
      sortie.totaux = totaux;
    }
    if (ok.pays) {
      sortie.pays = ok.pays.lignes.map((l) => ({ code: l.COUNTRY_CODE || '', nom: l.COUNTRY_NAME || l.COUNTRY_CODE || '', ...mesures(l) }));
    }
    if (ok.pages) {
      const g = regrouperPages(ok.pages.lignes, 30);
      sortie.pages = g.pages;
      sortie.langues = g.langues;
      sortie.pagesLues = ok.pages.lignes.length;
      sortie.pagesTotal = ok.pages.totalLignes || ok.pages.lignes.length;
    }
    if (ok.appareils) {
      sortie.appareils = ok.appareils.lignes.map((l) => ({ code: l.PLATFORM_TYPE_CODE || '', nom: l.PLATFORM_TYPE_NAME || l.PLATFORM_TYPE_CODE || '', ...mesures(l) }));
    }
    if (ok.blocs) {
      sortie.blocs = ok.blocs.lignes.map((l) => ({ id: l.AD_UNIT_ID || '', nom: l.AD_UNIT_NAME || '', ...mesures(l) }));
    }
    if (ok.formats) {
      sortie.formats = ok.formats.lignes.map((l) => ({ code: l.AD_FORMAT_CODE || '', nom: l.AD_FORMAT_NAME || l.AD_FORMAT_CODE || '', ...mesures(l) }));
    }
    if (ok.paiements) sortie.paiements = lirePaiements(ok.paiements);
    if (ok.sites) sortie.sites = lireSites(ok.sites);
    if (ok.alertes) sortie.alertes = lireAlertes(ok.alertes);
    return sortie;
  }

  // Pour comprendre une baisse (14 décembre 2026, Thomas : « Le RPM adsense
  // s'effondre [...] Les annonces sont pas opti ? Il manque des trucs ? Les
  // formats sont pas bons ? ») : chaque tableau croise le jour avec une autre
  // dimension, pour voir ce qui a bougé d'un jour à l'autre (format, bloc,
  // pays, appareil, ciblage personnalisé ou contextuel, type d'enchère,
  // acheteur, type d'annonce servie). Lu par la clé de service seulement
  // (adsense/lecture.mjs, workflow adsense-lecture.yml, réponse chiffrée).
  async function analyse(debut, fin) {
    await jetonAcces();
    const p = await periodeDemandee(debut, fin);
    const base = { debut: p.debut, fin: p.fin, tri: '+DATE', limite: 5000 };
    const DEMANDES = ['AD_REQUESTS', 'MATCHED_AD_REQUESTS'];
    const VUES = ['ACTIVE_VIEW_VIEWABILITY', 'ACTIVE_VIEW_MEASURABILITY'];
    const croise = (dim, essais) => () => rapportEchelle({ ...base, dimensions: ['DATE', dim] }, essais);
    const taches = {
      jours: () => rapportEchelle({ ...base, dimensions: ['DATE'] },
        [[...SOMMES, ...DEMANDES, ...VUES], [...SOMMES, ...DEMANDES], SOMMES, SOMMES_ANNONCES]),
      formats: croise('AD_FORMAT_NAME', [[...SOMMES_ANNONCES, ...DEMANDES, ...VUES], [...SOMMES_ANNONCES, ...DEMANDES], SOMMES_ANNONCES]),
      blocs: croise('AD_UNIT_NAME', [[...SOMMES_ANNONCES, ...DEMANDES, ...VUES], [...SOMMES_ANNONCES, ...DEMANDES], SOMMES_ANNONCES]),
      pays: croise('COUNTRY_CODE', [SOMMES, SOMMES_ANNONCES]),
      appareils: croise('PLATFORM_TYPE_NAME', [[...SOMMES, ...DEMANDES], SOMMES, SOMMES_ANNONCES]),
      ciblage: croise('TARGETING_TYPE_NAME', [SOMMES_ANNONCES]),
      encheres: croise('BID_TYPE_NAME', [SOMMES_ANNONCES]),
      acheteurs: croise('BUY_SIDE_NAME', [SOMMES_ANNONCES]),
      servies: croise('SERVED_AD_TYPE_NAME', [SOMMES_ANNONCES]),
    };
    const cles = Object.keys(taches);
    const res = await Promise.allSettled(cles.map((k) => taches[k]()));
    const tableaux = {};
    const erreurs = {};
    let devise = null;
    res.forEach((x, i) => {
      if (x.status === 'fulfilled') {
        tableaux[cles[i]] = x.value.lignes.filter((l) => isoValide(l.DATE));
        devise = devise || x.value.devise;
      } else {
        erreurs[cles[i]] = x.reason instanceof ErreurAdsense ? { code: x.reason.code, texte: x.reason.message } : { code: 'interne', texte: 'Erreur inattendue.' };
      }
    });
    if (!Object.keys(tableaux).length) {
      const premiere = res.find((x) => x.status === 'rejected');
      if (premiere && premiere.reason instanceof ErreurAdsense) throw premiere.reason;
      throw new ErreurAdsense('google', 'Aucune lecture n\'a abouti.', 502);
    }
    return { compte: COMPTE_COURT, devise, fuseau: p.fuseau, debut: p.debut, fin: p.fin, tableaux, erreurs };
  }

  return { configure, etat, urlConnexion, rappel, deconnecter, quotidien, rapport, analyse, appelGoogle };
}

function has(o, k) { return !!o && Object.prototype.hasOwnProperty.call(o, k); }
function pick(o, cles) {
  const r = {};
  for (const k of cles) if (has(o, k)) r[k] = o[k];
  return r;
}
