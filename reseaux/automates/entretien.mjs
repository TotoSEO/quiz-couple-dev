// Entretien quotidien : jeton Instagram, ménage du stockage, statistiques,
// réserve, et l'état que lit la routine Claude (reseaux/atelier/etat.json).
//
//   node reseaux/automates/entretien.mjs [--etat <fichier>] [--etat-fr <fichier>]
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { connexion } from './lib/supabase.mjs';
import { Instagram, verifierJeton } from './lib/instagram.mjs';
import { derniereAlerte, envoyerAlerte, lignesAlerte, seuilReserve } from './lib/alerte-mail.mjs';
import { ajouterJours, aujourdhui, categorieAttendue, creneauFerme, creneauxOuverts, CRENEAUX, melangeDuCompte, MOTIF_FERME, MOTIF_RETRAIT } from './lib/calendrier.mjs';
import { categoriesIdee, viserCreneaux } from './lib/idees.mjs';

const JOUR = 86400000;
// Un créneau d'aujourd'hui n'est proposé à la routine que s'il commence dans
// plus de trois heures : le temps d'écrire le post et de le rendre (le rendu
// passe toutes les heures).
const MARGE_MIN = 180;
const DEBUTS_DEFAUT = { matin: '06:00', midi: '11:00', soir: '16:00' };

const enMinutes = (hhmm) => { const [h, m] = String(hhmm).split(':').map(Number); return h * 60 + m; };
// l'heure qu'il est dans le fuseau du compte, en minutes depuis minuit
const minutesLocales = (fuseau, maintenant) => {
  const p = new Intl.DateTimeFormat('en-GB', { timeZone: fuseau, hour: '2-digit', minute: '2-digit', hour12: false }).formatToParts(maintenant);
  const lire = (type) => Number(p.find((x) => x.type === type)?.value ?? 0);
  return (lire('hour') % 24) * 60 + lire('minute');
};
const debutCreneau = (compte, creneau) => enMinutes((compte?.creneaux || []).find((c) => c.cle === creneau)?.debut || DEBUTS_DEFAUT[creneau]);

// Une liste d'identifiants dans une adresse (`id=in.(...)`) se découpe par
// lots : le 26 octobre 2026, l'état des mipaps demandait les déclinaisons
// de 370 posts d'un coup (37 signes par identifiant, 14 Ko d'adresse) et
// la passerelle de Supabase coupait la connexion (UND_ERR_HEADERS_OVERFLOW),
// l'entretien s'arrêtait avant d'écrire etat.json et sans envoyer d'alerte.
export const LOT_IDS = 80;
export async function parLots(ids, lire, taille = LOT_IDS) {
  const tout = [];
  for (let i = 0; i < ids.length; i += taille) tout.push(...await lire(ids.slice(i, i + taille)));
  return tout;
}

// Le jeton de Page (connexion Facebook) n'expire pas : on vérifie une fois
// par semaine qu'il marche encore, et on alerte dès qu'il ne répond plus,
// pour que Thomas reconnecte le compte dans l'admin avant le prochain post.
export async function verifierJetons(base, { maintenant = new Date(), verifier = verifierJeton } = {}) {
  const comptes = await base.select('social_comptes', 'select=id,langue,ig_user_id,jeton_expire_le,actif');
  for (const c of comptes) {
    // un compte en pause (Quiz Couple depuis le 28 décembre 2026) ne publie
    // rien : son jeton peut expirer sans alerte
    if (c.actif === false) continue;
    const [j] = await base.select('social_jetons', `select=jeton,obtenu_le,renouvele_le&compte_id=eq.${c.id}`);
    if (!j || !c.ig_user_id) continue;
    const reste = c.jeton_expire_le ? Math.floor((new Date(c.jeton_expire_le) - maintenant) / JOUR) : null;
    if (reste !== null && reste < 10) await base.journal('erreur', 'entretien', `jeton ${c.langue} : ${reste} jours restants, à reconnecter dans l'admin`);
    const derniere = new Date(j.renouvele_le || j.obtenu_le);
    if (maintenant - derniere < 7 * JOUR) continue;
    try {
      const moi = await verifier(j.jeton, c.ig_user_id);
      await base.update('social_jetons', `compte_id=eq.${c.id}`, { renouvele_le: maintenant.toISOString() });
      await base.journal('info', 'entretien', `jeton ${c.langue} vérifié : @${moi.username || '?'} répond`);
    } catch (e) {
      await base.journal('erreur', 'entretien', `jeton ${c.langue} refusé par Meta, à reconnecter dans l'admin : ${e.message}`);
    }
  }
}

// Fichiers lourds supprimés 24 h après la publication, 7 jours après un échec.
// La vignette reste pour l'historique de l'admin.
export async function menage(base, { maintenant = new Date() } = {}) {
  const avant = (ms) => new Date(maintenant.getTime() - ms).toISOString();
  const publiees = await base.select('social_variantes', `select=id,fichiers&statut=eq.publie&publie_le=lt.${avant(JOUR)}&fichiers_supprimes_le=is.null`);
  const echouees = await base.select('social_variantes', `select=id,fichiers&statut=eq.echec&updated_at=lt.${avant(7 * JOUR)}&fichiers_supprimes_le=is.null`);
  // filet : un post rendu mais jamais parti (compte coupé, pause) depuis plus
  // d'un jour passe en échec et libère le stockage
  const oubliees = await base.select('social_variantes', `select=id,fichiers&statut=in.(rendu,conteneur)&publier_a=lt.${avant(JOUR)}`);
  for (const v of oubliees) {
    await base.update('social_variantes', `id=eq.${v.id}`, { statut: 'echec', erreur: 'créneau passé sans publication' });
  }
  let n = 0;
  for (const v of [...publiees, ...echouees, ...oubliees]) {
    const chemins = [v.fichiers?.reel, v.fichiers?.couverture, v.fichiers?.image, ...(v.fichiers?.pages || [])].filter(Boolean);
    await base.effacer(chemins);
    await base.update('social_variantes', `id=eq.${v.id}`, { fichiers: {}, fichiers_supprimes_le: maintenant.toISOString() });
    n += chemins.length;
  }
  if (n) await base.journal('info', 'entretien', `${n} fichiers supprimés du stockage`);
  return n;
}

export async function statistiques(base, { maintenant = new Date(), instagramPour } = {}) {
  const comptes = await base.select('social_comptes', 'select=id,langue,ig_user_id,actif');
  const publiees = await base.select('social_variantes', `select=id,langue,ig_media_id,publie_le,post_id&statut=eq.publie&publie_le=gte.${new Date(maintenant - 9 * JOUR).toISOString()}`);
  for (const v of publiees) {
    const age = maintenant - new Date(v.publie_le);
    const releve = age >= 7 * JOUR ? 'j7' : age >= JOUR ? 'j1' : null;
    if (!releve || !v.ig_media_id) continue;
    const [deja] = await base.select('social_stats', `select=id&variante_id=eq.${v.id}&releve=eq.${releve}`);
    if (deja) continue;
    const compte = comptes.find((c) => c.langue === v.langue);
    const [j] = compte ? await base.select('social_jetons', `select=jeton&compte_id=eq.${compte.id}`) : [];
    if (!j) continue;
    const ig = instagramPour ? instagramPour(j.jeton, compte.ig_user_id) : new Instagram(j.jeton, compte.ig_user_id);
    try {
      const s = await ig.statistiques(v.ig_media_id);
      await base.insert('social_stats', [{ variante_id: v.id, releve, ...s }], { conflit: 'variante_id,releve' });
    } catch (e) {
      await base.journal('alerte', 'entretien', `statistiques ${releve} indisponibles : ${e.message}`, null, v.id);
    }
  }
}

// Jours d'avance : jours consécutifs, à partir d'aujourd'hui, dont tous les
// créneaux que la grille ouvre ont un post validé (jusqu'à 180 jours : la
// réserve de cinq mois écrite le 26 octobre 2026). Un jour sans créneau
// ouvert compte comme couvert.
export async function reserve(base, { maintenant = new Date(), fuseau = 'Europe/Paris', langue = 'en', melange } = {}) {
  const debut = aujourdhui(fuseau, maintenant);
  const posts = await base.select('social_posts', `select=jour,creneau,statut&langue=eq.${langue}&jour=gte.${debut}&statut=eq.valide`);
  let grille = melange;
  if (grille === undefined) {
    try {
      const [compte] = await base.select('social_comptes', `select=melange&langue=eq.${langue}`);
      grille = melangeDuCompte(compte, await base.reglage('melange'));
    } catch {
      grille = null;
    }
  }
  // aujourd'hui, un créneau déjà commencé ne compte plus : plus rien ne
  // peut y être écrit ni rendu. Sans cela, le jour où la grille ouvre un
  // créneau (les matins et les midis le 23 novembre 2026), la réserve
  // tombait à zéro jusqu'à minuit et l'alerte partait par e-mail.
  const minutes = minutesLocales(fuseau, maintenant);
  let jours = 0;
  for (let i = 0; i < 180; i++) {
    const jour = ajouterJours(debut, i);
    const ouverts = creneauxOuverts(grille, jour).filter((c) => i > 0 || debutCreneau(null, c) > minutes);
    if (ouverts.every((c) => posts.some((p) => p.jour === jour && p.creneau === c))) jours++;
    else break;
  }
  return jours;
}

// Les fichiers que la synchro a refusés ces dernières 24 h (journal), un par
// fichier, le dernier refus faisant foi. La routine ne réécrit jamais un
// fichier existant, sauf ceux-là : sans cette liste, un fichier refusé
// restait refusé à chaque passage et son créneau ne partait jamais.
async function refusesSynchro(base, maintenant, langue = 'en') {
  const depuis = new Date(maintenant.getTime() - 24 * 3600 * 1000).toISOString();
  const lignes = await base.select('social_journal', `select=message,details,at&source=eq.synchro&niveau=eq.erreur&at=gte.${depuis}&order=at.desc&limit=200`);
  const parFichier = new Map();
  for (const l of lignes) {
    // chaque atelier ne reçoit que ses fichiers (un refus sans langue est de Quiz Couple)
    if ((l.details?.langue || 'en') !== langue) continue;
    const fichier = l.details?.fichier || (l.message.match(/^(\S+\.json)/) || [])[1];
    if (!fichier || parFichier.has(fichier)) continue;
    parFichier.set(fichier, { fichier, fautes: l.details?.fautes || [l.message] });
  }
  return [...parFichier.values()];
}

// Les sujets datés (Noël, Nouvel An) de la banque du dépôt : une idée de
// Thomas ne prend jamais leur créneau. Sans le fichier, aucune date.
// La banque de chaque atelier : reseaux/atelier pour Quiz Couple,
// reseaux/mipaps/atelier pour Les mipaps.
export const dossierAtelier = (langue) => path.join(path.dirname(fileURLToPath(import.meta.url)), '..', ...(langue === 'fr' ? ['mipaps', 'atelier'] : ['atelier']));
function sujetsDates(langue = 'en') {
  try {
    const chemin = path.join(dossierAtelier(langue), 'sujets.json');
    // un sujet retiré ne réserve plus rien ; « exception » : le sujet a le droit de ne pas suivre la grille (l'histoire de bâton de la veille de Noël)
    return (JSON.parse(fs.readFileSync(chemin, 'utf8')).saison?.sujets || []).filter((s) => !s.retire).map((s) => ({ jour: s.jour, creneau: s.creneau, exception: !!s.exception }));
  } catch {
    return [];
  }
}

// Ce que la routine Claude lit avant d'écrire : les créneaux à remplir, ce
// qui est déjà passé ou prévu (pour varier), les idées de Thomas avec le
// créneau que chacune vise, ce qui marche, les recettes refusées à
// corriger, les posts hors grille et les fichiers refusés par la synchro.
// L'horizon est long (100 jours) depuis le 7 octobre 2026 : la routine écrit
// toute la réserve d'avance, pour que le compte continue à publier même si
// elle ne tourne plus (le rendu et la publication n'ont pas besoin d'elle).
// Un état par compte : Quiz Couple (en, reseaux/atelier/etat.json) et Les
// mipaps (fr, reseaux/mipaps/atelier/etat.json), chacun avec sa grille, ses
// posts, ses idées et sa banque.
export async function etat(base, { maintenant = new Date(), horizon = 100, langue = 'en' } = {}) {
  const [compte] = await base.select('social_comptes', `select=langue,nom,fuseau,actif,creneaux,melange&langue=eq.${langue}`);
  const fuseau = compte?.fuseau || 'Europe/Paris';
  const debut = aujourdhui(fuseau, maintenant);
  const minutesMaintenant = minutesLocales(fuseau, maintenant);
  const melange = melangeDuCompte(compte, await base.reglage('melange'));
  const posts = await base.select('social_posts', `select=id,jour,creneau,format,gabarit,categorie,statut&langue=eq.${langue}&jour=gte.${ajouterJours(debut, -30)}&order=jour.asc`);
  const variantes = posts.length
    ? await parLots(posts.map((p) => p.id), (ids) => base.select('social_variantes', `select=post_id,langue,statut,legende,recette,erreur&post_id=in.(${ids.join(',')})`))
    : [];
  // dès aujourd'hui, pour les créneaux qui laissent le temps d'écrire et de rendre
  const aRemplir = [];
  for (let i = 0; i <= horizon; i++) {
    const jour = ajouterJours(debut, i);
    for (const creneau of CRENEAUX) {
      if (creneauFerme(melange, jour, creneau)) continue; // fermé par la grille : rien n'y part
      if (i === 0 && debutCreneau(compte, creneau) < minutesMaintenant + MARGE_MIN) continue;
      if (!posts.some((p) => p.jour === jour && p.creneau === creneau && p.statut !== 'annule')) {
        aRemplir.push({ jour, creneau, categorie: categorieAttendue(melange, jour, creneau) });
      }
    }
  }
  const encorePubliable = (p) => p.jour > debut || (p.jour === debut && debutCreneau(compte, p.creneau) >= minutesMaintenant + MARGE_MIN);
  const resume = (p) => {
    const v = variantes.find((x) => x.post_id === p.id);
    const r = v?.recette || {};
    return {
      jour: p.jour,
      creneau: p.creneau,
      gabarit: p.gabarit,
      categorie: p.categorie,
      statut: v?.statut ?? p.statut,
      texte: r.texte || r.accroche || r.pages?.[0]?.accroche || null,
      erreur: v?.erreur || null,
    };
  };
  // les idées de Thomas, dans l'ordre où il les a notées, chacune avec le
  // créneau le plus proche de sa catégorie (lib/idees.mjs) ; une idée sans
  // catégorie laisse la routine choisir, prochain_creneau lui dit où
  const dates = sujetsDates(langue);
  // les créneaux des sujets datés à « exception » : leur post ne suit pas la grille, et c'est voulu
  const exceptions = new Set(dates.filter((d) => d.exception).map((d) => `${d.jour}|${d.creneau}`));
  const idees = await base.select('social_idees', `select=id,texte,source,categorie,created_at&langue=eq.${langue}&utilisee_le=is.null&order=created_at.asc`);
  const { vises, prochain } = viserCreneaux(idees, {
    melange, posts, variantes, dates, debut, horizon, categories: categoriesIdee(langue),
    ouvert: (jour, creneau, i) => i > 0 || debutCreneau(compte, creneau) >= minutesMaintenant + MARGE_MIN,
  });
  const stats = await statistiquesDuCompte(base, langue);
  return {
    genere_le: maintenant.toISOString(),
    langue,
    compte: compte ? { nom: compte.nom || null, actif: !!compte.actif } : null,
    fuseau,
    aujourdhui: debut,
    melange,
    reserve_jours: await reserve(base, { maintenant, fuseau, langue, melange }),
    a_remplir: aRemplir,
    // seulement ce qui peut encore partir : un post dont le créneau est passé
    // ne sera plus publié quoi qu'on en fasse (la publication refuse tout
    // retard de plus de 90 min), la routine ne doit pas le retravailler
    // chaque matin pendant trente jours
    // (une déclinaison retenue parce que sa catégorie est retirée de la
    // grille n'est pas à corriger : elle est dans hors_grille, à réécrire)
    a_corriger: posts.filter((p) => variantes.some((v) => v.post_id === p.id && v.statut === 'echec' && ![MOTIF_RETRAIT, MOTIF_FERME].includes(v.erreur)) && encorePubliable(p)).map(resume),
    // posts acceptés par la synchro mais dont la catégorie ne suit plus la
    // grille (elle a changé après leur écriture, comme le mardi soir devenu
    // BD le 8 octobre 2026) : ils partiront tels quels si la routine ne les
    // réécrit pas dans la catégorie attendue ; sauf les animations des
    // mascottes (pov, coquin, statique), retirées le 16 octobre 2026, que la
    // synchro retient : celles-là ne partent pas, mais leur créneau reste
    // vide tant que le fichier n'est pas réécrit
    // (un sujet daté à « exception », l'histoire de bâton de la veille de
    // Noël sur un créneau de dilemmes, a le droit de ne pas suivre la grille :
    // la routine ne le réécrit pas)
    hors_grille: posts
      .filter((p) => p.statut === 'valide' && p.categorie && encorePubliable(p) && !exceptions.has(`${p.jour}|${p.creneau}`))
      .map((p) => ({ jour: p.jour, creneau: p.creneau, categorie: p.categorie, attendue: categorieAttendue(melange, p.jour, p.creneau) }))
      .filter((p) => p.attendue && p.attendue !== p.categorie),
    // fichiers refusés par la synchro ces dernières 24 h, avec leurs fautes :
    // le fichier existe sur la branche mais rien n'est en base
    refuses: await refusesSynchro(base, maintenant, langue),
    recents_et_prevus: posts.map(resume),
    idees: idees.map((i) => ({ ...i, creneau_vise: vises.get(i.id) ?? null })),
    prochain_creneau: prochain,
    statistiques_j7: stats.lignes,
    statistiques_par_categorie: stats.par_categorie,
  };
}

// Les statistiques à sept jours des posts du compte, chacune avec la
// catégorie, le format, le créneau et le thème de son post, et le résumé par
// catégorie (combien de posts relevés, vues médiane, moyenne et maximale,
// partages et enregistrements en tout, du meilleur au moins bon). Jusqu'au
// 26 octobre 2026, l'état des deux comptes recevait les vues de tous les
// posts, sans dire ni lesquels ni de quel compte.
export async function statistiquesDuCompte(base, langue) {
  const lignes = await base.select('social_stats', 'select=variante_id,releve,vues,portee,likes,commentaires,partages,enregistrements,releve_le&releve=eq.j7&order=releve_le.asc');
  const variantes = lignes.length
    ? await parLots([...new Set(lignes.map((l) => l.variante_id))], (ids) => base.select('social_variantes', `select=id,post_id,publie_le&langue=eq.${langue}&id=in.(${ids.join(',')})`))
    : [];
  const posts = variantes.length
    ? await parLots([...new Set(variantes.map((v) => v.post_id))], (ids) => base.select('social_posts', `select=id,categorie,format,gabarit,jour,creneau,theme&id=in.(${ids.join(',')})`))
    : [];
  const variante = new Map(variantes.map((v) => [v.id, v]));
  const post = new Map(posts.map((p) => [p.id, p]));
  const enrichies = lignes
    .filter((l) => variante.has(l.variante_id))
    .map((l) => {
      const v = variante.get(l.variante_id);
      const p = post.get(v.post_id) || {};
      return {
        ...l,
        publie_le: v.publie_le || null,
        categorie: p.categorie || null,
        format: p.format || null,
        gabarit: p.gabarit || null,
        jour: p.jour || null,
        creneau: p.creneau || null,
        theme: p.theme || null,
      };
    });
  const groupes = new Map();
  for (const l of enrichies) {
    const cle = l.categorie || '?';
    if (!groupes.has(cle)) groupes.set(cle, []);
    groupes.get(cle).push(l);
  }
  const mediane = (xs) => {
    const t = [...xs].sort((a, b) => a - b);
    return t.length ? (t.length % 2 ? t[(t.length - 1) / 2] : Math.round((t[t.length / 2 - 1] + t[t.length / 2]) / 2)) : 0;
  };
  const somme = (xs) => xs.reduce((a, b) => a + (Number(b) || 0), 0);
  const par_categorie = [...groupes.entries()].map(([categorie, ls]) => {
    const vues = ls.map((l) => Number(l.vues) || 0);
    return {
      categorie,
      posts: ls.length,
      vues_mediane: mediane(vues),
      vues_moyenne: Math.round(somme(vues) / ls.length),
      vues_max: Math.max(...vues),
      partages: somme(ls.map((l) => l.partages)),
      enregistrements: somme(ls.map((l) => l.enregistrements)),
      likes: somme(ls.map((l) => l.likes)),
      commentaires: somme(ls.map((l) => l.commentaires)),
    };
  }).sort((a, b) => b.vues_mediane - a.vues_mediane);
  return { lignes: enrichies, par_categorie };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const base = await connexion();
  await verifierJetons(base);
  await menage(base);
  await statistiques(base);
  // un état par compte : --etat <fichier> pour Quiz Couple (en), --etat-fr
  // <fichier> pour Les mipaps ; un compte sans fichier est quand même compté
  const comptes = await base.select('social_comptes', 'select=langue&order=langue.asc');
  const etats = [];
  for (const { langue } of comptes.length ? comptes : [{ langue: 'en' }]) {
    const e = await etat(base, { langue });
    if (e.reserve_jours < Math.min(7, seuilReserve(langue))) await base.journal('alerte', 'entretien', `réserve ${langue} de ${e.reserve_jours} jours seulement`);
    const i = process.argv.indexOf(langue === 'en' ? '--etat' : `--etat-${langue}`);
    if (i > 0) fs.writeFileSync(process.argv[i + 1], JSON.stringify(e, null, 2) + '\n');
    console.log(`${langue} : réserve de ${e.reserve_jours} jours, ${e.a_remplir.length} créneaux à remplir, ${e.a_corriger.length} à corriger, ${e.hors_grille.length} hors grille, ${e.refuses.length} fichiers refusés, ${e.idees.length} idées de Thomas`);
    etats.push({ compte: langue, reserve_jours: e.reserve_jours, a_corriger: e.a_corriger.length });
  }
  // L'alerte par e-mail (26 octobre 2026, pour les mois sans personne devant
  // l'admin) : les erreurs des dernières 24 heures (le jeton Meta vérifié
  // plus haut, une publication ou un rendu refusés) que la dernière alerte
  // n'a pas déjà envoyées, et une réserve sous deux semaines rappelée au plus
  // une fois par jour ; un e-mail par passage au plus, jamais une panne de
  // l'entretien.
  try {
    const maintenant = new Date();
    const depuis = new Date(maintenant.getTime() - 24 * 3600 * 1000).toISOString();
    const dernier = await derniereAlerte(base, { maintenant });
    const erreurs = await base.select('social_journal', `select=source,message,at&niveau=eq.erreur&at=gte.${depuis}&order=at.desc&limit=100`);
    const lignes = lignesAlerte({ erreurs, etats, dernier, maintenant });
    if (lignes.length) await envoyerAlerte(lignes, { maintenant, jusqu_a: maintenant.toISOString(), journal: (...args) => base.journal(...args) });
  } catch (e) {
    console.log(`alerte e-mail : ${e.message}`);
  }
}
