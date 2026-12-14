// AdSense dans l'admin (9 décembre 2026). Toute la logique est dans
// ../_shared/adsense/adsense.mjs (testée en Node) ; ce fichier ne fait que
// brancher les secrets, le Vault de Supabase et les en-têtes HTTP.
//
// Secrets : ADSENSE_CLIENT_ID et ADSENSE_CLIENT_SECRET (le client OAuth de
// type « Application Web » créé dans Google Cloud, avec l'URI de redirection
// https://<projet>.supabase.co/functions/v1/admin-adsense), ADMIN_PASSWORD
// (le jeton de l'admin, comme admin-stats, et le secret des étiquettes de
// connexion), SUPABASE_URL et SUPABASE_SERVICE_ROLE_KEY (fournis par
// Supabase). Le jeton de renouvellement de Google vit dans le Vault
// (adsense_jeton_lire, adsense_jeton_ecrire, adsense_jeton_effacer :
// migration 20261209130000_adsense_jeton.sql, appliquée par adsense-base.yml).
//
// GET ?sante=1 : { ok, configure, connecte }, sans jeton, pour adsense-base.yml.
// GET ?state=...&code=... (ou &error=...) : le retour de Google après
// l'accord ; la fonction range le jeton puis renvoie vers l'admin
// (https://quiz-couple.com/admin/#adsense-<résultat>), jamais une page :
// Supabase sert une page HTML en texte brut.
// POST avec x-admin-token : { action: 'etat' | 'connecter' | 'deconnecter' |
// 'rapport' | 'quotidien' | 'analyse', debut, fin }, ou { action: 'ga_trafic', jours }
// et { action: 'ga_direct' } pour Google Analytics dans la page Trafic
// (../_shared/adsense/analytics.mjs : même connexion, même jeton).
// POST avec la clé de service (Authorization ou x-cle-service) : { action:
// 'analyse', debut, fin } seulement, pour adsense/lecture.mjs.
//
// Les journaux ne disent que l'action et son code : ni jeton, ni montant.
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
// @ts-ignore module JavaScript partagé avec les tests Node
import { creerAdsense, ErreurAdsense } from "../_shared/adsense/adsense.mjs";
// @ts-ignore module JavaScript partagé avec les tests Node
import { creerAnalytics } from "../_shared/adsense/analytics.mjs";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-admin-token',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
};

const TOKEN_MAX_AGE = 86400; // 24 heures, comme les autres fonctions admin-*
const ADMIN = 'https://quiz-couple.com/admin/';
const RESULTATS = new Set(['ok', 'config', 'etat', 'refus', 'google', 'code', 'echange', 'redirection', 'client', 'portee', 'sans_renouvellement', 'compte', 'api', 'comptes', 'base', 'reseau']);

const base = Deno.env.get('SUPABASE_URL') ?? '';

function hexEnOctets(hex: string): ArrayBuffer | null {
  if (!/^[0-9a-f]{64}$/i.test(hex)) return null;
  const tampon = new ArrayBuffer(32);
  const octets = new Uint8Array(tampon);
  for (let i = 0; i < 32; i++) octets[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  return tampon;
}

// Même jeton que verify-admin : « horodatageHex.signatureHex », signature
// HMAC-SHA256 de l'horodatage avec ADMIN_PASSWORD (copie de admin-stats).
async function jetonValide(jeton: string): Promise<boolean> {
  const secret = Deno.env.get('ADMIN_PASSWORD');
  if (!secret) return false;
  const parts = jeton.split('.');
  if (parts.length !== 2) return false;
  const [horodatageHex, signatureHex] = parts;
  if (!/^[0-9a-f]{1,12}$/i.test(horodatageHex)) return false;
  const age = Math.floor(Date.now() / 1000) - parseInt(horodatageHex, 16);
  if (!(age >= -300 && age <= TOKEN_MAX_AGE)) return false;
  const signature = hexEnOctets(signatureHex);
  if (!signature) return false;
  const encodeur = new TextEncoder();
  const cle = await crypto.subtle.importKey('raw', encodeur.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['verify']);
  return crypto.subtle.verify('HMAC', cle, signature, encodeur.encode(horodatageHex));
}

// La clé de service, comparée en temps constant, en Authorization ou dans
// l'en-tête x-cle-service : SUPABASE_SERVICE_ROLE_KEY et, quand Supabase la
// fournit, chaque clé de SUPABASE_SECRET_KEYS (la même règle que bilan et
// recettes). Elle n'ouvre que l'action « analyse » (adsense/lecture.mjs,
// workflow adsense-lecture.yml, réponse chiffrée).
const CLES_INTERNES: string[] = (() => {
  const l = [Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''];
  try {
    const brut = Deno.env.get('SUPABASE_SECRET_KEYS');
    if (brut) for (const v of Object.values(JSON.parse(brut))) if (typeof v === 'string') l.push(v);
  } catch (_e) { /* format inattendu : la clé de service seule */ }
  return l.filter(Boolean);
})();
async function empreinte(s: string): Promise<Uint8Array> {
  return new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)));
}
async function estInterne(req: Request): Promise<boolean> {
  const auth = req.headers.get('authorization') || '';
  const recues = [auth.startsWith('Bearer ') ? auth.slice(7) : '', req.headers.get('x-cle-service') || ''].filter(Boolean);
  if (!recues.length || !CLES_INTERNES.length) return false;
  const attendues = await Promise.all(CLES_INTERNES.map(empreinte));
  let ok = false;
  for (const r of recues) {
    const x = await empreinte(r);
    for (const y of attendues) {
      let diff = 0;
      for (let i = 0; i < x.length; i++) diff |= x[i] ^ y[i];
      if (diff === 0) ok = true;
    }
  }
  return ok;
}

// Les trois fonctions du Vault, avec la clé de service.
async function rpc(fn: string, corps: Record<string, unknown> = {}): Promise<unknown> {
  const cleService = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';
  if (!base || !cleService) throw new Error('base');
  const r = await fetch(`${base}/rest/v1/rpc/${fn}`, {
    method: 'POST',
    headers: { apikey: cleService, Authorization: `Bearer ${cleService}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(corps),
  });
  const texte = await r.text();
  if (!r.ok) throw new Error(`base ${r.status}`);
  return texte ? JSON.parse(texte) : null;
}

const adsense = creerAdsense({
  fetch: (url: string, init: RequestInit) => fetch(url, init),
  identifiants: () => ({
    clientId: Deno.env.get('ADSENSE_CLIENT_ID') ?? '',
    clientSecret: Deno.env.get('ADSENSE_CLIENT_SECRET') ?? '',
  }),
  // Le secret des étiquettes de connexion : dérivé du mot de passe de
  // l'admin, jamais égal à lui.
  secretEtat: () => {
    const s = Deno.env.get('ADMIN_PASSWORD') ?? '';
    return s ? 'adsense-etiquettes:' + s : '';
  },
  redirection: `${base}/functions/v1/admin-adsense`,
  lireJeton: async () => {
    const v = await rpc('adsense_jeton_lire');
    return typeof v === 'string' && v ? v : null;
  },
  ecrireJeton: async (jeton: string) => { await rpc('adsense_jeton_ecrire', { p_jeton: jeton }); },
  effacerJeton: async () => { await rpc('adsense_jeton_effacer'); },
});

// Google Analytics passe par la même connexion que AdSense.
const analytics = creerAnalytics({ appelGoogle: adsense.appelGoogle });

function json(corps: unknown, statut = 200): Response {
  return new Response(JSON.stringify(corps), {
    status: statut,
    headers: { ...corsHeaders, 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
  });
}
function erreur(code: string, message: string, statut: number): Response {
  return json({ code, message }, statut);
}
function versAdmin(resultat: string): Response {
  const r = RESULTATS.has(resultat) ? resultat : 'google';
  return new Response(null, {
    status: 303,
    headers: { Location: `${ADMIN}#adsense-${r}`, 'Cache-Control': 'no-store', 'Referrer-Policy': 'no-referrer' },
  });
}
const ISO = /^\d{4}-\d{2}-\d{2}$/;

serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response(null, { headers: corsHeaders });
  const url = new URL(req.url);

  if (req.method === 'GET') {
    if (url.searchParams.get('sante') === '1') {
      const e = await adsense.etat().catch(() => ({ configure: false, connecte: false }));
      return json({ ok: true, configure: !!e.configure, connecte: !!e.connecte });
    }
    if (url.searchParams.has('state')) {
      let resultat = 'google';
      try { resultat = await adsense.rappel(url.searchParams); } catch (_e) { resultat = 'google'; }
      console.log('admin-adsense rappel', resultat);
      return versAdmin(resultat);
    }
    return erreur('methode', 'POST seulement', 405);
  }
  if (req.method !== 'POST') return erreur('methode', 'POST seulement', 405);

  let corps: Record<string, unknown> = {};
  try { corps = await req.json(); } catch (_e) { corps = {}; }
  const action = String(corps.action ?? '');
  const debut = String(corps.debut ?? '');
  const fin = String(corps.fin ?? '');

  const jeton = req.headers.get('x-admin-token') ?? '';
  const admin = !!jeton && (await jetonValide(jeton));
  const interne = !admin && action === 'analyse' && (await estInterne(req));
  if (!admin && !interne) return erreur('jeton', 'Jeton admin invalide ou expiré', 401);

  try {
    if (action === 'etat') return json(await adsense.etat());
    if (action === 'connecter') return json(await adsense.urlConnexion());
    if (action === 'deconnecter') {
      const r = await adsense.deconnecter();
      console.log('admin-adsense deconnecter ok');
      return json(r);
    }
    if (action === 'rapport' || action === 'quotidien' || action === 'analyse') {
      if (!ISO.test(debut) || !ISO.test(fin)) return erreur('periode', 'Période invalide.', 400);
      const r = action === 'rapport' ? await adsense.rapport(debut, fin)
        : action === 'analyse' ? await adsense.analyse(debut, fin)
        : await adsense.quotidien(debut, fin);
      if (action === 'analyse') console.log('admin-adsense analyse ok', interne ? 'interne' : 'admin');
      return json(r);
    }
    if (action === 'ga_trafic') return json(await analytics.trafic(Number(corps.jours)));
    if (action === 'ga_direct') return json(await analytics.direct());
    return erreur('action', 'Action inconnue.', 400);
  } catch (e) {
    if (e instanceof ErreurAdsense) {
      console.log('admin-adsense', action, e.code);
      return erreur(e.code, e.message, e.statut || 502);
    }
    console.log('admin-adsense', action, 'interne');
    return erreur('interne', 'Erreur interne.', 500);
  }
});
