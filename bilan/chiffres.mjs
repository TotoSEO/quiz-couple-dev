// Les chiffres de l'onglet Évaluation de l'admin et ceux du parcours e-mail,
// lus avec la clé de service plutôt qu'avec le mot de passe de l'admin
// (25 octobre 2026, Thomas : « est-ce que tu arrives à accéder aux données de
// l'onglet évaluation pour analyser ? ») : get_bilan_tableau,
// get_bilan_celib (« Où en êtes-vous ? » au départ seul(e) et l'enquête des
// célibataires, 25 octobre 2026), get_bilan_point (« Le point sur ma
// relation » et la carte des tests célibataires, 4 novembre 2026),
// get_bilan_offres (l'offre personnelle, 30 novembre 2026, sans montant) et
// get_emails_tableau, les mêmes lectures que l'admin, écrites au journal.
// Lecture seule. Rien de personnel : l'adresse des évaluations payées en
// attente du partenaire (attente[].email) est retirée, une adresse tapée dans
// une idée de célibataire aussi, et get_emails_tableau ne rend que des
// comptes. Lancé à la main par bilan-chiffres.yml :
//
//   node bilan/chiffres.mjs [jours]      (30 par défaut, ou JOURS)
//
// Secrets : SUPABASE_ACCESS_TOKEN et SUPABASE_PROJECT_REF, comme le retrait
// d'une vente de test ; en local, SUPABASE_URL et SUPABASE_SERVICE_ROLE_KEY.
import { connexion } from '../emails/base.mjs';
import { PRIX_REGIONS } from '../supabase/functions/_shared/bilan/coeur.mjs';

export function sansAdresse(tableau) {
  for (const a of (tableau && tableau.attente) || []) delete a.email;
  return tableau;
}

// Le journal d'un workflow est public, comme le dépôt : aucun montant n'y
// sort (7 décembre 2026 ; jusque-là, le revenu de l'évaluation jour par jour
// et le montant de chaque vente s'y lisaient). Les ventes se comptent, les
// montants se lisent dans l'admin. Toute clé qui dit un revenu ou un montant
// est retirée, à tous les niveaux.
const CLE_MONTANT = /(^|_)(revenu|revenus|montant|montants|encaisse|ca)(_|$)/;
export function sansMontant(valeur) {
  if (Array.isArray(valeur)) return valeur.map(sansMontant);
  if (!valeur || typeof valeur !== 'object') return valeur;
  const o = {};
  for (const [k, v] of Object.entries(valeur)) if (!CLE_MONTANT.test(k)) o[k] = sansMontant(v);
  return o;
}

// Les idées des célibataires sont du texte libre : une adresse e-mail que
// quelqu'un y aurait tapée ne sort pas au journal.
export function ideesSansAdresse(celib) {
  for (const a of (celib && celib.autres) || []) a.texte = String(a.texte || '').replace(/[^\s@]+@[^\s@]+/g, '[adresse]');
  return celib;
}

// Une journée par ligne, sans ses compteurs à zéro : trente jours de
// quarante compteurs ne se lisent pas en JSON indenté.
export function serieCompacte(serie) {
  return (serie || []).map((j) => {
    const o = {};
    for (const [k, v] of Object.entries(j)) if (k === 'jour' || v) o[k] = v;
    return JSON.stringify(o);
  });
}

// L'analyse (27 octobre 2026, Thomas : « 14500 visites, aucune vente ! [...]
// Trouve des insights, des choses à améliorer ») : le trafic du site par
// langue d'arrivée, et l'entonnoir de l'évaluation par langue, par façon de
// faire, par source et par étape d'arrêt. Les évaluations ne sont lues que
// par leurs colonnes de dates, de langue, de mode, de source et d'étape :
// jamais une réponse, un prénom, une adresse ni la situation.
const LANGUES = ['fr', 'en', 'es', 'de', 'it', 'nl', 'ja'];
export const langueDuChemin = (chemin) => {
  const l = String(chemin || '').split('/')[1];
  return LANGUES.includes(l) ? l : 'fr';
};

// Les visites par langue d'arrivée : les entrées s'additionnent (une visite a
// une seule page d'entrée), les visites d'une page non.
export function traficParLangue(pages) {
  const t = {};
  for (const p of pages || []) {
    const l = langueDuChemin(p.path);
    t[l] = t[l] || { entrees: 0, vues: 0 };
    t[l].entrees += Number(p.entrees) || 0;
    t[l].vues += Number(p.pages_vues) || 0;
  }
  return t;
}

const ETAPES_ENTONNOIR = ['creees', 'a_repondu', 'a_fini', 'b_rejoint', 'b_fini', 'completes', 'paiement_ouvert', 'payees'];
export function entonnoir(lignes, cle) {
  const t = {};
  for (const l of lignes || []) {
    const k = cle(l);
    const e = (t[k] = t[k] || Object.fromEntries(ETAPES_ENTONNOIR.map((x) => [x, 0])));
    const solo = l.mode === 'solo';
    e.creees++;
    if (l.a_etape || l.a_fini) e.a_repondu++;
    if (l.a_fini) e.a_fini++;
    if (!solo && l.b_consent) e.b_rejoint++;
    if (!solo && l.b_fini) e.b_fini++;
    if (l.a_fini && (solo || l.b_fini)) e.completes++;
    if (l.renonciation_le) e.paiement_ouvert++;
    if (l.paye_le) e.payees++;
  }
  return t;
}

// À deux, le rythme de celles qui vont au bout : le partenaire arrivé moins
// d'une heure après la création (le couple la fait ensemble), plus tard le
// même jour, ou un autre jour, et ce que chacun de ces cas paie.
export function rythmeDuo(lignes) {
  const t = {};
  const h = (a, b) => (new Date(b) - new Date(a)) / 3600000;
  for (const l of lignes || []) {
    if (l.mode === 'solo' || !l.b_consent) continue;
    const d = h(l.cree_le, l.b_consent);
    const k = `${l.lang} partenaire ${d < 1 ? 'en moins d\'une heure' : d < 24 ? 'le même jour' : 'un autre jour'}`;
    const e = (t[k] = t[k] || { rejoints: 0, completes: 0, paiement_ouvert: 0, payees: 0 });
    e.rejoints++;
    if (l.a_fini && l.b_fini) e.completes++;
    if (l.renonciation_le) e.paiement_ouvert++;
    if (l.paye_le) e.payees++;
  }
  return Object.fromEntries(Object.entries(t).sort());
}

// Chaque évaluation allée au bout, dans l'ordre où elle l'a été (27 octobre
// 2026, Thomas : « est-ce qu'on n'aurait pas arrêté d'avoir des conversions
// depuis que tu as mis en place la synthèse gratuite ? ») : l'heure de Paris
// où la dernière réponse est arrivée, la langue, la façon de faire, la
// source, et ce qui a suivi (page de paiement ouverte, vente). Des dates
// seulement, à mettre en face des mises en ligne.
const heureParis = (iso) => (iso ? new Intl.DateTimeFormat('fr-FR', {
  timeZone: 'Europe/Paris', day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
}).format(new Date(iso)) : '');
export function completesDansLOrdre(lignes) {
  return (lignes || [])
    .filter((l) => l.a_fini && (l.mode === 'solo' || l.b_fini))
    .map((l) => ({ l, fin: l.mode === 'solo' ? l.a_fini : (l.a_fini > l.b_fini ? l.a_fini : l.b_fini) }))
    .sort((x, y) => (x.fin < y.fin ? -1 : x.fin > y.fin ? 1 : 0))
    .map(({ l, fin }) => `${heureParis(fin)} · ${l.lang} · ${l.mode} · source ${l.src || 'direct'}`
      + (l.renonciation_le ? ` · paiement ouvert ${heureParis(l.renonciation_le)}` : '')
      + (l.paye_le ? ` · payée ${heureParis(l.paye_le)}` : ''));
}

// Les dernières heures, par tranche de trois heures de la création (heure de
// Paris), à deux et seul(e) : créées, créateur au bout, partenaire arrivé et
// au bout, l'étape où s'arrêtent ceux qui n'ont pas fini, et combien de
// minutes ils ont répondu avant de s'arrêter (création → dernière activité,
// médiane). Le 20 novembre 2026, aucune évaluation n'était allée au bout le
// 19 entre 1 h et 17 h 35, contre 6 à 17 les autres jours : cette lecture dit
// si l'on ne commençait pas, ou si l'on s'arrêtait en route, et où.
export function parTranche(lignes, depuis) {
  const fmt = new Intl.DateTimeFormat('fr-FR', { timeZone: 'Europe/Paris', day: '2-digit', month: '2-digit', hour: '2-digit', hourCycle: 'h23' });
  const t = new Map();
  for (const l of lignes || []) {
    if (l.cree_le < depuis) continue;
    const p = fmt.formatToParts(new Date(l.cree_le));
    const v = (n) => (p.find((x) => x.type === n) || {}).value;
    const h = Math.floor(Number(v('hour')) / 3) * 3;
    const k = `${v('day')}/${v('month')} ${String(h).padStart(2, '0')}-${String(h + 3).padStart(2, '0')} h · ${l.mode === 'solo' ? (l.formule === 'point' ? 'point' : 'seul') : 'deux'}`;
    if (!t.has(k)) t.set(k, { creees: 0, a_fini: 0, b_arrive: 0, b_fini: 0, arrets: {}, minutes: [] });
    const e = t.get(k);
    e.creees++;
    if (l.a_fini) e.a_fini++;
    if (l.b_consent) e.b_arrive++;
    if (l.b_fini) e.b_fini++;
    if (!l.a_fini) {
      const s = l.a_etape || 'aucune';
      e.arrets[s] = (e.arrets[s] || 0) + 1;
      if (l.maj_le) e.minutes.push(Math.round((new Date(l.maj_le) - new Date(l.cree_le)) / 60000));
    }
  }
  return [...t.entries()].sort().map(([k, e]) => {
    const m = e.minutes.sort((a, b) => a - b);
    const med = m.length ? m[Math.floor(m.length / 2)] : null;
    const arrets = Object.entries(e.arrets).sort((a, b) => b[1] - a[1]).slice(0, 4).map(([s, n]) => `${s} ${n}`).join(', ');
    return `${k.padEnd(28)} créées ${String(e.creees).padStart(3)} · créateur au bout ${String(e.a_fini).padStart(2)} · partenaire arrivé ${String(e.b_arrive).padStart(2)}, au bout ${String(e.b_fini).padStart(2)}`
      + (arrets ? ` · arrêts : ${arrets}` : '') + (med != null ? ` · médiane avant l'arrêt ${med} min` : '');
  });
}

// Où s'arrête la personne qui a créé l'évaluation et n'a pas fini : l'étape
// gardée dans a_etape (le premier domaine pas fini), « aucune » si elle n'a
// rien envoyé.
export function arretsCreateur(lignes) {
  const t = {};
  for (const l of lignes || []) {
    if (l.a_fini) continue;
    const k = l.a_etape || 'aucune';
    t[k] = (t[k] || 0) + 1;
  }
  return Object.fromEntries(Object.entries(t).sort((a, b) => b[1] - a[1]));
}

// Les évaluations à deux, jour par jour (heure de Paris, jour de la
// création) et langue par langue (2 novembre 2026, Thomas : « aucune vente
// depuis 4 jours alors qu'avant j'en avais une au moins tous les deux
// jours ») : créées / allées au bout des deux côtés / payées.
const jourParis = (iso) => new Intl.DateTimeFormat('fr-CA', { timeZone: 'Europe/Paris', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date(iso));
export function duoParJour(lignes) {
  const t = {};
  for (const l of lignes || []) {
    if (l.mode === 'solo') continue;
    const j = jourParis(l.cree_le);
    const parLangue = (t[j] = t[j] || {});
    const e = (parLangue[l.lang] = parLangue[l.lang] || { creees: 0, completes: 0, payees: 0 });
    e.creees++;
    if (l.a_fini && l.b_fini) e.completes++;
    if (l.paye_le) e.payees++;
  }
  return Object.keys(t).sort().map((j) => `${j} · ` + Object.entries(t[j])
    .sort((a, b) => b[1].creees - a[1].creees || (a[0] < b[0] ? -1 : 1))
    .map(([lang, e]) => `${lang} ${e.creees}/${e.completes}/${e.payees}`).join(' · '));
}

// Les visites de quelques pages jour par jour. get_trafic_pages compte une
// fenêtre qui finit aujourd'hui (p_days = 1 : aujourd'hui, 2 : hier et
// aujourd'hui...) : la différence de deux fenêtres voisines donne un jour.
// fenetres[d] est la réponse pour p_days = d (fenetres[0] absente = rien).
export function visitesParJour(fenetres, pages, aujourdhui) {
  const somme = (lignes, chemin) => (lignes || []).filter((p) => p.path === chemin).reduce((s, p) => s + (Number(p.visites) || 0), 0);
  const lignes = [];
  for (let k = fenetres.length - 2; k >= 0; k--) {
    const jour = new Date(Date.parse(aujourdhui + 'T12:00:00Z') - k * 86400000).toISOString().slice(0, 10);
    const parts = pages.map(([etiquette, chemin]) => `${etiquette} ${somme(fenetres[k + 1], chemin) - somme(fenetres[k], chemin)}`);
    lignes.push(`${jour} · ${parts.join(' · ')}`);
  }
  return lignes;
}

const PAGES_DU_JOUR = [
  ['éval fr', '/evaluation-de-couple/'], ['éval en', '/en/relationship-assessment/'], ['éval es', '/es/evaluacion-de-pareja/'],
  ['éval it', '/it/valutazione-di-coppia/'], ['éval de', '/de/beziehungsanalyse/'], ['éval nl', '/nl/relatiecheck/'],
  ['test en', '/en/relationship-test/'], ['résultat en', '/en/relationship-test/resultat/'],
  ['accueil en', '/en/'],
];

const tableau = (titre, t) => {
  console.log(titre);
  for (const [k, v] of Object.entries(t).sort((a, b) => (b[1].creees || 0) - (a[1].creees || 0))) {
    console.log(`  ${k.padEnd(28)} ${ETAPES_ENTONNOIR.map((x) => `${x} ${v[x]}`).join(' · ')}`);
  }
};

async function analyse(base, jours) {
  try {
    const pages = await base.rpc('get_trafic_pages', { p_days: 7 });
    console.log('\nTrafic des 7 derniers jours, par langue d\'arrivée (get_trafic_pages, entrées) :');
    console.log(JSON.stringify(traficParLangue(pages)));
    console.log('Les 30 premières pages d\'entrée :');
    for (const p of [...pages].sort((a, b) => b.entrees - a.entrees).slice(0, 30)) {
      console.log(`  ${String(p.entrees).padStart(6)} entrées · ${String(p.visites).padStart(6)} visites · ${p.path}`);
    }
    const evaluation = pages.filter((p) => p.route_key === 'bilanCouple' || /evaluation-de-couple|relationship-assessment|evaluacion-de-pareja|beziehungsanalyse|valutazione-di-coppia/.test(p.path));
    console.log('La page de l\'évaluation :');
    for (const p of evaluation) console.log(`  ${String(p.visites).padStart(6)} visites · ${String(p.entrees).padStart(5)} entrées · ${p.path}`);
    const resultats = pages.filter((p) => /\/resultat\/?$/.test(p.path)).sort((a, b) => b.visites - a.visites).slice(0, 25);
    console.log('Les écrans de résultat les plus vus :');
    for (const p of resultats) console.log(`  ${String(p.visites).padStart(6)} visites · ${p.path}`);
  } catch (e) {
    console.log(`\nTrafic par page : ${e.message}`);
  }
  try {
    const N = Math.min(jours, 21);
    const fenetres = [null];
    for (let d = 1; d <= N + 1; d++) fenetres[d] = await base.rpc('get_trafic_pages', { p_days: d });
    console.log(`\nVisites jour par jour, ${N} derniers jours (différence des fenêtres de get_trafic_pages, aujourd'hui en cours) :`);
    for (const l of visitesParJour(fenetres, PAGES_DU_JOUR, jourParis(new Date().toISOString()))) console.log('  ' + l);
  } catch (e) {
    console.log(`\nVisites jour par jour : ${e.message}`);
  }
  try {
    const sources = await base.rpc('get_trafic_sources', { p_days: 7 });
    console.log('\nSources des visites, 7 derniers jours (get_trafic_sources) :');
    for (const s of sources.slice(0, 20)) console.log(`  ${String(s.visites).padStart(7)} · ${s.source}`);
  } catch (e) {
    console.log(`\nSources : ${e.message}`);
  }
  try {
    const depuis = new Date(Date.now() - jours * 86400000).toISOString();
    const colonnes = 'lang,mode,formule,src,cree_le,maj_le,a_etape,a_fini,b_consent,b_fini,renonciation_le,paye_le,paiement_montant';
    const lignes = [];
    for (let offset = 0; offset < 20000; offset += 1000) {
      const lot = await base.select('bilans', `select=${colonnes}&cree_le=gte.${depuis}&order=cree_le.asc&limit=1000&offset=${offset}`);
      // Le bilan célibataire a sa propre lecture (get_bilan_celibataire, plus bas).
      lignes.push(...lot.filter((l) => l.formule !== 'celib'));
      if (lot.length < 1000) break;
    }
    // le 25 octobre 2026 au soir : l'adresse au départ et le temps à deux en premier domaine
    const bascule = '2026-10-25T18:00:00Z';
    console.log(`\nÉvaluations créées depuis ${jours} jours, lues dans leurs dates (${lignes.length}) :`);
    tableau('Par langue et façon de faire :', entonnoir(lignes, (l) => `${l.lang} ${l.mode}`));
    tableau('Par source :', entonnoir(lignes, (l) => l.src || 'direct'));
    tableau('Avant et après le 25 octobre au soir :', entonnoir(lignes, (l) => `${l.cree_le < bascule ? 'avant' : 'après'} ${l.mode}`));
    // Le 27 octobre 2026 vers midi UTC, la mise en ligne : l'invitation au
    // même moment (QR code en grand) et le prix de l'Amérique latine.
    const bascule27 = '2026-10-27T12:00:00Z';
    tableau('Avant et après le 27 octobre (QR code en grand, prix Amérique latine) :', entonnoir(lignes, (l) => `${l.cree_le < bascule27 ? 'avant' : 'après'} ${l.lang} ${l.mode}`));
    console.log('À deux, jour par jour (heure de Paris de la création), par langue : créées/complètes/payées :');
    for (const l of duoParJour(lignes)) console.log('  ' + l);
    const auPrixRegion = Object.fromEntries(Object.entries(PRIX_REGIONS).map(([z, c]) => [z, lignes.filter((l) => l.paye_le && l.paiement_montant === c).length]));
    console.log('Ventes au prix d\'une région :', JSON.stringify(auPrixRegion));
    console.log('Les évaluations allées au bout, dans l\'ordre (heure de Paris de la dernière réponse) :');
    for (const l of completesDansLOrdre(lignes)) console.log('  ' + l);
    console.log('À deux, selon le moment où le partenaire arrive :');
    for (const [k, v] of Object.entries(rythmeDuo(lignes))) console.log(`  ${k.padEnd(36)} ${JSON.stringify(v)}`);
    console.log('Où s\'arrête le créateur, avant le 25 octobre au soir :', JSON.stringify(arretsCreateur(lignes.filter((l) => l.cree_le < bascule))));
    console.log('Où s\'arrête le créateur, depuis :', JSON.stringify(arretsCreateur(lignes.filter((l) => l.cree_le >= bascule))));
    const heures = {};
    for (const l of lignes) {
      const h = new Intl.DateTimeFormat('fr-FR', { timeZone: 'Europe/Paris', hour: '2-digit', hourCycle: 'h23' }).format(new Date(l.cree_le));
      heures[h] = (heures[h] || 0) + 1;
    }
    console.log('Créations par heure de Paris :', JSON.stringify(heures));
    const depuisTranches = new Date(Date.now() - 4 * 86400000).toISOString();
    console.log('\nLes quatre derniers jours, par tranche de trois heures de la création (heure de Paris) :');
    for (const l of parTranche(lignes, depuisTranches)) console.log('  ' + l);
  } catch (e) {
    console.log(`\nÉvaluations par langue : ${e.message}`);
  }
  try {
    // Depuis le 27 octobre 2026 : le partenaire arrivé par le QR code
    // (invitation_vue, clé qr), l'écran « rapport prêt » vu au prix d'une
    // région (offre_vue, clé de la zone) et les pages de paiement ouvertes à
    // ce prix (paiement_region). Depuis le 10 novembre 2026, « chacun son
    // tour sur ce téléphone » (un_telephone, puis invitation_vue clé tel
    // quand le partenaire accepte sur place). Depuis le 19 novembre 2026, la
    // clé de un_telephone dit la façon choisie : question (la même question
    // chacun son tour) ou suite (chacun ses 100 questions).
    const cpt = await base.select('bilan_compteurs', 'select=jour,evenement,cle,n&evenement=in.(invitation_vue,offre_vue,paiement_region,un_telephone)&jour=gte.2026-10-27&order=jour.asc');
    console.log('\nComptes du 27 octobre (QR code, prix d\'une région) et du 10 novembre (un seul téléphone), jour par jour :');
    for (const c of cpt) console.log(`  ${c.jour} · ${c.evenement}${c.cle ? ':' + c.cle : ''} · ${c.n}`);
  } catch (e) {
    console.log(`\nComptes du 27 octobre : ${e.message}`);
  }
  try {
    // Depuis le 13 novembre 2026 : ce que font les gens sur l'offre (le
    // 13, sur dix-neuf couples allés au bout depuis le 10, un seul avait
    // ouvert la page de paiement). Dans l'ordre de l'écran : l'offre vue, le
    // bouton de paiement arrivé à l'écran (achat_vu), l'appui sur la barre
    // collée (colle_clic), la case cochée (case_cochee), le bouton appuyé
    // sans la case (case_manquante), la page de paiement ouverte. À deux =
    // le total moins le seul(e) ; « attente » : l'offre repliée de l'écran
    // d'attente, quand l'autre n'a pas fini.
    const noms = ['offre_vue', 'achat_vu', 'colle_clic', 'case_cochee', 'case_manquante', 'paiement_ouvert'];
    const tous = noms.flatMap((n) => [n, n + '_solo', n + '_point']);
    const lignes = await base.select('bilan_compteurs', `select=jour,evenement,cle,n&evenement=in.(${tous.join(',')})&jour=gte.2026-11-10&order=jour.asc`);
    const jours = new Map();
    for (const l of lignes) {
      if (!jours.has(l.jour)) jours.set(l.jour, {});
      const j = jours.get(l.jour);
      j[l.evenement] = (j[l.evenement] || 0) + l.n;
      if (l.cle === 'attente') j[l.evenement + ':attente'] = (j[l.evenement + ':attente'] || 0) + l.n;
    }
    console.log('\nL\'offre, jour par jour (le bouton vu, la barre et la case sont comptés depuis le 13 novembre 2026) :');
    const v = (j, n) => j[n] || 0;
    for (const [jour, j] of jours) {
      const duo = (n) => v(j, n) - v(j, n + '_solo');
      const att = (n) => (v(j, n + ':attente') ? ` (dont attente ${v(j, n + ':attente')})` : '');
      console.log(`  ${jour} · à deux : offres ${duo('offre_vue')} · bouton vu ${duo('achat_vu')}${att('achat_vu')} · barre ${duo('colle_clic')} · case cochée ${duo('case_cochee')}${att('case_cochee')} · sans la case ${duo('case_manquante')} · Stripe ${duo('paiement_ouvert')}` +
        ` | seul(e) : offres ${v(j, 'offre_vue_solo')} · bouton vu ${v(j, 'achat_vu_solo')} · barre ${v(j, 'colle_clic_solo')} · case cochée ${v(j, 'case_cochee_solo')} · sans la case ${v(j, 'case_manquante_solo')} · Stripe ${v(j, 'paiement_ouvert_solo')}` +
        ` (dont point : offres ${v(j, 'offre_vue_point')} · bouton vu ${v(j, 'achat_vu_point')} · case cochée ${v(j, 'case_cochee_point')})`);
    }
  } catch (e) {
    console.log(`\nL'offre, jour par jour : ${e.message}`);
  }
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const jours = Math.min(400, Math.max(1, parseInt(process.argv[2] || process.env.JOURS || '30', 10) || 30));
  const base = await connexion();
  const bilan = sansMontant(sansAdresse(await base.rpc('get_bilan_tableau', { p_jours: jours })));
  const { serie, ...reste } = bilan || {};
  console.log(`Évaluation, ${jours} derniers jours (get_bilan_tableau), jour par jour :`);
  for (const l of serieCompacte(serie)) console.log('  ' + l);
  console.log('\nLe reste du tableau :');
  console.log(JSON.stringify(reste, null, 1));
  try {
    const celib = ideesSansAdresse(await base.rpc('get_bilan_celib', { p_jours: jours }));
    console.log(`\nSeul(e) : « Où en êtes-vous ? » et l'enquête des célibataires, ${jours} derniers jours (get_bilan_celib) :`);
    console.log(JSON.stringify(celib, null, 1));
  } catch (e) {
    console.log(`\nSeul(e), les célibataires : ${e.message}`);
  }
  // « Le point sur ma relation », le seul(e) depuis le 4 novembre 2026 :
  // son entonnoir jour par jour, puis ses comptes par clé (réponses du
  // départ, ce que dit le rapport, parties, erreurs), la carte des tests
  // célibataires page par page et les sources (l'encart ou la page qui a
  // mené au point). Que des comptes.
  try {
    const point = sansMontant(await base.rpc('get_bilan_point', { p_jours: jours }));
    const { serie: seriePoint, ...restePoint } = point || {};
    console.log(`\nLe point sur ma relation, ${jours} derniers jours (get_bilan_point), jour par jour :`);
    for (const l of serieCompacte(seriePoint)) console.log('  ' + l);
    console.log(JSON.stringify(restePoint, null, 1));
  } catch (e) {
    console.log(`\nLe point sur ma relation : ${e.message}`);
  }
  // Le bilan célibataire (24 décembre 2026, migration 20261224120000) : son
  // entonnoir jour par jour, ses sources et ce que disent les réponses, en
  // comptes, sans montant.
  try {
    const celib = sansMontant(await base.rpc('get_bilan_celibataire', { p_jours: jours }));
    const { serie: serieCelib, ...resteCelib } = celib || {};
    console.log(`\nLe bilan célibataire, ${jours} derniers jours (get_bilan_celibataire), jour par jour :`);
    for (const l of serieCompacte(serieCelib)) console.log('  ' + l);
    console.log(JSON.stringify(resteCelib, null, 1));
  } catch (e) {
    console.log(`\nLe bilan célibataire : ${e.message}`);
  }
  // L'offre personnelle (30 novembre 2026, migration 20261130120000) : les
  // cases cochées, les offres et les e-mails partis, les offres ouvertes sur
  // la page au retour (offre_ouverte, depuis le 4 décembre 2026), l'écran
  // « prêt » vu pendant l'offre et les ventes faites avec elle, par formule
  // (duo, solo, point), sur la période et depuis le début. Que des nombres,
  // sans montant.
  try {
    const offres = await base.rpc('get_bilan_offres', { p_jours: jours });
    console.log(`\nL'offre personnelle, ${jours} derniers jours (get_bilan_offres), événement · formule : période (depuis le début) :`);
    const lignes = Array.isArray(offres && offres.lignes) ? offres.lignes : [];
    if (!lignes.length) console.log('  rien encore');
    for (const l of lignes) console.log(`  ${l.evenement} · ${l.cle || '-'} : ${l.n} (${l.n_total})`);
    if (offres && offres.debut) console.log(`  premier jour compté : ${offres.debut}`);
  } catch (e) {
    console.log(`\nL'offre personnelle : ${e.message}`);
  }
  // Le thème astral (4 décembre 2026, Thomas : « pas de ventes depuis 48h ») :
  // son entonnoir jour par jour, lu dans astro_compteurs (des comptes, jamais
  // un montant), puis les commandes créées et payées chaque jour, lues dans
  // leurs seules dates, leur entrée et leur langue (jamais un prénom ni une
  // adresse). Pour voir où les visiteurs s'arrêtent : la carte vue puis
  // touchée sous un test, la page, le ciel dessiné, le clic sur « Payer ».
  try {
    const depuis = new Date(Date.now() - (Math.min(jours, 60) - 1) * 864e5).toISOString().slice(0, 10);
    const compteurs = await base.select('astro_compteurs', `select=jour,etape,n&jour=gte.${depuis}&order=jour.asc`);
    const parJour = new Map();
    for (const l of compteurs || []) {
      if (/^paye_|^rembourse/.test(l.etape)) continue;
      if (!parJour.has(l.jour)) parJour.set(l.jour, {});
      parJour.get(l.jour)[l.etape] = (parJour.get(l.jour)[l.etape] || 0) + l.n;
    }
    const commandes = await base.select('astro_rapports', `select=cree_le,paye_le,source,lang&cree_le=gte.${depuis}T00:00:00Z&order=cree_le.asc`);
    const jourParis = (iso) => new Date(iso).toLocaleDateString('sv-SE', { timeZone: 'Europe/Paris' });
    const crees = new Map();
    for (const c of commandes || []) {
      const j = jourParis(c.cree_le);
      if (!crees.has(j)) crees.set(j, []);
      crees.get(j).push(`${c.source || '?'}/${c.lang || '?'}${c.paye_le ? ' payée' : ''}`);
    }
    console.log(`\nLe thème astral, jour par jour depuis le ${depuis} (astro_compteurs, sans montant ; cartes : vues/touchées par entrée) :`);
    const v = (j, n) => j[n] || 0;
    const jours2 = [...new Set([...parJour.keys(), ...crees.keys()])].sort();
    for (const jour of jours2) {
      const j = parJour.get(jour) || {};
      const pages = Object.entries(j).filter(([k]) => k.startsWith('page_vue')).map(([k, n]) => `${k === 'page_vue' ? 'sans entrée' : k.slice(9)} ${n}`).join(', ');
      const cartes = ['test', 'date', 'chinois', 'article'].map((s) => {
        const vu = s === 'test' ? v(j, 'carte_vue') : v(j, 'carte_vue_' + s);
        const clic = s === 'test' ? v(j, 'carte_clic') : v(j, 'carte_clic_' + s);
        return `${s} ${vu}/${clic}`;
      }).join(' · ');
      const cmd = crees.get(jour) || [];
      console.log(`  ${jour} · cartes ${cartes} | page ${pages || '0'} | ciel ${v(j, 'ciel_vu')} · clic payer ${v(j, 'paiement_clic')} · rapport vu ${v(j, 'rapport_vu')} | ventes ${v(j, 'paye')} | commandes ${cmd.length}${cmd.length ? ' (' + cmd.join(', ') + ')' : ''}`);
    }
  } catch (e) {
    console.log(`\nLe thème astral : ${e.message}`);
  }
  try {
    const emails = await base.rpc('get_emails_tableau', { p_jours: jours });
    console.log(`\nParcours e-mail, ${jours} derniers jours (get_emails_tableau) :`);
    console.log(JSON.stringify(emails, null, 1));
  } catch (e) {
    console.log(`\nParcours e-mail : ${e.message}`);
  }
  await analyse(base, jours);
}
