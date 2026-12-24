// L'annonce de la sortie du bilan célibataire (24 décembre 2026), à celles et
// ceux qui avaient demandé à être prévenus : appelle l'action interne
// `prevenir_celib` de la fonction bilan (serveur.mjs) avec la clé de service,
// sans dépendance, comme bilan/relance.mjs. Lancé par le workflow
// bilan-celib-sortie.yml. Le journal est public : il dit combien d'e-mails
// sont partis et s'il en reste, jamais une adresse.
//
//   node bilan/celib-sortie.mjs          envoie ce que le plafond du jour permet
//   node bilan/celib-sortie.mjs essai    n'envoie rien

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

const essai = process.argv[2] === 'essai';
const db = await connexion();
for (const { nom, cle } of db.candidats) {
  const r = await fetch(`${db.url}/functions/v1/bilan`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${cle}`, apikey: cle, 'x-cle-service': cle, 'Content-Type': 'application/json' },
    body: JSON.stringify({ action: 'prevenir_celib', ...(essai ? { essai: true } : {}) }),
  });
  const corps = await r.json().catch(() => ({}));
  if ((r.status === 403 && corps.erreur === 'interne') || r.status === 401) { console.log(`clé ${nom} : refusée (${r.status})`); continue; }
  if (!r.ok) { console.log(`prevenir_celib : ${r.status} ${corps.erreur || ''}`); process.exit(1); }
  console.log(essai ? 'essai, rien n\'est parti' : `${corps.envoyes} e-mail(s) parti(s), ${corps.echecs} échec(s)`);
  console.log(corps.attente > 0 ? 'il en reste à prévenir' : 'plus personne à prévenir');
  process.exit(corps.echecs >= 3 ? 1 : 0);
}
console.log('aucune clé acceptée par la fonction');
process.exit(1);
