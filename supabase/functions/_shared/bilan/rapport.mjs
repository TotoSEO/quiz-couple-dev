// Le rapport de l'évaluation de couple : un seul gabarit HTML pour l'écran
// (la page du bilan, une fois payé) et pour le PDF (bilan/fabrique.mjs,
// imprimé par Chrome en A4). La feuille de style est à côté : rapport.css.
//
// Le générateur du site sert ce fichier en /js/bilan-rapport.js, sans les
// `import` ni les `export`, sous window.QCBilanRapport (le calcul vient alors
// de window.QCBilanCoeur). Rien ici ne touche au DOM : on rend une chaîne.
//
// La forme (19 octobre 2026, Thomas : « on dirait juste un document Word »,
// « toutes les pages ont la même gueule » ; puis le 20 octobre, devant le
// PDF : « pas assez clair, les informations sont trop mal étalées et
// indiquées, pas assez de séparation entre les questions, les réponses, les
// choix qui ont été faits, pas un truc flat, des parties à cheval entre deux
// pages ») : une couverture pleine couleur ; chaque chapitre commence sur
// une page neuve par un grand bloc de couleur (numéro géant, titre, une
// phrase) suivi tout de suite de son contenu (une page pleine par chapitre
// laissait la suivante à moitié vide) ; chaque carte de question porte un
// bandeau de verdict en couleur pleine (Accord, Réponses proches, Écart, avec
// Point bloquant, Sujet décisif, et le domaine), le sujet, la question en
// citation, les deux réponses dans deux boîtes à en-tête de la couleur de la
// personne, puis le guide dans un encart (pourquoi ça compte, pour en
// parler, à éviter) ; les accords d'un domaine sont des cases cochées sur
// deux colonnes ; des en-têtes de domaine en bandeau de couleur avec l'anneau
// du score ; des graphiques en SVG (radar des domaines, barres empilées,
// haltères du climat, anneau de répartition) ; une synthèse de fin différente
// de celle du début (répartition, forces, chantiers, feuille de route). En
// mode solo, l'autre est « {nom}, selon vous » et un chapitre compte les
// zones d'ombre.
//
// Règles de mise en page, pour qu'aucun mot ne sorte de sa boîte, dans
// aucune langue : jamais de position absolue pour du texte (sauf le chiffre
// au centre d'un anneau, qui a trois signes au plus) ; les colonnes sont des
// grilles à `minmax(0, 1fr)` ; les prénoms (30 signes au plus) ont toujours
// une ligne à eux ; les libellés dans un SVG sont les noms brefs des domaines
// (`bref`, douze signes au plus) ; le PDF reçoit des césures calculées
// d'avance (`couper`), Chrome n'en ayant pas sans dictionnaire.
// bilan/mise-en-page.mjs et bilan/controle-pdf.mjs vérifient tout ça sur
// chaque rapport avant l'envoi.

import * as C from './coeur.mjs';

// 4 depuis le 23 octobre 2026 : la relecture du premier rapport vendu
// (questions sans prénom à deux, accords « c'est surtout l'un des deux » avec
// les accords, carte triée, parts qui font cent, ressenti sous le texte d'un
// domaine, étiquette des sujets décisifs sur les accords).
// 5 depuis le 29 novembre 2026 : la lecture du couple (lireCouple dans
// coeur.mjs). Un client : « Le rapport il est pas très détaillé hein, et la
// version à 7 balles 90 c'est un peu du vol » ; Thomas : « il faut que ça
// soit plus poussé ». Le rapport ne se contente plus de mettre les réponses
// face à face : « Votre bilan en clair » (une lettre écrite à partir de tout
// ce qui a été repéré), « Vos deux profils » (dix axes faits de plusieurs
// réponses, les traits de chacun, le mode d'emploi de chacun), « Votre façon
// de fonctionner à deux » (ce qui vous porte, les cercles à surveiller, avec
// les réponses qui les montrent), « Votre plan sur quatre semaines » (une
// conversation et un exercice par semaine), et dans les chapitres d'avant :
// ce qui ressort de chaque domaine, la répartition des tâches vue par
// chacun, une ouverture pour chaque conversation, la nature d'un sujet
// décisif (sans juste milieu, ou qui se négocie).
export const VERSION_RAPPORT = 5;

const LOCALES = { fr: 'fr-FR', en: 'en-GB', es: 'es-ES', de: 'de-DE', it: 'it-IT', nl: 'nl-NL', ja: 'ja-JP' };

// La couleur de chaque chapitre (maquette du 30 novembre 2026) : son bloc
// d'ouverture, son numéro dans le sommaire, et dans le PDF son pied de page
// et son onglet sur la tranche (styleDePage). Six couleurs de la charte, où le
// blanc tient 4,8:1 au moins, et jamais deux fois la même à la suite, à deux,
// seul(e) ou sans la lecture du couple.
export const TEINTES = {
  lecture: 'rose', synthese: 'violet', carte: 'nuit', profils: 'sarcelle', dynamiques: 'aubergine',
  conversations: 'violet', bloquants: 'ambre', ombre: 'nuit', climat: 'sarcelle', signaux: 'rose',
  roles: 'nuit', domaines: 'violet', fin: 'aubergine', plan: 'rose', suite: 'nuit',
};
// Les mêmes couleurs que la feuille (--t-<teinte> de rapport.css).
export const COULEURS_TEINTES = {
  rose: '#b12559', violet: '#7f4db3', nuit: '#2d1c3b', sarcelle: '#16737e', aubergine: '#6b2150', ambre: '#a8580e',
};

// Les deux personnages de la charte (reseaux/charte/mascottes.js) : un
// dessin sans texte, ou rien. La fabrique du PDF passe le dessin (o.mascotte)
// et les poses (o.poses) ; la page du bilan les a sur window, chargés par
// /js/mascottes.js. Sans eux, le rapport se dessine sans personnages. Les
// identifiants internes du dessin (qc-rose-1-c...) prennent le préfixe
// rapm- : la page du bilan dessine aussi les personnages du site.
export function personnage(o, nom, pose, extra) {
  const g = typeof globalThis !== 'undefined' ? globalThis : {};
  const dessin = o && typeof o.mascotte === 'function' ? o.mascotte : (typeof g.mascotte === 'function' ? g.mascotte : null);
  const poses = (o && o.poses) || g.POSES_MASCOTTES || null;
  if (!dessin || !poses || (nom !== 'rose' && nom !== 'violet')) return '';
  let svg = '';
  try {
    svg = String(dessin(nom, Object.assign({}, poses[pose] || poses.repos || {}, { couleurs: 'hex' }, extra || {})));
  } catch (e) {
    return '';
  }
  if (!/^<svg /.test(svg)) return '';
  const classe = 'rap-masc rap-masc--' + nom + (extra && extra.imagine ? ' rap-masc--imagine' : '');
  return svg.replace(/qc-(rose|violet)-(\d+)/g, 'rapm-$1-$2')
    .replace(/^<svg /, '<svg class="' + classe + '" aria-hidden="true" focusable="false" ');
}

// Le personnage d'une personne : une femme est la rose, un homme le violet
// (la règle de Thomas pour tout le site) ; sans genre, la couleur de la
// personne dans le rapport.
export function personnageDe(genre, couleur) {
  if (genre === 'f') return 'rose';
  if (genre === 'h') return 'violet';
  return couleur === 'violet' ? 'violet' : 'rose';
}

// Une étincelle à quatre branches, celle du logo (décor, sans texte).
export function etincelle(teinte, style) {
  return '<svg class="rap-etincelle rap-etincelle--' + teinte + '" style="' + style + '" viewBox="0 0 24 24" aria-hidden="true" focusable="false">'
    + '<path d="M12 0C13 8 16 11 24 12C16 13 13 16 12 24C11 16 8 13 0 12C8 11 11 8 12 0Z"/></svg>';
}

// ── Les illustrations au trait (30 novembre 2026, version adulte) ────────
// Thomas, devant la maquette : « c'est vraiment top, beaucoup mieux, [...]
// un peu trop enfantin, rends-le plus mature ». Les scènes de dessin animé
// (soleil, collines fleuries, cerf-volant) et les personnages en tête de
// chaque chapitre laissent la place à de petites illustrations d'édition :
// un objet par domaine et par chapitre, dessiné d'un trait d'encre régulier,
// avec une ou deux teintes douces posées un peu à côté (l'effet d'une
// impression riso). Un dessin sans texte, dans un carré de 120, couleurs
// écrites dans le dessin : l'écran et le PDF n'ont rien à charger.
const ENCRE_ILL = '#2a1d26';
const PAPIER_ILL = '#faf6f1';
const TEINTES_ILL = { rose: '#efc3d2', lilas: '#d9cdea', sauge: '#cde0d3', or: '#ecd3a0', ciel: '#cddbe9', peche: '#f3d2c2' };
const traitIll = (s, w) => '<g fill="none" stroke="' + ENCRE_ILL + '" stroke-width="' + (w || 2.2) + '" stroke-linecap="round" stroke-linejoin="round">' + s + '</g>';
const teinteIll = (s, c, dx, dy) => '<g fill="' + c + '" transform="translate(' + (dx === undefined ? 3 : dx) + ' ' + (dy === undefined ? 3 : dy) + ')">' + s + '</g>';
const NUAGE_ILL = '<path d="M46 90 H96 a13 13 0 0 0 1 -26 a17 17 0 0 0 -32 -6 a12 12 0 0 0 -19 9 a11.5 11.5 0 0 0 0 23 Z"/>';
function pilePieces(x, n) {
  const h = 7;
  const bas = 100;
  const haut = bas - n * h;
  let s = '<path d="M' + (x - 14) + ' ' + haut + ' V' + bas + ' a14 4 0 0 0 28 0 V' + haut + '"/>';
  for (let i = 1; i < n; i++) s += '<path d="M' + (x - 14) + ' ' + (haut + i * h) + ' a14 4 0 0 0 28 0"/>';
  s += '<ellipse cx="' + x + '" cy="' + haut + '" rx="14" ry="4"/>';
  return { fond: '<path d="M' + (x - 14) + ' ' + haut + ' V' + bas + ' a14 4 0 0 0 28 0 V' + haut + ' Z"/><ellipse cx="' + x + '" cy="' + haut + '" rx="14" ry="4"/>', trait: s };
}
function fleurIll() {
  let fonds = '';
  let traits = '';
  for (let i = 0; i < 6; i++) {
    const a = (i * 60 - 90) * Math.PI / 180;
    const x = (60 + 26 * Math.cos(a)).toFixed(1);
    const y = (56 + 26 * Math.sin(a)).toFixed(1);
    const p = '<ellipse cx="' + x + '" cy="' + y + '" rx="10" ry="17" transform="rotate(' + (i * 60) + ' ' + x + ' ' + y + ')"/>';
    fonds += '<g fill="' + (i % 2 ? TEINTES_ILL.lilas : TEINTES_ILL.rose) + '">' + p + '</g>';
    traits += p;
  }
  return fonds + '<circle cx="60" cy="56" r="9" fill="' + TEINTES_ILL.or + '"/>'
    + traitIll(traits + '<circle cx="60" cy="56" r="9"/><path d="M60 92 V112 M60 104 q-10 -2 -14 -10"/>');
}
const T_ILL = TEINTES_ILL;
export const ILLUSTRATIONS = {
  // Les domaines
  brosses: () => '<g transform="rotate(-9 50 64)"><rect x="45" y="14" width="10" height="18" rx="3" fill="' + T_ILL.rose + '"/>'
    + traitIll('<path d="M50 32 V100"/><rect x="45" y="14" width="10" height="18" rx="3"/><path d="M55 17 h4 M55 21 h4 M55 25 h4 M55 29 h4"/>', 2) + '</g>'
    + '<g transform="rotate(10 70 64)"><rect x="65" y="12" width="10" height="18" rx="3" fill="' + T_ILL.lilas + '"/>'
    + traitIll('<path d="M70 30 V100"/><rect x="65" y="12" width="10" height="18" rx="3"/><path d="M65 15 h-4 M65 19 h-4 M65 23 h-4 M65 27 h-4"/>', 2) + '</g>'
    + teinteIll('<path d="M38 58 L43 106 H77 L82 58 Z"/>', T_ILL.ciel)
    + '<path d="M38 58 L43 106 H77 L82 58 Z" fill="' + T_ILL.ciel + '" fill-opacity=".55"/>'
    + traitIll('<path d="M36 58 H84"/><path d="M38 58 L43 106 H77 L82 58"/><path d="M47 98 H73" stroke-width="1.4"/>'),
  banc: () => '<path d="M70 66 A16 16 0 0 1 102 66 Z" fill="' + T_ILL.or + '"/>'
    + traitIll('<path d="M70 66 A16 16 0 0 1 102 66"/><path d="M8 66 H112"/><path d="M86 44 v-6 M70 50 l-4 -4 M102 50 l4 -4"/>')
    + teinteIll('<rect x="20" y="76" width="66" height="14" rx="2"/>', T_ILL.peche)
    + traitIll('<path d="M20 76 H86 M20 84 H86"/><path d="M16 94 H90"/><path d="M24 76 V94 M82 76 V94"/><path d="M22 94 V108 M84 94 V108 M28 94 L26 108 M78 94 L80 108"/>'),
  cadres: () => teinteIll('<rect x="22" y="36" width="34" height="40"/>', T_ILL.rose) + teinteIll('<circle cx="84" cy="40" r="11"/>', T_ILL.ciel)
    + teinteIll('<rect x="70" y="64" width="26" height="24"/>', T_ILL.sauge)
    + traitIll('<rect x="16" y="30" width="46" height="52" rx="2"/><rect x="22" y="36" width="34" height="40"/><path d="M33 30 L39 22 L45 30"/>'
      + '<circle cx="84" cy="40" r="15"/><path d="M84 25 V18"/><rect x="66" y="60" width="34" height="32" rx="2"/>')
    + traitIll('<circle cx="33" cy="52" r="4"/><path d="M26 66 a7 7 0 0 1 14 0"/><circle cx="46" cy="55" r="3.4"/><path d="M40 67 a6 6 0 0 1 12 0"/>'
      + '<path d="M83 84 V76 M78 80 l5 -6 l5 6 M76 76 l7 -9 l7 9"/>', 1.6),
  lampe: () => '<path d="M60 44 L86 88 L106 74 Z" fill="' + T_ILL.or + '" fill-opacity=".5"/>'
    + teinteIll('<rect x="48" y="56" width="50" height="32" rx="3"/>', T_ILL.ciel)
    + traitIll('<rect x="48" y="56" width="50" height="32" rx="3"/><path d="M40 92 H106 L100 98 H46 Z"/>'
      + '<ellipse cx="20" cy="98" rx="10" ry="3"/><path d="M20 95 L28 62 L50 40"/><circle cx="28" cy="62" r="2.4"/><path d="M44 33 L60 28 L66 46 Z"/>'),
  pieces: () => {
    const p = [pilePieces(30, 4), pilePieces(60, 7), pilePieces(90, 5)];
    return teinteIll(p.map((q) => q.fond).join(''), T_ILL.or) + traitIll(p.map((q) => q.trait).join(''));
  },
  maison: () => teinteIll('<path d="M32 60 L60 36 L88 60 V96 H32 Z"/>', T_ILL.rose)
    + '<rect x="66" y="64" width="14" height="13" fill="' + T_ILL.or + '"/>'
    + traitIll('<path d="M12 96 H108"/><path d="M32 60 V96 M88 60 V96"/><path d="M24 64 L60 33 L96 64"/>'
      + '<path d="M76 48 V36 H84 V55"/><path d="M80 30 c-5 -4 4 -7 0 -12"/>'
      + '<path d="M44 96 V76 a6 6 0 0 1 12 0 V96"/><rect x="66" y="64" width="14" height="13"/><path d="M73 64 V77 M66 70.5 H80"/>'),
  balancoire: () => teinteIll('<ellipse cx="30" cy="24" rx="15" ry="8"/><ellipse cx="62" cy="17" rx="17" ry="8"/><ellipse cx="94" cy="26" rx="14" ry="8"/>', T_ILL.sauge, 2, 2)
    + '<rect x="38" y="86" width="44" height="7" rx="2" fill="' + T_ILL.or + '"/>'
    + traitIll('<ellipse cx="30" cy="24" rx="15" ry="8"/><ellipse cx="62" cy="17" rx="17" ry="8"/><ellipse cx="94" cy="26" rx="14" ry="8"/>', 1.4)
    + traitIll('<path d="M6 33 C 38 20, 80 20, 114 36"/><path d="M44 26 V86 M76 27 V86"/><rect x="38" y="86" width="44" height="7" rx="2"/>'
      + '<path d="M18 108 H102"/><path d="M30 108 l-2 -5 M36 108 l1 -5 M84 108 l-1 -5 M90 108 l2 -5"/>'),
  boussole: () => teinteIll('<circle cx="60" cy="62" r="34"/>', T_ILL.lilas)
    + '<path d="M60 36 L67 62 H53 Z" fill="' + T_ILL.rose + '"/>'
    + traitIll('<circle cx="60" cy="62" r="36"/><path d="M56 26 a4 4 0 1 1 8 0"/>')
    + traitIll('<circle cx="60" cy="62" r="29"/><path d="M60 36 v5 M60 83 v5 M34 62 h5 M81 62 h5"/>', 1.4)
    + traitIll('<path d="M60 36 L67 62 L60 88 L53 62 Z"/><circle cx="60" cy="62" r="2.2" fill="' + ENCRE_ILL + '"/>'),
  bulles: () => teinteIll('<rect x="14" y="20" width="58" height="38" rx="11"/>', T_ILL.rose)
    + '<rect x="46" y="52" width="58" height="36" rx="11" fill="' + PAPIER_ILL + '"/>'
    + teinteIll('<rect x="46" y="52" width="58" height="36" rx="11"/>', T_ILL.lilas)
    + traitIll('<path d="M26 58 L22 71 L38 58"/><rect x="14" y="20" width="58" height="38" rx="11"/>')
    + traitIll('<rect x="46" y="52" width="58" height="36" rx="11"/><path d="M90 88 L96 100 L80 88"/><path d="M25 32 H60 M25 43 H48"/><path d="M57 64 H93 M57 75 H80"/>'),
  cadenas: () => teinteIll('<rect x="30" y="54" width="48" height="40" rx="6"/>', T_ILL.sauge)
    + traitIll('<path d="M39 54 V43 a15 15 0 0 1 30 0 V54"/><rect x="30" y="54" width="48" height="40" rx="6"/>'
      + '<circle cx="54" cy="70" r="4"/><path d="M54 74 V82"/><circle cx="93" cy="92" r="7"/><path d="M100 92 H113 M107 92 V97 M111 92 V96"/>'),
  bougie: () => '<circle cx="60" cy="34" r="18" fill="' + T_ILL.or + '" fill-opacity=".45"/>'
    + teinteIll('<rect x="49" y="50" width="22" height="42" rx="2"/>', T_ILL.rose)
    + '<path d="M60 20 C 67 28, 67 37, 60 42 C 53 37, 53 28, 60 20 Z" fill="' + T_ILL.or + '"/>'
    + traitIll('<path d="M60 20 C 67 28, 67 37, 60 42 C 53 37, 53 28, 60 20 Z"/><path d="M60 42 V50"/><path d="M49 92 V50 H71 V92"/>'
      + '<path d="M49 58 c3 0 3 6 6 6 c3 0 2 -6 5 -6"/><path d="M30 92 H90 a4 4 0 0 1 -4 6 H34 a4 4 0 0 1 -4 -6 Z"/>'),
  meteo: () => teinteIll('<circle cx="46" cy="46" r="17"/>', T_ILL.or)
    + traitIll('<circle cx="46" cy="46" r="17"/><path d="M46 18 v-7 M46 74 v7 M18 46 h-7 M26 26 l-5 -5 M66 26 l5 -5 M26 66 l-5 5"/>')
    + NUAGE_ILL.replace('<path ', '<path fill="' + PAPIER_ILL + '" ')
    + teinteIll(NUAGE_ILL, T_ILL.ciel) + traitIll(NUAGE_ILL),
  // Les chapitres
  enveloppe: () => teinteIll('<rect x="32" y="22" width="56" height="44"/>', T_ILL.peche)
    + traitIll('<rect x="32" y="22" width="56" height="44"/><path d="M40 33 H80 M40 42 H74 M40 51 H70"/>', 1.6)
    + '<path d="M22 52 H98 V98 H22 Z" fill="' + PAPIER_ILL + '"/>' + teinteIll('<path d="M22 52 H98 V98 H22 Z"/>', T_ILL.ciel)
    + traitIll('<path d="M22 52 H98 V98 H22 Z"/><path d="M22 52 L60 80 L98 52"/><path d="M22 98 L50 74 M98 98 L70 74"/>')
    + '<path d="M60 86 c-6 -5 -9 -8 -6 -12 c2 -3 5 -2 6 1 c1 -3 4 -4 6 -1 c3 4 0 7 -6 12 Z" fill="' + T_ILL.rose + '"/>'
    + traitIll('<path d="M60 86 c-6 -5 -9 -8 -6 -12 c2 -3 5 -2 6 1 c1 -3 4 -4 6 -1 c3 4 0 7 -6 12 Z"/>', 1.6),
  venn: () => '<circle cx="46" cy="60" r="27" fill="' + T_ILL.rose + '"/><circle cx="74" cy="60" r="27" fill="' + T_ILL.lilas + '" fill-opacity=".85"/>'
    + traitIll('<circle cx="46" cy="60" r="27"/><circle cx="74" cy="60" r="27"/>'),
  fleur: fleurIll,
  portraits: () => teinteIll('<ellipse cx="38" cy="60" rx="19" ry="26"/>', T_ILL.rose) + teinteIll('<ellipse cx="82" cy="60" rx="19" ry="26"/>', T_ILL.lilas)
    + traitIll('<ellipse cx="38" cy="60" rx="19" ry="26"/><ellipse cx="82" cy="60" rx="19" ry="26"/><path d="M38 34 V26 M82 34 V26"/>')
    + traitIll('<circle cx="38" cy="54" r="7"/><path d="M26 78 a12 11 0 0 1 24 0"/><circle cx="82" cy="54" r="7"/><path d="M70 78 a12 11 0 0 1 24 0"/>', 1.8),
  cycle: () => '<circle cx="28" cy="60" r="7" fill="' + T_ILL.rose + '"/><circle cx="92" cy="60" r="7" fill="' + T_ILL.lilas + '"/>'
    + traitIll('<path d="M32 46 A32 32 0 0 1 88 46"/><path d="M88 74 A32 32 0 0 1 32 74"/><path d="M80 40 L88 46 L90 36"/><path d="M40 80 L32 74 L30 84"/><circle cx="28" cy="60" r="7"/><circle cx="92" cy="60" r="7"/>'),
  chaises: () => teinteIll('<rect x="18" y="66" width="24" height="5"/><rect x="78" y="66" width="24" height="5"/>', T_ILL.rose)
    + '<ellipse cx="60" cy="68" rx="14" ry="4" fill="' + T_ILL.or + '"/>'
    + traitIll('<path d="M18 40 V100 M18 66 H42 V100 M18 71 H42"/><path d="M102 40 V100 M102 66 H78 V100 M102 71 H78"/>'
      + '<ellipse cx="60" cy="68" rx="14" ry="4"/><path d="M60 72 V100 M52 100 H68"/><path d="M57 64 c-1 -8 1 -12 3 -14 c2 2 4 6 3 14"/>'),
  panneau: () => teinteIll('<path d="M58 28 H26 L18 36 L26 44 H58 Z"/>', T_ILL.rose) + teinteIll('<path d="M62 52 H94 L102 60 L94 68 H62 Z"/>', T_ILL.lilas)
    + traitIll('<path d="M60 18 V106"/><path d="M58 28 H26 L18 36 L26 44 H58 Z"/><path d="M62 52 H94 L102 60 L94 68 H62 Z"/><path d="M36 106 H84"/><circle cx="60" cy="16" r="2"/>'),
  lune: () => '<path d="M72 22 A38 38 0 1 0 100 84 A30 30 0 1 1 72 22 Z" fill="' + T_ILL.or + '"/>'
    + traitIll('<path d="M72 22 A38 38 0 1 0 100 84 A30 30 0 1 1 72 22 Z"/><path d="M92 26 v8 M88 30 h8 M100 54 v6 M97 57 h6 M24 24 v6 M21 27 h6"/>', 1.8),
  phare: () => '<path d="M60 34 L14 24 L14 44 Z M60 34 L106 24 L106 44 Z" fill="' + T_ILL.or + '" fill-opacity=".55"/>'
    + teinteIll('<path d="M50 100 L54 46 H66 L70 100 Z"/>', T_ILL.rose)
    + traitIll('<path d="M50 100 L54 46 H66 L70 100"/><path d="M52 74 H68 M51 88 H69 M53 60 H67"/><rect x="53" y="36" width="14" height="10"/><path d="M50 36 L60 26 L70 36 Z"/>'
      + '<path d="M18 104 q6 -4 12 0 t12 0 M78 104 q6 -4 12 0 t12 0"/>'),
  balance: () => teinteIll('<path d="M14 66 Q28 78 42 66 Z"/>', T_ILL.rose) + teinteIll('<path d="M78 66 Q92 78 106 66 Z"/>', T_ILL.lilas)
    + traitIll('<path d="M60 28 V100 M44 100 H76"/><path d="M24 38 H96"/><circle cx="60" cy="26" r="3"/>'
      + '<path d="M28 38 L16 66 M28 38 L40 66 M92 38 L80 66 M92 38 L104 66"/><path d="M14 66 Q28 78 42 66 Z M78 66 Q92 78 106 66 Z"/>'),
  livre: () => teinteIll('<path d="M60 40 C 46 32, 30 32, 16 36 V90 C 30 86, 46 86, 60 94 Z"/>', T_ILL.rose) + teinteIll('<path d="M60 40 C 74 32, 90 32, 104 36 V90 C 90 86, 74 86, 60 94 Z"/>', T_ILL.lilas)
    + traitIll('<path d="M60 40 C 46 32, 30 32, 16 36 V90 C 30 86, 46 86, 60 94 Z"/><path d="M60 40 C 74 32, 90 32, 104 36 V90 C 90 86, 74 86, 60 94 Z"/>')
    + traitIll('<path d="M26 48 C 34 46, 42 46, 50 48 M26 58 C 34 56, 42 56, 50 58 M26 68 C 34 66, 40 66, 46 68 M70 48 C 78 46, 86 46, 94 48 M70 58 C 78 56, 86 56, 94 58"/>', 1.4),
  aube: () => '<path d="M38 86 A22 22 0 0 1 82 86 Z" fill="' + T_ILL.or + '"/>'
    + traitIll('<path d="M38 86 A22 22 0 0 1 82 86"/><path d="M60 54 v-10 M38 64 l-7 -7 M82 64 l7 -7 M30 82 h-9 M90 82 h9"/>')
    + teinteIll('<path d="M4 92 Q36 74 66 90 T116 86 V108 H4 Z"/>', T_ILL.sauge, 0, 0)
    + traitIll('<path d="M4 92 Q36 74 66 90 T116 86"/><path d="M4 102 Q44 92 76 102 T116 100" stroke-width="1.6"/>'),
  calendrier: () => teinteIll('<rect x="24" y="30" width="72" height="66" rx="6"/>', T_ILL.ciel)
    + '<path d="M24 36 a6 6 0 0 1 6 -6 H90 a6 6 0 0 1 6 6 V46 H24 Z" fill="' + T_ILL.rose + '"/>'
    + traitIll('<rect x="24" y="30" width="72" height="66" rx="6"/><path d="M24 46 H96"/><path d="M40 24 V36 M80 24 V36"/>')
    + traitIll('<circle cx="38" cy="60" r="1.6"/><circle cx="53" cy="60" r="1.6"/><circle cx="68" cy="60" r="1.6"/><circle cx="83" cy="60" r="1.6"/><circle cx="38" cy="74" r="1.6"/><circle cx="68" cy="74" r="1.6"/><circle cx="83" cy="74" r="1.6"/><circle cx="38" cy="86" r="1.6"/><circle cx="53" cy="86" r="1.6"/>', 1.4)
    + traitIll('<path d="M48 74 l4 4 l8 -9"/><circle cx="68" cy="86" r="6"/>'),
  chemin: () => teinteIll('<path d="M22 108 L56 50 H64 L98 108 Z"/>', T_ILL.peche, 0, 0)
    + traitIll('<path d="M8 50 H112"/><path d="M22 108 L56 50"/><path d="M98 108 L64 50"/>')
    + traitIll('<path d="M60 102 V93 M60 84 V78 M60 70 V66 M60 60 V57"/><path d="M12 50 Q28 38 46 50 M74 50 Q92 36 108 50"/>', 1.6),
  // Le point sur ma relation
  arrosoir: () => teinteIll('<path d="M30 54 H74 V94 a4 4 0 0 1 -4 4 H34 a4 4 0 0 1 -4 -4 Z"/>', T_ILL.ciel)
    + traitIll('<path d="M30 54 H74 V94 a4 4 0 0 1 -4 4 H34 a4 4 0 0 1 -4 -4 Z"/><path d="M74 66 L100 44"/><path d="M96 40 l8 8"/><path d="M30 62 C 14 62, 14 84, 30 84"/><path d="M40 54 C 40 40, 64 40, 64 54"/>'
      + '<path d="M104 52 v6 M108 56 v6 M100 58 v6" stroke-width="1.6"/>'),
  ancre: () => teinteIll('<circle cx="60" cy="66" r="32"/>', T_ILL.lilas, 0, 0)
    + traitIll('<circle cx="60" cy="24" r="7"/><path d="M60 31 V100"/><path d="M46 44 H74"/><path d="M26 76 C 30 98, 90 98, 94 76"/><path d="M20 82 L26 74 L34 80 M100 82 L94 74 L86 80"/>'),
};
// Le dessin d'un domaine et celui de l'ouverture de chaque chapitre.
export const ILLUSTRATION_DOMAINE = {
  quotidien: 'brosses', temps: 'banc', entourage: 'cadres', travail: 'lampe', argent: 'pieces', logement: 'maison',
  enfants: 'balancoire', valeurs: 'boussole', disputes: 'bulles', confiance: 'cadenas', intimite: 'bougie', meteo: 'meteo',
};
export const ILLUSTRATION_CHAPITRE = {
  lecture: 'enveloppe', synthese: 'venn', carte: 'fleur', profils: 'portraits', dynamiques: 'cycle', conversations: 'chaises',
  bloquants: 'panneau', ombre: 'lune', climat: 'meteo', signaux: 'phare', roles: 'balance', domaines: 'livre', fin: 'aube',
  plan: 'calendrier', suite: 'chemin',
};
// Un dessin dans son cadre (une boîte sans texte), ou rien.
export function illustration(nom, classe) {
  const f = ILLUSTRATIONS[nom];
  if (!f) return '';
  return '<div class="rap-ill ' + (classe || '') + '" aria-hidden="true"><svg viewBox="0 0 120 120" focusable="false">' + f() + '</svg></div>';
}

// Le décor de nuit de la couverture et de la quatrième : une grande lune au
// trait d'or, un horizon, quelques étoiles. Des formes sans texte, posées en
// absolu derrière les personnages.
export function decorNuit(classe) {
  const etoiles = [[14, 18, 1.2], [26, 9, .8], [71, 14, 1], [86, 31, .7], [9, 44, .7], [93, 8, .9], [57, 6, .6]]
    .map(([x, y, r]) => '<span class="rap-etoile" style="left:' + x + '%;top:' + y + '%;--r:' + r + '"></span>').join('');
  return '<span class="' + classe + '-lune"></span><span class="' + classe + '-sol"></span>' + etoiles;
}

// Un titre (et ce qui l'accompagne : légende, aide) garde sur sa page la
// première rangée de cartes qui le suit. Sans cela, Chrome laissait le titre
// seul en bas d'une page quand la première carte, insécable, passait à la
// suivante : `break-after: avoid` ne tient pas devant une grille.
// `classe` : la grille où vont les cartes (rien : les cartes se suivent) ;
// `parRang` : combien de cartes tient la première rangée.
export function teteEtCartes(tete, cartes, classe, parRang) {
  if (!cartes.length) return tete;
  const n = Math.max(1, parRang || 1);
  const grille = (liste, suite) => (classe ? '<div class="' + classe + (suite ? ' rap-suite' : '') + '">' + liste.join('') + '</div>' : liste.join(''));
  return '<div class="rap-tete-suite">' + tete + grille(cartes.slice(0, n)) + '</div>'
    + (cartes.length > n ? grille(cartes.slice(n), true) : '');
}

// Les dégradés de la marque, posés une fois en tête du rapport (anneau de
// l'alignement, du climat, contour du radar).
export const DEFS = '<svg class="rap-defs" width="0" height="0" aria-hidden="true" focusable="false"><defs>'
  + '<linearGradient id="rap-degrade-marque" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e17398"/><stop offset="1" stop-color="#7f4db3"/></linearGradient>'
  + '<linearGradient id="rap-degrade-climat" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7f4db3"/><stop offset="1" stop-color="#16737e"/></linearGradient>'
  + '</defs></svg>';

// Le logo de la marque : celui du site, ou celui que passe la fabrique du
// PDF (en data: URI, rien ne se charge pendant l'impression).
export const LOGO = '/bilan/marque/logo-quiz-couple.png';

// La quatrième de couverture, commune au rapport à deux et au point : la nuit
// de la couverture, une grande lune au trait d'or, les personnages vus de dos
// qui la regardent, une phrase, la marque, et l'éditeur dans le PDF. Elle n'a
// pas de data-chap : ce n'est pas un chapitre. `phrase` est déjà échappée.
export function quatrieme(o, persos, logo, phrase) {
  return '<section class="rap-dos">'
    + '<div class="rap-dos-scene" aria-hidden="true">' + decorNuit('rap-dos')
    + (persos ? '<div class="rap-dos-persos">' + persos + '</div>' : '') + '</div>'
    + (phrase ? '<p class="rap-dos-phrase">' + phrase + '</p>' : '')
    + '<p class="rap-dos-marque"><img class="rap-dos-logo" src="' + esc(logo || LOGO) + '" alt="" width="48" height="48"><span>Quiz Couple</span></p>'
    + (o && o.editeur ? '<p class="rap-dos-editeur">' + esc(o.editeur) + '</p>' : '')
    + '</section>';
}

export function esc(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

// {{cle}} → valeur (textes de l'interface). Exportée, comme esc, insecables,
// dateLongue, nombreFormate, tailleCouverture et anneau : le rapport du point
// sur ma relation s'en sert (rapport-point.mjs).
export function remplir2(texte, vars) {
  return String(texte == null ? '' : texte).replace(/\{\{(\w+)\}\}/g, (m, k) => (vars && vars[k] != null ? String(vars[k]) : ''));
}

// La ponctuation haute collée à son mot, en français : espace fine
// insécable devant ? ! ; et insécable devant : et dans les guillemets.
export function insecables(s, lang) {
  if (lang !== 'fr') return String(s);
  return String(s)
    .replace(/ ([?!;])/g, ' $1')
    .replace(/ ([:»])/g, ' $1')
    .replace(/« /g, '« ');
}

// Les deux couleurs : une femme est la rose, un homme le violet ; sinon le
// premier est la rose et le second le violet (la règle des moteurs du site).
export function couleurs(ga, gb) {
  if (ga === gb) return ['rose', 'violet'];
  if (ga === 'h' || gb === 'f') return ['violet', 'rose'];
  return ['rose', 'violet'];
}

export function nombreFormate(n, lang) {
  try { return new Intl.NumberFormat(LOCALES[lang] || 'fr-FR').format(n); } catch (e) { return String(n); }
}

export function dateLongue(iso, lang) {
  const d = iso ? new Date(iso) : new Date();
  try {
    return d.toLocaleDateString(LOCALES[lang] || 'fr-FR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/Paris' });
  } catch (e) {
    return d.toISOString().slice(0, 10);
  }
}

// La taille des prénoms sur la couverture, selon le plus long.
// En japonais, deux phrases mises bout à bout par le gabarit (« A. » + ' ' +
// « B. ») ne gardent pas l'espace : rien ne suit un 「。」 ni un 「」」.
export function sansEspaceJa(html, lang) {
  return lang === 'ja' ? String(html).replace(/([。！？」』）])[ \u00a0]+(?=\S)/g, '$1') : html;
}

// Un caractère japonais, chinois ou coréen (pleine chasse) est deux fois plus
// large qu'une lettre latine : il compte double (9 décembre 2026).
const PLEINE_CHASSE = /[ᄀ-ᅟ⺀-〾ぁ-㏿㐀-䶿一-鿿ꀀ-꓏가-힣豈-﫿︰-﹏＀-｠￠-￦]/g;
const largeurNom = (s) => String(s || '').length + (String(s || '').match(PLEINE_CHASSE) || []).length;
export function tailleCouverture(a, b) {
  const n = Math.max(largeurNom(a), largeurNom(b));
  if (n <= 9) return 'xl';
  if (n <= 14) return 'l';
  if (n <= 20) return 'm';
  return 's';
}

const pct = (x) => Math.max(0, Math.min(100, Math.round(x)));
const f1 = (x) => (Math.round(x * 10) / 10).toFixed(1);

// Des parts entières qui font cent à elles toutes (la méthode du plus fort
// reste) : arrondies une à une, 36, 34 et 10 sur 80 donnaient 45, 43 et 13 %,
// soit 101 % (premier rapport vendu, 23 octobre 2026).
export function partsCent(valeurs) {
  const total = valeurs.reduce((s, v) => s + v, 0);
  if (!total) return valeurs.map(() => 0);
  const brutes = valeurs.map((v) => v * 100 / total);
  const parts = brutes.map((b) => Math.floor(b));
  const restes = brutes.map((b, i) => [b - Math.floor(b), i]).sort((x, y) => y[0] - x[0] || x[1] - y[1]);
  let manque = 100 - parts.reduce((s, v) => s + v, 0);
  for (let k = 0; manque > 0 && k < restes.length; k++, manque--) parts[restes[k][1]]++;
  return parts;
}

// ── Les graphiques, en SVG ───────────────────────────────────────────────
// Rien que des formes et des libellés brefs : un libellé long irait dans
// une grille HTML. Les couleurs viennent de la feuille (classes), pas de
// l'attribut, pour que l'écran et le PDF partagent la même palette.

// Un anneau de score : la piste, l'arc, le chiffre au centre.
export function anneau(valeur, classe, libelle) {
  const r = 52;
  const tour = 2 * Math.PI * r;
  const plein = pct(valeur) / 100 * tour;
  return '<div class="rap-anneau rap-anneau--' + classe + '" role="img" aria-label="' + esc(libelle) + ' : ' + pct(valeur) + ' %">'
    + '<svg viewBox="0 0 120 120" width="120" height="120" aria-hidden="true">'
    + '<circle cx="60" cy="60" r="' + r + '" class="rap-anneau-fond"/>'
    + '<circle cx="60" cy="60" r="' + r + '" class="rap-anneau-trait" stroke-dasharray="' + plein.toFixed(2) + ' ' + tour.toFixed(2) + '" transform="rotate(-90 60 60)"/>'
    + '</svg><p class="rap-anneau-valeur">' + pct(valeur) + '<span>%</span></p></div>';
}

// Le radar des domaines : un axe par domaine noté, le polygone des scores,
// les cercles à 25, 50, 75, 100, et le nom bref de chaque domaine autour.
// Exporté : l'écran « rapport prêt » de la page le montre avant le paiement
// (22 octobre 2026), `serre` y retire le blanc du haut et du bas.
export function radar(domaines, brefDe, titre, serre) {
  const n = domaines.length;
  if (n < 3) return '';
  const cx = 230;
  const cy = 200;
  const R = 118;
  const ang = (i) => -Math.PI / 2 + (2 * Math.PI * i) / n;
  const pt = (i, r) => [cx + r * Math.cos(ang(i)), cy + r * Math.sin(ang(i))];
  let grille = '';
  for (const k of [25, 50, 75, 100]) {
    const pts = domaines.map((d, i) => pt(i, R * k / 100).map((v) => v.toFixed(1)).join(',')).join(' ');
    grille += '<polygon points="' + pts + '" class="rap-radar-grille' + (k === 100 ? ' rap-radar-grille--bord' : '') + '"/>';
  }
  let axes = '';
  let libelles = '';
  domaines.forEach((d, i) => {
    const [x, y] = pt(i, R);
    axes += '<line x1="' + cx + '" y1="' + cy + '" x2="' + x.toFixed(1) + '" y2="' + y.toFixed(1) + '" class="rap-radar-axe"/>';
    const [lx, ly] = pt(i, R + 22);
    const c = Math.cos(ang(i));
    const anchor = c > 0.25 ? 'start' : c < -0.25 ? 'end' : 'middle';
    const dy = Math.sin(ang(i)) > 0.6 ? 8 : Math.sin(ang(i)) < -0.6 ? -2 : 3;
    libelles += '<text x="' + lx.toFixed(1) + '" y="' + (ly + dy).toFixed(1) + '" text-anchor="' + anchor + '" class="rap-radar-lib">' + esc(brefDe(d.id)) + '</text>';
  });
  const poly = domaines.map((d, i) => pt(i, R * pct(d.score) / 100).map((v) => v.toFixed(1)).join(',')).join(' ');
  const points = domaines.map((d, i) => {
    const [x, y] = pt(i, R * pct(d.score) / 100);
    return '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="4.5" class="rap-radar-point rap-radar-point--' + d.bande + '"/>';
  }).join('');
  return '<figure class="rap-radar" role="img" aria-label="' + esc(titre) + '">'
    + '<svg viewBox="' + (serre ? '0 36 460 328' : '0 0 460 400') + '" aria-hidden="true">' + grille + axes
    + '<polygon points="' + poly + '" class="rap-radar-forme"/>' + points + libelles + '</svg></figure>';
}

// La fleur des domaines (version adulte, 30 novembre 2026) : un pétale par
// domaine noté, d'autant plus long que les réponses s'y rejoignent, teinté
// par sa bande (très proches, assez proches, à discuter), avec autour le nom
// bref du domaine et son score. Les cercles fins marquent 50 et 100 %. Les
// libellés sont des noms brefs (un nom de plus de douze signes passe sur
// deux lignes, à l'espace la plus proche du milieu).
export function fleur(domaines, brefDe, titre, suffixe) {
  const n = domaines.length;
  if (n < 3) return '';
  const cx = 320;
  const cy = 264;
  const r0 = 30;
  const L = 150;
  const f = (v) => v.toFixed(1);
  const ang = (i) => -Math.PI / 2 + (2 * Math.PI * i) / n;
  let guides = '';
  for (const k of [50, 100]) guides += '<circle cx="' + cx + '" cy="' + cy + '" r="' + (r0 + L * k / 100) + '" class="rap-fleur-guide' + (k === 100 ? ' rap-fleur-guide--bord' : '') + '"/>';
  let petales = '';
  let libs = '';
  domaines.forEach((d, i) => {
    const a = ang(i);
    const s = pct(d.score);
    const long = Math.max(18, L * s / 100);
    const ux = Math.cos(a);
    const uy = Math.sin(a);
    const px = -uy;
    const py = ux;
    const w = Math.min(24, 0.42 * (2 * Math.PI * (r0 + long * 0.55) / n));
    const at = (r, dw) => f(cx + r * ux + px * dw) + ' ' + f(cy + r * uy + py * dw);
    petales += '<path d="M' + at(r0, 0) + ' C' + at(r0 + long * 0.22, w) + ' ' + at(r0 + long * 0.86, w * 0.86) + ' ' + at(r0 + long, 0)
      + ' C' + at(r0 + long * 0.86, -w * 0.86) + ' ' + at(r0 + long * 0.22, -w) + ' ' + at(r0, 0) + 'Z" class="rap-fleur-petale rap-fleur-petale--' + (d.bande || 'moyen') + '"/>';
    // Le libellé : le nom bref (une ou deux lignes), puis le score.
    const nom = String(brefDe(d.id));
    let lignes = [nom];
    if (nom.length > 12 && nom.includes(' ')) {
      const milieu = nom.length / 2;
      let coupe = -1;
      for (let k = 0; k < nom.length; k++) if (nom[k] === ' ' && (coupe < 0 || Math.abs(k - milieu) < Math.abs(coupe - milieu))) coupe = k;
      lignes = [nom.slice(0, coupe), nom.slice(coupe + 1)];
    }
    const rl = r0 + L + 22;
    const lx = cx + rl * ux;
    const ly = cy + rl * uy;
    const anchor = ux > 0.3 ? 'start' : ux < -0.3 ? 'end' : 'middle';
    const pas = 17;
    const hauteur = (lignes.length + 1) * pas;
    const y0 = uy < -0.5 ? ly - hauteur + pas * 0.7 : uy > 0.5 ? ly + pas * 0.6 : ly - hauteur / 2 + pas * 0.75;
    libs += '<text x="' + f(lx) + '" y="' + f(y0) + '" text-anchor="' + anchor + '" class="rap-fleur-lib">'
      + lignes.map((l, k) => '<tspan x="' + f(lx) + '" dy="' + (k ? pas : 0) + '">' + esc(l) + '</tspan>').join('')
      + '<tspan x="' + f(lx) + '" dy="' + (pas + 1) + '" class="rap-fleur-val">' + s + esc(suffixe || ' %') + '</tspan></text>';
  });
  return '<figure class="rap-fleur" role="img" aria-label="' + esc(titre) + '">'
    + '<svg viewBox="0 0 640 532" aria-hidden="true">' + guides + petales
    + '<circle cx="' + cx + '" cy="' + cy + '" r="' + (r0 - 6) + '" class="rap-fleur-coeur"/>' + libs + '</svg></figure>';
}

// L'anneau de répartition : accords, proches, écarts, chacun son arc, avec
// un vide de deux pixels entre deux arcs ; au centre, la part d'accords
// (`part`, la même que dans la liste à côté).
function anneauRepartition(compte, libelleCentre, part) {
  const total = compte.accords + compte.proches + compte.ecarts;
  if (!total) return '';
  const r = 54;
  const tour = 2 * Math.PI * r;
  const vide = 2.5;
  let debut = 0;
  let arcs = '';
  for (const [cle, n] of [['accord', compte.accords], ['proche', compte.proches], ['ecart', compte.ecarts]]) {
    if (!n) continue;
    const longueur = Math.max(0, tour * n / total - vide);
    arcs += '<circle cx="70" cy="70" r="' + r + '" class="rap-don-arc rap-don-arc--' + cle + '" stroke-dasharray="' + longueur.toFixed(2) + ' ' + (tour - longueur).toFixed(2) + '" stroke-dashoffset="' + (-debut).toFixed(2) + '" transform="rotate(-90 70 70)"/>';
    debut += tour * n / total;
  }
  return '<div class="rap-don" role="img" aria-label="' + esc(libelleCentre) + ' : ' + part + ' %">'
    + '<svg viewBox="0 0 140 140" width="140" height="140" aria-hidden="true"><circle cx="70" cy="70" r="' + r + '" class="rap-don-fond"/>' + arcs + '</svg>'
    + '<p class="rap-don-valeur">' + part + '<span>%</span></p></div>';
}

// Une barre empilée de trois parts (accords, proches, écarts), gaps de
// deux pixels, sans texte dedans.
function barreEmpilee(accords, proches, ecarts) {
  const total = accords + proches + ecarts;
  if (!total) return '<div class="rap-pile rap-pile--vide"></div>';
  // Les parts se partagent la place par flex-grow : les vides entre elles
  // sont retranchés par la boîte, rien ne déborde.
  const part = (cle, n) => (n ? '<span class="rap-pile-part rap-pile-part--' + cle + '" style="flex-grow:' + n + '"></span>' : '');
  return '<div class="rap-pile" aria-hidden="true">' + part('accord', accords) + part('proche', proches) + part('ecart', ecarts) + '</div>';
}

// d : { lang, mode, situation, a: { prenom, genre, reponses, nn, percu }, b: {...}, finiLe }
// T : l'objet `app` de {lang}/bilan.json
// Q : {lang}/bilan-questions.json
// o : { format: 'pdf' | 'ecran', couper: (texte) => texte, editeur: '...' }
// Renvoie { html, analyse, chapitres }.
export function rapportHtml(d, T, Q, o) {
  o = o || {};
  const lang = d.lang || 'fr';
  // Le signe % après un nombre : collé en néerlandais et en japonais
  // (« 75% »), précédé d'une espace insécable dans les autres langues, comme
  // le rapport l'a toujours écrit.
  const pcSuffixe = lang === 'nl' || lang === 'ja' ? '%' : ' %';
  const format = o.format === 'pdf' ? 'pdf' : 'ecran';
  const solo = d.mode === 'solo';
  const couper = typeof o.couper === 'function' ? o.couper : (s) => s;
  const analyse = C.analyser(d.situation, d.a, d.b, solo ? 'solo' : 'duo');
  const [coulA, coulB] = couleurs(d.a.genre, d.b.genre);
  const P = {
    a: { cle: 'a', nom: d.a.prenom, genre: d.a.genre || null, couleur: coulA, rep: d.a.reponses || {}, nn: d.a.nn || [] },
    b: { cle: 'b', nom: d.b.prenom, genre: d.b.genre || null, couleur: coulB, rep: solo ? (d.a.percu || {}) : (d.b.reponses || {}), nn: solo ? [] : (d.b.nn || []) },
  };
  P.a.autre = P.b;
  P.b.autre = P.a;
  P.a.perso = personnageDe(P.a.genre, P.a.couleur);
  P.b.perso = personnageDe(P.b.genre, P.b.couleur);
  const logo = o.logo || LOGO;
  // La lecture du couple (version 5) : profils, cercles, forces, plan. Sans
  // elle (un calcul plus ancien resté en cache dans le navigateur, ou des
  // textes sans partie `analyse`), le rapport garde ses chapitres d'avant.
  const QA = Q && Q.analyse && typeof Q.analyse === 'object' ? Q.analyse : null;
  const L = QA && typeof C.lireCouple === 'function' ? C.lireCouple(analyse) : null;

  // ── Les textes ──
  function brut(chemin) {
    let x = T;
    for (const p of chemin.split('.')) {
      if (x == null || typeof x !== 'object' || !(p in x)) return '';
      x = x[p];
    }
    return x == null ? '' : x;
  }
  // En solo, un texte `rapport.solo.<chemin>` l'emporte quand il existe.
  const chemin = (c) => (solo && brut('rapport.solo.' + c.replace(/^rapport\./, '')) ? 'rapport.solo.' + c.replace(/^rapport\./, '') : c);
  // Un texte de l'interface, rempli, coupé, échappé.
  const tx = (c, vars) => esc(couper(insecables(remplir2(brut(chemin(c)), vars), lang)));
  // Un texte venu d'ailleurs (questions, prénoms), coupé et échappé.
  const tl = (s) => esc(couper(insecables(s, lang)));
  // Un prénom : jamais coupé par le dictionnaire, il passe à la ligne où il peut.
  const nomSeul = (p) => '<span class="rap-nom rap-nom--' + p.couleur + '">' + esc(p.nom) + '</span>';
  // Le nom tel qu'il s'écrit en tête d'une colonne : en solo, l'autre est
  // « {nom}, selon vous ».
  const nomH = (p) => (solo && p.cle === 'b'
    ? nomSeul(p) + '<span class="rap-selon">' + tx('rapport.solo.selonSuffixe') + '</span>'
    : nomSeul(p));
  const pastille = (p) => '<span class="rap-pastille rap-pastille--' + p.couleur + '" aria-hidden="true"></span>';
  // Les deux-points d'une ligne « Camille : réponse » (pleine largeur en
  // japonais, « 美咲：回答 »).
  const dp = lang === 'fr' ? ' : ' : lang === 'ja' ? '：' : ': ';
  // Le titre en gras qui ouvre une ligne (« Spontanés. Vous… ») : un point et
  // une espace, en japonais un 「。」 collé à la phrase qui suit.
  const finTitre = lang === 'ja' ? '。</strong>' : '.</strong> ';

  // Les textes de la lecture du couple ({lang}/bilan-questions.json,
  // `analyse`) : accordés au genre donné ({m|f}), remplis, coupés, échappés.
  function brutA(c) {
    let x = QA;
    for (const p of c.split('.')) {
      if (x == null || typeof x !== 'object' || !(p in x)) return '';
      x = x[p];
    }
    return x == null ? '' : x;
  }
  const remplirA = (s, vars, genre) => insecables(remplir2(C.accorder(String(s || ''), genre || null), vars), lang);
  const taTexte = (s, vars, genre) => esc(couper(remplirA(s, vars, genre)));
  const ta = (c, vars, genre) => taTexte(brutA(c), vars, genre);
  // La conjonction devant le second prénom de l'en-tête de la lettre : en
  // espagnol, « y » devient « e » devant un son « i » (« Pablo e Inés »), en
  // italien, « e » devient « ed » devant un « e » (« Luca ed Elena »).
  // Recopiée de _shared/astro/conjonction.mjs : le rapport est servi seul au
  // navigateur, sans import.
  const conjonction = (mot, suivant) => {
    const nu = String(suivant || '').normalize('NFD').replace(/\p{M}/gu, '');
    // langues: sans-nl, sans-ja (« e » devant un son « i » n'existe qu'en espagnol)
    if (lang === 'es' && mot === 'y') return /^h?i(?!e)/i.test(nu) ? 'e' : mot;
    // langues: sans-nl, sans-ja (« ed » devant un « e » n'existe qu'en italien)
    if (lang === 'it' && mot === 'e') return /^e/i.test(nu) ? 'ed' : mot;
    return mot;
  };

  const textQ = (id) => {
    const r = C.INDEX[id];
    return (r && Q.domaines[r.d.id] && Q.domaines[r.d.id].questions[id]) || {};
  };
  const titreDomaine = (id) => (Q.domaines[id] && Q.domaines[id].titre) || id;
  const brefDomaine = (id) => (Q.domaines[id] && (Q.domaines[id].bref || Q.domaines[id].titre)) || id;
  // La question, accord neutre. En solo, telle que A l'a lue, avec le prénom
  // de l'autre. À deux, chacun a lu la sienne (« Quand Julien sort sans
  // vous » pour l'une, « Quand Camille sort sans vous » pour l'autre) : le
  // rapport, lu par les deux, écrit la version sans prénom (`qNeutre`). Le
  // premier rapport vendu (23 octobre 2026) mettait la réponse de B sous la
  // question de A, qui nommait B : « Quand Camille sort sans vous... Camille :
  // Difficile ».
  const enonce = (id) => {
    const t = textQ(id);
    if (!solo && t.qNeutre) return C.accorder(t.qNeutre, null);
    return C.remplir(C.accorder(t.q || '', null), { autre: P.b.nom });
  };
  const court = (id) => textQ(id).court || enonce(id);
  // La réponse de quelqu'un, écrite pour être lue par les deux (en solo,
  // la réponse de B est ce que A imagine : même texte, accordé au genre de B).
  function reponseLue(id, p) {
    const r = C.INDEX[id];
    const v = p.rep[id];
    if (!Number.isInteger(v) || v < 0) return '';
    if (r.q.type === 'qui') {
      if (v === 2) return Q.quiNeutre[2];
      return C.remplir(Q.quiNeutre[v < 2 ? v : 4 - v], { nom: v < 2 ? p.nom : p.autre.nom });
    }
    return C.remplir(C.accorder((textQ(id).o || [])[v] || '', p.genre), { autre: p.autre.nom });
  }

  // La réponse commune d'un accord, écrite pour les deux. A et B ont choisi
  // la même case, mais chacun l'a lue de son côté :
  //   - une réponse qui nomme l'autre (« Je décide avec Julien ») s'écrit
  //     sans prénom (`oNeutre`) ;
  //   - une question miroir (« Dans ma famille », « Dans la famille de
  //     {autre} ») garde les prénoms, qui disent de quelle famille on parle :
  //     « ma famille » de A s'écrit avec la case jumelle et le prénom de A ;
  //   - un accord au genre prend la forme neutre si les deux genres diffèrent.
  // En solo, la réponse de A telle qu'il l'a lue.
  function reponseCommune(id) {
    const r = C.INDEX[id];
    const v = P.a.rep[id];
    if (solo || r.q.type === 'qui' || !Number.isInteger(v) || v < 0) return reponseLue(id, P.a);
    const t = textQ(id);
    const o = t.o || [];
    const genre = P.a.genre === P.b.genre ? P.a.genre : null;
    if (r.q.miroir) {
      const jumelle = r.q.miroir[v];
      if (jumelle !== undefined && !/\{autre\}/.test(o[v] || '') && /\{autre\}/.test(o[jumelle] || '')) {
        return C.remplir(C.accorder(o[jumelle], genre), { autre: P.a.nom });
      }
      return C.remplir(C.accorder(o[v] || '', genre), { autre: P.b.nom });
    }
    if (Array.isArray(t.oNeutre) && t.oNeutre[v]) return C.accorder(t.oNeutre[v], genre);
    return C.remplir(C.accorder(o[v] || '', genre), { autre: P.b.nom });
  }

  // Le texte d'un domaine, tiré de l'accord des réponses. Quand l'un des deux
  // vit mal ce domaine en ce moment (son ressenti y est sous 50 %), une
  // seconde phrase le dit et renvoie au détail : sans elle, « Vos envies sont
  // proches » précédait « Vous vous sentez désirée : pas du tout » (premier
  // rapport vendu, 23 octobre 2026). Pour les disputes, le ressenti vient des
  // signaux de vigilance, qui ont leur chapitre. `court` : sans le renvoi,
  // pour la synthèse de fin.
  function texteDomaine(x, court) {
    const base = x.bande && Q.domaines[x.id] && Q.domaines[x.id].rapport ? Q.domaines[x.id].rapport[x.bande] : '';
    if (!base) return '';
    let texte = tl(base);
    // En solo, le ressenti prêté à l'autre peut manquer (aucune question
    // d'état imaginée dans le domaine) : celui de A suffit.
    const ressentis = [x.climatA, x.climatB].filter((v) => v !== null);
    if (ressentis.length && Math.min(...ressentis) < 50) {
      const signaux = x.etats.length && x.etats.every((e) => e.signal);
      if (signaux) {
        texte += ' ' + tx(court ? 'rapport.domaines.signauxBasCourt' : 'rapport.domaines.signauxBas', { n: numeroDe('signaux'), titre: brut(chemin('rapport.chapitres.signaux')) });
      } else {
        texte += ' ' + tx(court ? 'rapport.domaines.climatBasCourt' : 'rapport.domaines.climatBas', { titre: brut(chemin('rapport.domaines.etats')) });
      }
    }
    return texte;
  }

  const parId = {};
  analyse.items.forEach((i) => { parId[i.id] = i; });
  const domaineParId = {};
  analyse.domaines.forEach((x) => { domaineParId[x.id] = x; });
  const nbQuestions = analyse.compte.repondues;
  const domainesNotes = analyse.domaines.filter((x) => !x.meteo && x.score !== null);
  const signature = esc(P.a.nom) + (solo ? '' : ' <span class="rap-sig-et">&amp;</span> ' + esc(P.b.nom)) + ' · ' + esc(dateLongue(d.finiLe, lang));

  // ── Petits blocs ──

  // Les yeux en cœur ne sont plus dessinés nulle part (version adulte, 30
  // novembre 2026) : un couple qui va plutôt bien (un alignement d'au moins
  // 65 % et un climat d'au moins 50 %) a deux personnages qui sourient en
  // rougissant sur la couverture, les autres deux personnages au repos
  // (« Pas de fête sous une mauvaise nouvelle »).
  const tendre = (analyse.global === null || analyse.global >= 65) && (analyse.meteo === null || analyse.meteo >= 50);

  // Un chapitre : son ouverture (le numéro, le titre, une phrase, et à
  // droite l'illustration au trait du chapitre ; en tête de sa première page
  // dans le PDF), puis l'intro et le contenu. Plus de personnages en tête de
  // chapitre depuis la version adulte : ils restent sur la couverture et la
  // dernière page.
  function chapitre(cle, numero, contenu, intro) {
    const teinte = TEINTES[cle] || 'nuit';
    const num = String(numero).padStart(2, '0');
    return '<section class="rap-chap rap-teinte--' + teinte + ' rap-chap--' + cle + '" data-chap="' + cle + '">'
      + '<header class="rap-ouv rap-ouv--' + teinte + '" data-chap="ouv-' + cle + '">'
      + '<div class="rap-ouv-texte"><p class="rap-ouv-num" aria-hidden="true">' + num + '</p>'
      + '<h2 class="rap-ouv-titre">' + tx('rapport.chapitres.' + cle) + '</h2>'
      + (brut('rapport.ouvertures.' + cle) ? '<p class="rap-ouv-accroche">' + tx('rapport.ouvertures.' + cle, { a: P.a.nom, b: P.b.nom }) + '</p>' : '')
      + '</div>' + illustration(ILLUSTRATION_CHAPITRE[cle], 'rap-ouv-ill') + '</header>'
      + '<div class="rap-chap-corps">'
      + (intro ? '<p class="rap-chap-intro">' + intro + '</p>' : '')
      + contenu + '</div></section>';
  }

  // Le bandeau de verdict d'une carte : la catégorie en toutes lettres
  // (Accord, Réponses proches, Écart), ses étiquettes (point bloquant, à
  // trancher, chacun plus, sujet décisif), et à droite le domaine ou rien.
  function bandeCarte(item, droite) {
    let chips = '<span class="rap-carte-cat">' + tx('rapport.cat.' + item.cat) + '</span>';
    if (item.statut) chips += '<span class="rap-tag rap-tag--bande">' + tx('rapport.statut.' + item.statut) + '</span>';
    if (item.chacunPlus) chips += '<span class="rap-tag rap-tag--bande">' + tx('rapport.roles.chacunPlus') + '</span>';
    if (item.poids === 3) chips += '<span class="rap-tag rap-tag--bande">' + tx('rapport.poidsFort') + '</span>';
    return '<header class="rap-carte-bande"><p class="rap-carte-verdict">' + chips + '</p>'
      + (droite ? '<p class="rap-carte-dom">' + droite + '</p>' : '') + '</header>';
  }

  // Les deux réponses côte à côte : un en-tête de la couleur de la personne
  // avec son prénom, puis sa réponse en gras.
  function deuxReponses(id, nnA, nnB) {
    const col = (p, nn) => '<div class="rap-rep rap-rep--' + p.couleur + '">'
      + '<p class="rap-rep-tete">' + nomH(p) + '</p>'
      + '<div class="rap-rep-corps"><p class="rap-rep-texte">' + tl(reponseLue(id, p)) + '</p>'
      + (nn ? '<p class="rap-rep-nn">' + tx('rapport.nnDe', { nom: p.nom }) + '</p>' : '')
      + '</div></div>';
    return '<div class="rap-reps">' + col(P.a, nnA) + col(P.b, nnB) + '</div>';
  }

  // Le guide d'une question, dans son encart : pourquoi ça compte, et, en
  // version complète, les questions pour en parler et ce qu'il vaut mieux
  // éviter, sur une seconde colonne.
  function guide(id, complet) {
    const t = textQ(id);
    const blocs = [];
    if (t.pourquoi) blocs.push('<div class="rap-guide-bloc rap-guide-bloc--pourquoi"><p class="rap-guide-titre">' + tx('rapport.pourquoi') + '</p><p>' + tl(t.pourquoi) + '</p></div>');
    if (complet && Array.isArray(t.parler) && t.parler.length) {
      blocs.push('<div class="rap-guide-bloc rap-guide-bloc--parler"><p class="rap-guide-titre">' + tx('rapport.parler') + '</p><ul class="rap-puces rap-puces--parler">'
        + t.parler.map((q) => '<li>' + tl(q) + '</li>').join('') + '</ul></div>');
    }
    if (complet && t.eviter) blocs.push('<div class="rap-guide-bloc rap-guide-bloc--eviter"><p class="rap-guide-titre">' + tx('rapport.eviter') + '</p><p>' + tl(t.eviter) + '</p></div>');
    if (!blocs.length) return '';
    return '<div class="rap-guide' + (blocs.length > 1 ? ' rap-guide--complet' : '') + '">' + blocs.join('') + '</div>';
  }

  // Une carte de question : le bandeau de verdict, le sujet (avec son numéro
  // pour une conversation), la question, les deux réponses, le guide.
  // o.mode : 'complet' (tout le guide), 'court' (pourquoi ça compte), ou
  // 'renvoi' vers la carte complète déjà donnée plus haut (o.renvoi) ;
  // o.droite : ce qui s'écrit à droite du bandeau (le domaine) ; o.sur et
  // o.numero : le surtitre et le numéro d'une conversation.
  function carteEcart(item, o) {
    o = o || {};
    const mode = o.mode || 'complet';
    let note = '';
    if (item.desequilibre) {
      const p = item.desequilibre === 'a' ? P.a : P.b;
      note = '<p class="rap-carte-note">' + tx('rapport.roles.desequilibre', { nom: p.nom }) + '</p>';
    } else if (item.chacunPlus) {
      note = '<p class="rap-carte-note">' + tx('rapport.roles.chacunPlusTexte') + '</p>';
    }
    const titre = (o.sur ? '<p class="rap-carte-sur">' + o.sur + '</p>' : '') + '<h3 class="rap-carte-titre">' + tl(court(item.id)) + '</h3>';
    return '<article class="rap-carte rap-carte--' + item.cat + '">'
      + bandeCarte(item, o.droite)
      + '<div class="rap-carte-corps">'
      + (o.numero
        ? '<div class="rap-carte-tete rap-carte-tete--num"><p class="rap-carte-num" aria-hidden="true">' + o.numero + '</p><div>' + titre + '</div></div>'
        : '<div class="rap-carte-tete">' + titre + '</div>')
      + '<p class="rap-carte-q">' + tl(enonce(item.id)) + '</p>'
      + deuxReponses(item.id, item.nnA, item.nnB)
      + note
      + (mode === 'renvoi' ? '' : natureSujet(item))
      + (o.ouvrir || '')
      + (mode === 'renvoi' ? '<p class="rap-renvoi">' + o.renvoi + '</p>' : guide(item.id, mode === 'complet'))
      + '</div></article>';
  }

  // Une case cochée : un sujet sur lequel les deux ont répondu pareil (ou,
  // en solo, une question restée sans réponse pour l'autre, variante
  // `inconnu`, ou une question où l'autre n'a pas été imaginé(e), variante
  // `seule`, au point de la couleur de A), avec la réponse commune dessous.
  const COCHE = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 8.5l3 3 6-7" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const POINT = '<svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="3.2" fill="#fff"/></svg>';
  // `etiquette` : la ou les étiquettes à poser sous la réponse (non
  // négociable). Un accord sur un sujet décisif porte aussi l'étiquette
  // « Sujet décisif », comme le promet la page « Comment lire ce rapport » ;
  // sans elle, les huit cases de « Ce qui vous rassemble » se lisaient comme
  // les sujets décisifs, et le socle « 7/8 » de la fin semblait les contredire.
  function caseAccord(item, variante, etiquette) {
    const inconnu = variante === 'inconnu';
    const seule = variante === 'seule';
    const decisif = !inconnu && item.poids === 3 ? '<span class="rap-tag rap-tag--poids">' + tx('rapport.poidsFort') + '</span>' : '';
    const tags = decisif + (etiquette || '');
    return '<div class="rap-accord' + (inconnu ? ' rap-accord--inconnu' : '') + (seule ? ' rap-accord--seule rap-accord--' + P.a.couleur : '') + '">'
      + '<span class="rap-accord-coche">' + (inconnu || seule ? POINT : COCHE) + '</span>'
      + '<div><p class="rap-accord-titre">' + tl(court(item.id)) + '</p>'
      + '<p class="rap-accord-rep">' + tl(inconnu || seule ? reponseLue(item.id, P.a) : reponseCommune(item.id)) + '</p>'
      + (tags ? '<p class="rap-accord-tags">' + tags + '</p>' : '') + '</div></div>';
  }

  // Une échelle à n crans, avec la place de chacun.
  // sens : 'bien' (de ce qui va le mieux à ce qui va le moins bien) ou
  // 'roles' (de « surtout A » à « surtout B ») ; colore la ligne.
  function echelle(n, posA, posB, libelles, sens) {
    let crans = '';
    for (let i = 0; i < n; i++) {
      const ici = [];
      if (posA === i) ici.push('<span class="rap-marque rap-marque--' + P.a.couleur + '" title="' + esc(P.a.nom) + '"></span>');
      if (posB === i) ici.push('<span class="rap-marque rap-marque--' + P.b.couleur + '" title="' + esc(P.b.nom) + '"></span>');
      crans += '<div class="rap-cran"><div class="rap-cran-point">' + ici.join('') + '</div>'
        + (libelles ? '<p class="rap-cran-lib">' + tl(libelles[i] || '') + '</p>' : '') + '</div>';
    }
    const classe = sens === 'roles' ? ' rap-echelle--' + P.a.couleur + '-' + P.b.couleur : sens === 'bien' ? ' rap-echelle--bien' : '';
    return '<div class="rap-echelle' + classe + '" style="--crans:' + n + '">' + crans + '</div>';
  }

  // La ligne de chacun sous une échelle : sa couleur, son prénom, sa réponse.
  // En solo, une question où l'autre n'a pas été imaginé(e) n'a que la
  // ligne de A.
  function lignesReponses(id) {
    const l = (p) => '<li class="rap-qui-dit">' + pastille(p) + '<span class="rap-qui-dit-texte">' + nomH(p)
      + '<span class="rap-deux-points">' + (lang === 'fr' ? ' : ' : lang === 'ja' ? '：' : ': ') + '</span>' + tl(reponseLue(id, p)) + '</span></li>';
    return '<ul class="rap-qui-dits">' + l(P.a) + (reponseLue(id, P.b) ? l(P.b) : '') + '</ul>';
  }

  const legendeDuo = '<p class="rap-legende-duo"><span class="rap-legende-item">' + pastille(P.a) + nomH(P.a) + '</span>'
    + '<span class="rap-legende-item">' + pastille(P.b) + nomH(P.b) + '</span></p>';
  const legendeComptes = '<p class="rap-legende-comptes">'
    + '<span class="rap-compte rap-compte--accord">' + tx('rapport.carte.accords') + '</span>'
    + '<span class="rap-compte rap-compte--proche">' + tx('rapport.carte.proches') + '</span>'
    + '<span class="rap-compte rap-compte--ecart">' + tx('rapport.carte.ecarts') + '</span>'
    + (solo ? '<span class="rap-compte rap-compte--inconnu">' + tx('rapport.carte.inconnus') + '</span>' : '') + '</p>';

  // ── La lecture du couple : les petits blocs (version 5) ──

  const rangQ = (id) => { const r = C.INDEX[id]; return r ? r.di * 100 + r.qi : 9999; };
  const pctTexte = (n) => nombreFormate(n, lang) + pcSuffixe;
  // « Camille 74 %, Julien 81 % » : le climat de chacun.
  const pairePct = () => remplir2(String(brutA('lettre.paire') || ''), { a: P.a.nom, na: pctTexte(analyse.meteoA), b: P.b.nom, nb: pctTexte(analyse.meteoB) });
  // Les rôles d'un cercle ou d'une force, nommés par les prénoms.
  function varsAlerte(x) {
    const v = {};
    for (const [role, cle] of Object.entries(x.roles || {})) v[role] = P[cle].nom;
    if (x.id === 'deuxVitesses') {
      v.nBas = pctTexte(x.roles.bas === 'a' ? analyse.meteoA : analyse.meteoB);
      v.nHaut = pctTexte(x.roles.haut === 'a' ? analyse.meteoA : analyse.meteoB);
    }
    if (analyse.meteoA !== null && analyse.meteoB !== null) v.paire = pairePct();
    return v;
  }
  // Le genre qui accorde un texte de cercle : celui du premier rôle.
  const genreRole = (x) => { const r = Object.values(x.roles || {})[0]; return r ? P[r].genre : null; };
  const brutAlerte = (x, champ) => brutA('dynamiques.alertes.' + x.id + '.' + champ);
  const titreBrut = (x) => remplirA(brutAlerte(x, 'titre'), varsAlerte(x), genreRole(x));
  const titreAlerte = (x) => esc(couper(titreBrut(x)));
  function resumeAlerte(x) {
    const r = brutAlerte(x, 'resume');
    const texte = r && typeof r === 'object' ? (r[x.variante] || r[Object.keys(r)[0]]) : r;
    let s = taTexte(texte, varsAlerte(x), genreRole(x));
    if (x.variante === 'premier' && brutAlerte(x, 'premier')) s += ' ' + taTexte(brutAlerte(x, 'premier'), varsAlerte(x), genreRole(x));
    return s;
  }
  const titreForce = (f) => ta('dynamiques.forces.' + f.id + '.titre', varsAlerte(f), genreRole(f));
  function phraseForce(f) {
    let s = ta('dynamiques.forces.' + f.id + '.phrase', varsAlerte(f), genreRole(f));
    if (f.variante === 'premier' && brutA('dynamiques.forces.' + f.id + '.premier')) s += ' ' + ta('dynamiques.forces.' + f.id + '.premier', varsAlerte(f), genreRole(f));
    return s;
  }
  // Une question et la réponse de chacun, en une ligne par personne.
  function lignePreuve(id) {
    const ra = reponseLue(id, P.a);
    const rb = reponseLue(id, P.b);
    if (!ra && !rb) return '';
    const rep = (p, r) => (r ? '<span class="rap-preuve-rep">' + pastille(p) + nomH(p) + '<span class="rap-deux-points">' + dp + '</span><em>' + tl(r) + '</em></span>' : '');
    return '<li class="rap-preuve"><p class="rap-preuve-q">' + tl(court(id)) + '</p><p class="rap-preuve-reps">' + rep(P.a, ra) + rep(P.b, rb) + '</p></li>';
  }
  // Les cercles qui reprennent un axe des profils ou un domaine.
  const ALERTES_AXE = { ensemble: ['espace'], familles: ['familles', 'defendre'], argent: ['argent', 'argentTabou'], nouveaute: ['rythmes'], disputes: ['poursuite', 'monteeVite', 'silence'] };
  const ALERTES_DOMAINE = { quotidien: ['charge', 'chacunPlus'], temps: ['espace', 'rythmes', 'appels'], entourage: ['familles', 'defendre'], argent: ['argent', 'argentTabou'], disputes: ['poursuite', 'monteeVite', 'silence', 'reparation'], intimite: ['desir'], meteo: ['avenir', 'deuxVitesses', 'difficile', 'appels'] };
  const alerteDe = (ids) => (L ? ids.map((id) => L.alertes.find((a) => a.id === id)).filter(Boolean)[0] || null : null);

  // Un axe des profils : son nom, ses deux côtés, la place de chacun, et ce
  // que dit la distance entre les deux.
  function axe(x) {
    const t = 'profils.axe.' + x.id + '.';
    const pa = pct(x.a * 100);
    const pb = x.b === null ? null : pct(x.b * 100);
    let points;
    if (pb !== null && Math.abs(pa - pb) < 4) {
      points = '<span class="rap-axe-point rap-axe-point--deux rap-axe-point--' + P.a.couleur + '-' + P.b.couleur + '" style="left:' + Math.round((pa + pb) / 2) + '%"></span>';
    } else {
      points = '<span class="rap-axe-point rap-axe-point--' + P.a.couleur + '" style="left:' + pa + '%"></span>'
        + (pb === null ? '' : '<span class="rap-axe-point rap-axe-point--' + P.b.couleur + '" style="left:' + pb + '%"></span>');
    }
    const lien = pb === null ? '' : '<span class="rap-axe-lien" style="left:' + Math.min(pa, pb) + '%;width:' + Math.abs(pa - pb) + '%"></span>';
    let texte = '';
    if (x.cas && x.cas !== 'seul') {
      const vars = x.droite ? { droite: P[x.droite].nom, gauche: P[x.droite === 'a' ? 'b' : 'a'].nom } : {};
      texte = ta(t + x.cas, vars);
      const al = x.cas === 'loin' || x.cas === 'nuance' ? alerteDe(ALERTES_AXE[x.id] || []) : null;
      if (al) texte += ' ' + ta('profils.renvoi', { n: numeroDe('dynamiques'), titre: titreBrut(al) });
    }
    return '<div class="rap-axe rap-axe--' + (x.cas || 'seul') + '"><p class="rap-axe-titre">' + ta(t + 'titre') + '</p>'
      + '<div class="rap-axe-ligne"><p class="rap-axe-pole">' + ta(t + 'gauche') + '</p>'
      + '<div class="rap-axe-piste" aria-hidden="true">' + lien + points + '</div>'
      + '<p class="rap-axe-pole rap-axe-pole--droite">' + ta(t + 'droite') + '</p></div>'
      + (texte ? '<p class="rap-axe-texte">' + texte + '</p>' : '') + '</div>';
  }

  // Ce qui ressort d'un domaine : l'accord le plus solide, la plus grande
  // différence, et le cercle qui en parle.
  function blocRessort(x, accords, diffs) {
    if (!L) return '';
    const lignes = [];
    const fort = accords.slice().sort((u, v) => v.poids - u.poids || rangQ(u.id) - rangQ(v.id))[0];
    if (fort) lignes.push(['accord', ta('domaine.accord'), '<strong>' + tl(court(fort.id)) + '</strong><span class="rap-deux-points">' + dp + '</span><em>' + tl(reponseCommune(fort.id)) + '</em>']);
    const diff = diffs[0];
    if (diff) {
      const rep = (p) => '<span class="rap-ressort-rep">' + pastille(p) + nomH(p) + '<span class="rap-deux-points">' + dp + '</span><em>' + tl(reponseLue(diff.id, p)) + '</em></span>';
      lignes.push(['ecart', ta('domaine.ecart'), '<strong>' + tl(court(diff.id)) + '</strong><span class="rap-ressort-reps">' + rep(P.a) + rep(P.b) + '</span>']);
    }
    const al = alerteDe(ALERTES_DOMAINE[x.id] || []);
    if (al) lignes.push(['lien', ta('domaine.lien'), ta('domaine.lienTexte', { n: numeroDe('dynamiques'), titre: titreBrut(al) })]);
    if (!lignes.length) return '';
    return '<div class="rap-ressort"><p class="rap-ressort-titre">' + ta('domaine.ressort') + '</p>'
      + lignes.map(([c, lib, html]) => '<div class="rap-ressort-ligne rap-ressort-ligne--' + c + '"><p class="rap-ressort-lib">' + lib + '</p><p class="rap-ressort-val">' + html + '</p></div>').join('')
      + '</div>';
  }

  // Pour ouvrir une conversation : qui commence, et les deux réponses à
  // expliquer. Le premier change d'une conversation à l'autre.
  function ouvrirConv(item, i) {
    if (!L || solo) return '';
    const premier = i % 2 === 0 ? P.a : P.b;
    const second = premier.autre;
    return '<div class="rap-ouvrir"><p class="rap-dyn-lib">' + ta('conversations.ouvrir') + '</p><p>'
      + ta('conversations.ouvrirTexte', { premier: premier.nom, second: second.nom, repPremier: reponseLue(item.id, premier), repSecond: reponseLue(item.id, second) })
      + '</p></div>';
  }
  // La nature d'un sujet décisif : sans juste milieu, ou qui se négocie.
  const natureSujet = (item) => (L && item.decisif && item.cat !== 'accord'
    ? '<p class="rap-nature">' + ta(C.SANS_MILIEU.includes(item.id) ? 'nature.sansMilieu' : 'nature.negocie') + '</p>' : '');

  // La répartition des « qui s'en occupe », vue par chacun (à deux).
  function repartition(quis) {
    if (!L || solo || !quis.length) return '';
    const selonA = (i) => (i.a < 2 ? 'a' : i.a > 2 ? 'b' : 'egal');
    const selonB = (i) => (i.b < 2 ? 'b' : i.b > 2 ? 'a' : 'egal');
    const compte = (selon) => { const c = { a: 0, b: 0, egal: 0 }; quis.forEach((i) => { c[selon(i)]++; }); return c; };
    const cA = compte(selonA);
    const cB = compte(selonB);
    const meme = quis.filter((i) => selonA(i) === selonB(i)).length;
    const chacun = quis.filter((i) => i.chacunPlus).length;
    const n = (v) => '<p class="rap-repart-n">' + v + '</p>';
    return '<div class="rap-repart"><p class="rap-encadre-titre">' + ta('roles.titre') + '</p>'
      + '<div class="rap-repart-grille"><p class="rap-repart-coin"></p>'
      + '<p class="rap-repart-col">' + ta('roles.plutot', { nom: P.a.nom }) + '</p><p class="rap-repart-col">' + ta('roles.egal') + '</p><p class="rap-repart-col">' + ta('roles.plutot', { nom: P.b.nom }) + '</p>'
      + '<p class="rap-repart-lig">' + pastille(P.a) + ta('roles.selon', { nom: P.a.nom }) + '</p>' + n(cA.a) + n(cA.egal) + n(cA.b)
      + '<p class="rap-repart-lig">' + pastille(P.b) + ta('roles.selon', { nom: P.b.nom }) + '</p>' + n(cB.a) + n(cB.egal) + n(cB.b)
      + '</div><p class="rap-aide">' + ta('roles.meme', { n: meme, total: quis.length }) + (chacun ? ' ' + ta('roles.chacunPlus', { n: chacun }) : '') + '</p></div>';
  }

  // ── Couverture ──

  const taille = tailleCouverture(P.a.nom, solo ? '' : P.b.nom);
  // La couverture (version adulte, 30 novembre 2026) : la nuit de la charte,
  // la marque en haut, les prénoms en grand dans un romain à empattements,
  // la date et les chiffres, puis une grande lune au trait d'or et les deux
  // personnages, petits, debout sur l'horizon (seul(e), l'autre tel qu'on
  // l'imagine, plus pâle). Jamais de cœurs dans les yeux.
  // Sans les yeux heureux d'un couple qui va bien, ils se regardent : le
  // regard tourné vers l'autre dit le lien sans rien fêter.
  const poseCouv = tendre ? 'mignon' : 'repos';
  const versB = { regard: [3, 0] };
  const versA = { regard: [-3, 0] };
  const persosCouv = solo
    ? personnage(o, P.a.perso, 'repos', versB) + personnage(o, P.b.perso, 'repos', { imagine: true, regard: [-3, 0] })
    : personnage(o, P.a.perso, poseCouv, tendre ? null : versB) + personnage(o, P.b.perso, poseCouv, tendre ? null : versA);
  const couverture = '<section class="rap-couv" data-chap="couverture">'
    + '<div class="rap-couv-haut"><p class="rap-couv-marque"><img class="rap-couv-logo" src="' + esc(logo) + '" alt="" width="42" height="42"><span>Quiz Couple</span></p>'
    + '<p class="rap-couv-sur">' + tx('rapport.surtitre') + '</p></div>'
    + '<div class="rap-couv-corps">'
    + '<p class="rap-couv-de">' + tx('rapport.couverture.de') + '</p>'
    + '<h1 class="rap-couv-noms rap-couv-noms--' + taille + '"><span class="rap-couv-nom">' + esc(P.a.nom) + '</span>'
    + (solo ? '' : '<span class="rap-couv-nom"><span class="rap-couv-et">' + tx('rapport.couverture.et') + '</span> ' + esc(P.b.nom) + '</span>') + '</h1>'
    + (solo ? '<p class="rap-couv-solo">' + tx('rapport.solo.couverture.solo', { nom: P.b.nom }) + '</p>' : '')
    + '<p class="rap-couv-date">' + tx('rapport.couverture.date', { date: dateLongue(d.finiLe, lang) }) + '</p>'
    + '<p class="rap-couv-chiffres">' + tx('rapport.couverture.chiffres', { domaines: domainesNotes.length + 1, questions: nombreFormate(nbQuestions, lang) }) + '</p>'
    + '</div>'
    + '<div class="rap-couv-scene" aria-hidden="true">' + decorNuit('rap-couv')
    + (persosCouv ? '<div class="rap-couv-persos">' + persosCouv + '</div>' : '') + '</div>'
    + '<div class="rap-couv-pied"><p class="rap-couv-conf">' + tx('rapport.couverture.confidentiel') + '</p></div>'
    + '</section>';

  // ── Comment lire ──

  // La lettre n'est écrite qu'à deux : seul(e), ce que l'autre répondrait
  // n'est qu'imaginé.
  const chapitresListe = L
    ? [...(solo ? [] : ['lecture']), 'synthese', 'carte', 'profils', 'dynamiques', 'conversations', 'bloquants', ...(solo ? ['ombre'] : []), 'climat', 'signaux', 'roles', 'domaines', 'fin', 'plan', 'suite']
    : ['synthese', 'carte', 'conversations', 'bloquants', ...(solo ? ['ombre'] : []), 'climat', 'signaux', 'roles', 'domaines', 'fin', 'suite'];
  const numeroDe = (cle) => chapitresListe.indexOf(cle) + 1;
  const lire = '<section class="rap-chap rap-teinte--rose rap-chap--lire" data-chap="lire"><div class="rap-chap-corps">'
    + '<div class="rap-chap-tete"><div><p class="rap-lire-sur">Quiz Couple</p><h2 class="rap-chap-titre">' + tx('rapport.lire.titre') + '</h2></div>'
    + illustration('boussole', 'rap-lire-ill') + '</div>'
    + '<div class="rap-texte"><p>' + tx('rapport.lire.p1', { a: P.a.nom, b: P.b.nom }) + '</p><p>' + tx('rapport.lire.p2') + '</p><p>' + tx('rapport.lire.p3') + '</p></div>'
    + '<div class="rap-deux-cols">'
    + '<div class="rap-encadre"><p class="rap-encadre-titre">' + tx('rapport.lire.reperes') + '</p>'
    + legendeDuo
    + '<ul class="rap-reperes">'
    + ['accord', 'proche', 'ecart'].map((c) => '<li><span class="rap-tag rap-tag--' + c + '">' + tx('rapport.cat.' + c) + '</span><span>' + tx('rapport.lire.' + c) + '</span></li>').join('')
    + '<li><span class="rap-tag rap-tag--nn">' + tx('rapport.lire.nnTag') + '</span><span>' + tx('rapport.lire.nn') + '</span></li>'
    + '<li><span class="rap-tag rap-tag--poids">' + tx('rapport.poidsFort') + '</span><span>' + tx('rapport.lire.poids') + '</span></li>'
    + (solo ? '<li><span class="rap-tag rap-tag--inconnu">' + tx('rapport.solo.inconnuTag') + '</span><span>' + tx('rapport.solo.inconnuLire') + '</span></li>' : '')
    + '</ul></div>'
    + '<div class="rap-encadre"><p class="rap-encadre-titre">' + tx('rapport.lire.sommaire') + '</p><ol class="rap-sommaire">'
    + chapitresListe.map((c, i) => '<li class="rap-teinte--' + (TEINTES[c] || 'nuit') + '"><span class="rap-sommaire-num">' + String(i + 1).padStart(2, '0') + '</span><span class="rap-sommaire-titre">' + tx('rapport.chapitres.' + c) + '</span></li>').join('')
    + '</ol></div></div></div></section>';

  // ── 1. Synthèse ──

  const verdict = analyse.bandeGlobal || 'creuser';
  const temps = analyse.bandeMeteo || 'variable';
  const tuile = (cle, n) => '<div class="rap-tuile rap-tuile--' + cle + '"><p class="rap-tuile-n">' + n + '</p><p class="rap-tuile-lib">' + tx('rapport.synthese.tuiles.' + cle) + '</p></div>';
  const listeDomaines = (ids) => '<ul class="rap-liste-dom">' + ids.map((id) => {
    const x = domaineParId[id];
    return '<li><span class="rap-liste-dom-nom">' + tl(titreDomaine(id)) + '</span><span class="rap-liste-dom-val">' + x.score + pcSuffixe + '</span></li>';
  }).join('') + '</ul>';
  const rassemble = analyse.rassemble.length
    ? '<div class="rap-bloc"><h3 class="rap-h3">' + tx('rapport.synthese.rassemble') + '</h3><p class="rap-aide">' + tx('rapport.synthese.rassembleIntro') + '</p>'
      + '<div class="rap-accords">' + analyse.rassemble.map((id) => caseAccord(parId[id])).join('') + '</div></div>'
    : '';
  const synthese = chapitre('synthese', numeroDe('synthese'),
    '<div class="rap-anneaux">'
    + '<div class="rap-score">' + (analyse.global === null ? '' : anneau(analyse.global, 'align', brut('rapport.synthese.alignement')))
    + '<div class="rap-score-texte"><p class="rap-score-lib">' + tx('rapport.synthese.alignement') + '</p>'
    + '<p class="rap-score-titre">' + tx('rapport.verdicts.' + verdict + '.titre') + '</p>'
    + '<p class="rap-score-desc">' + tx('rapport.verdicts.' + verdict + '.texte') + '</p>'
    + '<p class="rap-aide">' + tx('rapport.synthese.alignementAide') + '</p></div></div>'
    + '<div class="rap-score">' + (analyse.meteo === null ? '' : anneau(analyse.meteo, 'climat', brut('rapport.synthese.climat')))
    + '<div class="rap-score-texte"><p class="rap-score-lib">' + tx('rapport.synthese.climat') + '</p>'
    + '<p class="rap-score-titre">' + tx('rapport.meteos.' + temps + '.titre') + '</p>'
    + '<p class="rap-score-desc">' + tx('rapport.meteos.' + temps + '.texte') + '</p>'
    + (analyse.meteoA !== null ? '<ul class="rap-climats">'
      + '<li>' + pastille(P.a) + '<span>' + nomH(P.a) + '<span class="rap-climat-n">' + analyse.meteoA + pcSuffixe + '</span></span></li>'
      // En solo, sans question d'état imaginée, pas de climat prêté à l'autre.
      + (analyse.meteoB === null ? '' : '<li>' + pastille(P.b) + '<span>' + nomH(P.b) + '<span class="rap-climat-n">' + analyse.meteoB + pcSuffixe + '</span></span></li>') + '</ul>' : '')
    + '<p class="rap-aide">' + tx('rapport.synthese.climatAide') + '</p></div></div>'
    + '</div>'
    + '<div class="rap-tuiles">' + tuile('accords', analyse.compte.accords) + tuile('proches', analyse.compte.proches)
    + tuile('ecarts', analyse.compte.ecarts) + tuile('bloquants', analyse.compte.bloquants)
    + (solo ? tuile('inconnus', analyse.compte.inconnus) : tuile('vigilance', analyse.compte.vigilance)) + '</div>'
    // Ce qui vous rassemble vient avant la fleur : dans le PDF, la fleur et
    // ses deux listes forment un bloc insécable d'une demi-page qui, placé
    // juste après les chiffres, laissait la première page à moitié vide.
    + rassemble
    // La fleur des domaines, puis les domaines les plus et les moins proches
    // (version adulte : elle remplace le radar ; l'écran « rapport prêt »
    // garde le radar, qu'il dessine avec radar()).
    + '<div class="rap-bloc rap-bloc--fleur"><h3 class="rap-h3">' + tx('rapport.synthese.radar') + '</h3><p class="rap-aide">' + tx('rapport.synthese.fleurAide') + '</p>'
    + fleur(domainesNotes, brefDomaine, brut('rapport.synthese.radar'), pcSuffixe)
    + '<p class="rap-fleur-cles">' + ['fort', 'moyen', 'faible'].map((b) => '<span class="rap-fleur-cle rap-fleur-cle--' + b + '">' + tx('rapport.carte.bandes.' + b) + '</span>').join('') + '</p>'
    + '<div class="rap-deux-cols rap-deux-cols--haut">'
    + '<div class="rap-encadre rap-encadre--accord"><p class="rap-encadre-titre">' + tx('rapport.synthese.forts') + '</p>' + listeDomaines(analyse.forces) + '</div>'
    + '<div class="rap-encadre rap-encadre--ecart"><p class="rap-encadre-titre">' + tx('rapport.synthese.faibles') + '</p>' + listeDomaines(analyse.chantiers) + '</div>'
    + '</div></div>',
    tx('rapport.synthese.intro'));

  // ── 2. Carte des domaines ──

  // Du domaine le plus accordé au plus discuté, comme l'annonce l'ouverture
  // du chapitre ; les barres suivaient l'ordre des domaines jusqu'au
  // 23 octobre 2026. À score égal, l'ordre des domaines.
  const rangDomaine = (id) => C.DOMAINES.findIndex((dom) => dom.id === id);
  const domainesTries = domainesNotes.slice().sort((u, v) => v.score - u.score || rangDomaine(u.id) - rangDomaine(v.id));
  const barres = domainesTries.map((x) => '<div class="rap-barre rap-barre--' + x.bande + '">'
    + '<div class="rap-barre-tete"><p class="rap-barre-nom">' + tl(titreDomaine(x.id)) + '</p>'
    + '<p class="rap-barre-val"><span class="rap-barre-bande">' + tx('rapport.carte.bandes.' + x.bande) + '</span><strong>' + x.score + pcSuffixe + '</strong></p></div>'
    + '<div class="rap-barre-piste"><span class="rap-barre-plein" style="width:' + x.score + '%"></span></div>'
    + '<div class="rap-barre-pied">' + barreEmpilee(x.accords, x.proches, x.ecarts)
    + '<p class="rap-barre-compte"><span class="rap-compte rap-compte--accord">' + x.accords + '</span><span class="rap-compte rap-compte--proche">' + x.proches + '</span><span class="rap-compte rap-compte--ecart">' + x.ecarts + '</span>'
    + (solo && x.inconnus ? '<span class="rap-compte rap-compte--inconnu">' + x.inconnus + '</span>' : '') + '</p></div>'
    + '</div>').join('');
  const carte = chapitre('carte', numeroDe('carte'),
    legendeComptes + '<div class="rap-barres">' + barres + '</div>',
    tx('rapport.carte.intro'));

  // ── 3. Les quatre prochaines conversations ──

  const conversations = chapitre('conversations', numeroDe('conversations'),
    analyse.conversations.length
      ? (L && !solo ? '<p class="rap-note rap-note--methode">' + ta('conversations.methode') + '</p>' : '')
        + analyse.conversations.map((id, i) => carteEcart(parId[id], { sur: tx('rapport.conversations.titre', { n: i + 1 }), droite: tl(titreDomaine(parId[id].domaine)), numero: i + 1, ouvrir: ouvrirConv(parId[id], i) })).join('')
      : '<p class="rap-vide">' + tx('rapport.conversations.aucune') + '</p>',
    tx('rapport.conversations.intro'));

  // ── 4. Points bloquants et non négociables ──

  const listeNn = (p) => {
    const ids = analyse.nonNegociables[p.cle];
    return '<div class="rap-encadre"><p class="rap-encadre-titre">' + pastille(p) + nomH(p) + '</p>'
      + (ids.length ? '<ul class="rap-puces">' + ids.map((id) => '<li><strong>' + tl(court(id)) + '</strong><br>' + tl(reponseLue(id, p)) + '</li>').join('') + '</ul>'
        : '<p class="rap-vide">' + tx('rapport.bloquants.nnAucun') + '</p>')
      + '</div>';
  };
  const bloquants = chapitre('bloquants', numeroDe('bloquants'),
    (analyse.bloquants.length ? analyse.bloquants.map((id) => carteEcart(parId[id], { droite: tl(titreDomaine(parId[id].domaine)) })).join('')
      : '<p class="rap-vide">' + tx('rapport.bloquants.aucun') + '</p>')
    + '<div class="rap-bloc rap-bloc--insecable"><h3 class="rap-h3">' + tx('rapport.bloquants.nnTitre') + '</h3><p class="rap-aide">' + tx('rapport.bloquants.nnIntro') + '</p>'
    + (solo ? listeNn(P.a) : '<div class="rap-deux-cols">' + listeNn(P.a) + listeNn(P.b) + '</div>') + '</div>',
    tx('rapport.bloquants.intro'));

  // ── Solo : les zones d'ombre ──

  let ombre = '';
  if (solo) {
    const parDomaine = C.DOMAINES.map((dom) => ({ id: dom.id, ids: analyse.inconnus.filter((i) => i.domaine === dom.id).map((i) => i.id) })).filter((x) => x.ids.length);
    const bandeO = analyse.bandeOmbre || 'peu';
    ombre = chapitre('ombre', numeroDe('ombre'),
      '<div class="rap-score rap-score--ombre">' + anneau(analyse.ombre || 0, 'ombre', brut('rapport.ombre.part'))
      + '<div class="rap-score-texte"><p class="rap-score-lib">' + tx('rapport.ombre.part') + '</p>'
      + '<p class="rap-score-titre">' + tx('rapport.ombre.bandes.' + bandeO + '.titre') + '</p>'
      + '<p class="rap-score-desc">' + tx('rapport.ombre.bandes.' + bandeO + '.texte', { n: analyse.compte.inconnus, nom: P.b.nom }) + '</p></div></div>'
      + (parDomaine.length
        ? teteEtCartes('<h3 class="rap-h3 rap-h3--espace">' + tx('rapport.ombre.listeTitre') + '</h3><p class="rap-aide">' + tx('rapport.ombre.listeAide', { nom: P.b.nom }) + '</p>',
          parDomaine.map((x) => '<div class="rap-ombre-dom"><p class="rap-h4">' + tl(titreDomaine(x.id)) + '</p><ul class="rap-puces rap-puces--inconnu">'
            + x.ids.map((id) => {
              const inc = analyse.inconnus.filter((i) => i.id === id)[0];
              return '<li><strong>' + tl(court(id)) + '</strong>'
                + (inc && inc.poids === 3 ? ' <span class="rap-tag rap-tag--poids">' + tx('rapport.poidsFort') + '</span>' : '')
                + '<br><span class="rap-puce-rep">' + tl(enonce(id)) + '</span></li>';
            }).join('') + '</ul></div>'))
        : '<p class="rap-vide">' + tx('rapport.ombre.aucune', { nom: P.b.nom }) + '</p>'),
      tx('rapport.ombre.intro', { nom: P.b.nom }));
  }

  // ── 5. Le climat ──

  function carteEtat(e) {
    const t = textQ(e.id);
    const n = (t.o || []).length || 4;
    const drapeaux = [];
    if (e.ecart) drapeaux.push('<span class="rap-tag rap-tag--ecart">' + tx('rapport.climat.ecart') + '</span>');
    else if (e.attentionA || e.attentionB) drapeaux.push('<span class="rap-tag rap-tag--proche">' + tx('rapport.climat.attention') + '</span>');
    const etatCls = e.ecart ? 'ecart' : (e.attentionA || e.attentionB) ? 'attention' : 'ok';
    return '<article class="rap-etat rap-etat--' + etatCls + '">'
      + '<div class="rap-etat-tete"><h3 class="rap-etat-titre">' + tl(court(e.id)) + '</h3>'
      + (drapeaux.length ? '<p class="rap-tags">' + drapeaux.join('') + '</p>' : '') + '</div>'
      + echelle(n, e.a, e.b, null, 'bien')
      + lignesReponses(e.id)
      + ((e.attentionA || e.attentionB || e.ecart) ? guide(e.id, true) : '')
      + '</article>';
  }
  // Les haltères du climat : pour chaque domaine qui a des questions d'état,
  // le bien-être de chacun sur une même ligne.
  const domainesClimat = analyse.domaines.filter((x) => x.climatA !== null);
  const halteres = domainesClimat.length
    ? '<div class="rap-bloc rap-bloc--halteres"><h3 class="rap-h3">' + tx('rapport.climat.parDomaine') + '</h3><p class="rap-aide">' + tx('rapport.climat.parDomaineAide') + '</p>'
      + legendeDuo
      + '<div class="rap-halteres">' + domainesClimat.map((x) => {
        // En solo, sans question d'état imaginée dans le domaine, le point
        // de l'autre manque : celui de A reste seul sur la ligne.
        const a = pct(x.climatA);
        const b = x.climatB === null ? null : pct(x.climatB);
        const lo = b === null ? a : Math.min(a, b);
        const hi = b === null ? a : Math.max(a, b);
        return '<div class="rap-haltere">'
          + '<p class="rap-haltere-nom">' + tl(x.meteo ? brut('rapport.chapitres.climat') : titreDomaine(x.id)) + '</p>'
          + '<div class="rap-haltere-piste" aria-hidden="true"><span class="rap-haltere-lien" style="left:' + lo + '%;width:' + (hi - lo) + '%"></span>'
          + '<span class="rap-haltere-point rap-haltere-point--' + P.a.couleur + '" style="left:' + a + '%"></span>'
          + (b === null ? '' : '<span class="rap-haltere-point rap-haltere-point--' + P.b.couleur + '" style="left:' + b + '%"></span>') + '</div>'
          + '<p class="rap-haltere-val"><span class="rap-haltere-n"><span class="rap-pastille rap-pastille--' + P.a.couleur + '"></span>' + a + pcSuffixe + '</span>'
          + (b === null ? '' : '<span class="rap-haltere-n"><span class="rap-pastille rap-pastille--' + P.b.couleur + '"></span>' + b + pcSuffixe + '</span>') + '</p>'
          + '</div>';
      }).join('') + '</div></div>'
    : '';
  // Les cartes d'état : celles qui appellent un guide (écart, ou l'un des
  // deux qui ne va pas bien) d'abord, en pleine largeur, les écarts en tête
  // (« Vous ne le vivez pas pareil » avant « À surveiller ») ; les autres,
  // plus basses, par deux. Le titre qui les annonce reste avec la première
  // rangée (teteEtCartes).
  function cartesEtats(etats, tete) {
    const aGuide = (e) => !!(e.ecart || e.attentionA || e.attentionB);
    const fortes = etats.filter(aGuide).sort((u, v) => (v.ecart ? 1 : 0) - (u.ecart ? 1 : 0));
    const simples = etats.filter((e) => !aGuide(e));
    const groupes = [];
    if (fortes.length) groupes.push({ classe: 'rap-etats', cartes: fortes.map(carteEtat), parRang: 1 });
    if (simples.length) groupes.push({ classe: 'rap-etats' + (simples.length > 1 ? ' rap-etats--deux' : ''), cartes: simples.map(carteEtat), parRang: simples.length > 1 ? 2 : 1 });
    if (!groupes.length) return tete || '';
    return teteEtCartes(tete || '', groupes[0].cartes, groupes[0].classe, groupes[0].parRang)
      + groupes.slice(1).map((g) => '<div class="' + g.classe + '">' + g.cartes.join('') + '</div>').join('');
  }
  const etatsMeteo = analyse.etats.filter((e) => e.domaine === 'meteo');
  const climat = chapitre('climat', numeroDe('climat'),
    halteres
    + cartesEtats(etatsMeteo, '<h3 class="rap-h3 rap-h3--espace">' + tx('rapport.climat.questions') + '</h3>'
      + legendeDuo + '<p class="rap-aide">' + tx('rapport.climat.sens') + '</p>'),
    tx('rapport.climat.intro'));

  // ── 6. Les signaux de vigilance ──

  function etatSignal(s) {
    const reparation = s.signal === 'reparation';
    if (reparation) return (s.a <= 1 && (s.b === null || s.b <= 1)) ? 'reparationBien' : 'reparationAttention';
    return s.alerte ? 'alerte' : s.attention ? 'attention' : 'rare';
  }
  const classeSignal = { rare: 'accord', reparationBien: 'accord', attention: 'proche', reparationAttention: 'proche', alerte: 'ecart' };
  function carteSignal(s) {
    const t = textQ(s.id);
    const etat = etatSignal(s);
    const classe = classeSignal[etat];
    return '<article class="rap-signal rap-signal--' + classe + '">'
      + '<div class="rap-etat-tete"><h3 class="rap-etat-titre">' + tl(court(s.id)) + '</h3>'
      + '<p class="rap-tags"><span class="rap-tag rap-tag--' + classe + '">' + tx('rapport.signaux.' + etat) + '</span></p></div>'
      + echelle((t.o || []).length || 4, s.a, s.b, (t.o || []).map((x) => C.accorder(x, null)), 'bien')
      + guide(s.id, etat !== 'rare' && etat !== 'reparationBien')
      + '</article>';
  }
  const tableauSignaux = analyse.signaux.length
    ? '<div class="rap-signaux-vue">' + analyse.signaux.map((s) => {
      const etat = etatSignal(s);
      return '<div class="rap-signal-tuile rap-signal-tuile--' + classeSignal[etat] + '"><p class="rap-signal-tuile-nom">' + tl(court(s.id)) + '</p>'
        + '<p class="rap-signal-tuile-etat">' + tx('rapport.signaux.' + etat) + '</p></div>';
    }).join('') + '</div>'
    : '';
  const signaux = chapitre('signaux', numeroDe('signaux'),
    tableauSignaux + teteEtCartes(legendeDuo, analyse.signaux.map(carteSignal))
    + '<p class="rap-note">' + tx('rapport.signaux.fin') + '</p>',
    tx('rapport.signaux.intro'));

  // ── 7. Qui fait quoi ──

  const quis = analyse.items.filter((i) => i.type === 'qui');
  function ligneRole(item) {
    const posA = item.a;
    const posB = 4 - item.b;
    let note;
    if (item.chacunPlus) note = '<span class="rap-tag rap-tag--chacun">' + tx('rapport.roles.chacunPlus') + '</span>';
    else if (item.cat === 'accord') note = '<span class="rap-tag rap-tag--accord">' + tx('rapport.roles.accord') + '</span>';
    else note = '<span class="rap-tag rap-tag--' + item.cat + '">' + tx('rapport.cat.' + item.cat) + '</span>';
    return '<article class="rap-role rap-role--' + (item.chacunPlus ? 'chacun' : item.cat) + '">'
      + '<div class="rap-etat-tete"><h3 class="rap-etat-titre">' + tl(court(item.id)) + '</h3><p class="rap-tags">' + note + '</p></div>'
      + echelle(5, posA, posB, null, 'roles')
      + lignesReponses(item.id)
      + '</article>';
  }
  // Seul(e), « qui s'en occupe » sans ce que l'autre répondrait (25 octobre
  // 2026) : le repère de A seul, sans étiquette, après les sujets comparés.
  const quisSeules = solo ? analyse.seules.filter((i) => i.type === 'qui') : [];
  function ligneRoleSeule(item) {
    return '<article class="rap-role">'
      + '<div class="rap-etat-tete"><h3 class="rap-etat-titre">' + tl(court(item.id)) + '</h3></div>'
      + echelle(5, item.a, null, null, 'roles')
      + lignesReponses(item.id)
      + '</article>';
  }
  const nbRoles = quis.length + quisSeules.length;
  const roles = chapitre('roles', numeroDe('roles'),
    (nbRoles
      ? repartition(quis)
        + teteEtCartes('<div class="rap-role-axe"><p class="rap-role-bout">' + pastille(P.a) + tx('rapport.roles.surtout', { nom: P.a.nom }) + '</p>'
          + '<p class="rap-role-bout rap-role-bout--droite">' + tx('rapport.roles.surtout', { nom: P.b.nom }) + pastille(P.b) + '</p></div>',
        // Dans le PDF, trois sujets par rangée : à deux par rangée, le
        // septième passait seul sur une page.
        quis.map(ligneRole).concat(quisSeules.map(ligneRoleSeule)), 'rap-etats rap-etats--roles' + (nbRoles > 1 ? ' rap-etats--deux' : ''),
        nbRoles > 1 ? (format === 'pdf' ? 3 : 2) : 1)
      : '<p class="rap-vide">' + tx('rapport.roles.aucun') + '</p>'),
    tx('rapport.roles.intro', { a: P.a.nom, b: P.b.nom }));

  // ── 8. Domaine par domaine ──

  const domaines = chapitre('domaines', numeroDe('domaines'),
    analyse.domaines.filter((x) => !x.meteo && (x.items.length || x.etats.length || x.inconnus || x.seules.length)).map((x) => {
      const accords = x.items.filter((i) => i.cat === 'accord' && !i.chacunPlus && !i.desequilibre);
      // Les accords sur « qui s'en occupe » où c'est surtout l'un des deux
      // (« Vous êtes d'accord : c'est surtout Camille ») : des accords, avec
      // une question à se poser, donc une carte, posée sous les autres accords.
      // Jusqu'au 23 octobre 2026 ces cartes « Accord » tombaient sous « Vos
      // différences ».
      const accordsPenchent = x.items.filter((i) => i.cat === 'accord' && i.desequilibre)
        .sort((u, v) => v.prio - u.prio);
      const diffs = x.items.filter((i) => i.cat !== 'accord' || i.chacunPlus)
        .sort((u, v) => v.prio - u.prio);
      const texteDom = texteDomaine(x, false);
      const inconnusDom = solo ? analyse.inconnus.filter((i) => i.domaine === x.id) : [];
      const etiquetteNn = (i) => ((i.nnA || i.nnB) ? '<span class="rap-tag rap-tag--nn">' + tx('rapport.nnDe', { nom: i.nnA && i.nnB ? P.a.nom + (lang === 'ja' ? 'さんと' : ' & ') + P.b.nom : (i.nnA ? P.a.nom : P.b.nom) }) + '</span>' : '');
      const casesAccord = accords.length
        ? '<div class="rap-accords">' + accords.map((i) => caseAccord(i, 'accord', etiquetteNn(i))).join('') + '</div>'
        : (accordsPenchent.length ? '' : '<p class="rap-vide">' + tx('rapport.domaines.accordsAucun') + '</p>');
      const cartesPenchent = accordsPenchent.map((i) => carteEcart(i, { mode: 'court' })).join('');
      // Jusqu'à six accords (trois rangées), ils restent dans le bloc
      // insécable de l'en-tête ; au-delà, la grille peut se couper entre
      // deux rangées, et le bloc insécable reste court.
      const accordsDansTete = accords.length <= 6;
      return '<div class="rap-dom">'
        + '<div class="rap-dom-tete">'
        // L'en-tête d'un domaine (version adulte) : son illustration au
        // trait, son nom, sa bande, et à droite son score en grand avec la
        // barre de ses accords, réponses proches et écarts.
        + '<div class="rap-dom-bandeau rap-dom-bandeau--' + (x.bande || 'neutre') + '">'
        + illustration(ILLUSTRATION_DOMAINE[x.id], 'rap-dom-ill')
        + '<div class="rap-dom-bandeau-texte"><p class="rap-dom-sur">' + tx('rapport.domaines.domaine') + '</p><h3 class="rap-dom-titre">' + tl(titreDomaine(x.id)) + '</h3>'
        + (x.score !== null ? '<p class="rap-dom-bande"><span class="rap-tag rap-tag--' + x.bande + '">' + tx('rapport.carte.bandes.' + x.bande) + '</span></p>' : '')
        + '</div>'
        + '<div class="rap-dom-pile">' + (x.score !== null ? '<p class="rap-dom-n">' + x.score + '<span>' + pcSuffixe + '</span></p>' : '')
        + barreEmpilee(x.accords, x.proches, x.ecarts)
        + '<p class="rap-barre-compte"><span class="rap-compte rap-compte--accord">' + x.accords + '</span><span class="rap-compte rap-compte--proche">' + x.proches + '</span><span class="rap-compte rap-compte--ecart">' + x.ecarts + '</span></p></div>'
        + '</div>'
        + (texteDom ? '<p class="rap-dom-texte">' + texteDom + '</p>' : '')
        + blocRessort(x, accords, diffs)
        + '<p class="rap-h4 rap-h4--accord">' + tx('rapport.domaines.accords') + '</p>'
        + (accordsDansTete ? casesAccord : '')
        + '</div>'
        + (accordsDansTete ? '' : casesAccord)
        + cartesPenchent
        + '<p class="rap-h4 rap-h4--diff">' + tx('rapport.domaines.differences') + '</p>'
        + (diffs.length ? diffs.map((i) => {
          const conv = analyse.conversations.indexOf(i.id);
          if (conv >= 0) return carteEcart(i, { mode: 'renvoi', renvoi: tx('rapport.domaines.voirConversation', { n: conv + 1 }) });
          if (analyse.bloquants.includes(i.id)) return carteEcart(i, { mode: 'renvoi', renvoi: tx('rapport.domaines.voirBloquants') });
          return carteEcart(i, { mode: i.cat === 'ecart' || i.chacunPlus ? 'complet' : 'court' });
        }).join('') : '<p class="rap-vide">' + tx('rapport.domaines.differencesAucune') + '</p>')
        + (inconnusDom.length
          ? '<p class="rap-h4 rap-h4--inconnu">' + tx('rapport.domaines.inconnus') + '</p><div class="rap-accords">'
            + inconnusDom.map((i) => caseAccord(i, 'inconnu')).join('') + '</div>' : '')
        // Seul(e), les questions où l'autre n'a pas été imaginé(e) (25 octobre
        // 2026) : la réponse de A, sans comparaison.
        + (x.seules.length
          ? '<p class="rap-h4 rap-h4--seule">' + tx('rapport.solo.domaines.seules') + '</p><p class="rap-aide">' + tx('rapport.solo.domaines.seulesAide', { nom: P.b.nom }) + '</p><div class="rap-accords">'
            + x.seules.map((i) => caseAccord(i, 'seule')).join('') + '</div>' : '')
        + (x.etats.filter((e) => !e.signal).length
          ? '<p class="rap-h4 rap-h4--etat">' + tx('rapport.domaines.etats') + '</p>' + cartesEtats(x.etats.filter((e) => !e.signal)) : '')
        + '</div>';
    }).join(''),
    tx('rapport.domaines.intro'));

  // ── 9. Pour finir : la synthèse de fin ──

  const total = analyse.compte.accords + analyse.compte.proches + analyse.compte.ecarts;
  const parts = partsCent([analyse.compte.accords, analyse.compte.proches, analyse.compte.ecarts]);
  const partAccords = parts[0];
  const lignesRepartition = '<ul class="rap-repartition">'
    + [['accord', analyse.compte.accords], ['proche', analyse.compte.proches], ['ecart', analyse.compte.ecarts]].map(([c, n], k) =>
      '<li><span class="rap-compte rap-compte--' + c + '">' + tx('rapport.cat.' + c) + '</span><strong>' + n + '</strong><span class="rap-repartition-part">' + parts[k] + pcSuffixe + '</span></li>').join('')
    + '</ul>';
  // Les accords sur ce qui engage une vie : le socle.
  const socle = analyse.items.filter((i) => i.poids === 3 && i.cat === 'accord').length;
  const lourds = analyse.items.filter((i) => i.poids === 3).length;
  const colonneDomaines = (ids, cle) => '<div class="rap-fin-col rap-fin-col--' + cle + '"><p class="rap-encadre-titre">' + tx('rapport.fin.' + cle) + '</p>'
    + (ids.length ? ids.map((id) => {
      const x = domaineParId[id];
      const texteDom = texteDomaine(x, true);
      return '<div class="rap-fin-dom"><div class="rap-fin-dom-tete"><p class="rap-fin-dom-nom">' + tl(titreDomaine(id)) + '</p><p class="rap-fin-dom-val">' + x.score + pcSuffixe + '</p></div>'
        + '<div class="rap-barre-piste rap-barre-piste--fine"><span class="rap-barre-plein rap-barre-plein--' + x.bande + '" style="width:' + x.score + '%"></span></div>'
        + (texteDom ? '<p class="rap-fin-dom-texte">' + texteDom + '</p>' : '') + '</div>';
    }).join('') : '<p class="rap-vide">' + tx('rapport.fin.aucun') + '</p>') + '</div>';
  // La feuille de route : une conversation par semaine, puis les points
  // bloquants qui n'y sont pas, puis refaire l'évaluation.
  const etapesRoute = [];
  analyse.conversations.forEach((id, i) => etapesRoute.push({ quand: tx('rapport.fin.semaine', { n: i + 1 }), id, sur: tx('rapport.conversations.titre', { n: i + 1 }) }));
  analyse.bloquants.filter((id) => !analyse.conversations.includes(id)).slice(0, 2).forEach((id) => {
    etapesRoute.push({ quand: tx('rapport.fin.semaine', { n: etapesRoute.length + 1 }), id, sur: tx('rapport.statut.bloquant') });
  });
  const feuille = '<ol class="rap-route">'
    + etapesRoute.map((e) => '<li class="rap-route-etape"><span class="rap-route-case" aria-hidden="true"></span>'
      + '<div class="rap-route-corps"><p class="rap-route-quand">' + e.quand + ' · ' + e.sur + '</p><p class="rap-route-sujet">' + tl(court(e.id)) + '</p>'
      + '<p class="rap-route-dom">' + tl(titreDomaine(parId[e.id].domaine)) + '</p></div></li>').join('')
    + (solo && analyse.inconnus.length ? '<li class="rap-route-etape"><span class="rap-route-case" aria-hidden="true"></span><div class="rap-route-corps"><p class="rap-route-quand">' + tx('rapport.fin.ensuite') + '</p><p class="rap-route-sujet">' + tx('rapport.fin.ombreEtape', { n: analyse.compte.inconnus, nom: P.b.nom }) + '</p></div></li>' : '')
    + '<li class="rap-route-etape rap-route-etape--fin"><span class="rap-route-case" aria-hidden="true"></span><div class="rap-route-corps"><p class="rap-route-quand">' + tx('rapport.fin.sixMois') + '</p><p class="rap-route-sujet">' + tx('rapport.fin.refaire') + '</p><p class="rap-route-dom">' + tx('rapport.fin.refaireTexte') + '</p></div></li>'
    + '</ol>';
  const fin = chapitre('fin', numeroDe('fin'),
    '<div class="rap-fin-haut">'
    + '<div class="rap-fin-don">' + anneauRepartition(analyse.compte, brut('rapport.fin.accordsPart'), partAccords)
    + '<div><p class="rap-score-lib">' + tx('rapport.fin.repartition') + '</p>'
    + '<p class="rap-fin-don-texte">' + tx('rapport.fin.accordsTexte', { n: analyse.compte.accords, total, part: partAccords }) + '</p>' + lignesRepartition + '</div></div>'
    + '<div class="rap-fin-socle"><p class="rap-fin-socle-n">' + socle + '<span>/' + lourds + '</span></p><p class="rap-fin-socle-lib">' + tx('rapport.fin.socle') + '</p><p class="rap-aide">' + tx('rapport.fin.socleAide') + '</p></div>'
    + '</div>'
    + '<div class="rap-deux-cols rap-deux-cols--haut">' + colonneDomaines(analyse.forces, 'forces') + colonneDomaines(analyse.chantiers, 'chantiers') + '</div>'
    + (L ? '' : '<div class="rap-bloc"><h3 class="rap-h3">' + tx('rapport.fin.feuille') + '</h3><p class="rap-aide">' + tx('rapport.fin.feuilleIntro') + '</p>' + feuille + '</div>'),
    tx('rapport.fin.intro'));

  // ── 10. Et maintenant ──

  const conseils = brut(chemin('rapport.suite.conseils'));
  // La quatrième de couverture : les deux personnages vus de dos, qui
  // regardent la lune, une phrase pour la suite, la marque, et l'éditeur
  // dans le PDF.
  const persosDos = solo ? personnage(o, P.a.perso, 'dos') : personnage(o, P.a.perso, 'dos') + personnage(o, P.b.perso, 'dos');
  const dos = quatrieme(o, persosDos, logo, brut(chemin('rapport.dos')) ? tx('rapport.dos') : '');
  const suite = chapitre('suite', numeroDe('suite'),
    '<ol class="rap-conseils">' + (Array.isArray(conseils) ? conseils : []).map((c) => '<li>' + tl(remplir2(c, { nom: P.b.nom })) + '</li>').join('') + '</ol>'
    + '<div class="rap-texte"><p>' + tx('rapport.suite.refaire', { nom: P.b.nom }) + '</p></div>'
    + '<div class="rap-encadre rap-encadre--doux"><p>' + tx('rapport.suite.aide') + '</p><p>' + tx('rapport.suite.violence') + '</p></div>',
    tx('rapport.suite.p1'));

  // ── La lecture du couple : les quatre chapitres (version 5) ──

  // 1. Votre bilan en clair : une lettre, à deux seulement. Les accords
  // cités d'abord : ceux qui engagent le plus une vie.
  const ACCORDS_LETTRE = ['enf1', 'enf1b', 'enf2', 'log2', 'val3', 'val3b', 'con2', 'val2', 'log1', 'log3', 'con7', 'log6', 'log5', 'quo7', 'ent6'];
  function chapLecture() {
    const total = analyse.compte.accords + analyse.compte.proches + analyse.compte.ecarts;
    const lourds = analyse.items.filter((i) => i.poids === 3);
    const socle = lourds.filter((i) => i.cat === 'accord').length;
    let p1 = ta('lettre.tableau', { questions: nombreFormate(nbQuestions, lang), total, accords: analyse.compte.accords, proches: analyse.compte.proches });
    if (analyse.bandeGlobal) p1 += ' ' + ta('lettre.bandes.' + analyse.bandeGlobal);
    if (lourds.length) p1 += ' ' + ta(socle === lourds.length ? 'lettre.socleTout' : socle === 0 ? 'lettre.socleAucun' : 'lettre.socle', { lourds: lourds.length, socle });
    let p2 = '';
    const mA = analyse.meteoA;
    const mB = analyse.meteoB;
    if (mA !== null && mB !== null) {
      const paire = pairePct();
      if (mA < 55 && mB < 55) p2 = ta('lettre.climatDifficile', { paire });
      else if (Math.abs(mA - mB) >= 15) {
        const bas = mA < mB ? P.a : P.b;
        p2 = ta('lettre.climatDeux', { paire, bas: bas.nom, haut: bas.autre.nom });
      } else if (mA >= 70 && mB >= 70) p2 = ta('lettre.climatBien', { paire });
      else p2 = ta('lettre.climatMoyen', { paire });
    }
    const forces = L.forces.slice(0, 3);
    const rangLettre = (id) => { const k = ACCORDS_LETTRE.indexOf(id); return k < 0 ? 100 + rangQ(id) : k; };
    const accordsLourds = lourds.filter((i) => i.cat === 'accord').sort((u, v) => rangLettre(u.id) - rangLettre(v.id)).slice(0, 3);
    const domFort = domainesTries[0];
    const domFaible = domainesTries.length > 1 ? domainesTries[domainesTries.length - 1] : null;
    const ligneDom = (cle, x) => '<li>' + ta('lettre.' + cle, { titre: titreDomaine(x.id), score: pctTexte(x.score) }) + '</li>';
    const porte = '<h3 class="rap-lettre-titre rap-lettre-titre--porte">' + ta('lettre.porte') + '</h3>'
      + '<ul class="rap-lettre-liste rap-lettre-liste--porte">'
      + forces.map((f) => '<li><strong>' + titreForce(f) + finTitre + phraseForce(f) + '</li>').join('')
      + (domFort ? ligneDom('domaineFort', domFort) : '') + '</ul>'
      + (accordsLourds.length
        ? '<p class="rap-lettre-sous">' + ta('lettre.accordsLourds') + '</p><ul class="rap-lettre-accords">'
          + accordsLourds.map((i) => '<li><strong>' + tl(court(i.id)) + '</strong><span class="rap-deux-points">' + dp + '</span><em>' + tl(reponseCommune(i.id)) + '</em></li>').join('') + '</ul>'
        : '');
    // Le climat a déjà son paragraphe : ses deux cercles n'y sont pas redits.
    const alertes = L.alertes.filter((x) => x.id !== 'difficile' && x.id !== 'deuxVitesses').slice(0, 3);
    const ecartLourd = analyse.divergences.map((id) => parId[id]).filter((i) => i && i.poids === 3 && i.cat === 'ecart')[0];
    const repLettre = (p, id) => '<span class="rap-lettre-rep">' + pastille(p) + nomH(p) + '<span class="rap-deux-points">' + dp + '</span><em>' + tl(reponseLue(id, p)) + '</em></span>';
    const attention = '<h3 class="rap-lettre-titre rap-lettre-titre--attention">' + ta('lettre.attention') + '</h3>'
      + (alertes.length || ecartLourd || domFaible
        ? '<ul class="rap-lettre-liste rap-lettre-liste--attention">'
          + alertes.map((x) => '<li><strong>' + titreAlerte(x) + finTitre + resumeAlerte(x) + '</li>').join('')
          + (domFaible && domFaible.score < 85 ? ligneDom('domaineFaible', domFaible) : '') + '</ul>'
        : '')
      + (!alertes.length ? '<p>' + ta('lettre.rienAttention') + '</p>' : '')
      + (ecartLourd
        ? '<p class="rap-lettre-sous">' + ta('lettre.ecartLourd') + '</p><div class="rap-lettre-ecart"><p><strong>' + tl(court(ecartLourd.id)) + '</strong></p>'
          + '<p class="rap-lettre-reps">' + repLettre(P.a, ecartLourd.id) + repLettre(P.b, ecartLourd.id) + '</p></div>'
        : '');
    // Ce qui vous distingue : les axes des profils où vous êtes loin l'un de
    // l'autre, dits par les traits de chacun.
    const axesMontres = L.profils.filter((x) => x.cas && x.cas !== 'seul');
    const loin = axesMontres.filter((x) => x.cas === 'loin').sort((u, v) => v.ecart - u.ecart).slice(0, 3);
    const trait = (x, cle) => remplirA(brutA('profils.axe.' + x.id + '.trait' + (x[cle] < 0.5 ? 'Gauche' : 'Droite')), {}, P[cle].genre);
    const distingue = axesMontres.length
      ? '<h3 class="rap-lettre-titre rap-lettre-titre--distingue">' + ta('lettre.distingue') + '</h3>'
        + (loin.length
          ? '<ul class="rap-lettre-liste rap-lettre-liste--distingue">' + loin.map((x) => {
            const g = x.droite === 'a' ? 'b' : 'a';
            return '<li><strong>' + ta('profils.axe.' + x.id + '.titre') + finTitre
              + ta('lettre.distingueLigne', { gauche: P[g].nom, traitG: trait(x, g), droite: P[x.droite].nom, traitD: trait(x, x.droite) }) + '</li>';
          }).join('') + '</ul><p>' + ta('lettre.distingueRenvoi', { n: numeroDe('profils') }) + '</p>'
          : '<p>' + ta('lettre.distingueProches', { n: axesMontres.length }) + ' ' + ta('lettre.distingueRenvoi', { n: numeroDe('profils') }) + '</p>')
      : '';
    const ex1 = L.plan[0];
    const conv1 = analyse.conversations[0];
    const commencer = ex1
      ? '<h3 class="rap-lettre-titre rap-lettre-titre--commencer">' + ta('lettre.commencer') + '</h3><p>'
        + ta(conv1 ? 'lettre.commencerTexte' : 'lettre.commencerSans', { exercice: String(brutA('exercices.' + ex1.exercice + '.titre') || ''), n: numeroDe('plan'), sujet: conv1 ? court(conv1) : '' }) + '</p>'
      : '';
    return '<div class="rap-lettre">'
      + '<p class="rap-lettre-bonjour">' + taTexte(String(brutA('lettre.bonjour') || '').replace(/ (y|e) \{\{b\}\}/, (t, m) => ' ' + conjonction(m, P.b.nom) + ' {{b}}'), { a: P.a.nom, b: P.b.nom }) + '</p>'
      + '<p>' + p1 + '</p>' + (p2 ? '<p>' + p2 + '</p>' : '')
      + porte + attention + distingue + commencer
      + '<p class="rap-lettre-fin">' + ta('lettre.fin') + '</p></div>';
  }

  // 3 bis. Vos deux profils : les axes, les traits de chacun, le mode
  // d'emploi de chacun.
  const MODE_EMPLOI = ['val5', 'dis6', 'dis2', 'tps7', 'tps2', 'tps6'];
  function chapProfils() {
    const axes = L.profils.filter((x) => x.cas !== null);
    const portrait = (p) => {
      const traits = L.traits[p.cle];
      if (p.cle === 'b' && solo && !traits.length) return '';
      const lignes = traits.length
        ? traits.map((t) => '<li>' + ta('profils.axe.' + t.id + '.trait' + (t.pole === 'gauche' ? 'Gauche' : 'Droite'), {}, p.genre) + '</li>').join('')
        : '<li>' + ta('profils.nuance', {}, p.genre) + '</li>';
      return '<div class="rap-portrait rap-portrait--' + p.couleur + '"><p class="rap-portrait-nom">' + nomH(p) + '</p><ul class="rap-puces rap-puces--' + p.couleur + '">' + lignes + '</ul></div>';
    };
    const modeDe = (p) => {
      const lignes = MODE_EMPLOI.filter((id) => reponseLue(id, p)).map((id) => {
        const conseils = brutA('profils.conseils.' + id);
        const v = p.rep[id];
        const conseil = Array.isArray(conseils) && conseils[v]
          ? '<p class="rap-mode-conseil"><span class="rap-mode-conseil-lib">' + ta('profils.conseil') + '</span> ' + taTexte(conseils[v], {}, p.genre) + '</p>' : '';
        return '<li class="rap-mode-ligne"><p class="rap-mode-q">' + tl(court(id)) + '</p><p class="rap-mode-rep">' + tl(reponseLue(id, p)) + '</p>' + conseil + '</li>';
      });
      if (!lignes.length) return '';
      return '<div class="rap-mode rap-mode--' + p.couleur + '"><p class="rap-mode-nom">' + nomH(p) + '</p><ul class="rap-mode-lignes">' + lignes.join('') + '</ul></div>';
    };
    const portraits = [portrait(P.a), portrait(P.b)].filter(Boolean);
    const modes = [modeDe(P.a), modeDe(P.b)].filter(Boolean);
    return legendeDuo
      + '<div class="rap-axes">' + axes.map(axe).join('') + '</div>'
      + (portraits.length ? '<div class="rap-bloc rap-bloc--insecable"><h3 class="rap-h3">' + ta('profils.portraits') + '</h3><p class="rap-aide">' + ta('profils.portraitsAide') + '</p>'
        + '<div class="rap-portraits' + (portraits.length > 1 ? '' : ' rap-portraits--un') + '">' + portraits.join('') + '</div></div>' : '')
      + (modes.length ? '<div class="rap-bloc rap-bloc--insecable"><h3 class="rap-h3">' + ta('profils.mode') + '</h3><p class="rap-aide">' + ta('profils.modeAide') + '</p>'
        + '<div class="rap-modes' + (modes.length > 1 ? '' : ' rap-modes--un') + '">' + modes.join('') + '</div></div>' : '');
  }

  // 3 ter. Votre façon de fonctionner à deux : ce qui vous porte, les
  // cercles à surveiller (les quatre premiers en détail).
  function carteAlerte(x) {
    const vars = varsAlerte(x);
    const g = genreRole(x);
    const sortir = brutAlerte(x, 'sortir');
    const preuves = x.preuves.map(lignePreuve).filter(Boolean).join('');
    return '<article class="rap-dyn' + (x.fort ? ' rap-dyn--fort' : '') + '">'
      + '<header class="rap-dyn-bande"><h3 class="rap-dyn-titre">' + titreAlerte(x) + '</h3>'
      + (x.fort ? '<p class="rap-dyn-tag">' + ta('dynamiques.fort') + '</p>' : '') + '</header>'
      + '<div class="rap-dyn-corps"><p class="rap-dyn-resume">' + resumeAlerte(x) + '</p>'
      + (preuves ? '<div class="rap-dyn-vu"><p class="rap-dyn-lib">' + ta('dynamiques.vu') + '</p><ul class="rap-preuves">' + preuves + '</ul></div>' : '')
      + '<div class="rap-dyn-deux"><div class="rap-dyn-bloc"><p class="rap-dyn-lib">' + ta('dynamiques.souvent') + '</p><p>' + taTexte(brutAlerte(x, 'souvent'), vars, g) + '</p></div>'
      + '<div class="rap-dyn-bloc"><p class="rap-dyn-lib">' + ta('dynamiques.sortir') + '</p><ol class="rap-etapes">'
      + (Array.isArray(sortir) ? sortir : []).map((e) => '<li>' + taTexte(e, vars, g) + '</li>').join('') + '</ol></div></div>'
      + '<p class="rap-dyn-question"><span class="rap-dyn-lib">' + ta('dynamiques.question') + '</span>' + taTexte(brutAlerte(x, 'question'), vars, g) + '</p>'
      + '</div></article>';
  }
  function chapDynamiques() {
    const forces = L.forces.slice(0, 4);
    const detail = L.alertes.slice(0, 4);
    const reste = L.alertes.slice(4);
    return (solo ? '<p class="rap-note">' + ta('dynamiques.solo', { nom: P.b.nom }) + '</p>' : '')
      + teteEtCartes('<h3 class="rap-h3">' + ta('dynamiques.forcesTitre') + '</h3>',
        [forces.length
          ? '<div class="rap-forces">' + forces.map((f) => '<div class="rap-force"><span class="rap-accord-coche">' + COCHE + '</span><div><p class="rap-force-titre">' + titreForce(f) + '</p><p class="rap-force-texte">' + phraseForce(f) + '</p></div></div>').join('') + '</div>'
          : '<p class="rap-vide">' + ta('dynamiques.forcesAucune') + '</p>'])
      + teteEtCartes('<h3 class="rap-h3 rap-h3--espace">' + ta('dynamiques.cerclesTitre') + '</h3>',
        detail.length ? detail.map(carteAlerte) : ['<p class="rap-vide">' + ta('dynamiques.aucunCercle') + '</p>'])
      + (reste.length
        ? '<div class="rap-encadre rap-encadre--doux"><p class="rap-encadre-titre">' + ta('dynamiques.aussi') + '</p><ul class="rap-puces">'
          + reste.map((x) => '<li><strong>' + titreAlerte(x) + finTitre + resumeAlerte(x) + '</li>').join('') + '</ul></div>'
        : '');
  }

  // 14. Votre plan sur quatre semaines.
  function raisonPlan(s) {
    if (s.raison === 'alerte') {
      const x = L.alertes.find((a) => a.id === s.id);
      return x ? resumeAlerte(x) : '';
    }
    if (s.raison === 'signal') return ta('plan.signal.' + s.id);
    if (s.raison === 'envie') return s.qui === 'deux' ? ta('plan.envie.' + s.id + 'Deux') : ta('plan.envie.' + s.id, { nom: P[s.qui].nom });
    return ta('plan.defaut.' + s.id);
  }
  function chapPlan() {
    const semaines = L.plan.map((s, k) => {
      const ex = 'exercices.' + s.exercice + '.';
      const etapes = brutA(ex + 'etapes');
      const convId = analyse.conversations[k];
      const conv = convId
        ? '<p class="rap-semaine-sujet">' + tl(court(convId)) + '</p><p class="rap-aide">' + ta('plan.conversationTexte', { n: k + 1, chap: numeroDe('conversations') }) + '</p>'
        : '<p class="rap-aide">' + ta('plan.conversationAucune') + '</p>';
      // Une semaine (version adulte) : son numéro en grand, l'exercice, et à
      // droite la conversation de la semaine, avec la case à cocher « Fait
      // le » et deux traits pour la date, à remplir sur le PDF imprimé.
      const fait = brutA('plan.fait')
        ? '<p class="rap-fait"><span class="rap-fait-case" aria-hidden="true"></span><span class="rap-fait-texte">' + ta('plan.fait') + '</span><span class="rap-fait-date" aria-hidden="true"><span></span><span></span></span></p>'
        : '';
      return '<article class="rap-semaine">'
        + '<p class="rap-semaine-num" aria-hidden="true">' + (k + 1) + '</p>'
        + '<div class="rap-semaine-contenu">'
        + '<header class="rap-semaine-tete"><p class="rap-semaine-n">' + ta('plan.semaine', { n: k + 1 }) + '</p>'
        + '<h3 class="rap-semaine-titre">' + ta(ex + 'titre') + '</h3><p class="rap-semaine-duree">' + ta(ex + 'duree') + '</p></header>'
        + '<div class="rap-semaine-corps"><div class="rap-semaine-ex">'
        + '<p class="rap-semaine-pourquoi"><span class="rap-dyn-lib">' + ta('plan.pourquoi') + '</span>' + raisonPlan(s) + '</p>'
        + '<p class="rap-semaine-quoi">' + ta(ex + 'quoi') + '</p>'
        + '<p class="rap-dyn-lib">' + ta('plan.comment') + '</p><ol class="rap-etapes">'
        + (Array.isArray(etapes) ? etapes : []).map((e) => '<li>' + taTexte(e) + '</li>').join('') + '</ol></div>'
        + '<div class="rap-semaine-conv"><p class="rap-dyn-lib">' + ta('plan.conversation') + '</p>' + conv + fait + '</div>'
        + '</div></div></article>';
    }).join('');
    // Le pacte du mois (à deux seulement) : trois lignes à remplir ensemble
    // et la signature de chacun, sur le PDF imprimé.
    const pacte = !solo && brutA('plan.pacte')
      ? '<div class="rap-pacte"><p class="rap-pacte-titre">' + ta('plan.pacte') + '</p><p class="rap-pacte-texte">' + ta('plan.pacteTexte') + '</p>'
        + '<div class="rap-pacte-lignes" aria-hidden="true"><span></span><span></span><span></span></div>'
        + '<div class="rap-pacte-signatures"><p class="rap-pacte-sig">' + nomSeul(P.a) + '</p><p class="rap-pacte-sig">' + nomSeul(P.b) + '</p></div></div>'
      : '';
    return semaines + pacte
      + '<div class="rap-encadre rap-encadre--doux"><p class="rap-encadre-titre">' + ta('plan.ensuite') + '</p><ul class="rap-puces">'
      + (solo && analyse.inconnus.length ? '<li>' + tx('rapport.fin.ombreEtape', { n: analyse.compte.inconnus, nom: P.b.nom }) + '</li>' : '')
      + '<li>' + ta('plan.troisMois') + '</li><li>' + ta('plan.sixMois') + '</li></ul></div>';
  }

  const blocs = { synthese, carte, conversations, bloquants, ombre, climat, signaux, roles, domaines, fin, suite };
  if (L) {
    if (!solo) blocs.lecture = chapitre('lecture', numeroDe('lecture'), chapLecture(), '');
    blocs.profils = chapitre('profils', numeroDe('profils'), chapProfils(), ta('profils.intro'));
    blocs.dynamiques = chapitre('dynamiques', numeroDe('dynamiques'), chapDynamiques(), ta('dynamiques.intro'));
    blocs.plan = chapitre('plan', numeroDe('plan'), chapPlan(), ta('plan.intro'));
  }

  const corps = DEFS + couverture + lire + chapitresListe.map((c) => blocs[c] || '').join('') + dos;
  const html = '<div class="rap rap--' + format + (solo ? ' rap--solo' : '') + '" lang="' + esc(lang) + '">' + sansEspaceJa(corps, lang) + '</div>';
  return { html, analyse, chapitres: ['couverture', 'lire', ...chapitresListe] };
}

// Le pied de page du PDF (boîtes de marge de Chrome), dans la langue du
// rapport : des règles @page à mettre dans le <style> du document. Avec la
// liste des chapitres (`chapitres` de rapportHtml), chaque chapitre a sa page
// nommée (rapport.css) : « Quiz Couple · <titre du chapitre> » en pied de
// page, dans sa couleur, et son onglet sur la tranche droite, avec son
// numéro, plus bas d'un chapitre à l'autre comme le répertoire d'un carnet.
// La forme des onglets (largeur, police, coins) est dans la règle @page de
// bilan/document.mjs.
export function styleDePage(T, chapitres) {
  const chaine = (s) => '"' + String(s).replace(/\\/g, '\\\\').replace(/"/g, '\\"') + '"';
  const pied = (T && T.rapport && T.rapport.pied) || '';
  let css = '@page { @bottom-left { content: ' + chaine(pied) + '; } }';
  if (!Array.isArray(chapitres)) return css;
  const liste = chapitres.filter((c) => c !== 'couverture' && c !== 'lire');
  // 263 mm de hauteur utile, un onglet de 14 mm : le dernier finit au-dessus
  // du pied de page.
  const pas = Math.min(17, Math.floor((246 / Math.max(1, liste.length)) * 10) / 10);
  liste.forEach((c, i) => {
    const couleur = COULEURS_TEINTES[TEINTES[c]] || COULEURS_TEINTES.nuit;
    const titre = (T && T.rapport && T.rapport.chapitres && T.rapport.chapitres[c]) || '';
    css += '\n@page rap-' + c + ' { @bottom-left { content: ' + chaine('Quiz Couple · ' + titre) + '; color: ' + couleur + '; }'
      + ' @right-top { content: "' + String(i + 1).padStart(2, '0') + '"; background: ' + couleur + '; margin-top: ' + (Math.round(i * pas * 10) / 10) + 'mm; } }';
  });
  return css;
}
