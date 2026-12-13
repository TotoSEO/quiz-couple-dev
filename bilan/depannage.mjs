// Dépanner une évaluation de couple sans ouvrir la base (13 décembre 2026,
// après la plainte d'un client : il avait payé, sa partenaire avait répondu à
// ses cent questions dans une autre évaluation créée par erreur). Ce script
// appelle les actions internes `depanner_*` de la fonction `bilan`
// (serveur.mjs) avec la clé de service, comme bilan/code-promo.mjs. Lancé par
// le workflow bilan-depannage.yml, à la main. L'admin a les mêmes gestes
// (onglet Évaluation, « Dépanner une évaluation »).
//
//   node bilan/depannage.mjs etat <id>
//       où en est chacun, et les évaluations jumelles du même couple
//   node bilan/depannage.mjs rattacher <id> <source> <role> [roleSource] [lien]
//       les réponses de <roleSource> de la jumelle <source> passent au rôle
//       <role> de <id> ; « lien » envoie un lien neuf s'il reste une question
//   node bilan/depannage.mjs lien <id> <role>
//       un lien neuf pour ce rôle, à son adresse (l'ancien ne marche plus)
//   node bilan/depannage.mjs rapport <id>
//       refaire le rapport (payé et fini des deux côtés) : la fabrique le
//       reprend dans les dix minutes et renvoie l'e-mail du lien
//
// Le journal est public, comme le dépôt : il ne dit que des identifiants, des
// dates, des comptes et des oui ou non, jamais un prénom, une adresse ou une
// réponse (la fonction n'en renvoie pas).
//
// Secrets : SUPABASE_ACCESS_TOKEN et SUPABASE_PROJECT_REF (la clé de service
// est demandée à l'API de gestion), ou SUPABASE_URL et
// SUPABASE_SERVICE_ROLE_KEY en local.

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
const ROLE = /^[ab]$/;
const [action, id, x1, x2, x3, x4] = process.argv.slice(2).map((v) => String(v || '').trim().toLowerCase());

function stop(message) {
  console.error(message);
  process.exit(2);
}

let corps;
if (!UUID.test(id || '')) stop('identifiant d\'évaluation attendu (uuid)');
if (action === 'etat') corps = { action: 'depanner_etat', id };
else if (action === 'rattacher') {
  if (!UUID.test(x1 || '')) stop('identifiant de la jumelle attendu (uuid)');
  if (!ROLE.test(x2 || '')) stop('rôle attendu : a ou b');
  const roleSource = ROLE.test(x3 || '') ? x3 : x2;
  const lien = x3 === 'lien' || x4 === 'lien' || x4 === 'true' || x3 === 'true';
  corps = { action: 'depanner_rattacher', id, source: x1, role: x2, roleSource, envoyerLien: lien };
} else if (action === 'lien') {
  if (!ROLE.test(x1 || '')) stop('rôle attendu : a ou b');
  corps = { action: 'depanner_lien', id, role: x1 };
} else if (action === 'rapport') corps = { action: 'depanner_rapport', id };
else stop('action attendue : etat, rattacher, lien ou rapport');

const masquer = (v) => { if (v && process.env.GITHUB_ACTIONS) console.log(`::add-mask::${v}`); };

// Les clés qui peuvent ouvrir l'action interne, dans l'ordre où
// bilan/relance.mjs les essaie.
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

const role = (r) => (!r ? '—' : `${r.rejoint ? 'a accepté' : 'pas venu'}, ${r.repondu}/${r.total} réponses, ${r.fini ? 'fini le ' + r.fini : 'pas fini'} (étape ${r.etape || '?'}), adresse ${r.email ? 'oui' : 'non'}`);
function decrire(e, titre) {
  console.log(`${titre} ${e.id} · ${e.lang} · ${e.mode}${e.formule ? ' (' + e.formule + ')' : ''} · créée ${e.creeLe}`);
  console.log(`  A : ${role(e.a)}`);
  if (e.b) console.log(`  B : ${role(e.b)}`);
  console.log(`  payée : ${e.payeLe ? e.payeLe + ' par ' + (e.payePar || '?') : 'non'}${e.rembourseLe ? ' · remboursée ' + e.rembourseLe : ''}`);
  const rp = e.rapport || {};
  console.log(`  rapport : ${rp.statut || 'aucun'} · essais ${rp.essais || 0}${rp.envoye ? ' · e-mail parti' : ''}${rp.erreur ? ' · erreur : ' + rp.erreur : ''}`);
}

const db = await connexion();
for (const { nom, cle } of db.candidats) {
  const r = await fetch(`${db.url}/functions/v1/bilan`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${cle}`, apikey: cle, 'x-cle-service': cle, 'Content-Type': 'application/json' },
    body: JSON.stringify(corps),
  });
  const json = await r.json().catch(() => ({}));
  if ((r.status === 403 && (json.erreur === 'interne' || json.erreur === 'admin')) || r.status === 401) {
    console.log(`clé ${nom} : refusée (${r.status})`);
    continue;
  }
  console.log(`${corps.action}, clé ${nom} : ${r.status}`);
  if (!r.ok) {
    if (r.status === 400 && json.erreur === 'action') console.log('la fonction en ligne ne connaît pas encore cette action : attendre la fin de « Deploy Supabase Edge Functions », puis relancer');
    console.log('erreur : ' + String(json.erreur || '?'));
    process.exit(1);
  }
  if (json.evaluation) decrire(json.evaluation, 'évaluation');
  for (const j of json.jumelles || []) {
    decrire(j, '\njumelle');
    console.log(`  prénoms : ${j.prenoms} · même connexion : ${j.memeConnexion ? 'oui' : 'non'} · situation différente : ${(j.situationDifferente || []).join(', ') || 'non'}`);
  }
  if (action === 'etat' && !(json.jumelles || []).length) console.log('\naucune jumelle à trois jours près');
  if (action === 'rattacher') console.log(`\nréponses reprises : ${json.copiees} · il manque ${json.manque} réponse(s) · ${json.fini ? 'fini' : 'pas fini'} · lien neuf envoyé : ${json.lienEnvoye ? 'oui' : 'non'}`);
  if (action === 'lien') console.log('\nlien neuf envoyé : ' + (json.envoye ? 'oui' : 'non'));
  process.exit(0);
}
console.error('aucune clé acceptée par la fonction');
process.exit(1);
