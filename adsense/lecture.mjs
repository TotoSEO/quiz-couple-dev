// Le rapport AdSense croisé jour par jour (14 décembre 2026, Thomas : « Le
// RPM adsense s'effondre [...] Les annonces sont pas opti ? Il manque des
// trucs ? Les formats sont pas bons ? »). Appelle l'action « analyse » de la
// fonction admin-adsense avec la clé de service, comme compta/paiements.mjs
// appelle `recettes`, et écrit sa réponse dans un fichier. Lancé par le
// workflow adsense-lecture.yml (« Admin · AdSense, lecture chiffrée »), à la
// main, qui chiffre ce fichier avant de l'écrire dans son journal.
//
//   node adsense/lecture.mjs 2026-12-01 2026-12-14 /chemin/adsense.json
//
// Le journal est public, comme le dépôt : ce script n'y écrit que des
// messages d'état, jamais un montant ni un nombre.
//
// Secrets : SUPABASE_ACCESS_TOKEN et SUPABASE_PROJECT_REF (la clé de service
// est demandée à l'API de gestion), ou SUPABASE_URL et
// SUPABASE_SERVICE_ROLE_KEY en local.
import { writeFileSync } from 'node:fs';

const [debut, fin, sortie] = process.argv.slice(2);
const iso = (s) => /^\d{4}-\d{2}-\d{2}$/.test(s || '') && !Number.isNaN(Date.parse(`${s}T00:00:00Z`));
if (!iso(debut) || !iso(fin) || debut > fin) {
  console.error('dates attendues : AAAA-MM-JJ AAAA-MM-JJ, la première avant la seconde');
  process.exit(2);
}
if (!sortie) {
  console.error('fichier de sortie attendu');
  process.exit(2);
}

const masquer = (v) => { if (v && process.env.GITHUB_ACTIONS) console.log(`::add-mask::${v}`); };

async function connexion(env = process.env) {
  if (env.SUPABASE_SERVICE_ROLE_KEY) {
    masquer(env.SUPABASE_SERVICE_ROLE_KEY);
    return { url: env.SUPABASE_URL.replace(/\/$/, ''), candidats: [{ nom: 'SUPABASE_SERVICE_ROLE_KEY', cle: env.SUPABASE_SERVICE_ROLE_KEY }] };
  }
  const ref = env.SUPABASE_PROJECT_REF;
  const jeton = env.SUPABASE_ACCESS_TOKEN;
  if (!ref || !jeton) throw new Error('ni clé service, ni SUPABASE_ACCESS_TOKEN et SUPABASE_PROJECT_REF');
  const r = await fetch(`https://api.supabase.com/v1/projects/${ref}/api-keys?reveal=true`, { headers: { Authorization: `Bearer ${jeton}` } });
  if (!r.ok) throw new Error(`clés introuvables (${r.status})`);
  const cles = await r.json();
  const candidats = [
    ...cles.filter((k) => k.name === 'service_role'),
    ...cles.filter((k) => k.type === 'secret' && k.name !== 'service_role'),
  ].filter((k) => k.api_key).map((k) => ({ nom: `${k.name} (${k.type || '?'})`, cle: k.api_key }));
  if (!candidats.length) throw new Error('pas de clé service dans le projet');
  candidats.forEach((c) => masquer(c.cle));
  return { url: (env.SUPABASE_URL || `https://${ref}.supabase.co`).replace(/\/$/, ''), candidats };
}

const db = await connexion();
for (const { nom, cle } of db.candidats) {
  const r = await fetch(`${db.url}/functions/v1/admin-adsense`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${cle}`, apikey: cle, 'x-cle-service': cle, 'Content-Type': 'application/json' },
    body: JSON.stringify({ action: 'analyse', debut, fin }),
  });
  const texte = await r.text();
  let corps = {};
  try { corps = JSON.parse(texte); } catch { /* traité plus bas */ }
  if (r.status === 401) {
    console.log(`clé ${nom} : refusée (401 ${corps.code || ''})`);
    continue;
  }
  if (!r.ok) {
    // Les codes d'erreur du module (non_connecte, reconnecter, quota...) ne
    // portent aucun chiffre.
    console.log(`analyse, clé ${nom} : ${r.status} ${corps.code || ''}`);
    process.exit(1);
  }
  if (!corps.tableaux || typeof corps.tableaux !== 'object') {
    console.log(`analyse, clé ${nom} : réponse inattendue`);
    process.exit(1);
  }
  writeFileSync(sortie, texte, { mode: 0o600 });
  const erreurs = Object.entries(corps.erreurs || {}).map(([k, v]) => `${k}=${v && v.code}`).join(', ');
  console.log(`analyse, clé ${nom} : du ${corps.debut} au ${corps.fin}, tableaux ${Object.keys(corps.tableaux).join(', ')}${erreurs ? ` ; en erreur : ${erreurs}` : ''}`);
  process.exit(0);
}
console.log(`aucune clé acceptée par la fonction (${db.candidats.map((c) => c.nom).join(', ')})`);
process.exit(1);
