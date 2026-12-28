// L'évaluation de couple : la structure des questions et tout le calcul.
//
// Un seul fichier pour le serveur (fonction `bilan`, qui valide les réponses),
// pour la page (le générateur le sert en /js/bilan-coeur.js, sans les
// `export`, sous window.QCBilanCoeur, et la page calcule le rapport une fois
// payé) et pour la fabrique du PDF (rapport/). Les textes sont ailleurs, un
// fichier par langue : {lang}/bilan-questions.json.
// Conception : docs/bilan/CONCEPTION.md ; la recherche derrière chaque
// question et le poids qu'elle lui donne : docs/bilan/RECHERCHE.md.

export const VERSION = 3;

// Le prix du rapport complet, pour le couple (un seul paiement débloque le
// rapport des deux) comme pour une évaluation faite seul(e). En centimes.
// 9,90 € avec LOVE20 (-20 %, 7,92 €) du 20 octobre au 10 novembre 2026, puis
// 7,90 € tout court (Thomas : « on continue avec le code promo mais
// apparemment ça pose problème ») : la réduction s'appliquait à tout le monde
// et sans fin, 9,90 € n'avait jamais été payé par personne. Le prix reste
// pair, pour que les deux moitiés de l'écran « rapport prêt » fassent le total.
export const PRIX_CENTIMES = 790;
// « Satisfaits ou remboursés » : 0 pour retirer la promesse partout.
// Aucune garantie « satisfait ou remboursé » depuis le 19 octobre 2026
// (Thomas : « si jamais une personne n'est pas satisfaite du test, bah c'est
// trop tard ») : le rapport est un contenu numérique fourni à la demande,
// le droit de rétractation prend fin à sa fourniture (CGV, article 5), et
// seule la garantie légale de conformité reste. Les textes du paiement et de
// Stripe ont été retirés ; seul `lp.prix.garantie` (page de vente) reste, et
// ne s'affiche qu'avec une valeur en jours.
export const GARANTIE_JOURS = 0;
// La réduction en cours (20 octobre 2026, Thomas : « j'ai créé un bon de
// réduction de 20% avec le code LOVE20 [...] Met le en avant sur la page,
// genre en ce moment -20% sur le test, puis le prix de base barré avec le
// nouveau prix à côté. Sur la LP, mais aussi à la fin du test »).
//   PROMO_CODE      le code créé dans Stripe, affiché sur la page ;
//   PROMO_STRIPE    l'identifiant du code de promotion chez Stripe
//                   (promo_...), appliqué d'office à la page de paiement
//                   (serveur.mjs, `discounts`) : personne n'a rien à taper ;
//   PROMO_POURCENT  la réduction, la même que dans Stripe ; 0 arrête tout ;
//   PROMO_FIN       le dernier jour, heure de Paris, 'AAAA-MM-JJ' ; '' sans fin.
// Le site lit ces quatre lignes au build (generate.js) : prix barré, nouveau
// prix et pastille « -20 % en ce moment » sur la page de vente, l'application,
// les encarts des tests, la bannière et l'accueil. Le serveur garde la
// réduction douze heures après la fin, le temps que le site soit reconstruit :
// personne ne paie plus que le prix affiché. Si Stripe refuse le code (expiré,
// désactivé, plafond atteint), la page de paiement s'ouvre au prix plein, avec
// le champ des codes, et la sonde de bilan-sante.yml le signale. Sans
// réduction, la page de paiement n'a pas de champ des codes : un champ vide
// fait chercher un code ailleurs, et la vente se perd.
// Arrêtée le 10 novembre 2026 (PROMO_POURCENT à 0). Une réduction se calcule
// depuis le prix le plus bas pratiqué pendant les trente jours d'avant
// (article L112-1-1 du Code de la consommation) et a une date de fin : pour
// une prochaine, PROMO_FIN est obligatoire, et le prix barré est 7,90 €
// jusqu'à trente jours passés à un autre prix.
// LOVE20 n'est plus déclaré ici depuis le 12 novembre 2026 (Thomas : « oui
// désactive love 20 ») : sans identifiant de code (PROMO_STRIPE vide), il n'y
// a de réduction ni sur le site ni sur la page de paiement, quel que soit
// PROMO_POURCENT, et un pourcentage remis par erreur ne peut plus afficher un
// prix que Stripe refuserait. Une prochaine réduction prend un nouveau code,
// créé dans Stripe (docs/bilan/STRIPE.md) ; le workflow bilan-code-promo.yml
// lit, arrête ou rouvre un code chez Stripe (LOVE20 :
// promo_1UShjWCqyRKQqXWFyb4ADMbH).
export const PROMO_CODE = '';
export const PROMO_STRIPE = '';
export const PROMO_POURCENT = 0;
export const PROMO_FIN = '';
// L'offre personnelle (30 novembre 2026, Thomas : « un couple fait le test
// jusqu'à 100 questions, au paiement ils vont pas jusqu'au bout, 6h plus tard
// ils reçoivent un mail 15% de réduction à utiliser dans les 48 prochaines
// heures sur le test », puis « Oui attention aucun bug »). Depuis le
// 4 décembre 2026 (Thomas : « si tu penses que c'est le mieux qu'il y a a
// faire vasy mais du coup pour l'envoi de la réduction faut trouver un autre
// moyen et d'ailleurs passe à -25% »), la case qui l'acceptait par e-mail
// n'est plus proposée, et l'offre s'ouvre sur la page : au premier retour sur
// l'écran du rapport à partir de OFFRE_APRES_H heures après que le rapport
// est prêt (les deux ont fini, ou la personne seule), s'il n'est toujours pas
// payé, OFFRE_POURCENT % de réduction pendant OFFRE_HEURES heures
// (serveur.mjs, ouvrirOffre). Pendant ces heures, la page montre le prix
// habituel barré et le prix réduit, et la page de paiement est créée à ce
// prix (serveur.mjs, paiementPour) ; ensuite, le prix habituel revient. Une
// seule offre par évaluation. Six heures jusqu'au 7 décembre 2026, une
// depuis (Thomas : « Oui vas-y, passe l'offre à une heure ») : du 4 au
// 7 décembre, aucune offre ne s'était ouverte, personne n'étant revenu sur
// l'écran du rapport six heures après qu'il était prêt. Les accords déjà
// donnés par la case (a_offres, b_offres, du 30 novembre au 4 décembre 2026)
// reçoivent encore l'e-mail, entre OFFRE_MAIL_APRES_H et OFFRE_JUSQUA_H
// heures après le rapport prêt (un passage manqué ne l'envoie pas des jours
// plus tard), la règle de bilan_relances_dues() dans la base ; il ouvre la
// même offre, sauf quand un retour sur la page l'a déjà ouverte. Pendant une réduction pour tous (PROMO_*) et les
// OFFRE_PAUSE_APRES_PROMO_J jours qui suivent sa fin (offresEnPause), aucune
// offre ne s'ouvre ni ne part : le prix barré doit être le plus bas des
// trente jours d'avant (L112-1-1), 7,90 € depuis le 10 novembre 2026, ce
// qu'une réduction pour tous change pendant trente jours. D'où : après une
// réduction, ne pas vider PROMO_* avant trente jours passés après PROMO_FIN
// (l'offre les lit). Le prix d'une région prend la même réduction, depuis
// son prix.
export const OFFRE_POURCENT = 25;
export const OFFRE_HEURES = 48;
export const OFFRE_APRES_H = 1;
export const OFFRE_MAIL_APRES_H = 6;
export const OFFRE_JUSQUA_H = 72;
export const OFFRE_PAUSE_APRES_PROMO_J = 30;
// Le prix de l'offre, en centimes, arrondi au centime inférieur (jamais moins
// que la réduction annoncée), depuis le prix qu'on paierait sans elle :
// 7,90 € → 5,92 € (2,96 € chacun), 4,90 € → 3,67 €, 3,98 € → 2,98 € (1,49 €
// chacun), 3,90 € → 2,92 €. La page de paiement est créée à ce montant
// (unit_amount), sans coupon : Stripe n'arrondit rien.
export function prixOffre(centimes, pourcent = OFFRE_POURCENT) {
  return Math.floor(centimes * (100 - pourcent) / 100);
}

// Durées de conservation, en jours (reprises par la migration et la page).
export const CONSERVATION = { nonPaye: 60, paye: 183 };

// Le jour d'un instant à Paris, 'AAAA-MM-JJ'.
export function jourParis(instant) {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Paris', year: 'numeric', month: '2-digit', day: '2-digit' }).format(instant);
}
// Le prix réduit, en centimes (Stripe arrondit de la même façon).
// `pourcent` : la réduction de coeur.mjs, ou celle qu'un essai donne au serveur.
export function prixPromo(pourcent = PROMO_POURCENT) {
  return PRIX_CENTIMES - Math.round(PRIX_CENTIMES * pourcent / 100);
}
// La réduction est-elle en cours à cet instant ? `graceHeures` prolonge la
// fin (le serveur en donne douze, voir plus haut).
export function promoEnCours(instant = new Date(), graceHeures = 0, fin = PROMO_FIN, pourcent = PROMO_POURCENT, stripe = PROMO_STRIPE) {
  if (!(pourcent > 0 && pourcent < 100) || !stripe) return false;
  if (!fin) return true;
  return jourParis(new Date(instant.getTime() - graceHeures * 3600e3)) <= fin;
}
// L'offre personnelle est-elle en pause à cet instant ? Pendant une réduction
// pour tous (prolongée de `graceHeures`, comme sur la page de paiement) et
// les OFFRE_PAUSE_APRES_PROMO_J jours qui suivent son dernier jour : le prix
// le plus bas des trente jours d'avant est alors celui de la réduction, et le
// prix habituel barré de l'offre ne le serait plus (L112-1-1). Une réduction
// sans fin déclarée garde l'offre en pause tant qu'elle est déclarée.
export function offresEnPause(instant = new Date(), graceHeures = 0, fin = PROMO_FIN, pourcent = PROMO_POURCENT, stripe = PROMO_STRIPE) {
  if (promoEnCours(instant, graceHeures, fin, pourcent, stripe)) return true;
  if (!(pourcent > 0 && pourcent < 100) || !stripe || !fin) return false;
  return jourParis(new Date(instant.getTime() - graceHeures * 3600e3 - OFFRE_PAUSE_APRES_PROMO_J * 86400e3)) <= fin;
}

// Le prix de l'Amérique latine (27 octobre 2026, Thomas : « ok vas-y » sur
// cette proposition) : sur l'écran « rapport prêt », quand le téléphone est
// réglé sur un fuseau horaire d'Amérique latine (États-Unis, Canada et
// territoires français exclus), le rapport coûte PRIX_REGIONS.latam au lieu
// du prix affiché ailleurs, sans réduction ni code par-dessus. Depuis le
// lancement, vingt-deux couples hispanophones étaient allés au bout des cent
// questions sans qu'aucun paie, et sept visiteurs hispanophones sur dix
// viennent d'Amérique latine. 398 centimes, pour que les deux moitiés de
// l'écran (1,99 € chacun) fassent le total. La page envoie la zone à chaque
// appel (bilan.js, ZONE) ; le serveur ne retient qu'une zone connue.
export const PRIX_REGIONS = { latam: 398 };
const FUSEAUX_LATAM = new Set([
  // Mexique
  'America/Mexico_City', 'America/Cancun', 'America/Merida', 'America/Monterrey', 'America/Matamoros',
  'America/Chihuahua', 'America/Ciudad_Juarez', 'America/Ojinaga', 'America/Mazatlan', 'America/Bahia_Banderas',
  'America/Hermosillo', 'America/Tijuana', 'America/Ensenada', 'America/Santa_Isabel',
  // Amérique centrale, Cuba, République dominicaine, Haïti
  'America/Guatemala', 'America/Belize', 'America/Tegucigalpa', 'America/El_Salvador', 'America/Managua',
  'America/Costa_Rica', 'America/Panama', 'America/Havana', 'Cuba', 'America/Santo_Domingo', 'America/Port-au-Prince',
  // Amérique du Sud (hors Guyana, Suriname, Guyane française, Malouines)
  'America/Bogota', 'America/Caracas', 'America/Guayaquil', 'Pacific/Galapagos', 'America/Lima', 'America/La_Paz',
  'America/Santiago', 'America/Punta_Arenas', 'Pacific/Easter', 'America/Asuncion', 'America/Montevideo',
  'America/Buenos_Aires', 'America/Catamarca', 'America/Cordoba', 'America/Jujuy', 'America/Mendoza', 'America/Rosario',
  'America/Sao_Paulo', 'America/Araguaina', 'America/Bahia', 'America/Belem', 'America/Boa_Vista', 'America/Campo_Grande',
  'America/Cuiaba', 'America/Eirunepe', 'America/Fortaleza', 'America/Maceio', 'America/Manaus', 'America/Noronha',
  'America/Porto_Velho', 'America/Recife', 'America/Rio_Branco', 'America/Santarem', 'America/Porto_Acre',
]);
// La zone d'un fuseau horaire IANA (Intl.DateTimeFormat().resolvedOptions()
// .timeZone) : 'latam' ou ''.
export function zoneDuFuseau(fuseau) {
  const f = String(fuseau || '');
  if (FUSEAUX_LATAM.has(f) || /^(America\/Argentina|Mexico|Brazil|Chile)\//.test(f)) return 'latam';
  return '';
}
// Une zone envoyée par la page : seulement une zone qui a son prix.
export function zoneValide(zone) {
  return typeof zone === 'string' && Object.prototype.hasOwnProperty.call(PRIX_REGIONS, zone) ? zone : '';
}

// Les deux façons de faire l'évaluation (Thomas, 19 octobre 2026 : « quand
// ça va mal dans un couple ou que l'un est fermé à la discussion, ça doit
// être obligatoire de pouvoir réaliser tout ça seul ») :
//   duo   chacun répond de son côté, le rapport compare les deux séries ;
//   solo  une seule personne répond deux fois à chaque question : ce qu'elle
//         pense, puis ce que son ou sa partenaire répondrait d'après elle
//         (ou « je ne sais pas »). Le rapport compare sa réponse à l'idée
//         qu'elle se fait de l'autre, et compte les sujets où elle ne sait
//         pas : les zones d'ombre.
export const MODES = ['duo', 'solo'];
// La valeur « je ne sais pas » d'une perception, en mode solo.
export const INCONNU = -1;

// Où en est la personne qui choisit l'évaluation seul(e) (25 octobre 2026,
// Thomas : « les gens qui font le test seul, c'est qui ces gens ? ») : la
// réponse est comptée, et un célibataire ne crée pas d'évaluation (elle
// compare ce que vit un couple) mais dit ce qui l'intéresserait dans une
// évaluation pour célibataires, parmi SUJETS_CELIB, avant qu'on la fasse.
export const STATUTS_SOLO = ['couple', 'complique', 'celib'];
export const SUJETS_CELIB = ['point', 'schemas', 'profil', 'blocages', 'rencontres', 'rupture', 'envie', 'confiance'];

// La situation du couple. Elle change les questions posées, jamais les
// domaines : on garde les souhaits, on adapte les faits. Depuis le
// 25 octobre 2026, chaque clé est demandée juste avant le premier domaine qui
// en a besoin (DOMAINE_DE_CLE), et non plus en bloc avant les cent questions
// (78 personnes sur 205 s'arrêtaient dans ces sept écrans) ; « depuis
// combien de temps êtes-vous ensemble », qui ne changeait aucune question ni
// le rapport, n'est plus posée. Une situation d'avant peut encore porter
// `duree` : la clé est ignorée.
export const SITUATION = [
  { id: 'ensemble', valeurs: ['oui', 'non'] },
  { id: 'engagement', valeurs: ['maries', 'pacses', 'rien'] },
  { id: 'enfants', valeurs: ['oui', 'non'] },
  { id: 'enfantsAvant', valeurs: ['oui', 'non'] },
  { id: 'proprio', valeurs: ['oui', 'non'] },
  { id: 'animal', valeurs: ['oui', 'non'] },
];

// Ce qu'on suppose d'une clé pas encore donnée, seulement pour compter et
// ranger les questions (le total vaut 100 dans toutes les situations) :
// jamais pour décider qu'une personne a fini (complet).
export const SITUATION_DEFAUT = { ensemble: 'oui', engagement: 'rien', enfants: 'non', enfantsAvant: 'non', proprio: 'non', animal: 'non' };

// Les types :
//   echelle  réponses rangées d'un bout à l'autre ; proximité = 1 - écart/(n-1)
//   choix    réponses sans ordre ; `proches` dit quelles paires sont voisines,
//            `miroir` relit la réponse de l'autre quand elle parle de soi
//   qui      qui s'en occupe, cinq cases de « surtout moi » à « surtout
//            l'autre » ; la réponse de l'autre est retournée avant de comparer
//   etat     comment on vit les choses en ce moment, du mieux au moins bien ;
//            ne compte pas dans l'accord, fait l'indice de climat
// `poids` : ce que la question pèse dans son domaine (et dans le climat pour
//            une question d'état), de 1 à 3 :
//            1  une habitude, une préférence du quotidien ;
//            2  un sujet qui structure la vie à deux, ou que la recherche
//               relie nettement à la qualité d'une relation ;
//            3  ce qui engage une vie (enfants, lieu de vie, fidélité,
//               engagement) et les indicateurs les plus solides de la
//               recherche (bonheur, engagement perçu, appréciation, mépris).
//            Chaque poids est justifié dans docs/bilan/RECHERCHE.md. Une
//            question décisive pèse toujours 3.
// `decisif` : la question engage une vie, on peut la marquer non négociable.
// `sensible` : sujet intime (religion, opinions, sexualité), jamais repris
//              dans un texte qui pourrait être lu par-dessus l'épaule.
// `signal` : une des attitudes de dispute que la recherche relie le plus à
//            l'usure d'un couple (reproches qui visent la personne, mépris,
//            défense, fermeture) ou à sa solidité (réparer après) ; elles
//            forment la page « Signaux de vigilance » du rapport.
// `si` : conditions sur la situation ; `siRep` : sur ses propres réponses
// (on ne demande pas comment élever un enfant à qui n'en veut pas) ;
// `alternative` : la branche de remplacement d'un `siRep`, cachée tant que la
// question de référence n'a pas de réponse.
const VEUT_ENFANTS = { enf1: [0, 1, 2] };
// Et l'inverse : « Non » à enf1. Les questions sur l'éducation ou le calendrier
// disparaissent alors, et autant de questions sur la vie sans enfants (si
// l'autre change d'avis, la pression de l'entourage, le projet à la place,
// vieillir sans enfants...) prennent leur place, pour que tout le monde
// réponde à cent questions, exactement : chaque question à condition a sa
// jumelle dans l'autre cas (19 octobre 2026, Thomas : « il en faut 100, c'est
// symbolique »).
const SANS_ENFANTS = { enf1: [3] };

export const DOMAINES = [
  { id: 'quotidien', questions: [
    { id: 'quo1', type: 'qui', poids: 2, si: { ensemble: 'oui' } },
    { id: 'quo1b', type: 'qui', poids: 2, si: { ensemble: 'non' } },
    { id: 'quo2', type: 'qui', poids: 2, si: { ensemble: 'oui' } },
    { id: 'quo2b', type: 'qui', poids: 1, si: { ensemble: 'non' } },
    { id: 'quo3', type: 'echelle', n: 4, poids: 1 },
    { id: 'quo4', type: 'echelle', n: 4, poids: 1 },
    { id: 'quo5', type: 'echelle', n: 4, poids: 1 },
    { id: 'quo6', type: 'echelle', n: 4, poids: 1 },
    { id: 'quo7', type: 'echelle', n: 4, poids: 3, decisif: true, si: { animal: 'non' } },
    { id: 'quo7b', type: 'echelle', n: 4, poids: 1, si: { animal: 'oui' } },
    { id: 'quo8', type: 'echelle', n: 4, poids: 1 },
  ] },
  { id: 'temps', questions: [
    { id: 'tps1', type: 'echelle', n: 4, poids: 2 },
    { id: 'tps2', type: 'echelle', n: 4, poids: 2 },
    { id: 'tps3', type: 'echelle', n: 4, poids: 1 },
    { id: 'tps4', type: 'echelle', n: 4, poids: 1 },
    { id: 'tps5', type: 'echelle', n: 4, poids: 1 },
    { id: 'tps6', type: 'choix', n: 4, poids: 1, proches: [[1, 2], [0, 3]] },
    { id: 'tps7', type: 'echelle', n: 4, poids: 2 },
    { id: 'tps8', type: 'echelle', n: 4, poids: 1 },
    { id: 'tps9', type: 'echelle', n: 4, poids: 2 },
  ] },
  { id: 'entourage', questions: [
    { id: 'ent1', type: 'echelle', n: 4, poids: 2 },
    { id: 'ent2', type: 'echelle', n: 4, poids: 2 },
    { id: 'ent3', type: 'choix', n: 4, poids: 1, miroir: { 0: 1, 1: 0 }, proches: [[0, 2], [1, 2]] },
    { id: 'ent4', type: 'echelle', n: 4, poids: 1 },
    { id: 'ent5', type: 'echelle', n: 4, poids: 2 },
    { id: 'ent6', type: 'echelle', n: 4, poids: 3, decisif: true },
    { id: 'ent7', type: 'echelle', n: 4, poids: 1 },
  ] },
  { id: 'travail', questions: [
    { id: 'tra1', type: 'echelle', n: 4, poids: 2 },
    { id: 'tra2', type: 'echelle', n: 4, poids: 2 },
    { id: 'tra3', type: 'echelle', n: 4, poids: 2 },
    { id: 'tra4', type: 'echelle', n: 4, poids: 1 },
    { id: 'tra5', type: 'echelle', n: 4, poids: 1 },
    { id: 'tra6', type: 'echelle', n: 4, poids: 2 },
    { id: 'tra7', type: 'echelle', n: 4, poids: 1 },
  ] },
  { id: 'argent', questions: [
    { id: 'arg1', type: 'echelle', n: 4, poids: 2 },
    { id: 'arg2', type: 'choix', n: 4, poids: 2, proches: [[1, 2], [2, 3]] },
    { id: 'arg3', type: 'echelle', n: 4, poids: 2 },
    { id: 'arg4', type: 'echelle', n: 4, poids: 2 },
    { id: 'arg5', type: 'choix', n: 4, poids: 1, proches: [[1, 2]] },
    { id: 'arg6', type: 'echelle', n: 4, poids: 2 },
    { id: 'arg7', type: 'qui', poids: 1, si: { ensemble: 'oui' } },
    { id: 'arg7b', type: 'qui', poids: 1, si: { ensemble: 'non' } },
    { id: 'arg8', type: 'echelle', n: 4, poids: 2 },
  ] },
  { id: 'logement', questions: [
    { id: 'log1', type: 'echelle', n: 4, poids: 3, decisif: true, si: { ensemble: 'non' } },
    { id: 'log2', type: 'choix', n: 4, poids: 3, decisif: true, proches: [[0, 1], [1, 2]] },
    { id: 'log3', type: 'echelle', n: 4, poids: 3, decisif: true, si: { proprio: 'non' } },
    { id: 'log3b', type: 'echelle', n: 4, poids: 2, si: { proprio: 'oui' } },
    { id: 'log4', type: 'echelle', n: 4, poids: 2 },
    { id: 'log5', type: 'echelle', n: 4, poids: 3, decisif: true },
    { id: 'log6', type: 'echelle', n: 4, poids: 3, decisif: true },
    { id: 'log7', type: 'qui', poids: 1, si: { ensemble: 'oui' } },
  ] },
  { id: 'enfants', questions: [
    { id: 'enf1', type: 'echelle', n: 4, poids: 3, decisif: true, si: { enfants: 'non' } },
    { id: 'enf2', type: 'echelle', n: 4, poids: 3, decisif: true, si: { enfants: 'non' }, siRep: VEUT_ENFANTS },
    // enf3 laisse sa place à enf8 (la famille recomposée) quand l'un des deux a
    // déjà des enfants : trois questions dans chaque cas.
    { id: 'enf3', type: 'choix', n: 4, poids: 2, si: { enfants: 'non', enfantsAvant: 'non' }, siRep: VEUT_ENFANTS,
      proches: [[0, 1], [1, 2], [0, 3], [1, 3], [2, 3]] },
    { id: 'enf1b', type: 'echelle', n: 4, poids: 3, decisif: true, si: { enfants: 'oui' } },
    { id: 'enf2b', type: 'echelle', n: 4, poids: 2, si: { enfants: 'oui' } },
    { id: 'enf3b', type: 'echelle', n: 4, poids: 2, si: { enfants: 'oui', enfantsAvant: 'non' } },
    { id: 'enf4', type: 'echelle', n: 4, poids: 2, siRep: VEUT_ENFANTS },
    { id: 'enf5', type: 'qui', poids: 2, siRep: VEUT_ENFANTS },
    { id: 'enf6', type: 'echelle', n: 4, poids: 2, siRep: VEUT_ENFANTS },
    { id: 'enf7', type: 'echelle', n: 4, poids: 1, siRep: VEUT_ENFANTS },
    { id: 'enf8', type: 'echelle', n: 4, poids: 2, si: { enfantsAvant: 'oui' } },
    // La vie sans enfants, à la place de enf2 et enf4 à enf7 (et de enf3 sans
    // enfants d'avant) pour qui a répondu « Non » à enf1.
    { id: 'enf9', type: 'echelle', n: 4, poids: 2, si: { enfants: 'non' }, siRep: SANS_ENFANTS, alternative: true },
    { id: 'enf10', type: 'echelle', n: 4, poids: 1, si: { enfants: 'non' }, siRep: SANS_ENFANTS, alternative: true },
    { id: 'enf11', type: 'choix', n: 4, poids: 2, si: { enfants: 'non' }, siRep: SANS_ENFANTS, alternative: true,
      proches: [[0, 3], [1, 2]] },
    { id: 'enf12', type: 'qui', poids: 1, si: { enfants: 'non' }, siRep: SANS_ENFANTS, alternative: true },
    { id: 'enf13', type: 'echelle', n: 4, poids: 2, si: { enfants: 'non' }, siRep: SANS_ENFANTS, alternative: true },
    { id: 'enf14', type: 'echelle', n: 4, poids: 1, si: { enfants: 'non', enfantsAvant: 'non' }, siRep: SANS_ENFANTS, alternative: true },
  ] },
  { id: 'valeurs', questions: [
    { id: 'val1', type: 'echelle', n: 4, poids: 2, sensible: true },
    { id: 'val2', type: 'echelle', n: 4, poids: 3, decisif: true, sensible: true, siRep: VEUT_ENFANTS },
    { id: 'val2b', type: 'echelle', n: 4, poids: 2, si: { enfants: 'non' }, siRep: SANS_ENFANTS, alternative: true },
    { id: 'val3', type: 'echelle', n: 4, poids: 3, decisif: true, si: { engagement: 'rien' } },
    { id: 'val3b', type: 'echelle', n: 4, poids: 2, si: { engagement: ['maries', 'pacses'] } },
    { id: 'val4', type: 'echelle', n: 4, poids: 1 },
    { id: 'val5', type: 'choix', n: 4, poids: 2, proches: [[0, 1]] },
    { id: 'val6', type: 'echelle', n: 4, poids: 2 },
    { id: 'val7', type: 'echelle', n: 4, poids: 1 },
    { id: 'val8', type: 'echelle', n: 4, poids: 1, sensible: true },
  ] },
  { id: 'disputes', questions: [
    { id: 'dis1', type: 'echelle', n: 4, poids: 2 },
    { id: 'dis2', type: 'choix', n: 4, poids: 2, proches: [[0, 2], [1, 3]] },
    { id: 'dis3', type: 'echelle', n: 4, poids: 1 },
    { id: 'dis4', type: 'qui', poids: 2 },
    { id: 'dis5', type: 'echelle', n: 4, poids: 2 },
    { id: 'dis6', type: 'choix', n: 4, poids: 2, proches: [[0, 2]] },
    { id: 'dis7', type: 'echelle', n: 4, poids: 2 },
    { id: 'dis8', type: 'etat', n: 4, poids: 2, signal: 'critique' },
    { id: 'dis9', type: 'etat', n: 4, poids: 3, signal: 'mepris' },
    { id: 'dis10', type: 'etat', n: 4, poids: 2, signal: 'defense' },
    { id: 'dis11', type: 'etat', n: 4, poids: 2, signal: 'retrait' },
    { id: 'dis12', type: 'etat', n: 4, poids: 2, signal: 'reparation' },
  ] },
  { id: 'confiance', questions: [
    { id: 'con1', type: 'echelle', n: 4, poids: 1 },
    { id: 'con2', type: 'echelle', n: 4, poids: 3, decisif: true },
    { id: 'con3', type: 'echelle', n: 4, poids: 1 },
    { id: 'con4', type: 'echelle', n: 4, poids: 1 },
    { id: 'con5', type: 'echelle', n: 4, poids: 2 },
    { id: 'con6', type: 'echelle', n: 4, poids: 1 },
    { id: 'con7', type: 'echelle', n: 4, poids: 3, decisif: true, sensible: true },
    { id: 'con8', type: 'echelle', n: 4, poids: 2 },
  ] },
  { id: 'intimite', sensible: true, questions: [
    { id: 'int1', type: 'echelle', n: 4, poids: 2 },
    { id: 'int2', type: 'echelle', n: 4, poids: 2 },
    { id: 'int3', type: 'echelle', n: 4, poids: 2 },
    { id: 'int4', type: 'qui', poids: 1 },
    { id: 'int5', type: 'echelle', n: 4, poids: 1 },
    { id: 'int6', type: 'etat', n: 4, poids: 2 },
    { id: 'int7', type: 'etat', n: 4, poids: 3 },
    { id: 'int8', type: 'etat', n: 4, poids: 2 },
  ] },
  { id: 'meteo', meteo: true, questions: [
    { id: 'met1', type: 'etat', n: 4, poids: 3 },
    { id: 'met2', type: 'etat', n: 4, poids: 2 },
    { id: 'met3', type: 'etat', n: 4, poids: 2 },
    { id: 'met4', type: 'etat', n: 4, poids: 2 },
    { id: 'met5', type: 'etat', n: 4, poids: 2 },
    { id: 'met6', type: 'etat', n: 4, poids: 2 },
    { id: 'met7', type: 'etat', n: 4, poids: 3 },
    { id: 'met8', type: 'etat', n: 4, poids: 3 },
    { id: 'met9', type: 'etat', n: 4, poids: 2 },
    { id: 'met10', type: 'etat', n: 4, poids: 3 },
    { id: 'met11', type: 'etat', n: 4, poids: 3 },
    { id: 'met12', type: 'etat', n: 4, poids: 2 },
  ] },
];

// Index des questions : id → { question, domaine, rang }.
export const INDEX = {};
DOMAINES.forEach((d, di) => d.questions.forEach((q, qi) => {
  if (q.type === 'qui') q.n = 5;
  if (!q.poids) q.poids = q.decisif ? 3 : 1;
  INDEX[q.id] = { q, d, di, qi };
}));

// L'ordre de passage des domaines dans le questionnaire ; le rapport garde
// celui de DOMAINES. Le temps à deux ouvre l'évaluation depuis le 25 octobre
// 2026, avant le quotidien (91 arrêts sur 205 dans ce premier domaine, fini
// par 134 des 214 personnes qui y étaient entrées) : il ne dépend d'aucune
// situation, et ses questions parlent de ce qu'on aime faire.
export const ORDRE = ['temps', 'quotidien', 'entourage', 'travail', 'argent', 'logement', 'enfants', 'valeurs', 'disputes', 'confiance', 'intimite', 'meteo'];
const DOMAINE_PAR_ID = Object.fromEntries(DOMAINES.map((d) => [d.id, d]));

// Les clés de situation dont dépendent les questions de chaque domaine, et le
// premier domaine de l'ordre de passage où chacune est demandée.
export const CLES_DOMAINE = {};
export const DOMAINE_DE_CLE = {};
for (const d of DOMAINES) {
  const cles = new Set();
  for (const q of d.questions) for (const k of Object.keys(q.si || {})) cles.add(k);
  CLES_DOMAINE[d.id] = SITUATION.map((it) => it.id).filter((k) => cles.has(k));
}
for (const id of ORDRE) for (const k of CLES_DOMAINE[id]) if (!DOMAINE_DE_CLE[k]) DOMAINE_DE_CLE[k] = id;

// Les clés à poser (ou à faire confirmer) en entrant dans un domaine : celles
// qu'il demande en premier, et celles dont il dépend et qui manquent encore.
export function clesAvant(domaine, situation) {
  return SITUATION.map((it) => it.id).filter((k) =>
    DOMAINE_DE_CLE[k] === domaine || ((CLES_DOMAINE[domaine] || []).includes(k) && !cleValide(k, situation?.[k])));
}

// Les seuils des verdicts. Global : accord des réponses ; météo : comment
// les deux vivent le couple en ce moment ; domaine : fort, moyen, faible.
// Une case d'écart compte encore deux tiers d'accord : des réponses tirées au
// hasard donnent 57 % en moyenne (5 % des tirages au-dessus de 64), un couple
// qui répond pareil quatre fois sur dix et à une case près quatre fois sur
// dix tourne autour de 81 %, six fois sur dix autour de 88 %. Les seuils sont
// posés sur ces repères.
export const BANDES_GLOBAL = [[90, 'onde'], [82, 'proches'], [74, 'creuser'], [65, 'apprivoiser'], [0, 'visions']];
export const BANDES_METEO = [[80, 'beau'], [65, 'nuages'], [50, 'variable'], [35, 'orageux'], [0, 'tempete']];
export const BANDES_DOMAINE = [[85, 'fort'], [70, 'moyen'], [0, 'faible']];
// En mode solo : la part des sujets où la personne ne sait pas ce que l'autre
// répondrait, en pourcentage des questions posées.
export const BANDES_OMBRE = [[30, 'large'], [12, 'quelques'], [0, 'peu']];

export function bande(table, valeur) {
  for (const [seuil, cle] of table) if (valeur >= seuil) return cle;
  return table[table.length - 1][1];
}

export function modeValide(m) {
  return MODES.includes(m);
}

// ── La situation ────────────────────────────────────────────────────────

function cleValide(cle, valeur) {
  const item = SITUATION.find((it) => it.id === cle);
  return !!item && item.valeurs.includes(valeur);
}

// Toutes les clés, chacune avec une valeur permise. Une clé d'avant
// (`duree`) ne compte pas.
export function situationValide(s) {
  if (!s || typeof s !== 'object' || Array.isArray(s)) return false;
  return SITUATION.every((item) => item.valeurs.includes(s[item.id]));
}

// Une partie de la situation, comme la page la donne avant un domaine : au
// moins une clé connue, et chaque clé connue avec une valeur permise.
export function situationPartielle(s) {
  if (!s || typeof s !== 'object' || Array.isArray(s)) return false;
  const cles = Object.keys(s).filter((k) => SITUATION.some((it) => it.id === k));
  return cles.length > 0 && cles.every((k) => cleValide(k, s[k]));
}

// Une copie propre : les clés connues qui ont une valeur permise.
export function nettoieSituation(s) {
  const propre = {};
  for (const item of SITUATION) if (s && item.valeurs.includes(s[item.id])) propre[item.id] = s[item.id];
  return propre;
}

// La situation donnée, complétée par SITUATION_DEFAUT pour les clés qui
// manquent encore.
export function avecDefauts(s) {
  return { ...SITUATION_DEFAUT, ...nettoieSituation(s || {}) };
}

// ── Quelles questions pour qui ──────────────────────────────────────────

function satisfait(condition, valeur) {
  return Array.isArray(condition) ? condition.includes(valeur) : condition === valeur;
}

export function applicable(q, situation, reponses) {
  if (q.si) {
    for (const [cle, attendu] of Object.entries(q.si)) {
      if (!situation || !satisfait(attendu, situation[cle])) return false;
    }
  }
  if (q.siRep) {
    for (const [ref, valeurs] of Object.entries(q.siRep)) {
      const r = INDEX[ref];
      if (!r || !applicable(r.q, situation, reponses)) continue;
      const v = reponses ? reponses[ref] : undefined;
      // Tant que la question de référence n'a pas de réponse, on garde la
      // branche par défaut (la page pose les questions dans l'ordre, la
      // référence vient avant) et on cache la branche de remplacement
      // (`alternative`) : sinon le total compterait les deux branches et la
      // personne verrait « sur 107 » avant « sur 100 ».
      if (v === undefined || v === null) { if (q.alternative) return false; continue; }
      if (!valeurs.includes(v)) return false;
    }
  }
  return true;
}

// La liste à plat des questions posées à une personne, dans l'ordre des
// domaines du rapport, ou dans `ordre` (ORDRE pour le questionnaire).
export function questionsPour(situation, reponses, ordre) {
  const liste = [];
  for (const d of (ordre ? ordre.map((id) => DOMAINE_PAR_ID[id]) : DOMAINES)) {
    for (const q of d.questions) {
      if (applicable(q, situation, reponses)) liste.push({ id: q.id, domaine: d.id, q });
    }
  }
  return liste;
}

// En solo, ce que l'autre répondrait n'est demandé que sur une partie des
// questions (25 octobre 2026 : deux écrans par question, deux cents en tout,
// et une dizaine de seul(e)s au bout sur 135 ; Thomas : « améliore
// l'évaluation je suis en couple mais je la fais seul »). Dans chaque
// domaine, les sujets décisifs, puis les questions qui pèsent le plus, dans
// l'ordre du domaine, jusqu'à PERCU_PAR_DOMAINE : 34 à 38 perceptions selon
// la situation, soit 134 à 138 écrans. Les autres réponses restent dans le
// rapport, sans comparaison. Une perception donnée ailleurs (évaluation
// commencée avant ce jour, où tout était demandé) est gardée et comparée.
export const PERCU_PAR_DOMAINE = 3;
export function percuDemande(situation, reponses) {
  const sit = avecDefauts(situation);
  const ids = new Set();
  for (const d of DOMAINES) {
    const qs = d.questions.filter((q) => applicable(q, sit, reponses));
    const rang = (q) => (q.decisif ? 10 : 0) + q.poids;
    const tries = qs.map((q, i) => ({ q, i })).sort((x, y) => rang(y.q) - rang(x.q) || x.i - y.i);
    const n = Math.max(PERCU_PAR_DOMAINE, qs.filter((q) => q.decisif).length);
    for (const { q } of tries.slice(0, n)) ids.add(q.id);
  }
  return ids;
}

// Où en est une personne : les questions posées, celles qui ont une réponse,
// et, en solo (percu donné), celles qui ont aussi la perception qu'on leur
// demande (percuDemande). Une question compte une fois ; elle est faite quand
// tout y est. Les clés de situation pas encore données prennent leur valeur
// par défaut : le total vaut 100 dès la création.
export function progression(situation, reponses, percu) {
  const liste = questionsPour(avecDefauts(situation), reponses);
  const demande = percu !== undefined ? percuDemande(situation, reponses) : null;
  let repondu = 0;
  for (const { id } of liste) {
    if (!estReponse(reponses?.[id])) continue;
    if (demande && demande.has(id) && !estPerception(percu?.[id])) continue;
    repondu++;
  }
  return { repondu, total: liste.length };
}

// Tout est répondu, situation comprise : sans elle, le compte des questions
// n'est pas sûr.
export function complet(situation, reponses, percu) {
  if (!situationValide(situation)) return false;
  const p = progression(situation, reponses, percu);
  return p.total > 0 && p.repondu === p.total;
}

// Où en est une personne, domaine par domaine : ceux où elle a répondu à au
// moins une question, et ceux qu'elle a finis. Sert aux compteurs de l'admin
// (à quel domaine les gens s'arrêtent).
export function etapes(situation, reponses) {
  const entres = [];
  const finis = [];
  const sit = avecDefauts(situation);
  for (const d of DOMAINES) {
    const qs = d.questions.filter((q) => applicable(q, sit, reponses));
    if (!qs.length) continue;
    const faits = qs.filter((q) => estReponse(reponses?.[q.id])).length;
    if (faits > 0) entres.push(d.id);
    if (faits === qs.length) finis.push(d.id);
  }
  return { entres, finis };
}

function estReponse(v) {
  return Number.isInteger(v) && v >= 0;
}

// Une perception : une réponse, ou « je ne sais pas ».
function estPerception(v) {
  return Number.isInteger(v) && v >= INCONNU;
}

// ── Validation de ce qu'envoie la page ──────────────────────────────────

// Renvoie { reponses, nn, percu } nettoyés, ou { erreur }. Une réponse est
// un entier dans les bornes de sa question ; une perception (mode solo) peut
// aussi être INCONNU ; un non négociable ne se pose que sur une question
// décisive à laquelle on a répondu.
export function valideReponses(reponses, nn, percu) {
  if (!reponses || typeof reponses !== 'object' || Array.isArray(reponses)) return { erreur: 'reponses' };
  const propres = {};
  for (const [id, v] of Object.entries(reponses)) {
    const r = INDEX[id];
    if (!r) return { erreur: 'question:' + id };
    if (v === null) continue;
    if (!Number.isInteger(v) || v < 0 || v >= r.q.n) return { erreur: 'valeur:' + id };
    propres[id] = v;
  }
  const liste = [];
  if (nn !== undefined && nn !== null) {
    if (!Array.isArray(nn) || nn.length > 40) return { erreur: 'nn' };
    for (const id of nn) {
      const r = INDEX[id];
      if (!r || !r.q.decisif) return { erreur: 'nn:' + id };
      if (estReponse(propres[id]) && !liste.includes(id)) liste.push(id);
    }
  }
  const resultat = { reponses: propres, nn: liste };
  if (percu !== undefined && percu !== null) {
    if (typeof percu !== 'object' || Array.isArray(percu)) return { erreur: 'percu' };
    const p = {};
    for (const [id, v] of Object.entries(percu)) {
      const r = INDEX[id];
      if (!r) return { erreur: 'percu:' + id };
      if (v === null) continue;
      if (!Number.isInteger(v) || v < INCONNU || v >= r.q.n) return { erreur: 'percu:' + id };
      p[id] = v;
    }
    resultat.percu = p;
  }
  return resultat;
}

// ── Comparer deux réponses ──────────────────────────────────────────────

function dansPaires(paires, x, y) {
  return (paires || []).some(([u, v]) => (u === x && v === y) || (u === y && v === x));
}

// a et b sont les réponses de chacun, telles qu'elles ont été données.
export function comparer(q, a, b) {
  const res = { p: 0, cat: 'ecart' };
  if (q.type === 'echelle') {
    const d = Math.abs(a - b);
    res.p = 1 - d / (q.n - 1);
    res.cat = d === 0 ? 'accord' : d === 1 ? 'proche' : 'ecart';
    res.oppose = d === q.n - 1;
  } else if (q.type === 'choix') {
    const bm = q.miroir && q.miroir[b] !== undefined ? q.miroir[b] : b;
    if (a === bm) { res.p = 1; res.cat = 'accord'; }
    else if (dansPaires(q.proches, a, bm)) { res.p = 2 / 3; res.cat = 'proche'; }
    else { res.p = 0.25; res.cat = 'ecart'; }
  } else if (q.type === 'qui') {
    // 0 surtout moi, 1 un peu plus moi, 2 autant, 3 un peu plus l'autre,
    // 4 surtout l'autre. Retournée, la réponse de B se lit du côté de A.
    const bm = 4 - b;
    const d = Math.abs(a - bm);
    res.p = 1 - d / 4;
    res.cat = d === 0 ? 'accord' : d === 1 ? 'proche' : 'ecart';
    res.oppose = d >= 3;
    // Chacun pense en faire plus que l'autre.
    res.chacunPlus = a <= 1 && b <= 1;
    // D'accord pour dire que c'est surtout l'un des deux.
    if (!res.chacunPlus && d <= 1) {
      if (a <= 1 && bm <= 1) res.desequilibre = 'a';
      else if (a >= 3 && bm >= 3) res.desequilibre = 'b';
    }
  }
  return res;
}

// ── L'évaluation d'un couple ────────────────────────────────────────────

function arrondi(x) {
  return Math.round(x * 100);
}

function nnDe(personne) {
  return new Set(Array.isArray(personne?.nn) ? personne.nn : []);
}

// A et B : { reponses: { id: valeur }, nn: [ids] }. Seules les questions
// posées aux deux et répondues par les deux sont comparées.
// En mode solo, B est ce que A pense que l'autre répondrait (A.percu) :
// une perception INCONNU n'est pas comparée, elle fait une zone d'ombre, et
// une réponse sans perception (percuDemande) reste au rapport sans
// comparaison : dans `seules`, ou, pour une question d'état, dans `etats`
// avec `b` à null, où elle compte dans le ressenti de A.
export function analyser(situation, A, B, mode) {
  const solo = mode === 'solo';
  const ra = A?.reponses || {};
  const rb = solo ? (A?.percu || {}) : (B?.reponses || {});
  const nnA = nnDe(A);
  const nnB = solo ? new Set() : nnDe(B);
  const items = [];
  const etats = [];
  const domaines = [];
  const inconnus = [];
  const seules = [];

  for (const d of DOMAINES) {
    let somme = 0;
    let poids = 0;
    const dom = { id: d.id, score: null, accords: 0, proches: 0, ecarts: 0, inconnus: 0, poses: 0, items: [], etats: [], seules: [] };
    for (const q of d.questions) {
      // En solo, les perceptions suivent les questions posées à A.
      if (!applicable(q, situation, ra) || (!solo && !applicable(q, situation, rb))) continue;
      const a = ra[q.id];
      const b = rb[q.id];
      if (!estReponse(a)) continue;
      dom.poses++;
      if (solo && b === INCONNU) {
        inconnus.push({ id: q.id, domaine: d.id, type: q.type, decisif: !!q.decisif, poids: q.poids, nnA: nnA.has(q.id) });
        dom.inconnus++;
        continue;
      }
      const seule = solo && !estReponse(b);
      if (seule && q.type !== 'etat') {
        const x = { id: q.id, domaine: d.id, type: q.type, a, poids: q.poids, decisif: !!q.decisif, nnA: nnA.has(q.id) };
        seules.push(x);
        dom.seules.push(x);
        continue;
      }
      if (!seule && !estReponse(b)) continue;
      if (q.type === 'etat') {
        const max = q.n - 1;
        const e = {
          id: q.id, domaine: d.id, a, b: seule ? null : b, signal: q.signal || null, poids: q.poids,
          sensible: !!(q.sensible || d.sensible),
          bienA: 1 - a / max, bienB: seule ? null : 1 - b / max,
          attentionA: a >= q.n / 2, attentionB: !seule && b >= q.n / 2,
          alerteA: a === max, alerteB: !seule && b === max,
          ecart: !seule && Math.abs(a - b) >= 2,
        };
        etats.push(e);
        dom.etats.push(e);
        continue;
      }
      const c = comparer(q, a, b);
      const item = {
        id: q.id, domaine: d.id, type: q.type, a, b,
        p: c.p, cat: c.cat, oppose: !!c.oppose, poids: q.poids,
        decisif: !!q.decisif, sensible: !!(q.sensible || d.sensible),
        nnA: nnA.has(q.id), nnB: nnB.has(q.id),
        chacunPlus: !!c.chacunPlus, desequilibre: c.desequilibre || null,
        statut: null, prio: 0,
      };
      if (item.decisif) {
        const nn = item.nnA || item.nnB;
        if (item.cat === 'ecart' && nn) item.statut = 'bloquant';
        else if (item.cat === 'ecart') item.statut = 'aTrancher';
        else if (item.cat === 'proche' && nn) item.statut = 'aConfirmer';
      }
      // La priorité d'un écart : un point bloquant d'abord, puis le poids
      // de la question, puis la taille de l'écart.
      item.prio = (item.statut === 'bloquant' ? 100 : 0)
        + item.poids * 12
        + (1 - item.p) * 50
        + (item.cat === 'ecart' ? 10 : 0)
        + (item.chacunPlus ? 15 : 0)
        + (item.statut === 'aConfirmer' ? 10 : 0);
      item.prio = Math.round(item.prio * 10) / 10;
      somme += item.p * item.poids;
      poids += item.poids;
      dom[item.cat === 'accord' ? 'accords' : item.cat === 'proche' ? 'proches' : 'ecarts']++;
      items.push(item);
      dom.items.push(item);
    }
    if (poids > 0) dom.score = arrondi(somme / poids);
    dom.bande = dom.score === null ? null : bande(BANDES_DOMAINE, dom.score);
    dom.meteo = !!d.meteo;
    // Le climat du domaine, pour chacun : la moyenne pondérée de ses
    // questions d'état (disputes, intimité, météo seulement). En solo, celui
    // de l'autre ne compte que les questions où A l'a imaginé(e).
    dom.climatA = climatDe(dom.etats, 'bienA');
    dom.climatB = climatDe(dom.etats.filter((e) => e.b !== null), 'bienB');
    domaines.push(dom);
  }

  const notes = domaines.filter((d) => !d.meteo && d.score !== null);
  const global = notes.length ? Math.round(notes.reduce((s, d) => s + d.score, 0) / notes.length) : null;

  // Le climat : le bien-être moyen de chacun, les questions les plus solides
  // de la recherche pesant plus (poids).
  let meteo = null;
  let meteoA = null;
  let meteoB = null;
  if (etats.length) {
    meteoA = climatDe(etats, 'bienA');
    meteoB = climatDe(etats.filter((e) => e.b !== null), 'bienB');
    meteo = meteoB === null ? meteoA : Math.round((meteoA + meteoB) / 2);
  }

  // Les signaux de vigilance : pour chacun, la fréquence que chacun des deux
  // a donnée (0 le mieux, 3 le moins bien) ; « alerte » quand l'un des deux
  // répond la case la plus inquiétante.
  const signaux = etats.filter((e) => e.signal).map((e) => ({
    id: e.id, signal: e.signal, a: e.a, b: e.b,
    alerte: e.alerteA || e.alerteB, attention: e.attentionA || e.attentionB,
  }));

  const divergences = items
    .filter((i) => i.cat !== 'accord' || i.chacunPlus)
    .sort((x, y) => y.prio - x.prio || ordre(x.id) - ordre(y.id));

  // Les quatre prochaines conversations : les écarts les plus importants, un
  // par domaine au plus.
  const conversations = [];
  const vus = new Set();
  for (const i of divergences) {
    if (conversations.length >= 4) break;
    if (vus.has(i.domaine)) continue;
    vus.add(i.domaine);
    conversations.push(i.id);
  }

  const rassemble = items
    .filter((i) => i.cat === 'accord' && !i.desequilibre)
    .sort((x, y) => y.poids - x.poids || ordre(x.id) - ordre(y.id))
    .slice(0, 8)
    .map((i) => i.id);

  // Pour la synthèse de fin : les domaines les plus proches et les moins
  // proches (trois de chaque, sans doublon), et la répartition de toutes les
  // questions comparées.
  const tries = notes.slice().sort((x, y) => y.score - x.score || ordre(x.id + '1') - ordre(y.id + '1'));
  const forces = tries.slice(0, 3).map((d) => d.id);
  const chantiers = tries.slice(-3).reverse().filter((d) => !forces.includes(d.id)).map((d) => d.id);

  // Les questions comparées ou restées sans réponse pour l'autre : en solo,
  // seulement celles où A a dit ce que l'autre répondrait.
  const poses = items.length + etats.filter((e) => e.b !== null).length + inconnus.length;
  const compte = {
    accords: items.filter((i) => i.cat === 'accord').length,
    proches: items.filter((i) => i.cat === 'proche').length,
    ecarts: items.filter((i) => i.cat === 'ecart').length,
    bloquants: items.filter((i) => i.statut === 'bloquant').length,
    aTrancher: items.filter((i) => i.statut === 'aTrancher').length,
    attention: etats.filter((e) => e.attentionA || e.attentionB).length,
    vigilance: signaux.filter((x) => x.alerte).length,
    inconnus: inconnus.length,
    poses,
    // Toutes les questions auxquelles A a répondu (en solo, celles sans
    // perception comprises) : la couverture dit « 100 questions ».
    repondues: poses + seules.length + etats.filter((e) => e.b === null).length,
  };
  // La part d'ombre, en solo : les sujets où la personne ne sait pas ce que
  // l'autre répondrait, rapportés à tout ce qui lui a été posé.
  const ombre = solo && poses ? Math.round(inconnus.length / poses * 100) : null;

  return {
    version: VERSION,
    mode: solo ? 'solo' : 'duo',
    global,
    bandeGlobal: global === null ? null : bande(BANDES_GLOBAL, global),
    meteo, meteoA, meteoB,
    bandeMeteo: meteo === null ? null : bande(BANDES_METEO, meteo),
    domaines,
    items,
    etats,
    divergences: divergences.map((i) => i.id),
    conversations,
    signaux,
    rassemble,
    forces,
    chantiers,
    inconnus,
    seules,
    ombre,
    bandeOmbre: ombre === null ? null : bande(BANDES_OMBRE, ombre),
    chacunPlus: items.filter((i) => i.chacunPlus).map((i) => i.id),
    desequilibres: items.filter((i) => i.desequilibre).map((i) => ({ id: i.id, qui: i.desequilibre })),
    bloquants: items.filter((i) => i.statut === 'bloquant').map((i) => i.id),
    nonNegociables: {
      a: [...nnA].filter((id) => INDEX[id] && estReponse(ra[id])),
      b: [...nnB].filter((id) => INDEX[id] && estReponse(rb[id])),
    },
    compte,
  };
}

// La moyenne pondérée du bien-être (`bienA` ou `bienB`) sur des questions
// d'état, en pourcentage ; null sans question.
function climatDe(etats, cle) {
  const pe = etats.reduce((s, e) => s + e.poids, 0);
  return pe ? arrondi(etats.reduce((s, e) => s + e[cle] * e.poids, 0) / pe) : null;
}

function ordre(id) {
  const r = INDEX[id];
  return r ? r.di * 100 + r.qi : 9999;
}

// ── Textes ──────────────────────────────────────────────────────────────

// Accord selon le genre de la personne qui répond : {masc|fém} ou
// {masc|fém|neutre}. Sans genre, la forme neutre : « écouté(e) » quand la
// forme féminine prolonge la masculine, sinon « heureux/heureuse ».
export function accorder(texte, genre) {
  if (typeof texte !== 'string') return '';
  return texte.replace(/\{([^{}|]*)\|([^{}|]*)(?:\|([^{}|]*))?\}/g, (_, m, f, n) => {
    if (genre === 'h') return m;
    if (genre === 'f') return f;
    if (n !== undefined) return n;
    if (f.startsWith(m)) return m + '(' + f.slice(m.length) + ')';
    return m + '/' + f;
  });
}

// {nom} → valeur ; les clés inconnues restent telles quelles.
export function remplir(texte, valeurs) {
  if (typeof texte !== 'string') return '';
  return texte.replace(/\{([a-zA-Z]+)\}/g, (tout, cle) =>
    valeurs && Object.prototype.hasOwnProperty.call(valeurs, cle) ? String(valeurs[cle]) : tout);
}

// ── La lecture du couple : ce que les cent réponses racontent ────────────
//
// La version 5 du rapport (29 novembre 2026). Un client, après avoir payé :
// « Le rapport il est pas très détaillé hein, et la version à 7 balles 90
// c'est un peu du vol » ; Thomas : « Le but du rapport c'est pas uniquement
// de répondre à des questions et voir ce que l'autre a répondu, il faut que
// ça soit plus poussé ! ». Jusque-là, le rapport mettait les deux réponses
// face à face, question par question, avec un guide écrit d'avance pour
// chaque question : rien ne reliait deux réponses entre elles. Ce qui suit
// les relie : chacun placé sur dix axes faits de plusieurs réponses
// (profilsDe), ce qui se répète quand on lit les réponses ensemble, les
// forces du couple et les cercles qui l'usent (dynamiquesDe), et un plan de
// quatre semaines tiré de ce qui a été repéré (planDe). Ce sont des lectures
// de réponses, jamais des prédictions (docs/bilan/RECHERCHE.md) ; les textes
// sont dans la partie `analyse` de {lang}/bilan-questions.json.

const T3 = 1 / 3;
const DIRECT = [0, T3, 2 * T3, 1];
const INVERSE = [1, 2 * T3, T3, 0];

// Les axes des profils : chaque réponse placée de 0 (le côté gauche de
// l'axe) à 1 (le côté droit), et son poids (1 par défaut). Un axe n'est
// montré que si la personne a répondu à deux de ses questions au moins.
export const PROFILS = [
  // Tout partager ↔ garder sa bulle
  { id: 'ensemble', q: [['tps4', DIRECT], ['ent4', DIRECT], ['tps2', INVERSE], ['ent5', INVERSE], ['quo8', DIRECT, 0.5], ['arg1', DIRECT, 0.5]] },
  // Le cocon ↔ du monde autour
  { id: 'sorties', q: [['quo6', INVERSE], ['tps5', INVERSE]] },
  // Le couple d'abord ↔ la famille très présente
  { id: 'familles', q: [['ent1', INVERSE], ['log4', INVERSE], ['enf7', INVERSE], ['ent6', INVERSE, 0.5], ['val7', INVERSE, 0.5]] },
  // Les habitudes ↔ la nouveauté
  { id: 'nouveaute', q: [['tps9', INVERSE], ['log6', INVERSE], ['tra3', INVERSE]] },
  // Tout prévoir ↔ improviser (un week-end vide se range du côté de l'imprévu)
  { id: 'organisation', q: [['quo3', DIRECT], ['quo5', [0, T3, 1, 2 * T3]]] },
  // Mettre de côté ↔ profiter (1 000 € : de côté, la maison, un voyage à deux, un plaisir pour soi)
  { id: 'argent', q: [['arg4', DIRECT], ['arg5', [0, 2 * T3, T3, 1]]] },
  // Une grande place pour le travail ↔ le travail pour vivre
  { id: 'travail', q: [['tra1', DIRECT], ['tra2', DIRECT], ['tra4', DIRECT]] },
  // Les petites attentions comptent beaucoup ↔ pas besoin de preuves
  { id: 'attentions', q: [['tps7', DIRECT], ['tps8', DIRECT]] },
  // En parler tout de suite ↔ laisser retomber (pendant une dispute : tout de
  // suite, être rassuré(e), une pause, laisser passer)
  { id: 'disputes', q: [['dis1', DIRECT], ['dis2', [0, 2 * T3, T3, 1]], ['dis3', DIRECT], ['dis6', [0, T3, T3, 1], 0.5]] },
  // Rien à cacher ↔ un jardin secret
  { id: 'jardin', q: [['con1', DIRECT], ['con6', DIRECT]] },
];

// La place de chacun sur chaque axe, et ce que donne la distance entre les
// deux : `cas` vaut memeGauche, memeMilieu, memeDroite (moins de 0,2
// d'écart), nuance (moins de 0,5) ou loin ; `droite` dit qui est le plus à
// droite ; `seul` en solo, quand ce que l'autre répondrait manque.
export function profilsDe(analyse) {
  const va = {};
  const vb = {};
  for (const i of analyse.items) { va[i.id] = i.a; vb[i.id] = i.b; }
  for (const i of analyse.seules || []) va[i.id] = i.a;
  const place = (dim, v) => {
    let s = 0;
    let w = 0;
    let n = 0;
    for (const [id, carte, poids = 1] of dim.q) {
      const x = v[id];
      if (!Number.isInteger(x) || x < 0 || x >= carte.length) continue;
      s += carte[x] * poids;
      w += poids;
      n++;
    }
    return n >= 2 && w > 0 ? Math.round(s / w * 1000) / 1000 : null;
  };
  return PROFILS.map((dim) => {
    const a = place(dim, va);
    const b = place(dim, vb);
    const x = { id: dim.id, a, b, ecart: null, cas: null, droite: null };
    if (a === null) return x;
    if (b === null) { x.cas = 'seul'; return x; }
    const e = Math.round(Math.abs(a - b) * 1000) / 1000;
    x.ecart = e;
    if (e < 0.2) {
      const m = (a + b) / 2;
      x.cas = m < 0.34 ? 'memeGauche' : m > 0.66 ? 'memeDroite' : 'memeMilieu';
    } else {
      x.cas = e < 0.5 ? 'nuance' : 'loin';
      x.droite = a > b ? 'a' : 'b';
    }
    return x;
  });
}

// Les traits les plus marqués d'une personne (cle : 'a' ou 'b') : les axes
// où elle est le plus loin du milieu, quatre au plus.
export function traitsDe(profils, cle) {
  const rang = (id) => PROFILS.findIndex((p) => p.id === id);
  const marques = profils.filter((x) => x[cle] !== null)
    .map((x) => ({ id: x.id, pole: x[cle] < 0.5 ? 'gauche' : 'droite', force: Math.abs(x[cle] - 0.5) }))
    .sort((u, v) => v.force - u.force || rang(u.id) - rang(v.id));
  let t = marques.filter((m) => m.force >= 0.25);
  if (t.length < 2) t = marques.filter((m) => m.force >= 0.15);
  return t.slice(0, 4);
}

// Les tâches du quotidien dont on regarde qui les porte.
const MENAGE = ['quo1', 'quo1b', 'quo2', 'quo2b', 'arg7', 'enf5'];
// Les sujets décisifs qui n'ont pas de juste milieu (les autres se négocient :
// le moment, le lieu, la façon de faire).
export const SANS_MILIEU = ['enf1', 'enf1b', 'quo7', 'con7'];

const PRIO_ALERTES = {
  avenir: 100, difficile: 95, deuxVitesses: 85, poursuite: 80, monteeVite: 78, charge: 75, desir: 72,
  reparation: 70, appels: 66, chacunPlus: 62, argent: 60, argentTabou: 55, espace: 52, familles: 50,
  defendre: 46, silence: 44, rythmes: 40,
};
const PRIO_FORCES = {
  projets: 90, admiration: 85, reparation: 80, disputesPropres: 75, appels: 70, etreSoi: 65,
  partage: 60, intimite: 55, regler: 50,
};

// Ce qui se répète quand on lit les réponses ensemble. Une alerte :
// { id, variante, roles: { nomDuRole: 'a' | 'b' }, fort, preuves: [ids],
// exercice, prio } ; une force : { id, variante, roles, preuves, prio }.
// Les rôles nomment les deux personnes dans les textes ({{insiste}},
// {{recule}}...) ; les preuves sont les questions montrées sous la carte.
export function dynamiquesDe(analyse, profils) {
  const it = {};
  analyse.items.forEach((i) => { it[i.id] = i; });
  const et = {};
  analyse.etats.forEach((e) => { if (e.b !== null) et[e.id] = e; });
  const pr = {};
  (profils || profilsDe(analyse)).forEach((x) => { pr[x.id] = x; });
  const alertes = [];
  const forces = [];
  const autre = (p) => (p === 'a' ? 'b' : 'a');
  const val = (id, p) => { const x = it[id] || et[id]; return x ? x[p] : undefined; };
  const haut = (id, p, seuil = 2) => { const v = val(id, p); return Number.isInteger(v) && v >= seuil; };
  const existe = (ids) => ids.filter((id) => it[id] || et[id]);
  const signale = (id) => !!et[id] && (et[id].a >= 2 || et[id].b >= 2);
  // Les preuves qui parlent : une réponse qui diffère, ou un état que l'un
  // des deux vit mal ; `garder` reste même s'il ne dit rien de plus.
  const parlantes = (ids, garder) => existe(ids).filter((id) => (garder || []).includes(id)
    || (it[id] && it[id].cat !== 'accord') || signale(id));
  const alerte = (x) => alertes.push(Object.assign({ variante: null, roles: {}, fort: false, preuves: [] }, x));
  const force = (x) => forces.push(Object.assign({ variante: null, roles: {}, preuves: [] }, x));

  // Quand ça accroche : l'un insiste, l'autre recule ; ou les deux montent
  // vite ; ou les deux laissent passer.
  const pd = pr.disputes;
  if (pd && pd.a !== null && pd.b !== null) {
    const bas = pd.a <= pd.b ? 'a' : 'b';
    const hautP = autre(bas);
    if (pd[hautP] - pd[bas] >= 0.4 && pd[bas] <= 0.4 && pd[hautP] >= 0.6) {
      alerte({ id: 'poursuite', roles: { insiste: bas, recule: hautP },
        fort: haut('dis11', 'a') || haut('dis11', 'b') || haut('met5', 'a') || haut('met5', 'b') || pd[hautP] - pd[bas] >= 0.6,
        preuves: parlantes(['dis2', 'dis1', 'dis3', 'dis11'], ['dis2', 'dis1']), exercice: 'pause' });
    } else if (pd.a <= 0.3 && pd.b <= 0.3) {
      const chauffe = (haut('dis5', 'a') && haut('dis5', 'b')) || ['dis8', 'dis9', 'dis10'].some(signale);
      if (chauffe) {
        alerte({ id: 'monteeVite', fort: ['dis8', 'dis9', 'dis10'].some((id) => et[id] && (et[id].a === 3 || et[id].b === 3)),
          preuves: parlantes(['dis2', 'dis5', 'dis8', 'dis10'], ['dis2', 'dis5']), exercice: 'douceur' });
      } else {
        force({ id: 'regler', preuves: existe(['dis1', 'dis3']) });
      }
    } else if (pd.a >= 0.65 && pd.b >= 0.65) {
      alerte({ id: 'silence', fort: haut('dis1', 'a') && haut('dis1', 'b'), preuves: existe(['dis1', 'dis2', 'dis3']), exercice: 'point' });
    }
  }

  // Le quotidien : qui le porte, d'après les deux.
  const qui = { a: 0, b: 0 };
  const portes = { a: [], b: [] };
  const chacun = [];
  let partages = 0;
  let comptes = 0;
  for (const id of MENAGE) {
    const x = it[id];
    if (!x) continue;
    comptes++;
    const selonA = x.a < 2 ? 'a' : x.a > 2 ? 'b' : '=';
    const selonB = x.b < 2 ? 'b' : x.b > 2 ? 'a' : '=';
    if (x.chacunPlus) chacun.push(id);
    if (selonA === selonB && selonA !== '=') { qui[selonA]++; portes[selonA].push(id); }
    if (selonA === '=' && selonB === '=') partages++;
  }
  const porteur = qui.a >= 2 && qui.a >= 2 * qui.b ? 'a' : qui.b >= 2 && qui.b >= 2 * qui.a ? 'b' : null;
  if (porteur) {
    const apprecie = haut('met10', porteur) || haut('met3', porteur);
    alerte({ id: 'charge', roles: { porte: porteur, autre: autre(porteur) }, fort: qui[porteur] >= 3 || apprecie,
      preuves: portes[porteur].concat(existe(haut('met10', porteur) ? ['met10'] : [])), exercice: 'inventaire' });
  } else if (chacun.length >= 2 || chacun.includes('quo2')) {
    alerte({ id: 'chacunPlus', fort: chacun.length >= 3, preuves: chacun, exercice: 'inventaire' });
  } else if (comptes >= 2 && partages === comptes) {
    force({ id: 'partage', preuves: MENAGE.filter((id) => it[id]) });
  }

  // Le désir : le rythme voulu par chacun.
  const r1 = it.int1;
  if (r1 && Math.abs(r1.a - r1.b) >= 2) {
    const plus = r1.a < r1.b ? 'a' : 'b';
    alerte({ id: 'desir', roles: { plus, moins: autre(plus) },
      fort: haut('int8', 'a') || haut('int8', 'b') || haut('int6', plus),
      preuves: parlantes(['int1', 'int2', 'int6', 'int8'], ['int1']), exercice: 'desir' });
  } else if (et.int7 && et.int6 && et.int7.a <= 1 && et.int7.b <= 1 && et.int6.a <= 1 && et.int6.b <= 1) {
    force({ id: 'intimite', preuves: existe(['int7', 'int6']) });
  }

  // Le climat : les deux vont mal, ou l'un va bien moins que l'autre.
  const mA = analyse.meteoA;
  const mB = analyse.meteoB;
  if (mA !== null && mA !== undefined && mB !== null && mB !== undefined) {
    const meteo = analyse.etats.filter((e) => e.domaine === 'meteo' && e.b !== null);
    const parPoids = (u, v) => v.poids - u.poids || ordre(u.id) - ordre(v.id);
    if (mA < 55 && mB < 55) {
      alerte({ id: 'difficile', fort: true, preuves: meteo.filter((e) => e.a >= 2 || e.b >= 2).sort(parPoids).slice(0, 3).map((e) => e.id), exercice: 'ecoute' });
    } else if (Math.abs(mA - mB) >= 15) {
      const bas = mA < mB ? 'a' : 'b';
      alerte({ id: 'deuxVitesses', roles: { bas, haut: autre(bas) }, fort: Math.abs(mA - mB) >= 25,
        preuves: meteo.filter((e) => e[bas] >= 2 && e[autre(bas)] <= 1).sort(parPoids).slice(0, 3).map((e) => e.id),
        exercice: 'ecoute' });
    }
  }

  // L'avenir : douter de l'engagement de l'autre (met11), ou de l'avenir
  // ensemble (met7, met8).
  const doutent = ['a', 'b'].filter((p) => haut('met11', p));
  const incertains = ['a', 'b'].filter((p) => haut('met7', p) || haut('met8', p));
  if (doutent.length || incertains.length) {
    let variante;
    let roles;
    if (incertains.length === 2) { variante = 'deux'; roles = {}; }
    else if (doutent.length && incertains.length && doutent[0] !== incertains[0]) { variante = 'croise'; roles = { doute: doutent[0], autre: incertains[0] }; }
    else if (incertains.length) { variante = 'incertain'; roles = { doute: incertains[0], autre: autre(incertains[0]) }; }
    else if (doutent.length === 2) { variante = 'deux'; roles = {}; }
    else { variante = 'doute'; roles = { doute: doutent[0], autre: autre(doutent[0]) }; }
    alerte({ id: 'avenir', variante, roles, fort: true, preuves: parlantes(['met11', 'met7', 'met8']), exercice: 'avenir' });
  }

  // Être là au quotidien : les bonnes nouvelles, l'écoute, la vie de l'autre.
  const appelsIds = ['met9', 'met2', 'met12'];
  const manquent = ['a', 'b'].filter((p) => appelsIds.some((id) => haut(id, p)));
  if (manquent.length) {
    alerte({ id: 'appels', variante: manquent.length === 2 ? 'deux' : 'un', roles: { manque: manquent[0], autre: autre(manquent[0]) },
      fort: manquent.length === 2 || appelsIds.filter((id) => haut(id, manquent[0])).length >= 2,
      preuves: existe(appelsIds).filter((id) => haut(id, 'a') || haut(id, 'b')), exercice: 'appels' });
  } else if (et.met9 && et.met9.a === 0 && et.met9.b === 0 && et.met12 && et.met12.a <= 1 && et.met12.b <= 1) {
    force({ id: 'appels', preuves: existe(['met9', 'met12']) });
  }

  // Se réconcilier, et qui fait le premier pas.
  const d12 = et.dis12;
  const d4 = it.dis4;
  const premier = d4 && d4.desequilibre ? d4.desequilibre : null;
  if (d12 && (d12.a >= 2 || d12.b >= 2)) {
    alerte({ id: 'reparation', variante: premier ? 'premier' : null, roles: premier ? { premier } : {},
      fort: d12.a === 3 || d12.b === 3, preuves: existe(['dis12', 'dis4']), exercice: 'reparation' });
  } else if (d12 && d12.a <= 1 && d12.b <= 1) {
    force({ id: 'reparation', variante: premier ? 'premier' : null, roles: premier ? { premier } : {}, preuves: existe(['dis12', 'dis4']) });
  }

  // L'argent : l'un met de côté, l'autre profite ; ou un sujet qu'on évite.
  const pa = pr.argent;
  if (pa && pa.cas === 'loin') {
    const econome = pa.a < pa.b ? 'a' : 'b';
    alerte({ id: 'argent', roles: { econome, depense: autre(econome) }, fort: haut('arg6', 'a') || haut('arg6', 'b'),
      preuves: parlantes(['arg4', 'arg5', 'arg6'], ['arg4', 'arg5']), exercice: 'budget' });
  } else if (haut('arg6', 'a') && haut('arg6', 'b')) {
    alerte({ id: 'argentTabou', fort: haut('arg6', 'a', 3) || haut('arg6', 'b', 3), preuves: existe(['arg6']), exercice: 'budget' });
  }

  // Ensemble, et chacun de son côté.
  const pe = pr.ensemble;
  if (pe && pe.ecart !== null && pe.ecart >= 0.45) {
    const proche = pe.a < pe.b ? 'a' : 'b';
    alerte({ id: 'espace', roles: { proche, bulle: autre(proche) }, fort: pe.ecart >= 0.6,
      preuves: parlantes(['tps2', 'tps4', 'ent5', 'tps1'], ['tps2']), exercice: 'agenda' });
  }

  // Les familles : la place qu'on leur donne, et défendre l'autre devant elles.
  const pf = pr.familles;
  const neDefendent = ['a', 'b'].filter((p) => haut('ent2', p));
  if (pf && pf.ecart !== null && pf.ecart >= 0.45) {
    const famille = pf.a > pf.b ? 'a' : 'b';
    alerte({ id: 'familles', roles: { famille, couple: autre(famille) }, fort: neDefendent.length > 0,
      preuves: parlantes(['ent1', 'log4', 'ent3', 'ent2', 'enf7'], ['ent1']), exercice: 'familles' });
  } else if (neDefendent.length) {
    alerte({ id: 'defendre', variante: neDefendent.length === 2 ? 'deux' : 'un', roles: { nom: neDefendent[0], autre: autre(neDefendent[0]) },
      preuves: existe(['ent2']), exercice: 'familles' });
  }

  // La nouveauté : l'un a besoin de changement, l'autre de ses repères.
  const pn = pr.nouveaute;
  if (pn && pn.cas === 'loin') {
    const aventure = pn.a > pn.b ? 'a' : 'b';
    alerte({ id: 'rythmes', roles: { aventure, habitudes: autre(aventure) }, preuves: parlantes(['tps9', 'log6', 'tra3'], ['tps9']), exercice: 'nouveaute' });
  }

  // Les autres forces.
  if (et.met4 && et.met4.a === 0 && et.met4.b === 0) force({ id: 'admiration', preuves: existe(['met4', 'met10']) });
  if (et.met6 && et.met6.a === 0 && et.met6.b === 0) force({ id: 'etreSoi', preuves: existe(['met6']) });
  const lourds = analyse.items.filter((i) => i.poids === 3);
  const lourdsAccord = lourds.filter((i) => i.cat === 'accord');
  if (lourds.length >= 4 && lourdsAccord.length / lourds.length >= 0.75) {
    force({ id: 'projets', preuves: lourdsAccord.map((i) => i.id).slice(0, 3) });
  }
  const cavaliers = ['dis8', 'dis9', 'dis10', 'dis11'].filter((id) => et[id]);
  if (cavaliers.length >= 3 && cavaliers.every((id) => et[id].a <= 1 && et[id].b <= 1)) force({ id: 'disputesPropres', preuves: cavaliers });

  alertes.forEach((x) => { x.prio = (PRIO_ALERTES[x.id] || 0) + (x.fort ? 12 : 0); });
  forces.forEach((x) => { x.prio = PRIO_FORCES[x.id] || 0; });
  alertes.sort((u, v) => v.prio - u.prio);
  forces.sort((u, v) => v.prio - u.prio);
  return { alertes, forces };
}

// Les exercices du plan, dans l'ordre où on les propose quand rien d'autre
// ne les désigne.
export const EXERCICES = ['pause', 'douceur', 'point', 'inventaire', 'desir', 'ecoute', 'avenir', 'appels',
  'reparation', 'budget', 'agenda', 'familles', 'appreciation', 'rendezvous', 'nouveaute'];
const PRIO_SIGNAUX = { mepris: 86, retrait: 74, critique: 70, defense: 64 };
const EXERCICE_DU_SIGNAL = { mepris: 'appreciation', retrait: 'pause', critique: 'douceur', defense: 'douceur' };

// Le plan de quatre semaines : un exercice par semaine, d'abord ceux des
// cercles repérés, puis ceux des attitudes de dispute qui reviennent, puis
// les envies dites (plus de temps à deux, plus de nouveauté), puis des
// exercices qui entretiennent ce qui va. Chaque semaine dit pourquoi :
// { exercice, raison: 'alerte' | 'signal' | 'envie' | 'defaut', id, qui }.
export function planDe(analyse, dyn) {
  const candidats = [];
  for (const x of dyn.alertes) candidats.push({ exercice: x.exercice, raison: 'alerte', id: x.id, prio: x.prio });
  for (const s of analyse.signaux || []) {
    if (!EXERCICE_DU_SIGNAL[s.signal] || !s.attention || s.b === null) continue;
    candidats.push({ exercice: EXERCICE_DU_SIGNAL[s.signal], raison: 'signal', id: s.signal, prio: PRIO_SIGNAUX[s.signal] - (s.alerte ? 0 : 20) });
  }
  const it = {};
  analyse.items.forEach((i) => { it[i.id] = i; });
  const envie = (id, test, exercice) => {
    const x = it[id];
    if (!x) return;
    const qui = ['a', 'b'].filter((p) => test(x[p]));
    if (qui.length) candidats.push({ exercice, raison: 'envie', id, qui: qui.length === 2 ? 'deux' : qui[0], prio: 30 });
  };
  envie('tps1', (v) => v === 0, 'rendezvous');
  envie('tps9', (v) => v <= 1, 'nouveaute');
  ['appreciation', 'rendezvous', 'point', 'nouveaute', 'appels'].forEach((e, k) => candidats.push({ exercice: e, raison: 'defaut', id: e, prio: 10 - k }));
  candidats.sort((u, v) => v.prio - u.prio);
  const plan = [];
  for (const c of candidats) {
    if (plan.length >= 4) break;
    if (plan.some((p) => p.exercice === c.exercice)) continue;
    plan.push({ exercice: c.exercice, raison: c.raison, id: c.id, qui: c.qui || null });
  }
  return plan;
}

// Tout d'un coup, pour le gabarit du rapport.
export function lireCouple(analyse) {
  const profils = profilsDe(analyse);
  const dyn = dynamiquesDe(analyse, profils);
  return {
    profils,
    traits: { a: traitsDe(profils, 'a'), b: traitsDe(profils, 'b') },
    alertes: dyn.alertes,
    forces: dyn.forces,
    plan: planDe(analyse, dyn),
  };
}

// ── « Le point sur ma relation » : le seul(e) depuis le 4 novembre 2026 ───
//
// L'évaluation faite seul(e) ne compare plus rien. Sur trente jours, 236
// évaluations seul(e) créées, 21 au bout et aucune page de paiement ouverte :
// la personne connaissait déjà ce que le rapport lui rendait. Elle répond
// désormais à 50 questions sur ce qu'elle vit dans sa relation, en neuf
// parties, et le rapport lui dit où elle en est (docs/bilan/CONCEPTION.md,
// section du 4 novembre 2026 ; la recherche derrière chaque partie :
// docs/bilan/RECHERCHE.md). Une évaluation de cette formule porte
// `formule: 'point'` (en mode solo) ; un seul(e) d'avant n'a pas de formule
// et garde l'ancien parcours jusqu'à son effacement. Les textes sont dans
// {lang}/bilan-point.json.
//
// Les réponses d'une question vont de la plus favorable (0) à la moins
// favorable (n - 1), sauf pour ces types :
//   - `info` : les trois questions du départ, qui ne mesurent rien ;
//   - `qui` : cinq réponses, de « c'est surtout moi » (0) à « c'est surtout
//     {autre} » (4) ;
//   - `accord` : de « pas du tout » (0) à « tout à fait » (3), pour les
//     phrases de l'attachement, où aucune réponse n'est la bonne ;
//   - `plusieurs` : un choix multiple, gardé en un entier dont chaque bit est
//     une réponse cochée, au plus `max`.
// `refus: true` ajoute « Je préfère ne pas répondre », de valeur n.

export const FORMULES = ['point', 'celib'];
export function formuleValide(f) { return FORMULES.includes(f) ? f : null; }

// Le prix du point, en centimes : 4,90 €, sans réduction ni prix barré (ce
// prix n'a jamais été pratiqué ; un prix barré doit être le plus bas des
// trente jours d'avant, L112-1-1 du Code de la consommation), et le prix
// d'une région (zoneDuFuseau) en Amérique latine : 3,90 € depuis le
// 28 décembre 2026 (1,99 € avant ; Thomas : « C'est bcp trop peu [...] monte
// le prix », les frais fixes de Stripe prenant une grosse part de la vente).
export const PRIX_POINT_CENTIMES = 490;
export const PRIX_POINT_REGIONS = { latam: 390 };
export function prixPoint(zone) {
  return Object.prototype.hasOwnProperty.call(PRIX_POINT_REGIONS, zone) ? PRIX_POINT_REGIONS[zone] : PRIX_POINT_CENTIMES;
}

// Les réponses du départ, dans l'ordre des réponses de pd1, pd2 et pd3.
export const POINT_MOTIFS = ['refuse', 'nose', 'clair', 'partir', 'parler', 'curieux'];
export const POINT_PRIORITES = ['etat', 'probleme', 'decision', 'parler'];
export const POINT_DUREES = ['moins1', 'un3', 'trois10', 'plus10'];
// Les dix besoins de pb0 (un bit chacun, dans cet ordre), et la question
// qui dit s'il est comblé.
export const POINT_BESOINS = [
  { id: 'ecoute', q: 'pc2' }, { id: 'soutien', q: 'pc3' }, { id: 'reconnaissance', q: 'pc4' },
  { id: 'tendresse', q: 'pb1' }, { id: 'desir', q: 'pb2' }, { id: 'temps', q: 'pb3' },
  { id: 'liberte', q: 'pb4' }, { id: 'projets', q: 'pb5' }, { id: 'confiance', q: 'pb6' }, { id: 'rire', q: 'pb7' },
];
// Ce qui retient (pv6), et la famille de chaque réponse.
export const POINT_RETIENT = ['amour', 'moments', 'construit', 'enfants', 'espoir', 'seul', 'argent', 'regard', 'habitude'];
const RETIENT_FAMILLE = {
  amour: 'elan', moments: 'elan', construit: 'liens', enfants: 'liens', espoir: 'espoir',
  seul: 'contrainte', argent: 'contrainte', regard: 'contrainte', habitude: 'contrainte',
};
// Le sujet par lequel la personne veut commencer (pp3).
export const POINT_SUJETS_CHOIX = ['temps', 'tendresse', 'ecoute', 'disputes', 'partage', 'confiance', 'avenir', 'liberte', 'rien'];
export const POINT_ETATS = ['epanouie', 'solide', 'fragile', 'securite'];
export const POINT_STYLES = ['secure', 'anxieux', 'evitant', 'craintif'];
export const POINT_PROFILS = ['epanoui', 'attache', 'hesitant', 'eloigne'];
// La situation d'un célibataire, demandée par la carte « bientôt » des tests
// célibataires (bilan_celib.situation).
export const SITUATIONS_CELIB = ['jamais', 'rupture', 'repete', 'autre'];

const q4 = (id, o) => Object.assign({ id, n: 4 }, o || {});
export const POINT_PARTIES = [
  { id: 'depart', questions: [
    { id: 'pd1', type: 'info', n: 6 },
    { id: 'pd2', type: 'info', n: 4 },
    { id: 'pd3', type: 'info', n: 4 },
  ] },
  { id: 'climat', questions: ['pc1', 'pc2', 'pc3', 'pc4', 'pc5', 'pc6', 'pc7'].map((id) => q4(id)) },
  { id: 'besoins', questions: [
    { id: 'pb0', type: 'plusieurs', n: 10, max: 4 },
    ...['pb1', 'pb2', 'pb3', 'pb4', 'pb5', 'pb6', 'pb7'].map((id) => q4(id)),
  ] },
  { id: 'disputes', questions: ['px1', 'px2', 'px3', 'px4', 'px5', 'px6', 'px7'].map((id) => q4(id)) },
  { id: 'securite', questions: [q4('ps1'), q4('ps2'), q4('ps3'), q4('ps4'), q4('ps5', { refus: true }), q4('ps6', { refus: true })] },
  { id: 'equilibre', questions: [
    { id: 'pe1', type: 'qui', n: 5 }, { id: 'pe2', type: 'qui', n: 5 }, { id: 'pe3', type: 'qui', n: 5 }, q4('pe4'),
  ] },
  { id: 'attachement', questions: ['pa1', 'pa2', 'pa3', 'pa4', 'pa5', 'pa6'].map((id) => q4(id, { type: 'accord' })) },
  { id: 'avenir', questions: [
    ...['pv1', 'pv2', 'pv3', 'pv4', 'pv5'].map((id) => q4(id)),
    { id: 'pv6', type: 'plusieurs', n: 9, max: 3 },
  ] },
  { id: 'parler', questions: [q4('pp1'), q4('pp2'), { id: 'pp3', type: 'info', n: 9 }] },
];
export const POINT_INDEX = {};
for (const p of POINT_PARTIES) for (const q of p.questions) POINT_INDEX[q.id] = { q, partie: p.id };
export const POINT_TOTAL = Object.keys(POINT_INDEX).length;
export const POINT_ORDRE = POINT_PARTIES.flatMap((p) => p.questions.map((q) => q.id));

function nbBits(v) { let n = 0; while (v) { n += v & 1; v >>>= 1; } return n; }
// Les réponses cochées d'un choix multiple, rendues avec les identifiants.
export function bitsDe(v, ids) {
  return Number.isInteger(v) && v > 0 ? ids.filter((_, i) => (v >> i) & 1) : [];
}

// Une réponse est-elle une valeur possible de sa question ?
export function valeurPointValide(id, v) {
  const e = POINT_INDEX[id];
  if (!e || !Number.isInteger(v)) return false;
  const q = e.q;
  if (q.type === 'plusieurs') return v >= 1 && v < (1 << q.n) && nbBits(v) <= q.max;
  return v >= 0 && v <= (q.refus ? q.n : q.n - 1);
}

// Les réponses reçues, vérifiées une à une : null si une seule est fausse.
export function valideReponsesPoint(reponses) {
  if (!reponses || typeof reponses !== 'object' || Array.isArray(reponses)) return null;
  const propre = {};
  for (const [id, v] of Object.entries(reponses)) {
    if (!valeurPointValide(id, v)) return null;
    propre[id] = v;
  }
  return propre;
}

export function progressionPoint(reponses) {
  const r = reponses || {};
  const repondu = POINT_ORDRE.filter((id) => valeurPointValide(id, r[id])).length;
  return { repondu, total: POINT_TOTAL };
}
export function completPoint(reponses) {
  const r = reponses || {};
  return POINT_ORDRE.every((id) => valeurPointValide(id, r[id]));
}
// Les parties où la personne a répondu à au moins une question, et celles
// qu'elle a finies (compteurs de l'admin, comme `etapes` à deux).
export function partiesPoint(reponses) {
  const r = reponses || {};
  const entrees = [];
  const finies = [];
  for (const p of POINT_PARTIES) {
    const faites = p.questions.filter((q) => valeurPointValide(q.id, r[q.id])).length;
    if (faites) entrees.push(p.id);
    if (faites === p.questions.length) finies.push(p.id);
  }
  return { entrees, finies };
}

// Les sujets du plan : la question qui dit s'il y a quelque chose à en dire,
// sa famille (deux sujets d'une même famille ne vont jamais ensemble dans le
// plan) et son poids. `besoin` : le besoin de pb0 qui y correspond.
export const POINT_SUJETS = [
  { id: 'mepris', q: 'px3', famille: 'disputes', poids: 3 },
  { id: 'fermeture', q: 'px5', famille: 'disputes', poids: 2 },
  { id: 'critique', q: 'px2', famille: 'disputes', poids: 2 },
  { id: 'reparation', q: 'px6', famille: 'disputes', poids: 2 },
  { id: 'frequentes', q: 'px1', famille: 'disputes', poids: 1 },
  { id: 'defense', q: 'px4', famille: 'disputes', poids: 1 },
  { id: 'garde', q: 'px7', famille: 'disputes', poids: 1 },
  { id: 'ecoute', q: 'pc2', famille: 'ecoute', poids: 2, besoin: 'ecoute' },
  { id: 'soutien', q: 'pc3', famille: 'ecoute', poids: 2, besoin: 'soutien' },
  { id: 'reconnaissance', q: 'pc4', famille: 'ecoute', poids: 1, besoin: 'reconnaissance' },
  { id: 'nouvelles', q: 'pc6', famille: 'ecoute', poids: 1 },
  { id: 'confiance', q: 'pb6', famille: 'confiance', poids: 2, besoin: 'confiance' },
  { id: 'soi', q: 'pc5', famille: 'liberte', poids: 2 },
  { id: 'liberte', q: 'pb4', famille: 'liberte', poids: 1, besoin: 'liberte' },
  { id: 'admiration', q: 'pc7', famille: 'proximite', poids: 2 },
  { id: 'tendresse', q: 'pb1', famille: 'proximite', poids: 1, besoin: 'tendresse' },
  { id: 'desir', q: 'pb2', famille: 'proximite', poids: 1, besoin: 'desir' },
  { id: 'temps', q: 'pb3', famille: 'proximite', poids: 1, besoin: 'temps' },
  { id: 'rire', q: 'pb7', famille: 'proximite', poids: 1, besoin: 'rire' },
  { id: 'projets', q: 'pb5', famille: 'avenir', poids: 1, besoin: 'projets' },
  { id: 'partage', q: 'pe4', famille: 'partage', poids: 1 },
];
// Quand rien n'est à réparer : de quoi entretenir ce qui marche.
export const POINT_ENTRETIEN = ['rituels', 'nouveaute', 'gratitude'];
// Le sujet choisi en pp3, et les sujets du plan qui le traitent.
const CHOIX_SUJETS = {
  temps: ['temps'], tendresse: ['tendresse', 'desir'], ecoute: ['ecoute', 'soutien', 'reconnaissance', 'nouvelles'],
  disputes: ['mepris', 'fermeture', 'critique', 'reparation', 'frequentes', 'defense', 'garde'],
  partage: ['partage'], confiance: ['confiance'], avenir: ['projets'], liberte: ['soi', 'liberte'],
};

// Tout le calcul du rapport, à partir des 50 réponses (complètes).
export function analyserPoint(reponses) {
  const r = reponses || {};
  const v = (id, defaut = 0) => (Number.isInteger(r[id]) ? r[id] : defaut);
  const sur100 = (ids) => Math.round(ids.reduce((s, id) => s + (3 - v(id)) / 3, 0) / ids.length * 100);

  const motif = POINT_MOTIFS[v('pd1')] || POINT_MOTIFS[0];
  const priorite = POINT_PRIORITES[v('pd2')] || POINT_PRIORITES[0];
  const duree = POINT_DUREES[v('pd3')] || POINT_DUREES[0];

  // Comment vous allez : sept questions, de 0 à 100.
  const climatIds = ['pc1', 'pc2', 'pc3', 'pc4', 'pc5', 'pc6', 'pc7'];
  const climat = sur100(climatIds);

  // Les besoins : comblé (0), plutôt comblé (1), en manque (2), très en
  // manque (3) ; ceux cochés en pb0 comptent double dans le plan.
  const importants = bitsDe(v('pb0'), POINT_BESOINS.map((b) => b.id));
  const besoins = POINT_BESOINS.map((b) => ({ id: b.id, q: b.q, niveau: v(b.q), important: importants.includes(b.id) }));
  const besoinsScore = Math.round(besoins.reduce((s, b) => s + (3 - b.niveau) / 3, 0) / besoins.length * 100);
  const manques = besoins.filter((b) => b.important && b.niveau >= 2).map((b) => b.id);

  // Les disputes : un indice de 0 à 100 et les signaux de Gottman.
  const disputes = sur100(['px1', 'px2', 'px3', 'px4', 'px5', 'px6', 'px7']);
  const signaux = [];
  const signal = (id, famille, force, q) => signaux.push({ id, famille, force, q });
  if (v('px3') >= 2) signal('mepris', 'disputes', 'fort', 'px3');
  if (v('px2') >= 2) signal('critique', 'disputes', v('px2') === 3 ? 'fort' : 'moyen', 'px2');
  if (v('px5') >= 2) signal('fermeture', 'disputes', v('px5') === 3 ? 'fort' : 'moyen', 'px5');
  if (v('px4') === 3) signal('defense', 'disputes', 'moyen', 'px4');
  if (v('px6') >= 2) signal('reparation', 'disputes', v('px6') === 3 ? 'fort' : 'moyen', 'px6');
  if (v('px1') >= 2) signal('frequentes', 'disputes', v('px1') === 3 ? 'fort' : 'moyen', 'px1');
  if (v('px7') === 3) signal('garde', 'disputes', 'moyen', 'px7');
  if (v('pc7') === 3) signal('admiration', 'climat', 'moyen', 'pc7');

  // La sécurité. Vigilance : la peur, le contrôle, l'humiliation et
  // l'isolement dès « parfois ». Alerte : les violences ou les menaces et
  // les relations sexuelles forcées dès « une fois », la peur ou
  // l'humiliation « souvent », ou deux signaux de vigilance ensemble (le
  // contrôle qui s'installe). Une humiliation « rarement » est un signal à
  // regarder, sans plus. « Je préfère ne pas répondre » (la valeur 4 de ps5
  // et ps6) ne compte ni pour ni contre.
  const vigilance = [];
  if (v('ps1') >= 2) vigilance.push(['peur', 'ps1', v('ps1') === 3]);
  if (v('ps2') >= 2) vigilance.push(['controle', 'ps2', false]);
  if (v('ps3') >= 2) vigilance.push(['humiliation', 'ps3', v('ps3') === 3]);
  if (v('ps4') >= 2) vigilance.push(['isolement', 'ps4', false]);
  const violence = v('ps5') >= 1 && v('ps5') <= 3;
  const contrainte = v('ps6') >= 1 && v('ps6') <= 3;
  const alerte = violence || contrainte || vigilance.some((x) => x[2]) || vigilance.length >= 2;
  for (const [id, q, grave] of vigilance) signal(id, 'securite', alerte || grave ? 'fort' : 'moyen', q);
  if (v('ps3') === 1) signal('humiliation', 'securite', 'moyen', 'ps3');
  if (violence) signal('violence', 'securite', 'fort', 'ps5');
  if (contrainte) signal('contrainte', 'securite', 'fort', 'ps6');
  const refus = ['ps5', 'ps6'].filter((id) => v(id) === 4).length;
  const securite = { niveau: alerte ? 'alerte' : vigilance.length ? 'vigilance' : 'aucune', refus };

  // Qui fait quoi : de « c'est surtout moi » (0) à « c'est surtout
  // {autre} » (4), et la façon dont le partage est vécu.
  const charge = (v('pe1', 2) + v('pe2', 2)) / 2;
  const equilibre = {
    penche: charge < 1.5 ? 'moi' : charge > 2.5 ? 'autre' : 'egal',
    vecu: v('pe4'),
    pese: v('pe4') >= 2,
  };

  // L'attachement : anxiété (pa1 à pa3) et évitement (pa4, pa5, et pa6 à
  // l'envers), de 0 à 1, coupés à la moitié.
  const anxiete = (v('pa1') + v('pa2') + v('pa3')) / 9;
  const evitement = (v('pa4') + v('pa5') + (3 - v('pa6'))) / 9;
  const style = anxiete < 0.5 ? (evitement < 0.5 ? 'secure' : 'evitant') : (evitement < 0.5 ? 'anxieux' : 'craintif');
  const attachement = { anxiete: Math.round(anxiete * 100), evitement: Math.round(evitement * 100), style };

  // Ce qui retient (Rusbult) : la satisfaction (le climat), ce qui a été
  // investi, ce que serait la vie sans l'autre, et l'engagement.
  const investissement = Math.round((3 - v('pv3')) / 3 * 100);
  const alternatives = Math.round(v('pv4') / 3 * 100);
  const engagementScore = Math.round(((3 - v('pv1')) + (3 - v('pv2')) + (3 - v('pv5'))) / 9 * 100);
  const retient = bitsDe(v('pv6'), POINT_RETIENT);
  const familles = (f) => retient.filter((x) => RETIENT_FAMILLE[x] === f);
  let profil;
  if (engagementScore < 40 || v('pv5') === 3 || v('pv2') === 3 || (v('pv4') === 3 && v('pv1') >= 2)) profil = 'eloigne';
  else if (climat >= 65 && engagementScore >= 70) profil = 'epanoui';
  else if (climat < 55 && !familles('elan').length && (investissement >= 67 || familles('liens').length || familles('contrainte').length)) profil = 'attache';
  else profil = 'hesitant';
  const engagement = {
    satisfaction: climat, investissement, alternatives, engagement: engagementScore, profil, retient,
    elan: familles('elan'), liens: familles('liens'), contraintes: familles('contrainte'), espoir: familles('espoir').length > 0,
  };

  // L'état : la sécurité d'abord, puis un indice général (45 % le climat,
  // 30 % les disputes, 25 % les besoins comblés) et les signaux lourds.
  const general = Math.round(0.45 * climat + 0.30 * disputes + 0.25 * besoinsScore);
  const lourds = signaux.filter((s) => s.force === 'fort');
  const mepris = signaux.some((s) => s.id === 'mepris');
  let etat;
  if (securite.niveau === 'alerte') etat = 'securite';
  else if (securite.niveau === 'vigilance' || general < 55 || v('pc1') === 3 || (mepris && climat < 60)) etat = 'fragile';
  else if (general >= 75 && !lourds.length && manques.length <= 1 && v('pc1') <= 1) etat = 'epanouie';
  else etat = 'solide';

  // Le plan : trois sujets. Le sujet choisi en pp3 d'abord, puis les plus
  // lourds (réponse 2 ou 3, fois le poids, plus trois si le besoin a été
  // coché), jamais deux d'une même famille ; sans rien à réparer, de quoi
  // entretenir ce qui marche. En cas d'alerte, pas de conversation à
  // préparer avec l'autre : le rapport donne trois choses à faire pour soi.
  const choix = POINT_SUJETS_CHOIX[v('pp3', 8)] || 'rien';
  const scoreDe = (s) => {
    const n = v(s.q);
    if (n < 2) return 0;
    return n * s.poids + (s.besoin && importants.includes(s.besoin) ? 3 : 0);
  };
  const candidats = POINT_SUJETS.map((s) => ({ ...s, valeur: v(s.q), score: scoreDe(s) }));
  const plan = [];
  const famillesPrises = new Set();
  const prendre = (s, choisi) => {
    if (!s || famillesPrises.has(s.famille) || plan.length >= 3) return;
    famillesPrises.add(s.famille);
    plan.push({ id: s.id, famille: s.famille, q: s.q || null, valeur: s.valeur == null ? null : s.valeur, choisi: !!choisi });
  };
  if (CHOIX_SUJETS[choix]) {
    const parmi = candidats.filter((s) => CHOIX_SUJETS[choix].includes(s.id));
    // Le plus lourd de ceux qui traitent le sujet choisi ; s'il n'y a rien à
    // réparer, le premier de la liste.
    const meilleur = parmi.slice().sort((a, b) => b.score - a.score || b.valeur - a.valeur)[0];
    prendre(meilleur, true);
  }
  for (const s of candidats.filter((c) => c.score > 0).sort((a, b) => b.score - a.score || b.valeur - a.valeur)) prendre(s, false);
  for (const id of POINT_ENTRETIEN) prendre({ id, famille: 'entretien-' + id }, false);
  const planMode = securite.niveau === 'alerte' ? 'securite' : 'conversations';

  // L'ordre des chapitres suit ce que la personne veut savoir en premier.
  const chapitres = chapitresPoint(priorite, securite.niveau === 'alerte');

  return {
    motif, priorite, duree, choix,
    climat, besoins: { score: besoinsScore, liste: besoins, importants, manques },
    disputes, signaux, securite, equilibre, attachement, engagement,
    general, etat, plan: { mode: planMode, sujets: plan, reaction: v('pp1'), deja: v('pp2') },
    chapitres,
  };
}

// Les chapitres du rapport du point, dans l'ordre : celui que la personne
// veut lire en premier (pd2, POINT_PRIORITES) juste après l'essentiel, la
// sécurité d'abord en cas d'alerte, et alors pas de chapitre « à deux ».
// Partagé par le rapport et par le sommaire de l'écran « rapport prêt ».
const ORDRES_POINT = {
  etat: ['essentiel', 'climat', 'besoins', 'disputes', 'equilibre', 'attachement', 'retient', 'plan'],
  probleme: ['essentiel', 'disputes', 'besoins', 'climat', 'equilibre', 'attachement', 'retient', 'plan'],
  decision: ['essentiel', 'retient', 'climat', 'besoins', 'disputes', 'equilibre', 'attachement', 'plan'],
  parler: ['essentiel', 'plan', 'climat', 'besoins', 'disputes', 'equilibre', 'attachement', 'retient'],
};
export function chapitresPoint(priorite, alerte) {
  return (alerte ? ['securite'] : [])
    .concat(ORDRES_POINT[priorite] || ORDRES_POINT.etat, alerte ? [] : ['deux'], ['methode']);
}

// Ce que l'écran « rapport prêt » montre avant le paiement : des chiffres,
// jamais une question, une réponse ni le nom d'un signal.
export function apercuPoint(reponses) {
  const a = analyserPoint(reponses);
  return {
    etat: a.etat,
    climat: a.climat,
    signaux: a.signaux.length,
    manques: a.besoins.manques.length,
    attachement: a.attachement.style,
    securite: a.securite.niveau,
    refus: a.securite.refus > 0,
    priorite: a.priorite,
  };
}

// ── « Le bilan célibataire » (24 décembre 2026) ───────────────────────────
//
// Thomas : « si on a mis en place un système qui permettrait d'intéresser
// les gens, bah, vas-y, développe la page [...] faut que ça soit vraiment
// utile ». La carte « Le bilan célibataire arrive bientôt », posée à la fin
// des tests célibataires depuis le 4 novembre 2026, avait reçu 1 516
// réponses ; en tête, « savoir quel genre de personne me correspond »
// (1 008), puis où j'en suis (832), ce qui me bloque (696), reprendre
// confiance (672), ce que je veux vraiment (665) et mieux m'y prendre (604).
// Le rapport répond à ces six demandes, chapitre par chapitre.
//
// Une personne seule, quarante questions en sept parties, aucun partenaire :
// `formule: 'celib'`, en mode solo, dans la même table que le point. Les
// types de questions sont ceux du point (info, accord, plusieurs, et quatre
// réponses de la plus favorable à la moins favorable). Textes :
// {lang}/bilan-celib.json ; rapport : rapport-celib.mjs ; appuis :
// docs/bilan/RECHERCHE.md ; conception : docs/bilan/CONCEPTION.md.

export const PRIX_CELIB_CENTIMES = 490;
export const PRIX_CELIB_REGIONS = { latam: 390 };
export function prixCelib(zone) {
  return Object.prototype.hasOwnProperty.call(PRIX_CELIB_REGIONS, zone) ? PRIX_CELIB_REGIONS[zone] : PRIX_CELIB_CENTIMES;
}

export const CELIB_AGES = ['a18', 'a25', 'a35', 'a50'];
export const CELIB_SITUATIONS = ['jamais', 'rupture', 'repete', 'bien', 'pese'];
export const CELIB_PRIORITES = ['profil', 'blocages', 'rencontres', 'point'];
export const CELIB_ENVIES = ['serieux', 'voir', 'leger', 'soi'];
export const CELIB_BESOINS = ['gentillesse', 'humour', 'conversation', 'tendresse', 'fiabilite', 'ambition', 'valeurs', 'aventure', 'independance', 'attirance'];
export const CELIB_STOPS = ['mensonge', 'controle', 'absent', 'irrespect', 'ferme', 'projets', 'exces', 'ex'];
export const CELIB_ENFANTS = ['veut', 'a', 'non', 'nsp'];
export const CELIB_PREUVES = ['mots', 'gestes', 'actes', 'temps'];
export const CELIB_HISTOIRES = ['donne', 'distance', 'eteint', 'fuite', 'disputes', 'aucune'];
export const CELIB_LIEUX = ['amis', 'activite', 'travail', 'appli', 'quotidien', 'evenement'];
export const CELIB_PROFILS = ['ailleurs', 'serein', 'prudent', 'discret', 'entier', 'exigeant', 'occasions', 'pret'];
export const CELIB_FREINS = ['occasions', 'timidite', 'signaux', 'exigence', 'passe', 'engagement', 'choix', 'disponibilite', 'applis', 'confiance', 'solitude'];

export const CELIB_PARTIES = [
  { id: 'depart', questions: [
    { id: 'cd1', type: 'info', n: 4 }, { id: 'cd2', type: 'info', n: 5 }, { id: 'cd3', type: 'info', n: 4 }, { id: 'cd4', type: 'info', n: 4 },
  ] },
  { id: 'envies', questions: [
    { id: 'ce1', type: 'info', n: 4 },
    { id: 'ce2', type: 'plusieurs', n: 10, max: 4 },
    { id: 'ce3', type: 'plusieurs', n: 8, max: 3 },
    { id: 'ce4', type: 'info', n: 4 },
    q4('ce5'),
  ] },
  { id: 'caractere', questions: ['cc1', 'cc2', 'cc3', 'cc4', 'cc5', 'cc6', 'cc7'].map((id) => ({ id, type: 'info', n: 4 })) },
  { id: 'attachement', questions: ['ca1', 'ca2', 'ca3', 'ca4', 'ca5', 'ca6'].map((id) => q4(id, { type: 'accord' })) },
  { id: 'freins', questions: [
    ...['cf1', 'cf2', 'cf3', 'cf4', 'cf5', 'cf6', 'cf7', 'cf8', 'cf9'].map((id) => q4(id)),
    { id: 'cf10', type: 'info', n: 6 },
  ] },
  { id: 'confiance', questions: ['cg1', 'cg2', 'cg3', 'cg4', 'cg5'].map((id) => q4(id)) },
  { id: 'rencontres', questions: [{ id: 'cr1', type: 'plusieurs', n: 6, max: 2 }, q4('cr2'), { id: 'cr3', type: 'info', n: 3 }] },
];

// Une série de questions en parties : le point, le bilan célibataire. La page
// (bilan.js) et le serveur passent par elle pour ce qui leur est commun.
function serieDe(parties) {
  const index = {};
  for (const p of parties) for (const q of p.questions) index[q.id] = { q, partie: p.id };
  const ordre = parties.flatMap((p) => p.questions.map((q) => q.id));
  const valide = (id, v) => {
    const e = index[id];
    if (!e || !Number.isInteger(v)) return false;
    const q = e.q;
    if (q.type === 'plusieurs') return v >= 1 && v < (1 << q.n) && nbBits(v) <= q.max;
    return v >= 0 && v <= (q.refus ? q.n : q.n - 1);
  };
  return {
    parties, index, ordre, total: ordre.length, valide,
    valideReponses(reponses) {
      if (!reponses || typeof reponses !== 'object' || Array.isArray(reponses)) return null;
      const propre = {};
      for (const [id, v] of Object.entries(reponses)) {
        if (!valide(id, v)) return null;
        propre[id] = v;
      }
      return propre;
    },
    progression(reponses) {
      const r = reponses || {};
      return { repondu: ordre.filter((id) => valide(id, r[id])).length, total: ordre.length };
    },
    complet(reponses) { const r = reponses || {}; return ordre.every((id) => valide(id, r[id])); },
    partiesDe(reponses) {
      const r = reponses || {};
      const entrees = [];
      const finies = [];
      for (const p of parties) {
        const faites = p.questions.filter((q) => valide(q.id, r[q.id])).length;
        if (faites) entrees.push(p.id);
        if (faites === p.questions.length) finies.push(p.id);
      }
      return { entrees, finies };
    },
  };
}
export const SERIES = { point: serieDe(POINT_PARTIES), celib: serieDe(CELIB_PARTIES) };
export const CELIB_TOTAL = SERIES.celib.total;

// Le poids d'un frein dans le classement : ce qui empêche une histoire de
// commencer pèse plus que ce qui la ralentit.
const POIDS_FREINS = {
  confiance: 3, timidite: 2.5, passe: 3, engagement: 3, choix: 3,
  occasions: 2, solitude: 2, exigence: 2, disponibilite: 2, signaux: 1.5, applis: 1,
};
// Les semaines du plan quand il y a moins de trois freins.
const SEMAINES_LIBRES = ['cercle', 'visible', 'curiosite'];

// Tout le calcul du rapport, à partir des quarante réponses.
export function analyserCelib(reponses) {
  const r = reponses || {};
  const v = (id, defaut = 0) => (Number.isInteger(r[id]) ? r[id] : defaut);
  const sur100 = (ids) => Math.round(ids.reduce((s, id) => s + (3 - v(id)) / 3, 0) / ids.length * 100);

  const age = CELIB_AGES[v('cd1')] || CELIB_AGES[0];
  const situation = CELIB_SITUATIONS[v('cd2')] || CELIB_SITUATIONS[0];
  const priorite = CELIB_PRIORITES[v('cd4')] || CELIB_PRIORITES[0];
  const envie = CELIB_ENVIES[v('ce1')] || CELIB_ENVIES[0];

  // Trois mesures de 0 à 100 : la place qu'il y a pour quelqu'un, la
  // confiance en soi en amour, et les occasions de rencontrer.
  const place = sur100(['ce5', 'cf5', 'cf6', 'cf8', 'cg5']);
  const confiance = sur100(['cg1', 'cg2', 'cg3', 'cg4', 'cf3']);
  const occasions = sur100(['cf1', 'cf2', 'cf9', 'cr2']);

  // L'attachement, en deux dimensions coupées à la moitié, comme le point.
  const anxiete = (v('ca1') + v('ca2') + v('ca3')) / 9;
  const evitement = (v('ca4') + v('ca5') + (3 - v('ca6'))) / 9;
  const style = anxiete < 0.5 ? (evitement < 0.5 ? 'secure' : 'evitant') : (evitement < 0.5 ? 'anxieux' : 'craintif');
  const attachement = { anxiete: Math.round(anxiete * 100), evitement: Math.round(evitement * 100), style };

  // Ce qui freine : de 0 (rien) à 3 (beaucoup) ; un frein compte à partir
  // de 2, et la confiance à partir d'une moyenne de 1,5.
  const moyConfiance = (v('cg1') + v('cg2') + v('cg3') + v('cg4')) / 4;
  const mesures = {
    occasions: v('cf1'),
    // Le trac d'un premier rendez-vous ne compte que s'il est fort, ou si
    // l'approche coûte déjà.
    timidite: Math.max(v('cf2'), v('cr2') === 3 ? 2 : v('cr2') === 2 && v('cf2') >= 1 ? 2 : 0),
    signaux: v('cf3'),
    exigence: v('cf4'),
    passe: v('cf5'),
    engagement: Math.max(v('cf6'), evitement >= 0.7 ? 2 : 0),
    choix: v('cf7'),
    disponibilite: v('cf8'),
    applis: v('cf9'),
    confiance: moyConfiance >= 2.5 ? 3 : moyConfiance >= 1.5 ? 2 : moyConfiance >= 0.75 ? 1 : 0,
    solitude: Math.max(v('ce5') === 2 ? 2 : 0, v('cg5')),
  };
  const freins = CELIB_FREINS.map((id) => ({ id, valeur: mesures[id], score: mesures[id] * POIDS_FREINS[id] }))
    .filter((f) => f.valeur >= 2)
    .sort((a, b) => b.score - a.score || CELIB_FREINS.indexOf(a.id) - CELIB_FREINS.indexOf(b.id));
  const libres = CELIB_FREINS.filter((id) => mesures[id] === 0);

  // Le profil : la première règle qui tient, de ce qui compte le plus.
  const passeFrais = v('cf5') === 3 || (v('cf5') === 2 && (situation === 'rupture' || v('cd3') === 0));
  let profil;
  if (passeFrais) profil = 'ailleurs';
  else if (envie === 'soi' && v('cg5') <= 1) profil = 'serein';
  else if (evitement >= 0.6 || v('cf6') === 3 || (v('cf6') === 2 && evitement >= 0.4)) profil = 'prudent';
  else if (confiance < 45 || mesures.timidite === 3) profil = 'discret';
  else if (style === 'anxieux') profil = 'entier';
  else if (v('cf4') >= 2) profil = 'exigeant';
  else if (v('cf1') >= 2 || v('cf8') >= 2 || occasions < 50) profil = 'occasions';
  else profil = 'pret';

  // Ce que la personne veut, et ce que disent ses autres réponses.
  let ecart = null;
  if (envie === 'serieux') ecart = v('cf5') >= 2 ? 'passe' : v('cf6') >= 2 ? 'engagement' : v('cf7') >= 2 ? 'choix' : v('cf8') >= 2 ? 'temps' : null;
  else if (envie === 'leger' && anxiete >= 0.5) ecart = 'attache';
  else if (envie === 'soi' && (v('ce5') >= 2 || v('cg5') >= 2)) ecart = 'pese';

  // La personne qui correspond : le caractère de celui ou celle qui répond
  // (cc1 à cc7, deux pôles chacun), ce qui compte, ce qui arrête tout.
  const pole = (id) => (v(id) <= 1 ? 'a' : 'b');
  const traits = ['cc1', 'cc2', 'cc3', 'cc4', 'cc6', 'cc7'].map((id) => ({ id, pole: pole(id) }));
  const besoins = bitsDe(v('ce2'), CELIB_BESOINS);
  const stops = bitsDe(v('ce3'), CELIB_STOPS);
  const enfants = CELIB_ENFANTS[v('ce4', 3)] || 'nsp';
  const preuve = CELIB_PREUVES[v('cc5')] || 'mots';

  const histoire = CELIB_HISTOIRES[v('cf10', 5)] || 'aucune';
  const tournerLaPage = v('cf5') >= 2 || situation === 'rupture';
  const lieux = bitsDe(v('cr1'), CELIB_LIEUX);

  // Quatre semaines : une par frein, du plus lourd au moins lourd (trois au
  // plus), complétées par ce qui fait rencontrer du monde, et la dernière
  // pour un vrai rendez-vous, ou pour soi quand on ne cherche pas.
  const semaines = freins.slice(0, 3).map((f) => f.id);
  for (const id of SEMAINES_LIBRES) if (semaines.length < 3) semaines.push(id);
  semaines.push(envie === 'soi' ? 'pourSoi' : 'rendezvous');

  return {
    age, situation, priorite, envie, ecart, place, confiance, occasions, attachement, profil,
    freins, libres, traits, besoins, stops, enfants, preuve, histoire, tournerLaPage, lieux,
    temps: v('cr3'), semaines,
    chapitres: chapitresCelib(priorite, histoire !== 'aucune' || tournerLaPage),
  };
}

// Les chapitres, dans l'ordre : ce que la personne veut savoir en premier
// (cd4) juste après l'essentiel ; « Ce qui se répète » seulement quand il y a
// une histoire à relire. Partagé avec le sommaire de l'écran « prêt ».
const ORDRES_CELIB = {
  profil: ['essentiel', 'personne', 'amour', 'envies', 'freins', 'histoires', 'confiance', 'rencontres', 'plan'],
  blocages: ['essentiel', 'freins', 'histoires', 'confiance', 'amour', 'envies', 'personne', 'rencontres', 'plan'],
  rencontres: ['essentiel', 'rencontres', 'freins', 'histoires', 'confiance', 'personne', 'envies', 'amour', 'plan'],
  point: ['essentiel', 'envies', 'freins', 'histoires', 'confiance', 'amour', 'personne', 'rencontres', 'plan'],
};
export function chapitresCelib(priorite, histoires) {
  return (ORDRES_CELIB[priorite] || ORDRES_CELIB.profil).filter((c) => c !== 'histoires' || histoires).concat('methode');
}

// Avant le paiement : le profil, les trois mesures et le nombre de freins,
// jamais leur nom, ni une question, ni une réponse.
export function apercuCelib(reponses) {
  const a = analyserCelib(reponses);
  return {
    profil: a.profil, place: a.place, confiance: a.confiance, occasions: a.occasions,
    freins: a.freins.length, priorite: a.priorite, histoires: a.chapitres.includes('histoires'),
  };
}
