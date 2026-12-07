// Ce qui use le disque de la base (7 décembre 2026 : Supabase écrit que le
// projet « is depleting its Disk IO Budget », solde d'entrées-sorties à 7 %
// sur le tableau de bord, processeur à 61 %, mémoire à 68 %).
//
// Une petite machine de base de données a un débit de disque de base et un
// crédit pour aller au-delà une demi-heure par jour ; une fois le crédit
// mangé, le disque est bridé au débit de base, les requêtes attendent le
// disque et le processeur monte. Ce script dit qui lit et qui écrit, en deux
// temps : ce que Postgres a compté depuis la dernière remise à zéro de ses
// statistiques, puis ce qui se passe pendant quelques minutes (deux relevés
// à INTERVALLE secondes d'écart : métriques de la machine, requêtes, tables,
// entrées-sorties par type de processus).
//
// Lecture seule. Par l'API de gestion de Supabase (SUPABASE_ACCESS_TOKEN et
// SUPABASE_PROJECT_REF) et par le point d'entrée des métriques du projet
// (Prometheus, clé de service tirée de l'API de gestion, masquée dans le
// journal). Le journal du workflow est public : des tailles, des comptes et
// le texte des requêtes, dont Postgres a déjà remplacé les valeurs par $1,
// $2... ; les chaînes entre apostrophes et les longs jetons qui resteraient
// sont masqués ici. Jamais une ligne d'une table, une adresse ou un montant.
//
//   INTERVALLE=300 node supabase/outils/disque.mjs

const ref = process.env.SUPABASE_PROJECT_REF;
const jeton = process.env.SUPABASE_ACCESS_TOKEN;
const intervalle = Math.max(0, Math.min(900, Number(process.env.INTERVALLE ?? 300) || 0));
if (!ref || !jeton) {
  console.error('SUPABASE_PROJECT_REF et SUPABASE_ACCESS_TOKEN sont nécessaires.');
  process.exit(1);
}

const API = `https://api.supabase.com/v1/projects/${ref}`;
const attendre = (s) => new Promise((r) => setTimeout(r, s * 1000));

async function sql(requete) {
  const r = await fetch(`${API}/database/query`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${jeton}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ query: requete }),
  });
  const texte = await r.text();
  if (!r.ok) throw new Error(`HTTP ${r.status} ${texte.slice(0, 300)}`);
  return JSON.parse(texte);
}

async function get(chemin) {
  const r = await fetch(`${API}${chemin}`, { headers: { Authorization: `Bearer ${jeton}` } });
  const texte = await r.text();
  let corps = null;
  try { corps = JSON.parse(texte); } catch { corps = texte.slice(0, 300); }
  return { statut: r.status, corps };
}

function titre(t) { console.log(`\n## ${t}`); }

function tableau(lignes) {
  if (!Array.isArray(lignes) || !lignes.length) { console.log('(aucune ligne)'); return; }
  const cols = Object.keys(lignes[0]);
  console.log(cols.join(' | '));
  for (const l of lignes) console.log(cols.map((c) => (l[c] === null || l[c] === undefined ? '' : String(l[c]))).join(' | '));
}

async function montre(t, requete) {
  titre(t);
  try { tableau(await sql(requete)); } catch (e) { console.log(`(illisible : ${e.message})`); }
}

const n = (v) => (v === null || v === undefined || v === '' ? 0 : Number(v));
const mo = (octets) => `${(octets / 1048576).toFixed(1)} Mo`;
const parS = (v) => (intervalle ? v / intervalle : 0);

// Le texte d'une requête, lisible sans rien laisser passer : les chaînes
// entre apostrophes et les suites de 28 signes de type jeton deviennent « … ».
const TEXTE_MASQUE = (col, max) => `left(regexp_replace(regexp_replace(regexp_replace(${col}, '''[^'']*''', '''…''', 'g'), '[A-Za-z0-9_+/=.-]{28,}', '<…>', 'g'), '\\s+', ' ', 'g'), ${max})`;

// ── Les métriques de la machine (Prometheus) ─────────────────────────────
function lireMetriques(texte) {
  const m = new Map();
  for (const ligne of texte.split('\n')) {
    if (!ligne || ligne.startsWith('#')) continue;
    const x = ligne.match(/^([a-zA-Z_:][a-zA-Z0-9_:]*)(\{([^}]*)\})?\s+([^\s]+)/);
    if (!x) continue;
    const etiquettes = {};
    if (x[3]) for (const p of x[3].matchAll(/([a-zA-Z_][a-zA-Z0-9_]*)="((?:[^"\\]|\\.)*)"/g)) etiquettes[p[1]] = p[2];
    const v = Number(x[4]);
    if (!Number.isFinite(v)) continue;
    if (!m.has(x[1])) m.set(x[1], []);
    m.get(x[1]).push({ etiquettes, v });
  }
  return m;
}
export { lireMetriques };

const cleEtiquettes = (e) => Object.entries(e).sort().map(([k, v]) => `${k}=${v}`).join(',');
const somme = (m, nom, filtre = () => true) => (m.get(nom) || []).filter((s) => filtre(s.etiquettes)).reduce((a, s) => a + s.v, 0);

async function clesService() {
  const r = await get('/api-keys?reveal=true');
  if (r.statut !== 200 || !Array.isArray(r.corps)) return [];
  const cles = [
    ...r.corps.filter((k) => k.name === 'service_role'),
    ...r.corps.filter((k) => k.type === 'secret' && k.name !== 'service_role'),
  ].filter((k) => k.api_key);
  for (const k of cles) console.log(`::add-mask::${k.api_key}`);
  return cles.map((k) => ({ nom: `${k.name} (${k.type || '?'})`, cle: k.api_key }));
}

async function metriques(cle) {
  const r = await fetch(`https://${ref}.supabase.co/customer/v1/privileged/metrics`, {
    headers: { Authorization: `Basic ${Buffer.from(`service_role:${cle}`).toString('base64')}` },
  });
  if (!r.ok) return { statut: r.status };
  return { statut: r.status, m: lireMetriques(await r.text()), t: Date.now() / 1000 };
}

// ── Les relevés de Postgres à comparer d'un instant à l'autre ────────────
async function pgss() {
  const ext = await sql("select n.nspname as s from pg_extension e join pg_namespace n on n.oid = e.extnamespace where e.extname = 'pg_stat_statements'");
  return ext.length ? `${ext[0].s}.pg_stat_statements` : null;
}

async function releve(vuePgss) {
  const r = {};
  const essai = async (cle, q) => { try { r[cle] = await sql(q); } catch (e) { r[cle] = null; r[`${cle}_erreur`] = e.message; } };
  await essai('base', 'select blks_read, blks_hit, tup_returned, tup_fetched, tup_inserted, tup_updated, tup_deleted, temp_files, temp_bytes, xact_commit from pg_stat_database where datname = current_database()');
  await essai('tables', "select s.relid::text as id, s.schemaname || '.' || s.relname as table_, coalesce(io.heap_blks_read, 0) as heap_lu, coalesce(io.idx_blks_read, 0) as idx_lu, coalesce(io.toast_blks_read, 0) + coalesce(io.tidx_blks_read, 0) as toast_lu, coalesce(io.heap_blks_hit, 0) + coalesce(io.idx_blks_hit, 0) as en_memoire, s.seq_scan, s.seq_tup_read, coalesce(s.idx_scan, 0) as idx_scan, s.n_tup_ins, s.n_tup_upd, s.n_tup_del from pg_stat_all_tables s left join pg_statio_all_tables io on io.relid = s.relid where s.schemaname not in ('pg_catalog', 'information_schema') and s.schemaname not like 'pg_toast%'");
  await essai('io', 'select backend_type, object, context, coalesce(reads, 0) as lectures, coalesce(writes, 0) as ecritures, coalesce(extends, 0) as extensions, coalesce(hits, 0) as en_memoire, coalesce(evictions, 0) as evictions, coalesce(fsyncs, 0) as fsyncs from pg_stat_io');
  await essai('wal', 'select wal_records, wal_fpi, wal_bytes from pg_stat_wal');
  if (vuePgss) await essai('requetes', `select queryid::text || ':' || userid::text as id, calls, total_exec_time, rows, shared_blks_hit, shared_blks_read, shared_blks_dirtied, shared_blks_written, temp_blks_read, temp_blks_written from ${vuePgss} where dbid = (select oid from pg_database where datname = current_database())`);
  return r;
}

const parId = (lignes) => new Map((lignes || []).map((l) => [l.id, l]));

async function principal() {
  console.log(`Projet ${ref.slice(0, 4)}… · intervalle de mesure : ${intervalle} s`);

  // ── La machine et le projet ──
  titre('Le projet (API de gestion)');
  const p = await get('');
  if (p.statut === 200 && p.corps && typeof p.corps === 'object') {
    console.log(`région ${p.corps.region} · statut ${p.corps.status} · créé le ${String(p.corps.created_at || '').slice(0, 10)} · Postgres ${p.corps.database?.version || '?'}`);
  } else console.log(`HTTP ${p.statut}`);
  for (const [t, chemin] of [['La taille de calcul choisie (modules de facturation)', '/billing/addons'], ['Le disque (taille, type, IOPS, débit)', '/config/disk'], ['Le disque (remplissage)', '/config/disk/util']]) {
    titre(t);
    const r = await get(chemin);
    if (r.statut !== 200) { console.log(`HTTP ${r.statut}`); continue; }
    if (chemin === '/billing/addons') {
      for (const a of r.corps?.selected_addons || []) console.log(`${a.type} : ${a.variant?.id || '?'} (${a.variant?.name || '?'})`);
      if (!(r.corps?.selected_addons || []).length) console.log('(aucun module choisi : la taille par défaut du plan)');
    } else console.log(JSON.stringify(r.corps).slice(0, 600));
  }

  await montre('Version et réglages de mémoire et de disque', "select name, setting, unit from pg_settings where name in ('server_version', 'shared_buffers', 'effective_cache_size', 'work_mem', 'maintenance_work_mem', 'max_connections', 'random_page_cost', 'effective_io_concurrency', 'checkpoint_timeout', 'max_wal_size', 'min_wal_size', 'wal_level', 'statement_timeout', 'autovacuum', 'autovacuum_naptime', 'autovacuum_vacuum_scale_factor', 'autovacuum_vacuum_insert_scale_factor', 'autovacuum_analyze_scale_factor', 'autovacuum_vacuum_cost_limit', 'autovacuum_max_workers', 'track_io_timing') order by name");
  await montre('Depuis quand Postgres compte (redémarrage, remise à zéro)', "select pg_postmaster_start_time()::timestamp(0) as demarrage, (select stats_reset::timestamp(0) from pg_stat_database where datname = current_database()) as stats_base, now()::timestamp(0) as maintenant");

  // ── Ce que Postgres a compté depuis la remise à zéro ──
  await montre('La base : blocs lus sur le disque et trouvés en mémoire, fichiers temporaires', "select blks_read as blocs_lus, blks_hit as blocs_en_memoire, round(100.0 * blks_hit / nullif(blks_hit + blks_read, 0), 2) as pct_en_memoire, pg_size_pretty(blks_read * 8192) as volume_lu, temp_files as fichiers_temp, pg_size_pretty(temp_bytes) as volume_temp, tup_inserted as lignes_ecrites, tup_updated as lignes_modifiees, tup_deleted as lignes_effacees, stats_reset::timestamp(0) as depuis from pg_stat_database where datname = current_database()");
  await montre('Entrées-sorties par type de processus (pg_stat_io, depuis la remise à zéro)', "select backend_type as processus, object as objet, context as contexte, reads as lectures, pg_size_pretty(coalesce(reads, 0) * op_bytes) as lu, writes as ecritures, pg_size_pretty(coalesce(writes, 0) * op_bytes) as ecrit, extends as extensions, evictions, fsyncs, stats_reset::date as depuis from pg_stat_io where coalesce(reads, 0) + coalesce(writes, 0) + coalesce(extends, 0) > 0 order by coalesce(reads, 0) + coalesce(writes, 0) + coalesce(extends, 0) desc limit 25");
  await montre('Le journal des écritures (WAL)', 'select wal_records as enregistrements, wal_fpi as pages_entieres, pg_size_pretty(wal_bytes) as volume, stats_reset::timestamp(0) as depuis from pg_stat_wal');
  await montre('Les points de contrôle (PG 17)', 'select num_timed as programmes, num_requested as demandes, buffers_written as blocs_ecrits, stats_reset::timestamp(0) as depuis from pg_stat_checkpointer');
  await montre("L'écrivain d'arrière-plan", 'select * from pg_stat_bgwriter');

  const vuePgss = await pgss().catch(() => null);
  if (vuePgss) {
    await montre('Les requêtes comptées depuis quand (pg_stat_statements)', `select dealloc as evincees, stats_reset::timestamp(0) as depuis from ${vuePgss.replace('pg_stat_statements', 'pg_stat_statements_info')}`);
    const colonnes = `r.rolname as role, s.calls as appels, round(s.mean_exec_time::numeric, 1) as ms_moy, round((s.total_exec_time / 1000)::numeric) as s_total, s.rows as lignes, s.shared_blks_read as blocs_lus, pg_size_pretty(s.shared_blks_read * 8192) as lu, s.shared_blks_hit as en_memoire, s.shared_blks_dirtied as salis, s.shared_blks_written as ecrits, s.temp_blks_read + s.temp_blks_written as blocs_temp, ${TEXTE_MASQUE('s.query', 230)} as requete`;
    const de = `from ${vuePgss} s left join pg_roles r on r.oid = s.userid where s.dbid = (select oid from pg_database where datname = current_database())`;
    await montre('Les 25 requêtes qui ont lu le plus de blocs sur le disque', `select ${colonnes} ${de} order by s.shared_blks_read + s.temp_blks_read desc limit 25`);
    await montre('Les 15 requêtes qui ont écrit le plus (blocs salis, écrits, temporaires)', `select ${colonnes} ${de} order by s.shared_blks_dirtied + s.shared_blks_written + s.temp_blks_written desc limit 15`);
    await montre('Les 15 requêtes qui ont pris le plus de temps', `select ${colonnes} ${de} order by s.total_exec_time desc limit 15`);
    await montre('Les 15 requêtes les plus appelées', `select ${colonnes} ${de} order by s.calls desc limit 15`);
    await montre('Le temps et les lectures par rôle', `select r.rolname as role, sum(s.calls) as appels, round((sum(s.total_exec_time) / 1000)::numeric) as s_total, sum(s.shared_blks_read) as blocs_lus, pg_size_pretty(sum(s.shared_blks_read) * 8192) as lu, sum(s.shared_blks_dirtied) as salis ${de} group by 1 order by 4 desc`);
  } else {
    titre('pg_stat_statements');
    console.log("(l'extension n'est pas installée)");
  }

  await montre('Les 25 tables les plus lues sur le disque (tas, index, toast)', "select s.schemaname || '.' || s.relname as table_, pg_size_pretty(pg_total_relation_size(s.relid)) as taille, pg_size_pretty(pg_indexes_size(s.relid)) as index_, s.n_live_tup as lignes, s.n_dead_tup as mortes, io.heap_blks_read as tas_lu, io.idx_blks_read as idx_lu, coalesce(io.toast_blks_read, 0) + coalesce(io.tidx_blks_read, 0) as toast_lu, round(100.0 * (io.heap_blks_hit + io.idx_blks_hit) / nullif(io.heap_blks_hit + io.idx_blks_hit + io.heap_blks_read + io.idx_blks_read, 0), 1) as pct_memoire, s.seq_scan as balayages, s.seq_tup_read as lignes_balayees, s.idx_scan, s.n_tup_ins as ins, s.n_tup_upd as upd, s.n_tup_hot_upd as hot, s.n_tup_del as del, s.autovacuum_count as autovac, s.autoanalyze_count as autoanal, s.last_autovacuum::timestamp(0) as dernier_autovac from pg_stat_all_tables s join pg_statio_all_tables io on io.relid = s.relid where s.schemaname not in ('pg_catalog', 'information_schema') and s.schemaname not like 'pg_toast%' order by coalesce(io.heap_blks_read, 0) + coalesce(io.idx_blks_read, 0) + coalesce(io.toast_blks_read, 0) + coalesce(io.tidx_blks_read, 0) desc limit 25");
  await montre('Les 15 tables les plus balayées en entier (lignes lues par balayage séquentiel)', "select s.schemaname || '.' || s.relname as table_, pg_size_pretty(pg_relation_size(s.relid)) as tas, s.n_live_tup as lignes, s.seq_scan as balayages, s.seq_tup_read as lignes_balayees, round(s.seq_tup_read::numeric / nullif(s.seq_scan, 0)) as lignes_par_balayage, s.idx_scan from pg_stat_all_tables s where s.schemaname not in ('pg_catalog', 'information_schema') and s.schemaname not like 'pg_toast%' order by s.seq_tup_read desc limit 15");
  await montre('Les 20 plus gros index, et combien de fois ils servent', "select i.schemaname || '.' || i.relname as table_, i.indexrelname as index_, pg_size_pretty(pg_relation_size(i.indexrelid)) as taille, i.idx_scan as utilisations, io.idx_blks_read as lus from pg_stat_all_indexes i join pg_statio_all_indexes io on io.indexrelid = i.indexrelid where i.schemaname not in ('pg_catalog', 'information_schema') and i.schemaname not like 'pg_toast%' order by pg_relation_size(i.indexrelid) desc limit 20");
  await montre('Les tâches programmées (pg_cron)', 'select jobid, jobname, schedule, active from cron.job order by jobid');
  await montre("L'historique de pg_cron et les réponses de pg_net (taille)", "select c.relname as table_, pg_size_pretty(pg_total_relation_size(c.oid)) as taille, c.reltuples::bigint as lignes_estimees from pg_class c join pg_namespace n on n.oid = c.relnamespace where (n.nspname, c.relname) in (('cron', 'job_run_details'), ('net', '_http_response'), ('net', 'http_request_queue'))");
  await montre('Les 5 000 dernières exécutions de pg_cron, par tâche', "select d.jobid, j.jobname, count(*) as executions, min(d.start_time)::timestamp(0) as depuis, round(avg(extract(epoch from (d.end_time - d.start_time)))::numeric, 2) as s_moy, round(max(extract(epoch from (d.end_time - d.start_time)))::numeric, 1) as s_max, count(*) filter (where d.status <> 'succeeded') as echecs from cron.job_run_details d left join cron.job j on j.jobid = d.jobid where d.runid > (select max(runid) - 5000 from cron.job_run_details) group by 1, 2 order by 3 desc");
  await montre('Les connexions en ce moment', "select coalesce(backend_type, '?') as type_, coalesce(state, '') as etat, coalesce(usename::text, '') as role, coalesce(application_name, '') as application, count(*) as n from pg_stat_activity group by 1, 2, 3, 4 order by n desc limit 25");
  await montre('Les créneaux de réplication', 'select slot_name, slot_type, active, pg_size_pretty(pg_wal_lsn_diff(pg_current_wal_lsn(), restart_lsn)) as wal_retenu from pg_replication_slots');
  await montre('Le ménage en cours (autovacuum)', "select p.pid, p.relid::regclass::text as table_, p.phase, p.heap_blks_total, p.heap_blks_scanned from pg_stat_progress_vacuum p");
  // Les fonctions de comptage que le site appelle (certaines n'existent qu'en
  // production, créées à la main) et les index des tables qu'elles lisent.
  await montre('Les fonctions de comptage du site (définition)', "select p.proname as fonction, regexp_replace(pg_get_functiondef(p.oid), '\\s+', ' ', 'g') as definition from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and p.proname in ('get_quiz_counts', 'get_quiz_total', 'get_quiz_starts_counts', 'get_quiz_starts_total', 'get_dilemme_total', 'get_dilemme_counts', 'get_pour_contre_total', 'get_pour_contre_counts', 'get_oui_non_counts', 'get_purete_stats', 'get_article_lectures') order by 1");
  await montre('Les index des tables de parties et de votes', "select tablename as table_, indexname as index_, indexdef as definition from pg_indexes where schemaname = 'public' and tablename in ('quiz_starts', 'quiz_completions', 'oui_non_votes', 'dilemme_votes', 'pour_contre_votes', 'purete_scores') order by 1, 2");
  await montre('Les déclencheurs des tables de parties', "select c.relname as table_, t.tgname as declencheur, pg_get_triggerdef(t.oid) as definition from pg_trigger t join pg_class c on c.oid = t.tgrelid join pg_namespace n on n.oid = c.relnamespace where n.nspname = 'public' and c.relname in ('quiz_starts', 'quiz_completions') and not t.tgisinternal order by 1, 2");

  if (!intervalle) return;

  // ── Pendant quelques minutes : ce qui se passe maintenant ──
  const cles = await clesService().catch(() => []);
  let cle = null;
  let m0 = null;
  for (const c of cles) {
    const r = await metriques(c.cle);
    console.log(`\nMétriques de la machine, clé ${c.nom} : HTTP ${r.statut}`);
    if (r.m) { cle = c.cle; m0 = r; break; }
  }
  const r0 = await releve(vuePgss);
  const actifs = [];
  const instantane = async () => {
    try {
      const l = await sql(`select backend_type, state, wait_event_type, wait_event, usename::text as role, round(extract(epoch from now() - query_start)::numeric, 1) as s, ${TEXTE_MASQUE('query', 160)} as requete from pg_stat_activity where state is not null and state <> 'idle' and pid <> pg_backend_pid()`);
      actifs.push(...l.map((x) => ({ ...x, a: new Date().toISOString().slice(11, 19) })));
    } catch { /* un relevé perdu ne change rien */ }
  };
  console.log(`\nPremier relevé à ${new Date().toISOString().slice(11, 19)} UTC, le second dans ${intervalle} s (un coup d'œil sur les requêtes en cours toutes les 15 s).`);
  for (let t = 0; t < intervalle; t += 15) { await instantane(); await attendre(Math.min(15, intervalle - t)); }
  const m1 = cle ? await metriques(cle) : null;
  const r1 = await releve(vuePgss);

  if (m0 && m1?.m) {
    const dt = m1.t - m0.t;
    titre(`La machine pendant ${Math.round(dt)} s (métriques)`);
    const prop = (nom) => {
      const avant = new Map((m0.m.get(nom) || []).map((s) => [cleEtiquettes(s.etiquettes), s.v]));
      return (m1.m.get(nom) || []).map((s) => ({ e: s.etiquettes, d: s.v - (avant.get(cleEtiquettes(s.etiquettes)) ?? s.v) }));
    };
    const disques = new Set((m1.m.get('node_disk_read_bytes_total') || []).map((s) => s.etiquettes.device));
    for (const d of disques) {
      const v = (nom) => (prop(nom).find((x) => x.e.device === d)?.d || 0);
      const lu = v('node_disk_read_bytes_total');
      const ecrit = v('node_disk_written_bytes_total');
      const lectures = v('node_disk_reads_completed_total');
      const ecritures = v('node_disk_writes_completed_total');
      const occupe = v('node_disk_io_time_seconds_total');
      if (!lu && !ecrit && !lectures && !ecritures) continue;
      console.log(`disque ${d} : lu ${mo(lu)} (${(lu / dt / 1048576).toFixed(2)} Mo/s, ${(lectures / dt).toFixed(1)} lectures/s), écrit ${mo(ecrit)} (${(ecrit / dt / 1048576).toFixed(2)} Mo/s, ${(ecritures / dt).toFixed(1)} écritures/s), occupé ${(100 * occupe / dt).toFixed(1)} % du temps`);
      const demarrage = somme(m1.m, 'node_boot_time_seconds');
      if (demarrage) {
        const depuis = m1.t - demarrage;
        const total = (nom) => (m1.m.get(nom) || []).find((s) => s.etiquettes.device === d)?.v || 0;
        console.log(`  depuis le démarrage de la machine (${(depuis / 86400).toFixed(1)} jours) : lu ${(total('node_disk_read_bytes_total') / depuis / 1048576).toFixed(2)} Mo/s en moyenne, écrit ${(total('node_disk_written_bytes_total') / depuis / 1048576).toFixed(2)} Mo/s, ${((total('node_disk_reads_completed_total') + total('node_disk_writes_completed_total')) / depuis).toFixed(1)} opérations/s`);
      }
    }
    const cpu = prop('node_cpu_seconds_total');
    const parMode = {};
    for (const x of cpu) parMode[x.e.mode] = (parMode[x.e.mode] || 0) + x.d;
    const totalCpu = Object.values(parMode).reduce((a, b) => a + b, 0) || 1;
    console.log(`processeur : ${Object.entries(parMode).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k} ${(100 * v / totalCpu).toFixed(1)} %`).join(', ')}`);
    const memT = somme(m1.m, 'node_memory_MemTotal_bytes');
    const memD = somme(m1.m, 'node_memory_MemAvailable_bytes');
    const cache = somme(m1.m, 'node_memory_Cached_bytes');
    if (memT) console.log(`mémoire : ${mo(memT)} en tout, ${mo(memD)} disponibles, ${mo(cache)} de cache des fichiers`);
    // La mémoire en détail, et ce qu'elle fait lire au disque : la mémoire
    // d'échange (swap) et les défauts de page majeurs (une page de programme
    // ou de fichier qu'il faut relire sur le disque parce qu'elle a été
    // chassée de la mémoire).
    const detail = ['MemFree', 'Buffers', 'Cached', 'Shmem', 'AnonPages', 'Active_file', 'Inactive_file', 'Mapped', 'SwapTotal', 'SwapFree', 'SwapCached']
      .filter((k) => m1.m.has(`node_memory_${k}_bytes`)).map((k) => [k, somme(m1.m, `node_memory_${k}_bytes`)]);
    console.log(`mémoire en détail : ${detail.map(([k, v]) => `${k} ${mo(v)}`).join(', ')}`);
    const vm = (nom) => prop(nom).reduce((a, x) => a + x.d, 0);
    const pswpin = vm('node_vmstat_pswpin'), pswpout = vm('node_vmstat_pswpout');
    const majeurs = vm('node_vmstat_pgmajfault'), pgpgin = vm('node_vmstat_pgpgin'), pgpgout = vm('node_vmstat_pgpgout');
    console.log(`pendant la mesure : ${(pswpin / dt).toFixed(1)} pages relues de la mémoire d'échange par seconde (${mo(pswpin * 4096)}), ${(pswpout / dt).toFixed(1)} écrites (${mo(pswpout * 4096)}), ${(majeurs / dt).toFixed(1)} défauts de page majeurs par seconde, ${(pgpgin / dt / 1024).toFixed(2)} Mo/s lus par la pagination, ${(pgpgout / dt / 1024).toFixed(2)} Mo/s écrits`);
    titre('Les systèmes de fichiers (disque, point de montage, taille, libre)');
    for (const s of (m1.m.get('node_filesystem_size_bytes') || [])) {
      if (!/^\/dev\//.test(s.etiquettes.device || '')) continue;
      const libre = (m1.m.get('node_filesystem_avail_bytes') || []).find((x) => x.etiquettes.device === s.etiquettes.device && x.etiquettes.mountpoint === s.etiquettes.mountpoint);
      console.log(`${s.etiquettes.device} sur ${s.etiquettes.mountpoint} : ${mo(s.v)}, ${libre ? mo(libre.v) : '?'} libres`);
    }
    const pression = prop('node_pressure_io_waiting_seconds_total')[0];
    if (pression) console.log(`pression d'entrées-sorties : des processus ont attendu le disque ${(100 * pression.d / dt).toFixed(1)} % du temps`);
    titre('Les métriques qui parlent de disque, de crédit ou de budget (valeur actuelle)');
    for (const [nom, series] of m1.m) {
      if (!/disk_io|balance|budget|burst|credit|ebs|iops|throughput/i.test(nom)) continue;
      for (const s of series.slice(0, 6)) console.log(`${nom}{${cleEtiquettes(s.etiquettes)}} ${s.v}`);
    }
  } else {
    titre('La machine');
    console.log('(métriques illisibles : aucune clé acceptée)');
  }

  titre(`La base pendant ${intervalle} s`);
  if (r0.base?.[0] && r1.base?.[0]) {
    const a = r0.base[0]; const b = r1.base[0];
    const lus = n(b.blks_read) - n(a.blks_read);
    const memoire = n(b.blks_hit) - n(a.blks_hit);
    console.log(`blocs lus hors de la mémoire de Postgres : ${lus} (${mo(lus * 8192)}, ${(parS(lus * 8192) / 1048576).toFixed(2)} Mo/s), en mémoire ${memoire} (${(100 * memoire / Math.max(1, lus + memoire)).toFixed(2)} %), fichiers temporaires ${mo(n(b.temp_bytes) - n(a.temp_bytes))}`);
    console.log(`lignes écrites ${n(b.tup_inserted) - n(a.tup_inserted)}, modifiées ${n(b.tup_updated) - n(a.tup_updated)}, effacées ${n(b.tup_deleted) - n(a.tup_deleted)}, transactions ${n(b.xact_commit) - n(a.xact_commit)}`);
  }
  if (r0.wal?.[0] && r1.wal?.[0]) console.log(`journal des écritures : ${mo(n(r1.wal[0].wal_bytes) - n(r0.wal[0].wal_bytes))}, dont ${n(r1.wal[0].wal_fpi) - n(r0.wal[0].wal_fpi)} pages entières`);

  if (r0.io && r1.io) {
    titre(`Entrées-sorties par type de processus pendant ${intervalle} s (blocs de 8 Ko)`);
    const avant = new Map(r0.io.map((l) => [`${l.backend_type}|${l.object}|${l.context}`, l]));
    const lignes = r1.io.map((l) => {
      const a = avant.get(`${l.backend_type}|${l.object}|${l.context}`) || {};
      return { processus: l.backend_type, objet: l.object, contexte: l.context, lectures: n(l.lectures) - n(a.lectures), ecritures: n(l.ecritures) - n(a.ecritures), extensions: n(l.extensions) - n(a.extensions), evictions: n(l.evictions) - n(a.evictions) };
    }).filter((l) => l.lectures + l.ecritures + l.extensions > 0).sort((x, y) => (y.lectures + y.ecritures + y.extensions) - (x.lectures + x.ecritures + x.extensions));
    tableau(lignes.slice(0, 20));
  } else if (r0.io_erreur) console.log(`(pg_stat_io illisible : ${r0.io_erreur.slice(0, 120)})`);

  if (r0.tables && r1.tables) {
    titre(`Les tables les plus lues sur le disque pendant ${intervalle} s`);
    const avant = parId(r0.tables);
    const lignes = r1.tables.map((l) => {
      const a = avant.get(l.id) || l;
      const d = (k) => n(l[k]) - n(a[k]);
      return { table_: l.table_, tas_lu: d('heap_lu'), idx_lu: d('idx_lu'), toast_lu: d('toast_lu'), en_memoire: d('en_memoire'), balayages: d('seq_scan'), lignes_balayees: d('seq_tup_read'), idx_scan: d('idx_scan'), ins: d('n_tup_ins'), upd: d('n_tup_upd'), del: d('n_tup_del') };
    });
    tableau(lignes.filter((l) => l.tas_lu + l.idx_lu + l.toast_lu > 0).sort((x, y) => (y.tas_lu + y.idx_lu + y.toast_lu) - (x.tas_lu + x.idx_lu + x.toast_lu)).slice(0, 15));
    titre(`Les tables les plus écrites pendant ${intervalle} s`);
    tableau(lignes.filter((l) => l.ins + l.upd + l.del > 0).sort((x, y) => (y.ins + y.upd + y.del) - (x.ins + x.upd + x.del)).slice(0, 15));
    titre(`Les tables balayées en entier pendant ${intervalle} s`);
    tableau(lignes.filter((l) => l.lignes_balayees > 0).sort((x, y) => y.lignes_balayees - x.lignes_balayees).slice(0, 10));
  }

  if (r0.requetes && r1.requetes) {
    const avant = parId(r0.requetes);
    const deltas = r1.requetes.map((l) => {
      const a = avant.get(l.id);
      const d = (k) => n(l[k]) - n(a ? a[k] : 0);
      return { id: l.id, nouvelle: !a, appels: d('calls'), ms: d('total_exec_time'), lus: d('shared_blks_read'), memoire: d('shared_blks_hit'), salis: d('shared_blks_dirtied'), ecrits: d('shared_blks_written'), temp: d('temp_blks_read') + d('temp_blks_written') };
    }).filter((x) => x.appels > 0);
    const textes = async (liste) => {
      if (!liste.length) return new Map();
      const ids = liste.map((x) => `'${x.id.replace(/[^0-9:-]/g, '')}'`).join(',');
      const l = await sql(`select s.queryid::text || ':' || s.userid::text as id, r.rolname as role, ${TEXTE_MASQUE('s.query', 200)} as requete from ${vuePgss} s left join pg_roles r on r.oid = s.userid where (s.queryid::text || ':' || s.userid::text) in (${ids})`).catch(() => []);
      return new Map(l.map((x) => [x.id, x]));
    };
    const montrer = async (t, tri) => {
      titre(t);
      const top = deltas.slice().sort(tri).slice(0, 15);
      const tx = await textes(top);
      tableau(top.map((x) => ({ role: tx.get(x.id)?.role || '', appels: x.appels, ms_total: Math.round(x.ms), ms_moy: Math.round(x.ms / x.appels), blocs_lus: x.lus, lu: mo(x.lus * 8192), en_memoire: x.memoire, salis: x.salis, temp: x.temp, nouvelle: x.nouvelle ? 'oui' : '', requete: tx.get(x.id)?.requete || '' })));
    };
    await montrer(`Les requêtes qui ont lu le plus sur le disque pendant ${intervalle} s`, (x, y) => (y.lus + y.temp) - (x.lus + x.temp));
    await montrer(`Les requêtes qui ont pris le plus de temps pendant ${intervalle} s`, (x, y) => y.ms - x.ms);
    await montrer(`Les requêtes les plus appelées pendant ${intervalle} s`, (x, y) => y.appels - x.appels);
  }

  titre(`Les requêtes en cours vues pendant ${intervalle} s (un coup d'œil toutes les 15 s)`);
  const vues = new Map();
  for (const x of actifs) {
    const k = `${x.backend_type}|${x.role}|${x.requete}`;
    const v = vues.get(k) || { fois: 0, s_max: 0, attente: new Set(), ...x };
    v.fois++; v.s_max = Math.max(v.s_max, n(x.s)); if (x.wait_event) v.attente.add(`${x.wait_event_type}:${x.wait_event}`);
    vues.set(k, v);
  }
  tableau([...vues.values()].sort((a, b) => b.fois - a.fois).slice(0, 20).map((v) => ({ type_: v.backend_type, role: v.role, vue: v.fois, s_max: v.s_max, attente: [...v.attente].join(' '), requete: v.requete })));
}

if (import.meta.url === `file://${process.argv[1]}`) {
  principal().catch((e) => { console.error(e); process.exit(1); });
}
