/**
 * Build configuration - routes, languages, and constants
 */

export const BASE_URL = 'https://quiz-couple.com';
// La clé IndexNow du site (build/indexnow.js). Elle est publique par nature :
// le générateur l'écrit dans dist/<clé>.txt, que les moteurs lisent avant
// d'accepter un envoi. Pour en changer, on change cette seule ligne.
export const INDEXNOW_KEY = '53796f93e27d08fe9deeaef1d78a393a';
// Le compte Instagram du site : menu, pied de page, JSON-LD (sameAs), merci après un avis.
export const INSTAGRAM_URL = 'https://www.instagram.com/quiz_couple_official/';
export const LANGUAGES = ['fr', 'en', 'es', 'de', 'it', 'nl', 'ja'];
// Les langues construites mais pas encore ouvertes : leurs pages sont
// publiées en noindex, hors des sitemaps, du hreflang, des flux RSS et du
// sélecteur de langue, et un article n'y existe que traduit. On retire une
// langue de la liste le jour de son ouverture. Le néerlandais y a été du 30
// au 31 octobre 2026 (docs/langues/CADRAGE-NL.md), le japonais du 8 au
// 9 décembre 2026 (docs/langues/CADRAGE-JA.md).
export const LANGUES_CACHEES = [];
export const LANGUES_PUBLIQUES = LANGUAGES.filter((l) => !LANGUES_CACHEES.includes(l));
export function langueCachee(lang) { return LANGUES_CACHEES.includes(lang); }

// Les langues qui n'écrivent pas d'espace entre les mots (le japonais, depuis
// le 8 décembre 2026). Un gabarit qui colle deux textes traduits les sépare
// par `esp` (renderTemplate) : une espace partout ailleurs, rien ici. Sans ça,
// « カップルのみなさんの 声 » gardait l'espace du gabarit français.
export const LANGUES_SANS_ESPACES = ['ja']; // langues: sans-nl (le néerlandais sépare ses mots)
export function espaceMots(lang) { return LANGUES_SANS_ESPACES.includes(lang) ? '' : ' '; }

// La messagerie du bouton principal des jeux par message : WhatsApp, et LINE
// en japonais (« LINE remplace WhatsApp, le SMS et Messenger », guide de
// style du japonais). Le lien de partage de LINE est https://line.me/R/share?text=
// suivi du texte encodé en UTF-8 (documentation « Using LINE features with
// the LINE URL scheme », lue le 9 décembre 2026) ; il ne marche que dans LINE
// pour iOS et Android, pas dans LINE pour ordinateur.
export const MESSAGERIE_PAR_LANGUE = { ja: 'line' }; // langues: sans-nl (WhatsApp partout ailleurs)
export function messageriePour(lang) { return MESSAGERIE_PAR_LANGUE[lang] || 'whatsapp'; }

// L'ordre des trois listes d'une date dans les outils (9 décembre 2026) :
// jour, mois, année, sauf là où une date se lit année, mois, jour
// (2026年9月1日). Le gabarit partials/champs-date.ejs écrit les listes
// dans cet ordre, qui est aussi celui de la tabulation.
export const ORDRE_DATE_PAR_LANGUE = { ja: ['annee', 'mois', 'jour'] }; // langues: sans-nl (jour, mois, année partout ailleurs)
export function ordreDatePour(lang) { return ORDRE_DATE_PAR_LANGUE[lang] || ['jour', 'mois', 'annee']; }

// Les groupes de mots d'un libellé court en japonais (menu, tuiles, cartes),
// pour ne couper la ligne qu'entre deux groupes : « ソウルメイト | 診断 »,
// « 誕生日の | 相性占い », « クイズを | 作る ». Sans espace entre les mots,
// Safari coupe entre deux caractères n'importe où (« ソウルメイト診 / 断 ») et
// word-break: auto-phrase n'existe que dans Chrome. La construction pose un
// <wbr> entre les groupes et la feuille met ces libellés en keep-all.
// Une coupure se fait : après une ponctuation (「？」, 「、」...) ; devant un
// kanji ou un katakana qui suit une particule (の, を, が, に, で, と, は,
// も, へ, や, か, な), la fin d'un verbe (« 持つ | 準備 ») ou « 向け » ; au
// passage des katakana aux kanji, et des kanji aux katakana, sauf devant
// un suffixe d'un caractère (度, 性, 的, 向...) ; entre
// l'alphabet latin et le japonais. Devant un hiragana seulement après une
// particule qui suit un kanji ou un katakana (« 関係が | わかる »), jamais
// devant un petit kana, un 「ー」 ou une ponctuation fermante, jamais au
// milieu d'un nombre suivi de son compteur (« 20問 »).
const JA_KANJI = /[㐀-䶿一-鿿豈-﫿々〆ヶ]/;
const JA_HIRA = /[ぁ-ゟ]/;
const JA_KATA = /[゠-ヿｦ-ﾟ]/;
const JA_LATIN = /[A-Za-z]/;
const JA_PARTICULES = 'のをがにでとはもへやかな';
// La fin d'un verbe à sa forme du dictionnaire (« 持つ準備 », « わかる相性 »).
const JA_FIN_VERBE = 'うくすつぬむるぐぶ';
const JA_SUFFIXES = '度性的系型力感者化式風率派中用版向';
const JA_FIN_DE_GROUPE = ['向け', '向き', 'たち', 'ごと'];
// Des mots en katakana qui commencent ou finissent souvent un composé écrit
// d'un seul tenant : on peut couper juste après eux, devant un autre katakana
// (« 罰ゲーム | ルーレット », « カップル | パーティー | ゲーム »).
const JA_MOTS_KATA = ['ゲーム', 'カップル', 'パーティー'];
const JA_APRES = /[？！。、・…」』）】]/;
const JA_OUVRANTES = /[（「『【]/;
// Une particule suivie d'un hiragana qui commence un autre mot : pas « では »,
// « とも » (le second est encore une particule), ni « できる », « です »,
// « として », « という », « ありがとう », où で et と ne sont pas des particules.
function particuleAvant(avant, c) {
  if (!'がをはでにと'.includes(avant)) return false;
  // Après 「を」 ou 「が」, aucune particule ne suit : le hiragana commence le
  // mot suivant (« クイズを | はじめる »).
  if ('をが'.includes(avant)) return true;
  if ('はものへとがを'.includes(c)) return false;
  if (avant === 'で' && 'きすし'.includes(c)) return false;
  if (avant === 'と' && 'しいう'.includes(c)) return false;
  return true;
}
const JA_JAMAIS_DEVANT = /[ぁぃぅぇぉっゃゅょゎァィゥェォッャュョヮー。、？！・…」』）】]/;
function coupureJaAvant(avant, c, debut) {
  if (JA_JAMAIS_DEVANT.test(c)) return false;
  // Devant un hiragana, seulement après une particule qui suit un kanji ou un
  // katakana (« 関係が | わかる ») : dans un mot écrit en hiragana, les mêmes
  // caractères ne sont pas des particules (« わかる », « かのじょ »).
  if (JA_HIRA.test(c)) {
    const avantParticule = debut.length >= 2 ? debut[debut.length - 2] : '';
    return particuleAvant(avant, c) && (JA_KANJI.test(avantParticule) || JA_KATA.test(avantParticule));
  }
  if (JA_OUVRANTES.test(c)) return true;
  if (JA_APRES.test(avant)) return true;
  const plein = JA_KANJI.test(c) || JA_KATA.test(c);
  if (plein && (JA_PARTICULES.includes(avant) || JA_FIN_VERBE.includes(avant))) return true;
  if (plein && JA_FIN_DE_GROUPE.some((f) => debut.endsWith(f))) return true;
  if (JA_KATA.test(c) && JA_KATA.test(avant) && JA_MOTS_KATA.some((m) => debut.endsWith(m))) return true;
  if (JA_KANJI.test(c) && JA_KATA.test(avant)) return !JA_SUFFIXES.includes(c);
  // Un kanji seul devant un mot en katakana en fait partie (« 罰ゲーム »,
  // « 元カレ », « 生チョコ ») : on ne coupe qu'après un groupe de deux kanji
  // au moins (« 恋愛 | タイプ »).
  if (JA_KATA.test(c) && JA_KANJI.test(avant)) return Array.from(debut).length > 1;
  if (JA_LATIN.test(c) !== JA_LATIN.test(avant) && (JA_LATIN.test(c) ? !/\d/.test(avant) : !/\d/.test(c))) {
    return JA_LATIN.test(c) || JA_KANJI.test(c) || JA_KATA.test(c);
  }
  return false;
}
// Un groupe de plus de sept caractères se coupe encore, en dernier recours,
// devant un hiragana qui suit une particule (« どっちが | やりそう？ »), sinon
// après la forme en 「て」 d'un verbe (« 付き合ってて | いい？ »), quand chaque
// morceau garde au moins trois caractères, et un morceau encore trop long se
// recoupe de la même façon (« どこで | つまずいて | いるのか、 ») : sans cela, le
// navigateur le couperait à n'importe quel caractère.
// Après la forme en 「て」, jamais entre deux 「て」 ni devant une particule.
function teAvant(avant, c) {
  return avant === 'て' && !'てはものへとがを'.includes(c);
}
function recoupeLong(segment) {
  const cars = Array.from(segment);
  if (cars.length <= 7) return [segment];
  const choisir = (test) => {
    let meilleur = -1;
    for (let i = 3; i <= cars.length - 3; i++) {
      // Après 「を」 ou 「が」, le hiragana qui suit commence un mot et n'est
      // pas une particule : « クイズを | はじめる », pas « クイズをは | じめる ».
      if (JA_HIRA.test(cars[i]) && test(cars[i - 1], cars[i]) && !JA_JAMAIS_DEVANT.test(cars[i])
        && !(i >= 2 && 'をが'.includes(cars[i - 2]))) {
        if (meilleur < 0 || Math.abs(i - cars.length / 2) < Math.abs(meilleur - cars.length / 2)) meilleur = i;
      }
    }
    return meilleur;
  };
  let i = choisir(particuleAvant);
  if (i < 0) i = choisir(teAvant);
  if (i < 0) return [segment];
  return [...recoupeLong(cars.slice(0, i).join('')), ...recoupeLong(cars.slice(i).join(''))];
}
export function segmentsJa(texte) {
  const cars = Array.from(String(texte));
  const segments = [];
  let courant = '';
  cars.forEach((c, i) => {
    if (i > 0 && courant && coupureJaAvant(cars[i - 1], c, courant)) { segments.push(courant); courant = ''; }
    courant += c;
  });
  if (courant) segments.push(courant);
  return segments.flatMap(recoupeLong);
}

// Une langue ouverte avant d'être entièrement traduite : ses pages encore à
// traduire n'existent pas dans cette langue tant qu'elles sont dans la liste
// (31 octobre 2026, Thomas : « quand tous les jeux seront traduits, je veux
// que tu mettes en ligne une première version du NL »). Une page en attente
// n'est pas construite, getLocalizedPath la dit absente (menu, pied de page,
// accueil, plan du site, cartes, sélecteur de langue, hreflang), elle sort du
// sitemap, et les liens écrits vers elle dans les textes sont neutralisés
// comme ceux d'un article programmé. « blog » est la liste des articles :
// elle attend que la langue en ait un. Un lot de traduction retire ses pages
// de la liste ; la langue est finie quand la liste est vide et qu'on retire
// son entrée. L'évaluation a son propre interrupteur (BILAN_LANGUES_FERMEES).
export const PAGES_EN_ATTENTE = {
  // Le néerlandais en est sorti le 2 novembre 2026, toutes ses pages et tous
  // ses articles traduits. Une langue future y met ses pages en attente, et sa
  // clé reste là, même vide, tant que des articles du blog attendent leur
  // traduction : langueEnCours() la lit, et sans elle un article déclaré dans
  // BLOG_ARTICLES (slugs.<langue>) serait construit sans son fichier
  // data/blog/<langue>/<slug>.ts.
  // Le japonais, ouvert le 9 décembre 2026 avec toutes ses pages, en est sorti
  // le 14 décembre 2026, quand le dernier de ses 125 articles a eu son texte
  // (lot 10 de docs/langues/ja/AVANCEMENT.md).
};
// Une langue dont le contenu n'est pas encore entièrement traduit, cachée ou
// déjà ouverte : un article n'y existe que traduit, et un fichier de textes
// qu'elle n'a pas encore vient du français.
export function langueEnCours(lang) { return langueCachee(lang) || Object.prototype.hasOwnProperty.call(PAGES_EN_ATTENTE, lang); }
// Une page en préparation (ROUTES_EN_PREPARATION) : ses textes et son code
// sont dans le dépôt, il ne lui manque que ses images. Elle n'est construite
// dans aucune langue, exactement comme une page en attente de traduction
// (ni menu, ni carte, ni sitemap, liens écrits vers elle neutralisés), mais
// sans que ses langues deviennent « en cours ». Le jour où les images sont
// là, on retire sa clé de la liste. `QC_PREPARATION=ouvert` construit ces
// pages, pour les essayer sur un build local. La liste est vide depuis le
// 12 novembre 2026 (« où vivre » et le mariage y ont attendu leurs photos).
export const ROUTES_EN_PREPARATION = process.env.QC_PREPARATION === 'ouvert' ? [] : [];
export function pageEnAttente(routeKey, lang) { return ROUTES_EN_PREPARATION.includes(routeKey) || (PAGES_EN_ATTENTE[lang] || []).includes(routeKey); }
export const DEFAULT_LANG = 'fr';

export const LOCALES = {
  fr: 'fr_FR',
  en: 'en_US',
  es: 'es_ES',
  de: 'de_DE',
  it: 'it_IT',
  nl: 'nl_NL',
  ja: 'ja_JP',
};

// Route slugs per language (mirrored from i18n/routes.ts)
export const ROUTE_SLUGS = {
  home: { fr: '', en: '', es: '', de: '', it: '', nl: '', ja: '' },
  // En anglais, les deux tests ont échangé leurs adresses le 21 décembre 2026
  // (Thomas : « inverser le test de compatibilité anglais avec le test de
  // couple anglais ») : l'adresse qui recevait les recherches « compatibility
  // test » montrait un test de solidité, et la mise à jour de Google de
  // décembre l'avait fait passer de la 2e à la 5e place. Le vrai test de
  // compatibilité y est désormais, le test de couple est sur
  // /en/relationship-test/, et /en/love-compatibility-test/ renvoie au premier
  // (REDIRECTS de generate.js).
  testCouple: { fr: 'tester-son-couple', en: 'relationship-test', es: 'test-compatibilidad-pareja', de: 'paar-kompatibilitaetstest', it: 'test-compatibilita-coppia', nl: 'relatietest', ja: 'couple-shindan' },
  testCommonPoints: { fr: 'test-points-communs-couples', en: 'couple-common-points-test', es: 'test-puntos-comunes-pareja', de: 'gemeinsamkeiten-test-paare', it: 'test-punti-comuni-coppia', nl: 'hoeveel-hebben-we-gemeen', ja: 'ishin-denshin-game' },
  testCompatibilite: { fr: 'test-compatibilite-amoureuse', en: 'couple-compatibility-test', es: 'test-compatibilidad-amorosa', de: 'liebeskompatibilitaet-test', it: 'test-compatibilita-amorosa', nl: 'passen-we-bij-elkaar', ja: 'renai-aisho-shindan' },
  testDistance: { fr: 'quiz-couple-distance', en: 'long-distance-relationship-quiz', es: 'quiz-pareja-distancia', de: 'fernbeziehung-quiz', it: 'quiz-coppia-distanza', nl: 'lange-afstandsrelatie-test', ja: 'enkyori-renai-shindan' },
  testToxic: { fr: 'test-couple-toxique', en: 'toxic-relationship-test', es: 'test-relacion-toxica', de: 'toxische-beziehung-test', it: 'test-relazione-tossica', nl: 'toxische-relatie-test', ja: 'tsukiatte-ii-noka-shindan' },
  testRedFlag: { fr: 'test-red-flag', en: 'red-flag-test', es: 'test-red-flag', de: 'red-flag-test', it: 'test-red-flag', nl: 'red-flag-test', ja: 'red-flag-shindan' },
  testTherapieCouple: { fr: 'test-therapie-de-couple', en: 'do-we-need-couples-therapy-quiz', es: 'test-terapia-de-pareja', de: 'paartherapie-test', it: 'test-terapia-di-coppia', nl: 'relatietherapie-test', ja: 'fufu-counseling-shindan' },
  testCavaliers: { fr: 'test-4-cavaliers-de-l-apocalypse-couple', en: 'four-horsemen-quiz', es: 'test-cuatro-jinetes-del-apocalipsis-pareja', de: 'vier-apokalyptische-reiter-test', it: 'test-quattro-cavalieri-apocalisse-coppia', nl: 'vier-ruiters-van-de-apocalyps-test', ja: 'kenka-shindan' },
  testGaslighting: { fr: 'test-gaslighting', en: 'gaslighting-test', es: 'test-gaslighting', de: 'gaslighting-test', it: 'test-gaslighting', nl: 'gaslighting-test', ja: 'gaslighting-shindan' },
  testSituationship: { fr: 'test-situationship', en: 'situationship-quiz', es: 'test-situationship', de: 'situationship-test', it: 'test-situationship', nl: 'situationship-test', ja: 'aimai-na-kankei-shindan' },
  testLoveBombing: { fr: 'test-love-bombing', en: 'love-bombing-test', es: 'test-love-bombing', de: 'love-bombing-test', it: 'test-love-bombing', nl: 'love-bombing-test', ja: 'love-bombing-shindan' },
  testPervers: { fr: 'test-pervers-narcissique', en: 'narcissistic-partner-test', es: 'test-pareja-narcisista', de: 'narzisstischer-partner-test', it: 'test-partner-narcisista', nl: 'narcistische-partner-test', ja: 'morahara-shindan' },
  testAmourHabitude: { fr: 'test-amour-ou-habitude', en: 'love-or-habit-test', es: 'test-amor-o-costumbre', de: 'liebe-oder-gewohnheit-test', it: 'test-amore-o-abitudine', nl: 'liefde-of-gewoonte-test', ja: 'jo-de-tsukiatteru-shindan' },
  testAmourAttachement: { fr: 'test-amour-ou-attachement', en: 'love-or-attachment-test', es: 'test-amor-o-apego', de: 'liebe-oder-bindung-test', it: 'test-amore-o-attaccamento', nl: 'verliefd-of-gehecht-test', ja: 'suki-ka-shuchaku-ka-shindan' },
  testJeLaimeEncore: { fr: 'test-je-l-aime-encore', en: 'do-i-still-love-him-her-test', es: 'test-todavia-le-quiero', de: 'liebe-ich-ihn-sie-noch-test', it: 'test-lo-amo-ancora', nl: 'hou-ik-nog-van-hem', ja: 'sameta-shindan' },
  testCoupleSain: { fr: 'test-couple-sain', en: 'healthy-relationship-test', es: 'test-relacion-sana', de: 'gesunde-beziehung-test', it: 'test-relazione-sana', nl: 'gezonde-relatie-test', ja: 'kenzen-na-renai-shindan' },
  testMariage: { fr: 'test-couple-mariage', en: 'marriage-compatibility-test', es: 'test-compatibilidad-matrimonio', de: 'ehe-kompatibilitaetstest', it: 'test-compatibilita-matrimonio', nl: 'klaar-om-te-trouwen-test', ja: 'kekkon-subeki-ka-shindan' },
  testDivorce: { fr: 'test-dois-je-divorcer', en: 'should-i-divorce-test', es: 'test-debo-divorciarme', de: 'scheidungstest', it: 'test-devo-divorziare', nl: 'moet-ik-scheiden-test', ja: 'rikon-subeki-ka-shindan' },
  testPurete: { fr: 'test-purete-couple', en: 'purity-test-couples', es: 'test-de-pureza-pareja', de: 'reinheitstest-paare', it: 'test-di-purezza-coppia', nl: 'puriteitstest', ja: 'pure-do-shindan' },
  quizAmoureux: { fr: 'quiz-amoureux', en: 'love-quiz', es: 'quiz-enamorados', de: 'liebes-quiz', it: 'quiz-innamorati', nl: 'quiz-over-liefde', ja: 'renai-quiz' },
  quizTypeCouple: { fr: 'quel-type-de-couple-etes-vous', en: 'what-type-of-couple-are-you-quiz', es: 'que-tipo-de-pareja-sois-quiz', de: 'welcher-paartyp-seid-ihr-quiz', it: 'che-tipo-di-coppia-siete-quiz', nl: 'wat-voor-koppel-zijn-jullie', ja: 'couple-type-shindan' },
  quizCoquin: { fr: 'quiz-couple-coquin', en: 'spicy-couple-quiz', es: 'quiz-pareja-picante', de: 'pikantes-paar-quiz', it: 'quiz-coppia-piccante', nl: 'ondeugende-quiz', ja: 'otona-no-shitsumon' },
  quizMarrant: { fr: 'quiz-couple-marrant', en: 'funny-couple-quiz', es: 'quiz-pareja-divertido', de: 'lustiges-paar-quiz', it: 'quiz-coppia-divertente', nl: 'grappige-vragen-voor-koppels', ja: 'omoshiroi-shitsumon' },
  quizKnowledge: { fr: 'quiz-qui-connait-mieux-partenaire', en: 'who-knows-partner-best-quiz', es: 'quiz-quien-conoce-mejor-pareja', de: 'wer-kennt-partner-besser-quiz', it: 'quiz-chi-conosce-meglio-partner', nl: 'hoe-goed-ken-je-je-partner', ja: 'dore-dake-shitteru-quiz' },
  quizMost: { fr: 'quiz-qui-est-le-plus', en: 'who-is-most-likely-quiz', es: 'quiz-quien-es-mas', de: 'wer-ist-am-meisten-quiz', it: 'quiz-chi-e-piu', nl: 'wie-is-het-meest', ja: 'yubisashi-game' },
  questionsCouple: { fr: 'questions-couple', en: 'couple-questions', es: 'preguntas-pareja', de: 'fragen-fuer-paare', it: 'domande-coppia', nl: 'vragen-voor-koppels', ja: 'couple-shitsumon' },
  legalMentions: { fr: 'mentions-legales', en: 'legal-notice', es: 'aviso-legal', de: 'impressum', it: 'note-legali', nl: 'juridische-informatie', ja: 'unei-sha-joho' },
  privacy: { fr: 'confidentialite', en: 'privacy-policy', es: 'politica-privacidad', de: 'datenschutz', it: 'privacy', nl: 'privacybeleid', ja: 'privacy-policy' },
  blog: { fr: 'blog', en: 'blog', es: 'blog', de: 'blog', it: 'blog', nl: 'blog', ja: 'blog' },
  quizAdo: { fr: 'quiz-couple-ado', en: 'teen-couple-quiz', es: 'quiz-pareja-adolescentes', de: 'teenager-paar-quiz', it: 'quiz-coppia-adolescenti', nl: 'liefdesquiz-voor-tieners', ja: 'chugakusei-couple-shindan' },
  testParentalite: { fr: 'test-parentalite-couple', en: 'parenthood-readiness-test', es: 'test-parentalidad-pareja', de: 'elternschafts-bereitschaftstest', it: 'test-genitorialita-coppia', nl: 'klaar-voor-een-baby-test', ja: 'kodomo-junbi-shindan' },
  testVeuxEnfant: { fr: 'test-est-ce-que-je-veux-un-enfant', en: 'do-i-want-kids-quiz', es: 'test-quiero-tener-hijos', de: 'will-ich-kinder-test', it: 'test-voglio-un-figlio', nl: 'wil-ik-kinderen-test', ja: 'kodomo-hoshii-ka-shindan' },
  testEmmenager: { fr: 'test-habiter-vivre-ensemble', en: 'moving-in-together-test', es: 'test-vivir-juntos-pareja', de: 'zusammenziehen-test-paare', it: 'test-andare-a-vivere-insieme', nl: 'samenwonen-test', ja: 'dosei-shindan' },
  testAstroPrenoms: { fr: 'signes-astrologiques-prenoms-compatibilite', en: 'zodiac-signs-names-compatibility', es: 'signos-astrologicos-nombres-compatibilidad', de: 'sternzeichen-vornamen-kompatibilitaet', it: 'segni-zodiacali-nomi-compatibilita', nl: 'sterrenbeelden-match', ja: 'namae-seiza-aisho' },
  calculatriceAmour: { fr: 'calculatrice-de-l-amour', en: 'love-calculator', es: 'calculadora-del-amor', de: 'liebesrechner', it: 'calcolatrice-dell-amore', nl: 'liefdestest', ja: 'namae-aisho-uranai' },
  compteurCouple: { fr: 'compteur-de-couple', en: 'relationship-counter', es: 'contador-de-pareja', de: 'beziehungszaehler', it: 'contatore-di-coppia', nl: 'hoe-lang-zijn-we-samen', ja: 'tsukiatte-nannichi' },
  // Bons pour amoureux à imprimer ou à envoyer par lien (25 décembre 2026).
  bonsAmour: { fr: 'bons-pour-amoureux-a-imprimer', en: 'love-coupons-printable', es: 'vales-de-amor-para-imprimir', de: 'liebesgutscheine-zum-ausdrucken', it: 'buoni-amore-da-stampare', nl: 'liefdesbonnen-printen', ja: 'present-ken' },
  nocesMariage: { fr: 'noces-de-mariage', en: 'wedding-anniversaries-by-year', es: 'aniversarios-de-boda', de: 'hochzeitstage', it: 'anniversari-di-matrimonio', nl: 'trouwdagen', ja: 'kekkon-kinenbi' },
  differenceAge: { fr: 'difference-d-age-couple', en: 'age-gap-calculator', es: 'diferencia-de-edad-pareja', de: 'altersunterschied-beziehung', it: 'differenza-di-eta-coppia', nl: 'leeftijdsverschil-berekenen', ja: 'toshi-no-sa' },
  // Le bilan de couple payant (docs/bilan/CONCEPTION.md). Les mêmes adresses
  // sont écrites dans CHEMINS de supabase/functions/_shared/bilan/serveur.mjs
  // (le retour de Stripe), un test vérifie qu'elles ne divergent pas.
  bilanCouple: { fr: 'evaluation-de-couple', en: 'relationship-assessment', es: 'evaluacion-de-pareja', de: 'beziehungsanalyse', it: 'valutazione-di-coppia', nl: 'relatiecheck', ja: 'kankei-shindan' },
  // Le bilan célibataire payant (24 décembre 2026) : les mêmes adresses sont
  // dans CHEMINS_CELIB de serveur.mjs et PAGES_CELIB de courriel.mjs.
  bilanCelib: { fr: 'bilan-celibataire', en: 'singles-check-up', es: 'evaluacion-para-solteros', de: 'single-analyse', it: 'valutazione-per-single', nl: 'singlecheck', ja: 'single-renai-shindan' },
  cgv: { fr: 'conditions-generales-de-vente', en: 'terms-of-sale', es: 'condiciones-generales-de-venta', de: 'agb', it: 'condizioni-generali-di-vendita', nl: 'algemene-voorwaarden', ja: 'riyo-kiyaku' },
  testSignesChinois: { fr: 'compatibilite-amoureuse-signes-chinois', en: 'chinese-zodiac-love-compatibility', es: 'compatibilidad-amorosa-signos-chinos', de: 'chinesische-sternzeichen-liebeskompatibilitaet', it: 'compatibilita-amorosa-segni-cinesi', nl: 'chinese-sterrenbeelden-liefde', ja: 'eto-aisho' },
  testDateNaissance: { fr: 'compatibilite-amoureuse-date-de-naissance', en: 'birth-date-love-compatibility', es: 'compatibilidad-amorosa-fecha-de-nacimiento', de: 'liebeskompatibilitaet-geburtsdatum', it: 'compatibilita-amorosa-data-di-nascita', nl: 'compatibiliteit-geboortedatum', ja: 'tanjobi-aisho-uranai' },
  testJalousie: { fr: 'test-jalousie-couple', en: 'jealousy-test-couple', es: 'test-celos-pareja', de: 'eifersucht-test-paar', it: 'test-gelosia-coppia', nl: 'jaloezie-test', ja: 'shitto-shindan' },
  testKarmique: { fr: 'test-relation-karmique', en: 'karmic-relationship-test', es: 'test-relacion-karmica', de: 'karmische-beziehung-test', it: 'test-relazione-karmica', nl: 'karmische-relatie-test', ja: 'karma-mate-shindan' },
  testSuisJeAmoureux: { fr: 'test-suis-je-amoureux', en: 'am-i-in-love-test', es: 'test-estoy-enamorado', de: 'bin-ich-verliebt-test', it: 'test-sono-innamorato', nl: 'ben-ik-verliefd-test', ja: 'suki-ka-wakaranai-shindan' },
  // Le test ame soeur ouvre en francais seulement, le temps que ses deux
  // series de questions soient traduites.
  testAmeSoeur: { fr: 'test-ame-soeur', en: 'soulmate-test', es: 'test-alma-gemela', de: 'seelenverwandtschaft-test', it: 'test-anima-gemella', nl: 'zielsverwant-test', ja: 'soulmate-shindan' },
  jeuActionVerite: { fr: 'jeu-action-ou-verite-couple', en: 'truth-or-dare-couple-game', es: 'juego-verdad-o-reto-pareja', de: 'wahrheit-oder-pflicht-paar', it: 'gioco-obbligo-o-verita-coppia', nl: 'waarheid-of-durven-koppels', ja: 'shinjitsu-ka-chosen-ka' },
  jeuActionVeriteHot: { fr: 'action-ou-verite-coquin', en: 'dirty-truth-or-dare-couples', es: 'verdad-o-reto-picante-pareja', de: 'wahrheit-oder-pflicht-versaut', it: 'obbligo-o-verita-piccante-coppia', nl: 'waarheid-of-durven-18', ja: 'shinjitsu-ka-chosen-ka-otona' },
  jeuxCouple: { fr: 'jeux-de-couple', en: 'couple-games', es: 'juegos-para-parejas', de: 'paarspiele', it: 'giochi-di-coppia', nl: 'spelletjes-voor-koppels', ja: 'couple-game' },
  jeuGages: { fr: 'gage-couple', en: 'couple-forfeits-wheel', es: 'prendas-para-parejas', de: 'pfaender-fuer-paare', it: 'penitenze-di-coppia', nl: 'opdrachten-voor-koppels', ja: 'batsu-game' },
  jeuPlateau: { fr: 'jeu-de-plateau-couple', en: 'couple-board-game', es: 'juego-de-mesa-para-parejas', de: 'brettspiel-fuer-paare', it: 'gioco-da-tavolo-di-coppia', nl: 'bordspel-voor-koppels', ja: 'couple-sugoroku' },
  jeuQuiDeNous: { fr: 'qui-de-nous-deux', en: 'which-one-of-us-couple-game', es: 'quien-de-los-dos-pareja', de: 'wer-von-uns-beiden-paarspiel', it: 'chi-di-noi-due-coppia', nl: 'wie-van-ons-twee', ja: 'docchi-game' },
  quizGenant: { fr: 'quiz-couple-genant', en: 'embarrassing-couple-quiz', es: 'quiz-pareja-vergonzoso', de: 'peinliches-paar-quiz', it: 'quiz-coppia-imbarazzante', nl: 'genante-vragen', ja: 'hazukashii-shitsumon' },
  testLangageAmour: { fr: 'test-langage-amour-couple', en: 'love-language-test-couple', es: 'test-lenguaje-amor-pareja', de: 'liebessprache-test-paar', it: 'test-linguaggio-amore-coppia', nl: 'liefdestaal-test', ja: 'love-language-shindan' },
  testPersonnalite: { fr: 'test-personnalite-couple', en: 'love-personality-test', es: 'test-personalidad-amorosa', de: 'liebespersoenlichkeit-test', it: 'test-personalita-amorosa', nl: 'persoonlijkheidstest-liefde', ja: 'renai-seikaku-shindan' },
  quizTuPreferes: { fr: 'tu-preferes-couple-quiz', en: 'would-you-rather-couple-quiz', es: 'quiz-preferirias-pareja', de: 'was-wuerdest-du-lieber-paar-quiz', it: 'preferiresti-quiz-coppia', nl: 'zou-je-liever-vragen', ja: 'kyukyoku-no-sentaku' },
  quizVraiFaux: { fr: 'quiz-vrai-ou-faux', en: 'true-or-false-couple-quiz', es: 'quiz-verdadero-o-falso-pareja', de: 'richtig-oder-falsch-paar-quiz', it: 'quiz-vero-o-falso-coppia', nl: 'waar-of-niet-waar-quiz', ja: 'marubatsu-quiz' },
  testAttachement: { fr: 'test-style-attachement-couple', en: 'attachment-style-test', es: 'test-estilo-apego', de: 'bindungsstil-test', it: 'test-stile-attaccamento', nl: 'hechtingsstijl-test', ja: 'aichaku-style-shindan' },
  testDependance: { fr: 'test-dependance-affective', en: 'emotional-dependency-test', es: 'test-dependencia-emocional', de: 'emotionale-abhaengigkeit-test', it: 'test-dipendenza-affettiva', nl: 'emotionele-afhankelijkheid-test', ja: 'renai-izonsho-shindan' },
  testConfiance: { fr: 'test-confiance-couple', en: 'trust-test-couple', es: 'test-confianza-pareja', de: 'vertrauenstest-paar', it: 'test-fiducia-coppia', nl: 'vertrouwen-relatie-test', ja: 'shinrai-shindan' },
  testInfidelite: { fr: 'test-infidelite-couple', en: 'infidelity-test-couple', es: 'test-infidelidad-pareja', de: 'untreue-test-paar', it: 'test-infedelta-coppia', nl: 'gaat-mijn-partner-vreemd', ja: 'uwaki-shindan' },
  testCouche: { fr: 'savoir-s-il-elle-a-couche-avec-un-autre', en: 'has-he-she-slept-with-someone-else-test', es: 'test-se-ha-acostado-con-otra-persona', de: 'hat-er-sie-mit-jemand-anderem-geschlafen', it: 'e-andato-a-letto-con-un-altro-test', nl: 'met-iemand-anders-geslapen', ja: 'issen-check' },
  testSecret: { fr: 'test-m-aime-t-il-elle-en-secret', en: 'does-he-she-secretly-love-me-test', es: 'test-me-quiere-en-secreto', de: 'liebt-er-sie-mich-heimlich-test', it: 'mi-ama-in-segreto-test', nl: 'stiekem-verliefd-op-mij', ja: 'myakuari-shindan' },
  testDistanceAime: { fr: 'relation-a-distance-m-aime-t-il-encore', en: 'long-distance-does-he-she-still-love-me-test', es: 'relacion-a-distancia-me-sigue-queriendo', de: 'fernbeziehung-liebt-er-sie-mich-noch', it: 'relazione-a-distanza-mi-ama-ancora', nl: 'houdt-hij-van-mij-op-afstand', ja: 'enkyori-sameta-shindan' },
  testEx: { fr: 'mon-ex-pense-t-il-elle-encore-a-moi', en: 'does-my-ex-still-think-about-me', es: 'mi-ex-todavia-piensa-en-mi', de: 'denkt-mein-ex-noch-an-mich', it: 'il-mio-ex-pensa-ancora-a-me', nl: 'denkt-mijn-ex-nog-aan-mij', ja: 'motokare-miren-shindan' },
  // Les tests « ex » (28 octobre 2026, Thomas : « on a encore aucun test en
  // rapport avec les ex ») : l'amour ou le manque, puis le temps qu'il faudra.
  testEncoreAmoureuxEx: { fr: 'test-suis-je-encore-amoureux-de-mon-ex', en: 'am-i-still-in-love-with-my-ex-quiz', es: 'test-sigo-enamorado-de-mi-ex', de: 'bin-ich-noch-in-meinen-ex-verliebt-test', it: 'test-sono-ancora-innamorato-del-mio-ex', nl: 'nog-verliefd-op-mijn-ex', ja: 'motokare-mada-suki-shindan' },
  testOublierEx: { fr: 'combien-de-temps-pour-oublier-son-ex', en: 'how-long-to-get-over-an-ex-test', es: 'cuanto-tiempo-se-tarda-en-olvidar-a-un-ex', de: 'wie-lange-dauert-es-ueber-den-ex-hinwegzukommen', it: 'quanto-tempo-ci-vuole-per-dimenticare-un-ex', nl: 'over-je-ex-heen-komen', ja: 'motokare-wasureru-kikan' },
  // Lot 2 : les chances d'un retour, puis la question de s'y remettre.
  testExRevenir: { fr: 'test-mon-ex-va-t-il-revenir', en: 'will-my-ex-come-back-quiz', es: 'test-mi-ex-volvera', de: 'kommt-mein-ex-zurueck-test', it: 'test-il-mio-ex-tornera', nl: 'komt-mijn-ex-terug', ja: 'fukuen-shindan' },
  testRemettreEx: { fr: 'dois-je-me-remettre-avec-mon-ex', en: 'should-i-get-back-with-my-ex-quiz', es: 'test-debo-volver-con-mi-ex', de: 'soll-ich-zu-meinem-ex-zurueck-test', it: 'test-devo-tornare-con-il-mio-ex', nl: 'terug-naar-mijn-ex', ja: 'fukuen-subeki-ka-shindan' },
  // Lot 3 : l'ex de son partenaire (tests de couple), puis pourquoi c'est fini.
  testOublieSonEx: { fr: 'test-a-t-il-oublie-son-ex', en: 'is-he-over-his-ex-quiz', es: 'test-ha-olvidado-a-su-ex', de: 'ist-er-ueber-seine-ex-hinweg-test', it: 'test-ha-dimenticato-la-sua-ex', nl: 'is-hij-over-zijn-ex-heen', ja: 'motokano-miren-shindan' },
  testPourquoiQuitte: { fr: 'pourquoi-mon-ex-m-a-quitte', en: 'why-did-my-ex-break-up-with-me-quiz', es: 'test-por-que-me-dejo-mi-ex', de: 'warum-hat-mein-ex-schluss-gemacht-test', it: 'test-perche-il-mio-ex-mi-ha-lasciato', nl: 'waarom-heeft-mijn-ex-het-uitgemaakt', ja: 'furareta-riyu-shindan' },
  testAimeEncore: { fr: 'test-m-aime-t-il-encore', en: 'does-he-she-still-love-me-test', es: 'test-me-sigue-queriendo', de: 'liebt-er-sie-mich-noch-test', it: 'mi-ama-ancora-test', nl: 'houdt-hij-nog-van-mij', ja: 'aisareteru-shindan' },
  testEmprise: { fr: 'test-emprise-psychologique', en: 'coercive-control-test', es: 'test-manipulacion-psicologica-pareja', de: 'psychische-kontrolle-beziehung-test', it: 'test-manipolazione-psicologica-coppia', nl: 'controlerende-relatie-test', ja: 'seishinteki-dv-check' },
  testTrouverAmour: { fr: 'test-pourquoi-je-ne-trouve-pas-l-amour', en: 'why-cant-i-find-love-test', es: 'test-por-que-no-encuentro-el-amor', de: 'warum-finde-ich-keine-liebe-test', it: 'test-perche-non-trovo-l-amore', nl: 'waarom-vind-ik-geen-liefde', ja: 'renai-dekinai-shindan' },
  testCelibataire: { fr: 'test-pourquoi-suis-je-celibataire', en: 'why-am-i-still-single-test', es: 'test-por-que-sigo-soltero', de: 'warum-bin-ich-noch-single-test', it: 'test-perche-sono-ancora-single', nl: 'waarom-ben-ik-nog-single', ja: 'koibito-dekinai-riyu-shindan' },
  testCoupleOuCelibat: { fr: 'test-couple-ou-celibat', en: 'single-life-or-relationship-test', es: 'test-pareja-o-solteria', de: 'beziehung-oder-single-test', it: 'test-coppia-o-single', nl: 'single-of-relatie-test', ja: 'renai-muitenai-shindan' },
  testCompatSexuelle: { fr: 'test-compatibilite-sexuelle', en: 'sexual-compatibility-test', es: 'test-compatibilidad-sexual', de: 'sexuelle-kompatibilitaet-test', it: 'test-compatibilita-sessuale', nl: 'seksuele-compatibiliteit-test', ja: 'karada-no-aisho-shindan' },
  testQuiAime: { fr: 'test-qui-aime-le-plus-l-autre', en: 'who-loves-more-quiz', es: 'test-quien-ama-mas', de: 'wer-liebt-mehr-test', it: 'test-chi-ama-di-piu', nl: 'wie-houdt-het-meest-van-wie-test', ja: 'suki-do-shindan' },
  testEstCeLeBon: { fr: 'test-est-ce-le-bon-ou-la-bonne', en: 'is-this-the-one-test', es: 'test-es-la-persona-adecuada', de: 'ist-es-die-richtige-person-test', it: 'test-e-la-persona-giusta', nl: 'is-hij-de-ware', ja: 'unmei-no-hito-shindan' },
  testPretRelation: { fr: 'test-pret-pour-une-nouvelle-relation', en: 'ready-for-a-new-relationship-test', es: 'test-preparado-para-una-nueva-relacion', de: 'bereit-fuer-eine-neue-beziehung-test', it: 'test-pronto-per-una-nuova-relazione', nl: 'klaar-voor-een-nieuwe-relatie', ja: 'tsugi-no-koi-shindan' },
  testDureeCelibat: { fr: 'combien-de-temps-je-vais-rester-celibataire', en: 'how-long-will-i-be-single-test', es: 'test-cuanto-tiempo-voy-a-estar-soltero', de: 'wie-lange-bleibe-ich-noch-single-test', it: 'test-quanto-tempo-restero-single', nl: 'hoe-lang-blijf-ik-nog-single', ja: 'koibito-itsu-dekiru-shindan' },
  testAmourAmi: { fr: 'test-amour-meilleur-ami', en: 'in-love-with-my-best-friend-test', es: 'test-enamorado-de-mi-mejor-amigo', de: 'in-besten-freund-verliebt-test', it: 'test-innamorato-del-migliore-amico', nl: 'verliefd-op-je-beste-vriend', ja: 'shinyu-suki-shindan' },
  testChargeMentale: { fr: 'test-charge-mentale-couple', en: 'mental-load-test-couples', es: 'test-carga-mental-pareja', de: 'mental-load-test-paare', it: 'test-carico-mentale-coppia', nl: 'mentale-belasting-test', ja: 'kaji-buntan-shindan' },
  quizRencontre: { fr: 'questions-premier-rendez-vous', en: 'first-date-questions-game', es: 'preguntas-primera-cita', de: 'fragen-erstes-date', it: 'domande-primo-appuntamento', nl: 'vragen-eerste-date', ja: 'hatsu-date-shitsumon' },
  zamours: { fr: 'quiz-couple-les-zamours' },
  jeuDilemmes: { fr: 'dilemmes-couple', en: 'couple-dilemmas-game', es: 'dilemas-de-pareja', de: 'dilemmata-fuer-paare', it: 'dilemmi-di-coppia', nl: 'dilemmas-voor-koppels', ja: 'ari-nashi-shitsumon' },
  testAmourAmitie: { fr: 'test-amour-ou-amitie', en: 'love-or-friendship-test', es: 'test-amor-o-amistad', de: 'liebe-oder-freundschaft-test', it: 'test-amore-o-amicizia', nl: 'liefde-of-vriendschap-test', ja: 'renai-ka-yujo-ka-shindan' },
  testCrush: { fr: 'test-amour-ou-crush', en: 'love-or-crush-test', es: 'test-amor-o-crush', de: 'liebe-oder-crush-test', it: 'test-amore-o-cotta', nl: 'crush-test', ja: 'koi-ka-akogare-ka-shindan' },
  testFinCouple: { fr: 'test-est-ce-la-fin-de-mon-couple', en: 'is-my-relationship-over-test', es: 'test-es-el-final-de-mi-relacion', de: 'ist-meine-beziehung-am-ende-test', it: 'test-e-la-fine-della-mia-relazione', nl: 'is-mijn-relatie-voorbij', ja: 'wakareru-beki-ka-shindan' },
  pourContre: { fr: 'quiz-pour-contre-couple', en: 'for-or-against-couple-game', es: 'juego-a-favor-o-en-contra-pareja', de: 'dafuer-oder-dagegen-paarspiel', it: 'gioco-pro-o-contro-coppia', nl: 'voor-of-tegen-stellingen', ja: 'sansei-hantai-game' },
  jeuJamais: { fr: 'je-nai-jamais-jeu-couple', en: 'never-have-i-ever-couples-game', es: 'yo-nunca-juego-pareja', de: 'ich-hab-noch-nie-paar-spiel', it: 'non-ho-mai-gioco-coppia', nl: 'ik-heb-nog-nooit-vragen', ja: 'never-have-i-ever' },
  jeuQuiPourrait: { fr: 'qui-pourrait-couple', en: 'who-could-couples-game', es: 'quien-podria-juego-pareja', de: 'wer-koennte-paar-spiel', it: 'chi-potrebbe-gioco-coppia', nl: 'wie-zou-eerder-vragen', ja: 'couple-yubisashi-game' },
  jeuQuestionsRapides: { fr: 'questions-rapides-couple', en: 'rapid-fire-questions-for-couples', es: 'preguntas-rapidas-para-parejas', de: 'schnelle-fragen-fuer-paare', it: 'domande-veloci-di-coppia', nl: 'snelle-vragen-voor-koppels', ja: 'ichimon-itto' },
  jeuxParMessage: { fr: 'jeux-de-couple-par-message', en: 'texting-games-for-couples', es: 'juegos-por-whatsapp-para-parejas', de: 'whatsapp-spiele-fuer-paare', it: 'giochi-su-whatsapp-per-coppie', nl: 'whatsapp-spelletjes-voor-koppels', ja: 'line-game' },
  jeuMarguerite: { fr: 'effeuiller-la-marguerite', en: 'he-loves-me-he-loves-me-not', es: 'me-quiere-no-me-quiere', de: 'er-liebt-mich-er-liebt-mich-nicht', it: 'm-ama-non-m-ama', nl: 'hij-houdt-van-me-hij-houdt-niet-van-me', ja: 'hana-uranai' },
  jeuNouvelAn: { fr: 'jeu-nouvel-an-couple', en: 'new-years-questions-for-couples', es: 'juego-de-nochevieja-en-pareja', de: 'silvester-spiel-fuer-paare', it: 'giochi-capodanno-coppia', nl: 'oud-en-nieuw-spel-voor-koppels', ja: 'furikaeri-shitsumon' },
  jeuOuiNon: { fr: 'jeu-oui-non-couple', en: 'yes-or-no-couples-game', es: 'juego-si-o-no-pareja', de: 'ja-oder-nein-paar-spiel', it: 'gioco-si-o-no-coppia', nl: 'ja-of-nee-vragen', ja: 'yes-no-game' },
  jeuPhrases: { fr: 'phrases-a-completer-couple', en: 'finish-the-sentence-couples-game', es: 'frases-para-completar-pareja', de: 'satz-vervollstaendigen-paarspiel', it: 'frasi-da-completare-coppia', nl: 'maak-de-zin-af', ja: 'odai-shitsumon' },
  jeuDixMais: { fr: 'jeu-c-est-un-10-mais', en: 'hes-a-10-but-game', es: 'juego-es-un-10-pero', de: 'er-ist-eine-10-aber-spiel', it: 'gioco-e-un-10-ma', nl: 'hij-is-een-10-maar', ja: 'yuruseru-yurusenai' },
  // Le jeu de soirée pour couples (27 octobre 2026) : à plusieurs couples,
  // chacun sur son téléphone, un maître du jeu. Positionné sur « jeu de
  // soirée couples ».
  jeuSoireeCouples: { fr: 'jeu-de-soiree-couples', en: 'couples-party-game', es: 'juego-de-fiesta-para-parejas', de: 'partyspiel-fuer-paare', it: 'gioco-da-serata-per-coppie', nl: 'partyspel-voor-koppels', ja: 'couple-party-game' },
  // Les quiz spéciaux de saison (16 octobre 2026) : le hub, puis les cinq quiz
  // d'Halloween. Le hub n'a pas de préfixe « quiz » dans sa clé : il n'est pas
  // une page jouable (pas de moteur, pas d'avis, pas de compteur).
  speciauxCouple: { fr: 'quiz-speciaux-pour-couple', en: 'special-couple-quizzes', es: 'quiz-especiales-para-parejas', de: 'besondere-paar-quiz', it: 'quiz-speciali-per-coppie', nl: 'themaquiz-voor-koppels', ja: 'omoshiroi-shindan' },
  quizSerialKiller: { fr: 'quiz-serial-killer-compatible', en: 'which-serial-killer-are-you-compatible-with-quiz', es: 'quiz-con-que-asesino-en-serie-eres-compatible', de: 'quiz-welcher-serienmoerder-passt-zu-dir', it: 'quiz-quale-serial-killer-e-compatibile-con-te', nl: 'seriemoordenaar-quiz', ja: 'serial-killer-shindan' },
  quizMortFilmHorreur: { fr: 'quiz-qui-meurt-en-premier-film-horreur', en: 'who-dies-first-in-a-horror-movie-quiz', es: 'quiz-quien-muere-primero-pelicula-de-terror', de: 'quiz-wer-stirbt-zuerst-im-horrorfilm', it: 'quiz-chi-muore-per-primo-nel-film-horror', nl: 'wie-gaat-als-eerste-dood', ja: 'horror-eiga-shindan' },
  quizPossession: { fr: 'quiz-qui-pourrait-se-faire-posseder', en: 'who-would-get-possessed-quiz', es: 'quiz-quien-podria-ser-poseido', de: 'quiz-wer-wuerde-besessen-werden', it: 'quiz-chi-potrebbe-essere-posseduto', nl: 'wie-wordt-bezeten-quiz', ja: 'toritsukare-shindan' },
  quizSuperVilain: { fr: 'quiz-quel-super-vilain-es-tu', en: 'which-supervillain-are-you-quiz', es: 'quiz-que-supervillano-eres', de: 'quiz-welcher-superschurke-bist-du', it: 'quiz-quale-supercattivo-sei', nl: 'welke-superschurk-ben-jij', ja: 'villain-shindan' },
  quizDuoVilains: { fr: 'quiz-quel-duo-de-super-vilains-formez-vous', en: 'which-supervillain-duo-are-you-quiz', es: 'quiz-que-duo-de-supervillanos-formais', de: 'quiz-welches-superschurken-duo-seid-ihr', it: 'quiz-quale-duo-di-supercattivi-siete', nl: 'welk-superschurkenduo-zijn-jullie', ja: 'villain-combi-shindan' },
  // Les quiz fun « pour nous » (11 novembre 2026, Thomas : « c'est pas "pour
  // moi", c'est "pour nous" ») : le chien et la maison du couple.
  quizChienNous: { fr: 'test-quel-chien-est-fait-pour-nous', en: 'what-dog-should-we-get-quiz', es: 'test-que-perro-es-para-nosotros', de: 'welcher-hund-passt-zu-uns-test', it: 'test-che-cane-fa-per-noi', nl: 'welke-hond-past-bij-ons-test', ja: 'inu-shindan' },
  quizMaisonNous: { fr: 'test-quelle-maison-est-faite-pour-nous', en: 'what-kind-of-house-should-we-live-in-quiz', es: 'test-que-casa-es-para-nosotros', de: 'welches-haus-passt-zu-uns-test', it: 'test-che-casa-fa-per-noi', nl: 'welk-huis-past-bij-ons-test', ja: 'risou-no-ie-shindan' },
  // Le lot suivant des quiz fun « pour nous » : l'endroit où le couple vivra
  // dans dix ans et son style de mariage (en préparation tant que les images
  // manquent, voir ROUTES_EN_PREPARATION).
  quizOuVivre: { fr: 'test-ou-devrions-nous-vivre', en: 'where-should-we-live-quiz', es: 'test-donde-deberiamos-vivir', de: 'wo-sollen-wir-leben-test', it: 'test-dove-dovremmo-vivere', nl: 'waar-moeten-we-wonen-test', ja: 'sumu-basho-shindan' },
  quizMariageNous: { fr: 'test-quel-mariage-est-fait-pour-nous', en: 'what-kind-of-wedding-should-we-have-quiz', es: 'test-que-tipo-de-boda-queremos', de: 'welche-hochzeit-passt-zu-uns-test', it: 'test-che-matrimonio-fa-per-noi', nl: 'wat-voor-bruiloft-past-bij-ons-test', ja: 'kekkonshiki-shindan' },
  // Les deux quiz de Noël « pour nous » (novembre 2026) : la liste du Père
  // Noël (sages ou pas sages) et les personnages de Noël que forme le couple.
  quizListeNoel: { fr: 'test-liste-des-enfants-sages', en: 'naughty-or-nice-quiz', es: 'test-lista-de-ninos-buenos-y-malos', de: 'artig-oder-unartig-test', it: 'test-lista-dei-buoni-e-cattivi', nl: 'lief-of-stout-test', ja: 'ii-ko-warui-ko-shindan' },
  quizDuoNoel: { fr: 'quiz-quels-personnages-de-noel-etes-vous', en: 'which-christmas-characters-are-you-quiz', es: 'test-que-personajes-de-navidad-sois', de: 'welcher-weihnachtstyp-seid-ihr-test', it: 'test-che-personaggi-di-natale-siete', nl: 'welke-kerstfiguren-zijn-jullie-quiz', ja: 'christmas-shindan' },
  // « Qui porte la culotte dans notre couple ? » (11 novembre 2026, quiz fun) :
  // qui décide chez vous, seul(e) ou à deux, avec le moteur de « qui aime le plus ».
  // Le quiz à créer et à envoyer par lien (25 décembre 2026).
  // Le quiz de la Saint-Valentin (30 décembre 2026), sans année dans l'adresse.
  quizSaintValentin: { fr: "quiz-saint-valentin-couple", en: "valentines-day-quiz-for-couples", es: "quiz-san-valentin-parejas", de: "valentinstag-quiz-fuer-paare", it: "quiz-san-valentino-coppia", nl: "valentijn-quiz-voor-koppels", ja: "valentine-shindan" },
  quizMeConnais: { fr: 'me-connais-tu-vraiment', en: 'how-well-do-you-know-me-quiz', es: 'test-para-mi-novio', de: 'wie-gut-kennst-du-mich-quiz', it: 'test-per-il-mio-ragazzo', nl: 'hoe-goed-ken-je-mij-quiz', ja: 'watashi-quiz' },
  quizPorteCulotte: { fr: 'test-qui-porte-la-culotte', en: 'who-wears-the-pants-quiz', es: 'test-quien-lleva-los-pantalones', de: 'wer-hat-die-hosen-an-test', it: 'test-chi-porta-i-pantaloni', nl: 'wie-heeft-de-broek-aan-test', ja: 'shudoken-shindan' },
  quizCoupleLegende: { fr: 'test-quel-couple-de-legende-sommes-nous', en: 'which-legendary-couple-are-we-quiz', es: 'test-que-pareja-de-leyenda-somos', de: 'welches-legendaere-paar-sind-wir-test', it: 'test-che-coppia-leggendaria-siamo', nl: 'welk-legendarisch-koppel-zijn-wij-test', ja: 'yumei-couple-shindan' },
  quizEnfantsNous: { fr: 'test-combien-d-enfants-aurons-nous', en: 'how-many-kids-will-we-have-quiz', es: 'test-cuantos-hijos-tendremos', de: 'wie-viele-kinder-werden-wir-haben-test', it: 'test-quanti-figli-avremo', nl: 'hoeveel-kinderen-krijgen-wij-test', ja: 'kodomo-nannin-shindan' },
  quizPartenairesNous: { fr: 'test-quel-genre-de-partenaires-sommes-nous', en: 'what-kind-of-partners-are-we-quiz', es: 'test-que-tipo-de-novios-somos', de: 'was-fuer-partner-sind-wir-test', it: 'test-che-tipo-di-fidanzati-siamo', nl: 'wat-voor-partners-zijn-wij-test', ja: 'koibito-type-shindan' },
  quizAnimauxNous: { fr: 'test-quel-couple-d-animaux-sommes-nous', en: 'what-animal-couple-are-we-quiz', es: 'test-que-pareja-de-animales-somos', de: 'welches-tierpaar-sind-wir-test', it: 'test-che-coppia-di-animali-siamo', nl: 'welk-dierenkoppel-zijn-wij-test', ja: 'couple-dobutsu-shindan' },
  quizTentation: { fr: 'quiz-ile-de-la-tentation', en: 'temptation-island-quiz', es: 'quiz-la-isla-de-las-tentaciones', de: 'temptation-island-quiz', it: 'quiz-temptation-island', nl: 'temptation-island-quiz', ja: 'temptation-island' },
  admin: { fr: 'admin', en: 'admin', es: 'admin', de: 'admin', it: 'admin', nl: 'admin', ja: 'admin' },
  contact: { fr: 'contact', en: 'contact', es: 'contacto', de: 'kontakt', it: 'contatto', nl: 'contact', ja: 'contact' },
  about: { fr: 'qui-sommes-nous', en: 'about-us', es: 'quienes-somos', de: 'ueber-uns', it: 'chi-siamo', nl: 'over-ons', ja: 'about' },
  customQuiz: { fr: 'creation-quiz-personnalise', en: 'create-your-own-quiz', es: 'crear-tu-propio-quiz', de: 'eigenes-quiz-erstellen', it: 'crea-il-tuo-quiz', nl: 'maak-je-eigen-quiz', ja: 'quiz-sakusei' },
  sitemap: { fr: 'plan-du-site', en: 'sitemap', es: 'mapa-del-sitio', de: 'seitenverzeichnis', it: 'mappa-del-sito', nl: 'sitemap', ja: 'sitemap' },
  ebookConfirm: { fr: 'confirmation-ebook' },
  // La page du livre « 100 aventures à deux » (14 novembre 2026), dans les
  // langues dont l'édition est en vente (voir LIVRE) : le français, puis
  // l'anglais le 16 novembre 2026 (« 100 Adventures for Two », amazon.com),
  // sur les mots que l'édition anglaise vise chez Amazon (« couples bucket
  // list book »), puis l'espagnol le 2 décembre 2026 (« 100 aventuras en
  // pareja », amazon.es), sur « libro para parejas », le mot de tête de la
  // saisie semi-automatique de Google en Espagne et au Mexique, comme « livre
  // pour couple » en français.
  livreQuizCouple: { fr: 'livre-quiz-couple', en: 'couples-bucket-list-book', es: 'libro-para-parejas' },
  // Le thème astral de couple (23 novembre 2026) : la page de vente et le
  // rapport payant, en noindex et hors du plan du site. On y arrive par la
  // carte sous le résultat du test des signes astrologiques, de la date de
  // naissance, des signes chinois et des articles d'astrologie. Les autres
  // langues depuis le 24 novembre 2026 au soir (Thomas : « Le truc du thème
  // astral tu l'as fais que en français ? »), chacune le jour où sa page, son
  // rapport, son e-mail et ses CGV sont écrits : une adresse posée ici
  // construit la page, et un texte absent y viendrait du français. Les six
  // langues sont ouvertes ; lien.mjs de la fonction astro répète ces
  // adresses.
  themeAstral: { fr: 'theme-astral-couple', en: 'couples-birth-chart', es: 'carta-astral-de-pareja', de: 'partnerhoroskop', it: 'tema-natale-di-coppia', nl: 'relatiehoroscoop', ja: 'horoscope-aisho' },
};

// L'image de partage du site (27 octobre 2026) : og:image de l'accueil et de
// toute page sans image de tête, une par langue, public/og/<fichier>-<lang>.jpg,
// dessinée par build/image-partage.mjs (les mascottes et « Quiz, tests et
// jeux pour les couples »). Pour une nouvelle image, on change `fichier` :
// les réseaux gardent en cache l'image d'une adresse déjà vue.
export const IMAGE_PARTAGE = {
  fichier: 'quiz-couple',
  alt: {
    fr: "Les deux mascottes de Quiz Couple, l'une rose et l'autre violette, avec le texte « Quiz, tests et jeux pour les couples »",
    en: 'The two Quiz Couple mascots, one pink and one purple, with the words “Quizzes, tests and games for couples”',
    es: 'Las dos mascotas de Quiz Couple, una rosa y otra morada, con el texto «Quiz, tests y juegos para parejas»',
    de: 'Die beiden Maskottchen von Quiz Couple, eines rosa und eines lila, mit dem Text „Quiz, Tests und Spiele für Paare“',
    it: 'Le due mascotte di Quiz Couple, una rosa e una viola, con la scritta «Quiz, test e giochi per coppie»',
    nl: 'De twee mascottes van Quiz Couple, een roze en een paarse, met de tekst ‘Quizzen, tests en spelletjes voor koppels’',
    ja: 'Quiz Coupleのピンクと紫の2人のキャラクターと、「カップルで楽しむ診断・クイズ・ゲーム」の文字',
  },
};

// Featured images per quiz/test page.
//   file  → new symbolic photo in public/quiz/featured/<file>.webp (hero + OG + home card)
//   old   → legacy image in public/quiz/<old>.webp, reused inside the SEO content (or null)
//   alt   → translated alt text for the featured image, per language
export const QUIZ_FEATURED = {
  testCouple:        { file: 'love-padlock',              old: 'test-couple',         alt: { fr: "Cadenas d'amour doré accroché à un pont au coucher du soleil", en: 'Golden heart love padlock on a bridge at sunset', es: 'Candado del amor dorado en un puente al atardecer', de: 'Goldenes Liebesschloss an einer Brücke bei Sonnenuntergang', it: "Lucchetto dell'amore dorato su un ponte al tramonto", nl: 'Gouden hartvormig liefdesslot aan een brug bij zonsondergang', ja: '夕暮れの橋にかけられた、ハート形の金色の南京錠' } },
  testCommonPoints:  { file: 'matching-puzzle',           old: 'test-common-points',  alt: { fr: "Deux pièces de puzzle rose et violet qui s'emboîtent parfaitement", en: 'Two matching puzzle pieces fitting perfectly together', es: 'Dos piezas de puzle que encajan perfectamente', de: 'Zwei perfekt zusammenpassende Puzzleteile', it: 'Due tessere di puzzle che si incastrano perfettamente', nl: 'Twee puzzelstukjes, een roze en een paarse, die precies in elkaar passen', ja: 'ぴったり合う、ピンクと紫のふたつのパズルのピース' } },
  testCompatibilite: { file: 'love-letter-heart',          old: null,                  alt: { fr: "Lettre d'amour et cœur rouge évoquant la compatibilité amoureuse d'un couple", en: 'Love letter and red heart evoking a couple\'s love compatibility', es: 'Carta de amor y corazón rojo que evoca la compatibilidad amorosa', de: 'Liebesbrief und rotes Herz als Sinnbild der Liebeskompatibilität', it: "Lettera d'amore e cuore rosso che evoca la compatibilità amorosa", nl: 'Liefdesbrief en rood hart, als beeld van twee mensen die bij elkaar passen', ja: '恋人の相性を思わせる、ラブレターと赤いハート' } },
  testDistance:      { file: 'long-distance-map',         old: 'test-distance',       alt: { fr: 'Carte du monde avec deux épingles reliées par un fil rouge', en: 'World map with two pins linked by a red thread', es: 'Mapa del mundo con dos alfileres unidos por un hilo rojo', de: 'Weltkarte mit zwei durch einen roten Faden verbundenen Nadeln', it: 'Mappa del mondo con due spilli uniti da un filo rosso', nl: 'Wereldkaart met twee punaises die met een rode draad verbonden zijn', ja: '赤い糸で結ばれたふたつのピンが刺さった世界地図' } },
  testToxic:         { file: 'wilted-rose',               old: 'test-toxic',          alt: { fr: 'Rose rouge fanée posée sur une surface grise et froide', en: 'Wilted red rose lying on a cold grey surface', es: 'Rosa roja marchita sobre una superficie gris y fría', de: 'Verwelkte rote Rose auf kalter grauer Oberfläche', it: 'Rosa rossa appassita su una fredda superficie grigia', nl: 'Verwelkte rode roos op een koud, grijs oppervlak', ja: '冷たい灰色の台の上に置かれた、しおれた赤いバラ' } },
  testRedFlag:       { file: 'red-flag-loupe',            old: null,                  alt: { fr: "La mascotte rose, l'air sceptique, examine à la loupe la mascotte violette qui sourit avec des cœurs dans les yeux, entourée de petits drapeaux rouges plantés dans le sol", en: 'The pink mascot, looking sceptical, inspects with a magnifying glass the purple mascot, who smiles with hearts in its eyes, surrounded by little red flags planted in the ground', es: 'La mascota rosa, con cara de escéptica, examina con una lupa a la mascota morada, que sonríe con corazones en los ojos, rodeada de banderitas rojas clavadas en el suelo', de: 'Das rosa Maskottchen schaut skeptisch durch eine Lupe auf das lila Maskottchen, das mit Herzen in den Augen lächelt, umgeben von kleinen roten Fahnen im Boden', it: 'La mascotte rosa, con aria scettica, esamina con una lente la mascotte viola che sorride con i cuori negli occhi, circondata da piccole bandierine rosse piantate nel terreno', nl: 'De roze mascotte bekijkt sceptisch, met een vergrootglas, de paarse mascotte die glimlacht met hartjes in zijn ogen, omringd door kleine rode vlaggetjes in de grond', ja: 'ピンクのキャラクターがいぶかしげな顔で、目をハートにして笑う紫のキャラクターを虫めがねで調べている。まわりの地面には小さな赤い旗が立っている' } },
  testTherapieCouple: { file: 'therapie-couple-canape',   old: null,                  alt: { fr: "Les deux mascottes de Quiz Couple, l'air soucieux, assises chacune à un bout d'un canapé, à côté du fauteuil vide d'un thérapeute avec son carnet", en: "The two Quiz Couple mascots, looking worried, sitting at either end of a sofa next to a therapist's empty armchair and notebook", es: "Las dos mascotas de Quiz Couple, con cara de preocupación, sentadas cada una en un extremo de un sofá, junto al sillón vacío de un terapeuta con su libreta", de: "Die beiden Quiz-Couple-Maskottchen sitzen besorgt an den beiden Enden eines Sofas, neben dem leeren Sessel einer Therapeutin mit Notizblock", it: "Le due mascotte di Quiz Couple, con l'aria preoccupata, sedute ai due capi di un divano accanto alla poltrona vuota di un terapeuta con il suo taccuino", nl: "De twee mascottes van Quiz Couple zitten bezorgd elk aan een kant van een bank, naast de lege stoel van een therapeut met een notitieblok", ja: '心配そうな顔でソファの両端に座る、Quiz Coupleのふたりのキャラクター。そばには、ノートが置かれたカウンセラーの空いたひじかけ椅子' } },
  testCavaliers:     { file: 'cavaliers-dispute',        old: null,                  alt: { fr: "Les deux mascottes de Quiz Couple se disputent, un éclair au-dessus d'elles, avec quatre cavaliers d'échecs de couleurs différentes sur une table basse", en: "The two Quiz Couple mascots arguing under a lightning bolt, with four chess knights in different colours on a coffee table", es: "Las dos mascotas de Quiz Couple discuten bajo un rayo, con cuatro caballos de ajedrez de colores distintos sobre una mesa baja", de: "Die beiden Quiz-Couple-Maskottchen streiten unter einem Blitz, vor ihnen vier bunte Springer aus dem Schachspiel auf einem Couchtisch", it: "Le due mascotte di Quiz Couple litigano sotto un fulmine, con quattro cavalli degli scacchi di colori diversi su un tavolino", nl: "De twee mascottes van Quiz Couple maken ruzie onder een bliksemschicht, met vier schaakpaarden in verschillende kleuren op een salontafel", ja: '言い合いをするQuiz Coupleのふたりのキャラクター。頭上に稲妻、ローテーブルには色ちがいのチェスのナイトが4つ' } },
  testGaslighting:   { file: 'gaslighting-lampe',        old: null,                  alt: { fr: "Les deux mascottes de Quiz Couple de nuit, de part et d'autre d'une lampe à gaz : la rose, perplexe, a des points d'interrogation au-dessus de la tête et le violet tend le bras vers elle", en: "The two Quiz Couple mascots at night, on either side of a gas lamp: the pink one looks puzzled, with question marks above her head, and the purple one points at her", es: "Las dos mascotas de Quiz Couple de noche, a cada lado de una lámpara de gas: la rosa, desconcertada, tiene signos de interrogación sobre la cabeza y la morada la señala con el brazo", de: "Die beiden Maskottchen von Quiz Couple nachts zu beiden Seiten einer Gaslampe: Die rosa Figur schaut verwirrt, über ihrem Kopf schweben Fragezeichen, und die lila Figur zeigt auf sie", it: "Le due mascotte di Quiz Couple di notte, ai due lati di una lampada a gas: quella rosa, perplessa, ha dei punti interrogativi sopra la testa e quella viola la indica con il braccio", nl: "De twee mascottes van Quiz Couple 's nachts, aan weerszijden van een gaslamp: de roze kijkt verbaasd met vraagtekens boven haar hoofd en de paarse wijst naar haar", ja: '夜、ガス灯をはさんで立つQuiz Coupleのふたりのキャラクター。ピンクのキャラクターは頭の上に疑問符を浮かべて戸惑い、紫のキャラクターが彼女のほうへ腕をのばしている' } },
  testSituationship: { file: 'situationship-banc',       old: null,                  alt: { fr: "Les deux mascottes de Quiz Couple assises chacune à un bout d'un banc de parc, sous un grand point d'interrogation : un petit cœur est posé entre elles et le violet regarde son téléphone", en: "The two Quiz Couple mascots sitting at either end of a park bench under a big question mark: a small heart lies between them and the purple one looks at his phone", es: "Las dos mascotas de Quiz Couple sentadas cada una en un extremo de un banco del parque, bajo un gran signo de interrogación: entre las dos hay un corazoncito y la morada mira su móvil", de: "Die beiden Maskottchen von Quiz Couple sitzen jeweils an einem Ende einer Parkbank unter einem großen Fragezeichen: Zwischen ihnen liegt ein kleines Herz, und die lila Figur schaut auf ihr Handy", it: "Le due mascotte di Quiz Couple sedute ognuna a un'estremità di una panchina del parco, sotto un grande punto interrogativo: in mezzo c'è un cuoricino e quella viola guarda il telefono", nl: "De twee mascottes van Quiz Couple zitten elk aan een kant van een parkbankje onder een groot vraagteken: tussen hen in ligt een klein hartje en de paarse kijkt op zijn telefoon", ja: '公園のベンチの両はしに座るQuiz Coupleのふたりのキャラクター。頭上に大きなはてなマーク、あいだに小さなハートが置かれ、紫のキャラクターはスマホを見ている' } },
  testLoveBombing:   { file: 'love-bombing-roses',        old: null,                  alt: { fr: "Un couloir envahi de bouquets de roses rouges, de ballons en forme de cœur, de cadeaux et d'un ours en peluche géant devant la porte d'un appartement", en: "A hallway overflowing with bouquets of red roses, heart-shaped balloons, gifts and a giant teddy bear outside an apartment door", es: "Un pasillo invadido de ramos de rosas rojas, globos en forma de corazón, regalos y un oso de peluche gigante delante de la puerta de un piso", de: "Ein Flur voller Sträuße aus roten Rosen, herzförmiger Luftballons, Geschenke und eines riesigen Teddybären vor einer Wohnungstür", it: "Un corridoio invaso da mazzi di rose rosse, palloncini a forma di cuore, regali e un orsacchiotto gigante davanti alla porta di un appartamento", nl: "Een gang vol boeketten rode rozen, hartvormige ballonnen, cadeaus en een reusachtige teddybeer voor de deur van een appartement", ja: 'マンションのドアの前の廊下を埋めつくす、赤いバラの花束、ハートの風船、プレゼントと大きなクマのぬいぐるみ' } },
  testPervers:       { file: 'masquerade-mask',           old: null,                  alt: { fr: 'Masque de théâtre blanc à deux visages sur fond sombre, symbole de la double personnalité', en: 'White two-faced theatre mask on a dark background, symbol of a double personality', es: 'Máscara de teatro blanca de dos caras sobre fondo oscuro, símbolo de la doble personalidad', de: 'Weiße zweigesichtige Theatermaske auf dunklem Hintergrund, Symbol der Doppelpersönlichkeit', it: 'Maschera teatrale bianca a due volti su sfondo scuro, simbolo della doppia personalità', nl: 'Wit theatermasker met twee gezichten op een donkere achtergrond, symbool van een dubbele persoonlijkheid', ja: '暗い背景に置かれた、ふたつの顔を持つ白い仮面' } },
  testAmourHabitude:  { file: 'two-slippers-bed',            old: null,                  alt: { fr: "Deux paires de chaussons côte à côte au pied d'un lit fait, une rose et une lavande, dans la lumière du matin", en: "Two pairs of slippers side by side at the foot of a made bed, one pink and one lavender, in the morning light", es: "Dos pares de pantuflas una junto a la otra al pie de una cama hecha, unas rosas y otras lavanda, con la luz de la mañana", de: "Zwei Paar Hausschuhe nebeneinander am Fußende eines gemachten Betts, eines rosa und eines lavendelfarben, im Morgenlicht", it: "Due paia di pantofole affiancate ai piedi di un letto rifatto, un paio rosa e uno lavanda, nella luce del mattino", nl: 'Twee paar pantoffels naast elkaar aan het voeteneind van een opgemaakt bed, een roze en een lila, in het ochtendlicht', ja: '朝の光のなか、整えられたベッドの足もとに並ぶピンクとラベンダー色のスリッパ' } },
  testAmourAttachement: { file: 'amour-ou-attachement',   old: null,                  alt: { fr: "Une rose ancienne rose poudré posée sur du lin clair, à côté d'un cordon de coton lavande enroulé et noué serré", en: 'A dusty pink garden rose lying on pale linen, next to a coiled lavender cotton cord tied in a tight knot', es: 'Una rosa de jardín rosa empolvado sobre lino claro, junto a un cordón de algodón lavanda enrollado y atado con un nudo apretado', de: 'Eine altrosa Gartenrose auf hellem Leinen, daneben eine aufgerollte lavendelfarbene Baumwollkordel mit einem festen Knoten', it: 'Una rosa da giardino rosa antico posata su lino chiaro, accanto a un cordone di cotone lavanda arrotolato e stretto in un nodo', nl: 'Een oudroze tuinroos op licht linnen, naast een opgerold lila katoenen koord met een strakke knoop', ja: '明るいリネンの上に置かれた、くすんだピンクのオールドローズ。そばには、ぎゅっと結ばれて巻かれたラベンダー色の綿のひも' } },
  testJeLaimeEncore: { file: 'je-l-aime-encore',           old: null,                  alt: { fr: "Une bougie rose consumée presque jusqu'au bout, encore allumée d'une petite flamme, sur une coupelle lavande, avec une allumette usagée posée à côté", en: 'A pink candle burned down almost to its base, still lit with a small flame, on a lavender saucer, a spent match lying beside it', es: 'Una vela rosa consumida casi hasta la base, aún encendida con una llama pequeña, sobre un platito lavanda, con una cerilla gastada al lado', de: 'Eine fast bis zum Boden abgebrannte rosa Kerze, noch mit kleiner Flamme, auf einem lavendelfarbenen Tellerchen, daneben ein abgebranntes Streichholz', it: 'Una candela rosa consumata quasi fino alla base, ancora accesa con una piccola fiamma, su un piattino lavanda, con un fiammifero usato accanto', nl: 'Een roze kaars die bijna helemaal is opgebrand, nog aan met een klein vlammetje, op een lila schoteltje, met een afgebrande lucifer ernaast', ja: 'ほとんど燃えつきて、まだ小さな炎がともるピンクのろうそく。ラベンダー色の小皿にのり、そばには使い終わったマッチが1本' } },
  testCoupleSain:    { file: 'healthy-plant-heart',       old: 'test-couple-sain',    alt: { fr: 'Plante verte luxuriante en forme de cœur près d\'une fenêtre', en: 'Lush green heart-shaped plant by a sunny window', es: 'Planta verde con forma de corazón junto a una ventana', de: 'Üppige herzförmige grüne Pflanze am sonnigen Fenster', it: 'Rigogliosa pianta verde a forma di cuore vicino a una finestra', nl: 'Weelderige groene plant met hartvormige bladeren bij een zonnig raam', ja: '日当たりのいい窓辺で青々と茂る、ハート形の葉の観葉植物' } },
  testMariage:       { file: 'wedding-chapel-rings',      old: 'test-mariage',        alt: { fr: "Deux alliances dorées devant l'autel d'une chapelle de mariage", en: 'Two golden wedding rings before a wedding chapel altar', es: 'Dos anillos de boda dorados ante el altar de una capilla', de: 'Zwei goldene Eheringe vor dem Altar einer Hochzeitskapelle', it: "Due fedi nuziali dorate davanti all'altare di una cappella", nl: 'Twee gouden trouwringen voor het altaar van een trouwkapel', ja: '結婚式のチャペルの祭壇の前に置かれた、ふたつの金色の結婚指輪' } },
  testDivorce:       { file: 'divorce-rings-papers',      old: 'test-divorce',        alt: { fr: 'Deux alliances séparées sur un document déchiré', en: 'Two wedding rings apart on a torn document', es: 'Dos anillos de boda separados sobre un documento roto', de: 'Zwei getrennte Eheringe auf einem zerrissenen Dokument', it: 'Due fedi separate su un documento strappato', nl: 'Twee trouwringen uit elkaar op een gescheurd document', ja: '破れた書類の上に、離れて置かれたふたつの結婚指輪' } },
  quizAmoureux:       { file: 'paper-hearts-string',         old: 'quiz-amoureux',       alt: { fr: "Deux cœurs en papier, un rose et un lavande, accrochés ensemble par une petite pince en bois sur une ficelle tendue", en: "Two paper hearts, one pink and one lavender, pinned together with a small wooden clothespin on a taut string", es: "Dos corazones de papel, uno rosa y otro lavanda, sujetos juntos con una pequeña pinza de madera en un cordel tenso", de: "Zwei Papierherzen, eines rosa und eines lavendelfarben, mit einer kleinen Holzklammer gemeinsam an eine gespannte Schnur geheftet", it: "Due cuori di carta, uno rosa e uno lavanda, appesi insieme con una piccola molletta di legno a uno spago teso", nl: 'Twee papieren hartjes, een roze en een lila, samen vastgeknepen met een houten wasknijper aan een strak gespannen touwtje', ja: 'ピンと張ったひもに、小さな木のクリップで一緒にとめられた、ピンクとラベンダーの紙のハートふたつ' } },
  quizTypeCouple:    { file: 'couple-type-puzzle',       old: null,                  alt: { fr: "Deux grandes pièces de puzzle en bois de formes différentes, une rose et une lavande, emboîtées au centre d'une nappe en lin", en: "Two large wooden jigsaw pieces of different shapes, one pink and one lavender, locked together in the centre of a linen tablecloth", es: "Dos grandes piezas de puzle de madera de formas distintas, una rosa y otra lavanda, encajadas en el centro de un mantel de lino", de: "Zwei große Holzpuzzleteile in unterschiedlichen Formen, eines rosa und eines lavendelfarben, in der Mitte einer Leinentischdecke ineinandergesteckt", it: "Due grandi pezzi di puzzle in legno di forme diverse, uno rosa e uno lavanda, incastrati al centro di una tovaglia di lino", nl: 'Twee grote houten puzzelstukken met verschillende vormen, een roze en een lila, in elkaar geschoven midden op een linnen tafelkleed', ja: '形の違う大きな木のパズルのピースがふたつ。ピンクとラベンダーのピースが、リネンのテーブルクロスの真ん中でぴったり組み合わさっている' } },
  quizCoquin:        { file: 'naughty-date-night',        old: 'quiz-coquin',         alt: { fr: 'Ambiance romantique : deux coupes de champagne, pétales et bougie sur un lit', en: 'Romantic setting: two champagne glasses, petals and a candle on a bed', es: 'Ambiente romántico: dos copas de champán, pétalos y una vela', de: 'Romantische Szene: zwei Sektgläser, Rosenblätter und eine Kerze', it: 'Atmosfera romantica: due calici di champagne, petali e una candela', nl: 'Romantische sfeer: twee champagneglazen, rozenblaadjes en een kaars op een bed', ja: 'ベッドの上に、シャンパングラスがふたつと花びら、キャンドル。ロマンチックな夜' } },
  quizMarrant:       { file: 'fun-confetti',              old: 'quiz-marrant',        alt: { fr: 'Confettis colorés et ballons de fête qui explosent', en: 'Colorful confetti and party balloons bursting', es: 'Confeti colorido y globos de fiesta estallando', de: 'Buntes Konfetti und platzende Partyballons', it: 'Coriandoli colorati e palloncini di festa che esplodono', nl: 'Kleurige confetti en feestballonnen die knallen', ja: '色とりどりの紙吹雪と、はじけるパーティーの風船' } },
  quizKnowledge:     { file: 'knowledge-lightbulb-heart', old: 'quiz-knowledge',      alt: { fr: 'Ampoule vintage dont le filament forme un petit cœur rouge', en: 'Vintage lightbulb with a filament shaped like a red heart', es: 'Bombilla vintage con filamento en forma de corazón rojo', de: 'Vintage-Glühbirne mit herzförmigem roten Glühfaden', it: 'Lampadina vintage con filamento a forma di cuore rosso', nl: 'Vintage gloeilamp met een gloeidraad in de vorm van een rood hartje', ja: 'フィラメントが小さな赤いハートの形をした、レトロな電球' } },
  quizMost:          { file: 'most-likely-trophy',        old: 'quiz-most',           alt: { fr: 'Trophée doré orné d\'un cœur rouge sous une pluie de confettis', en: 'Golden trophy with a red heart under falling confetti', es: 'Trofeo dorado con un corazón rojo bajo confeti', de: 'Goldener Pokal mit rotem Herz unter fallendem Konfetti', it: 'Trofeo dorato con un cuore rosso sotto i coriandoli', nl: 'Gouden trofee met een rood hartje onder vallende confetti', ja: '紙吹雪の中の、赤いハートがついた金色のトロフィー' } },
  questionsCouple:    { file: 'question-cards-fan',          old: null,                  alt: { fr: "Un éventail de cartes pastel vierges, roses, lavande et crème, étalées sur une nappe en lin, une carte légèrement soulevée", en: "A fan of blank pastel cards in pink, lavender and cream spread on a linen tablecloth, one card slightly lifted", es: "Un abanico de tarjetas pastel en blanco, rosas, lavanda y crema, extendidas sobre un mantel de lino, con una tarjeta ligeramente levantada", de: "Ein Fächer leerer Pastellkarten in Rosa, Lavendel und Creme auf einer Leinentischdecke, eine Karte leicht angehoben", it: "Un ventaglio di carte pastello bianche, rosa, lavanda e crema, sparse su una tovaglia di lino, con una carta leggermente sollevata", nl: 'Een waaier van lege pastelkaarten in roze, lavendel en crème op een linnen tafelkleed, één kaart een beetje opgetild', ja: 'リネンのテーブルクロスの上に扇のように広げた、ピンク、ラベンダー、クリーム色の白紙のカード。1枚だけ少し持ち上がっている' } },
  quizAdo:           { file: 'teen-polaroids',            old: 'quiz-ado',            alt: { fr: "Bracelets d'amitié et photos polaroïd sur un bureau", en: 'Friendship bracelets and polaroid photos on a desk', es: 'Pulseras de la amistad y fotos polaroid sobre un escritorio', de: 'Freundschaftsbänder und Polaroidfotos auf einem Schreibtisch', it: "Braccialetti dell'amicizia e foto polaroid su una scrivania", nl: 'Vriendschapsarmbandjes en polaroidfoto\'s op een bureau', ja: '机の上に並んだミサンガとポラロイド写真' } },
  testParentalite:   { file: 'baby-shoes-toys',          old: 'test-parentalite',    alt: { fr: 'Petits chaussons de bébé et jouets en bois sur une couverture', en: 'Tiny baby shoes and wooden toys on a blanket', es: 'Pequeños zapatos de bebé y juguetes de madera sobre una manta', de: 'Winzige Babyschuhe und Holzspielzeug auf einer Decke', it: 'Scarpine da neonato e giochi di legno su una coperta', nl: 'Piepkleine babyschoentjes en houten speelgoed op een dekentje', ja: '毛布の上に置かれた、小さな赤ちゃんの靴と木のおもちゃ' } },
  testVeuxEnfant:    { file: 'veux-enfant-mobile',        old: null,                  alt: { fr: "Une chambre presque vide et lumineuse, avec un mobile de petits nuages et d'étoiles en feutre près de la fenêtre et un fauteuil vide avec une couverture tricotée, dans la lumière douce du matin", en: "A bright, almost empty room with a mobile of small felt clouds and stars by the window and an empty armchair with a knitted blanket, in soft morning light", es: "Una habitación luminosa y casi vacía, con un móvil de nubecitas y estrellas de fieltro junto a la ventana y un sillón vacío con una manta de punto, en la luz suave de la mañana", de: "Ein helles, fast leeres Zimmer mit einem Mobile aus kleinen Filzwolken und Sternen am Fenster und einem leeren Sessel mit einer Strickdecke, im weichen Morgenlicht", it: "Una stanza luminosa e quasi vuota, con una giostrina di nuvolette e stelle di feltro vicino alla finestra e una poltrona vuota con una coperta a maglia, nella luce morbida del mattino", nl: "Een lichte, bijna lege kamer met een mobiel van vilten wolkjes en sterren bij het raam en een lege fauteuil met een gebreide deken, in zacht ochtendlicht", ja: '朝のやわらかな光が入る、ほとんど何もない明るい部屋。窓辺にはフェルトの雲と星のモビールが下がり、編みもののブランケットをかけた空のひじかけ椅子がある' } },
  testEmmenager:     { file: 'moving-in-boxes',          old: null,                  alt: { fr: 'Cartons de déménagement dans un appartement lumineux et vide', en: 'Moving boxes in a bright empty apartment', es: 'Cajas de mudanza en un apartamento luminoso y vacío', de: 'Umzugskartons in einer hellen leeren Wohnung', it: 'Scatole per il trasloco in un appartamento luminoso e vuoto', nl: 'Verhuisdozen in een licht, leeg appartement', ja: '明るく、がらんとした部屋に積まれた引っ越しの段ボール' } },
  calculatriceAmour: { file: 'love-calculator-hearts', old: null, alt: {"fr": "Petite machine à calculer ancienne sur une nappe de lin, un ruban de papier terminé par un cœur rose", "en": "A small vintage adding machine on a linen tablecloth, its paper ribbon ending in a pink paper heart", "es": "Pequeña máquina de calcular antigua sobre un mantel de lino, con una cinta de papel que termina en un corazón rosa", "de": "Kleine alte Rechenmaschine auf einer Leinendecke, deren Papierstreifen in einem rosa Herz endet", "it": "Piccola macchina da calcolo d'epoca su una tovaglia di lino, con un nastro di carta che termina in un cuore rosa", "nl": "Een kleine ouderwetse rekenmachine op een linnen tafelkleed, met een papierstrook die eindigt in een roze papieren hartje", "ja": "リネンのテーブルクロスの上の、小さなレトロな計算機。紙のテープの先がピンクの紙のハートになっている"} },
  // Dessinée avec nos personnages (reseaux/charte/mascottes.js), 24 décembre 2026.
  bilanCelib: { file: 'bilan-celibataire-boussole', old: null, alt: {"fr": "Un petit personnage rose, les bras levés, une boussole à la main au bord d'un chemin qui mène à un panneau à deux flèches : un cœur et une bulle de dialogue", "en": "A small pink character with raised arms, holding a compass beside a path that leads to a signpost with two arrows: a heart and a speech bubble", "es": "Un pequeño personaje rosa con los brazos en alto y una brújula en la mano, junto a un camino que lleva a una señal con dos flechas: un corazón y un bocadillo", "de": "Eine kleine rosa Figur mit erhobenen Armen und einem Kompass in der Hand an einem Weg, der zu einem Wegweiser mit zwei Pfeilen führt: ein Herz und eine Sprechblase", "it": "Un piccolo personaggio rosa con le braccia alzate e una bussola in mano, accanto a un sentiero che porta a un cartello con due frecce: un cuore e un fumetto", "nl": "Een klein roze figuurtje met de armen omhoog en een kompas in de hand, naast een pad naar een wegwijzer met twee pijlen: een hart en een tekstballon", "ja": "両手をあげ、コンパスを持った小さなピンクのキャラクター。道の先には、ハートと吹き出しの2枚の矢印看板がある"} },
  bilanCouple: { file: 'couple-check-up', old: null, alt: {"fr": "Deux petits carnets ouverts côte à côte sur une nappe de lin, l'un rose et l'autre lavande, chacun avec son stylo et une liste de cases vides, deux tasses de thé derrière", "en": "Two small open notebooks side by side on a linen tablecloth, one pink and one lavender, each with its own pen and a list of empty tick boxes, two cups of tea behind", "es": "Dos libretas abiertas una al lado de la otra sobre un mantel de lino, una rosa y otra lavanda, cada una con su bolígrafo y una lista de casillas vacías, dos tazas de té detrás", "de": "Zwei kleine aufgeschlagene Notizbücher nebeneinander auf einer Leinentischdecke, eines rosa und eines lavendelfarben, jedes mit eigenem Stift und einer Liste leerer Kästchen, dahinter zwei Tassen Tee", "it": "Due piccoli quaderni aperti uno accanto all'altro su una tovaglia di lino, uno rosa e uno lavanda, ciascuno con la sua penna e un elenco di caselle vuote, due tazze di tè dietro", "nl": "Twee kleine opengeslagen notitieboekjes naast elkaar op een linnen tafelkleed, een roze en een lavendelkleurig, elk met een eigen pen en een lijst lege vakjes, met twee koppen thee erachter", "ja": "リネンのテーブルクロスの上に並んだ、開いた小さなノート2冊。ピンクとラベンダーで、それぞれにペンと空欄のチェックボックスのリスト。奥にティーカップがふたつ。"} },
  compteurCouple: { file: 'couple-day-counter', old: null, alt: {"fr": "Un grand bocal en verre rempli de centaines de petits cœurs en papier rose et lilas, quelques-uns tombés sur la nappe de lin, deux tasses de café côte à côte", "en": "A tall glass jar filled with hundreds of tiny pink and lilac paper hearts, a few spilled on the linen tablecloth, two coffee cups side by side", "es": "Un gran tarro de cristal lleno de cientos de pequeños corazones de papel rosa y lila, algunos caídos sobre el mantel de lino, dos tazas de café juntas", "de": "Ein hohes Glas voll mit hunderten kleinen Papierherzen in Rosa und Lila, ein paar auf die Leinentischdecke gefallen, zwei Kaffeetassen nebeneinander", "it": "Un grande barattolo di vetro pieno di centinaia di piccoli cuori di carta rosa e lilla, alcuni caduti sulla tovaglia di lino, due tazzine da caffè affiancate", "nl": "Een grote glazen pot vol honderden kleine hartjes van roze en lila papier, een paar ervan gevallen op het linnen tafelkleed, twee koffiekopjes naast elkaar", "ja": "リネンのテーブルクロスの上に、ピンクとライラック色の小さな紙のハートがぎっしり詰まった背の高いガラスびん。こぼれたハートがいくつかと、並んだふたつのコーヒーカップ"} },
  bonsAmour: { file: 'bons-amour', old: null, alt: { fr: "La rose offre un bon à découper au violet tout surpris, sous trois autres bons pour un massage, un petit-déjeuner et un film.", en: "The pink character hands a coupon to the surprised purple one, under three more coupons for a massage, breakfast and a movie.", es: "El personaje rosa le regala un vale al violeta, muy sorprendido, bajo otros tres vales: masaje, desayuno y película.", de: "Die rosa Figur schenkt der überraschten lila Figur einen Gutschein, darüber drei weitere für Massage, Frühstück und Film.", it: "Il personaggio rosa regala un buono a quello viola, tutto sorpreso, sotto altri tre buoni per massaggio, colazione e film.", nl: "Het roze figuurtje geeft een bon aan het verraste paarse, onder drie andere bonnen voor een massage, ontbijt en een film.", ja: "ピンクのキャラクターが、びっくりしている紫のキャラクターに券を渡しています。上にはマッサージ、朝ごはん、映画の券が3枚。" } },
  nocesMariage: { file: 'noces-objets', old: null, alt: {"fr": "Sur une nappe de lin, une rangée de petits objets alignés comme les années d'un long mariage : du fil de coton, du cuir, un cœur en bois, une boîte en étain, un cristal, une coupelle en porcelaine, un médaillon en argent, des perles, une bague à rubis, une alliance en or et une bague de diamant posée sur une rose séchée", "en": "On a linen tablecloth, a row of small objects lined up like the years of a long marriage: cotton thread, leather, a wooden heart, a tin box, a crystal, a porcelain dish, a silver locket, pearls, a ruby ring, a gold band and a diamond ring resting on a dried rose", "es": "Sobre un mantel de lino, una fila de pequeños objetos alineados como los años de un largo matrimonio: hilo de algodón, cuero, un corazón de madera, una caja de estaño, un cristal, un platito de porcelana, un medallón de plata, perlas, un anillo de rubí, una alianza de oro y un anillo de diamante sobre una rosa seca", "de": "Auf einer Leinendecke eine Reihe kleiner Gegenstände, aufgereiht wie die Jahre einer langen Ehe: Baumwollgarn, Leder, ein Holzherz, eine Zinndose, ein Kristall, ein Porzellanschälchen, ein Silbermedaillon, Perlen, ein Rubinring, ein goldener Ehering und ein Diamantring auf einer getrockneten Rose", "it": "Su una tovaglia di lino, una fila di piccoli oggetti allineati come gli anni di un lungo matrimonio: filo di cotone, cuoio, un cuore di legno, una scatolina di stagno, un cristallo, un piattino di porcellana, un medaglione d'argento, perle, un anello con rubino, una fede d'oro e un anello con diamante appoggiato su una rosa secca", "nl": "Op een linnen tafelkleed een rij kleine voorwerpen, neergelegd als de jaren van een lang huwelijk: katoenen garen, leer, een houten hartje, een tinnen doosje, een kristal, een porseleinen schaaltje, een zilveren medaillon, parels, een robijnen ring, een gouden trouwring en een diamanten ring op een gedroogde roos", "ja": "リネンのテーブルクロスの上に、長い結婚生活の年月のように並んだ小さなものたち。綿の糸、革、木のハート、錫の小箱、水晶、磁器の小皿、銀のロケット、真珠、ルビーの指輪、金の結婚指輪、そしてドライローズの上に置かれたダイヤモンドの指輪"} },
  differenceAge: { file: 'age-gap-watches', old: null, alt: {"fr": "Deux montres posées côte à côte sur une nappe de lin, l'une ancienne au bracelet de cuir usé, l'autre moderne au bracelet en maille d'acier, leurs bracelets entremêlés, avec quelques pétales de rose séchés", "en": "Two wristwatches lying side by side on a linen tablecloth, one vintage with a worn leather strap, the other modern with a steel mesh strap, their straps intertwined, with a few dried rose petals", "es": "Dos relojes de pulsera uno al lado del otro sobre un mantel de lino, uno antiguo con la correa de cuero gastada y otro moderno con correa de malla de acero, con las correas entrelazadas y algunos pétalos de rosa secos", "de": "Zwei Armbanduhren nebeneinander auf einer Leinendecke, eine alte mit abgenutztem Lederarmband und eine moderne mit Milanaise-Armband aus Stahl, die Armbänder ineinander verschlungen, daneben ein paar getrocknete Rosenblätter", "it": "Due orologi da polso uno accanto all'altro su una tovaglia di lino, uno d'epoca con il cinturino di cuoio consumato e uno moderno con il cinturino a maglia d'acciaio, i cinturini intrecciati, con qualche petalo di rosa secco", "nl": "Twee polshorloges naast elkaar op een linnen tafelkleed, een oud horloge met een versleten leren band en een modern horloge met een stalen schakelband, de banden in elkaar gevlochten, met een paar gedroogde rozenblaadjes", "ja": "リネンのテーブルクロスの上に並んだ、ふたつの腕時計。ひとつは使いこまれた革ベルトのアンティーク、もうひとつはスチールのメッシュベルトのモダンな時計で、ベルトどうしがからみ合い、そばにはドライローズの花びら"} },
  testAstroPrenoms:  { file: 'zodiac-astrology',          old: 'test-astro-prenoms',  alt: { fr: 'Carte astrologique avec les constellations dorées du zodiaque', en: 'Astrology chart with golden zodiac constellations', es: 'Carta astrológica con constelaciones doradas del zodiaco', de: 'Astrologie-Karte mit goldenen Sternzeichen-Konstellationen', it: 'Carta astrologica con costellazioni dorate dello zodiaco', nl: 'Astrologische kaart met de gouden sterrenbeelden van de dierenriem', ja: '黄道12星座の星座が金色で描かれた星図' } },
  testSignesChinois: { file: 'chinese-zodiac-wheel',    old: null,                  alt: { fr: "Sur une soie rouge, une roue du zodiaque chinois en bois sculpté avec ses douze animaux, deux petits jetons de laque rouge reliés par un fil rouge posés au centre, quelques pétales de prunier", en: "On red silk, a carved wooden Chinese zodiac wheel with its twelve animals, two small red lacquer tokens tied together by a red thread resting at the centre, a few plum blossom petals", es: "Sobre una seda roja, una rueda del zodiaco chino de madera tallada con sus doce animales, dos pequeñas fichas de laca roja unidas por un hilo rojo en el centro, algunos pétalos de ciruelo", de: "Auf roter Seide ein geschnitztes Holzrad des chinesischen Tierkreises mit seinen zwölf Tieren, in der Mitte zwei kleine rote Lackplättchen, durch einen roten Faden verbunden, ein paar Pflaumenblütenblätter", it: "Su una seta rossa, una ruota dello zodiaco cinese in legno intagliato con i suoi dodici animali, due piccoli gettoni di lacca rossa legati da un filo rosso posati al centro, qualche petalo di pruno", nl: "Op rode zijde een gesneden houten wiel van de Chinese dierenriem met zijn twaalf dieren, in het midden twee rode gelakte fiches verbonden door een rode draad, en een paar pruimenbloesemblaadjes", ja: '赤い絹の上に置かれた、十二支の動物が彫られた木の盤。真ん中には赤い糸で結ばれた赤い漆の小さな駒がふたつと、梅の花びらがいくつか' } },
  testDateNaissance: { file: 'birth-date-compatibility', old: null,                  alt: { fr: 'Deux calendriers ouverts côte à côte, une date entourée sur chacun, reliées par un fil rouge', en: 'Two open calendars side by side, a circled date on each, linked by a red thread', es: 'Dos calendarios abiertos uno al lado del otro, una fecha rodeada en cada uno, unidos por un hilo rojo', de: 'Zwei aufgeschlagene Kalender nebeneinander, je ein eingekreistes Datum, verbunden durch einen roten Faden', it: 'Due calendari aperti affiancati, una data cerchiata su ciascuno, uniti da un filo rosso', nl: 'Twee opengeslagen kalenders naast elkaar, op elk een omcirkelde datum, verbonden door een rode draad', ja: '並べて開いたふたつのカレンダー。それぞれの日付に丸がつけられ、赤い糸で結ばれている' } },
  testJalousie:      { file: 'jealousy-phone',           old: 'test-jalousie',       alt: { fr: 'Smartphone retourné sur une table projetant une longue ombre', en: 'Smartphone face down on a table casting a long shadow', es: 'Smartphone boca abajo sobre una mesa con una larga sombra', de: 'Umgedrehtes Smartphone auf einem Tisch mit langem Schatten', it: 'Smartphone capovolto su un tavolo con una lunga ombra', nl: 'Een omgedraaide smartphone op een tafel, met een lange schaduw', ja: 'テーブルに伏せて置かれ、長い影を落とすスマートフォン' } },
  jeuActionVerite:    { file: 'spinning-bottle-cushions',    old: null,                  alt: { fr: "Une bouteille en verre couchée sur un parquet au milieu d'un cercle de coussins roses, lavande et crème, une guirlande lumineuse derrière", en: "A glass bottle lying on a wooden floor in the middle of a circle of pink, lavender and cream cushions, string lights glowing behind", es: "Una botella de vidrio tumbada en el suelo de madera en medio de un círculo de cojines rosas, lavanda y crema, con luces de guirnalda detrás", de: "Eine Glasflasche liegt auf einem Holzboden inmitten eines Kreises aus rosa, lavendelfarbenen und cremefarbenen Kissen, dahinter eine leuchtende Lichterkette", it: "Una bottiglia di vetro distesa su un pavimento di legno al centro di un cerchio di cuscini rosa, lavanda e crema, con una ghirlanda luminosa dietro", nl: 'Een glazen fles op een houten vloer in een kring van roze, lavendelkleurige en crèmekleurige kussens, met een lichtslinger erachter', ja: 'ピンク、ラベンダー、クリーム色のクッションが輪になって並ぶ木の床の真ん中に、ガラスのボトルが横たわっている。うしろには、明かりのついたガーランドライト' } },
  jeuActionVeriteHot: { file: 'silk-blindfold-card',         old: null,                  alt: { fr: "Un bandeau de soie rouge plié et une carte à jouer face cachée sur des draps de satin sombre, une bougie floue en arrière-plan", en: "A folded red silk blindfold and a playing card face down on dark satin sheets, a blurred candle in the background", es: "Un antifaz de seda roja doblado y una carta boca abajo sobre sábanas de satén oscuro, con una vela desenfocada al fondo", de: "Eine gefaltete rote Seidenaugenbinde und eine verdeckte Spielkarte auf dunklen Satinlaken, im Hintergrund eine unscharfe Kerze", it: "Una benda di seta rossa piegata e una carta da gioco coperta su lenzuola di raso scuro, con una candela sfocata sullo sfondo", nl: 'Een opgevouwen rode zijden blinddoek en een speelkaart met de beeldzijde naar onder op donkere satijnen lakens, met een vage kaars op de achtergrond', ja: '暗いサテンのシーツの上に、たたんだ赤いシルクの目隠しと、裏向きのトランプが1枚。うしろに、ぼんやりとろうそくの明かり' } },
  testSuisJeAmoureux: { file: 'daisy-petals',                old: null,                  alt: { fr: "Une marguerite presque entièrement effeuillée sur une table en bois clair, ses pétales éparpillés à côté, une serviette en lin pliée", en: "A daisy almost fully plucked on a pale wooden table, its petals scattered beside it, a folded linen napkin", es: "Una margarita casi deshojada del todo sobre una mesa de madera clara, con los pétalos esparcidos al lado y una servilleta de lino doblada", de: "Ein fast vollständig abgezupftes Gänseblümchen auf einem hellen Holztisch, die Blütenblätter daneben verstreut, eine gefaltete Leinenserviette", it: "Una margherita quasi del tutto sfogliata su un tavolo di legno chiaro, i petali sparsi accanto e un tovagliolo di lino piegato", nl: 'Een margriet die bijna helemaal is uitgeplukt op een lichte houten tafel, de blaadjes ernaast verspreid, met een opgevouwen linnen servet', ja: '明るい木のテーブルの上で、花びらをほとんど摘まれたマーガレット。そばに散らばった花びらと、たたんだリネンのナプキン' } },
  testKarmique:       { file: 'red-thread-infinity',         old: null,                  alt: { fr: "Un fil rouge posé en forme de boucle infinie sur du velours sombre, quelques petites étoiles dorées autour", en: "A red thread laid out as an infinity loop on dark velvet, a few tiny golden stars scattered around", es: "Un hilo rojo dispuesto en forma de bucle infinito sobre terciopelo oscuro, con algunas pequeñas estrellas doradas alrededor", de: "Ein roter Faden, als Unendlichkeitsschleife auf dunklem Samt gelegt, ein paar winzige goldene Sterne darum", it: "Un filo rosso disposto a forma di infinito su velluto scuro, con qualche piccola stella dorata intorno", nl: 'Een rode draad in de vorm van een oneindigheidsteken op donker fluweel, met een paar kleine gouden sterretjes eromheen', ja: '暗いベルベットの上に無限大の形に置かれた赤い糸と、まわりに散らばる小さな金色の星' } },
  testAmeSoeur:       { file: 'two-halves-stone',            old: null,                  alt: { fr: "Les deux moitiés d'un galet fendu posées à quelques centimètres l'une de l'autre sur du lin clair, leurs bords cassés faits pour s'emboîter", en: "The two halves of a split pebble lying a few centimetres apart on pale linen, their broken edges made to fit together", es: "Las dos mitades de un guijarro partido a pocos centímetros una de otra sobre lino claro, con los bordes rotos hechos para encajar", de: "Die beiden Hälften eines gespaltenen Kieselsteins liegen wenige Zentimeter voneinander entfernt auf hellem Leinen, ihre Bruchkanten passen genau zusammen", it: "Le due metà di un sasso spezzato a pochi centimetri l'una dall'altra su lino chiaro, con i bordi rotti fatti per incastrarsi", nl: 'De twee helften van een gespleten kiezelsteen, een paar centimeter uit elkaar op licht linnen, met breukranden die precies in elkaar passen', ja: '明るいリネンの上に少し離して置かれた、割れた小石のふたつのかけら。割れ目はぴったり合う形をしている' } },
  quizGenant:         { file: 'hidden-pink-note',            old: 'quiz-genant',         alt: { fr: "Un mot en papier rose plié, à moitié glissé sous un coussin lavande sur un canapé, un coin qui dépasse", en: "A folded pink paper note half tucked under a lavender cushion on a sofa, one corner peeking out", es: "Una nota de papel rosa doblada, medio escondida bajo un cojín lavanda en un sofá, con una esquina asomando", de: "Ein gefalteter rosa Zettel, halb unter ein lavendelfarbenes Kissen auf einem Sofa geschoben, eine Ecke schaut heraus", it: "Un biglietto di carta rosa piegato, mezzo nascosto sotto un cuscino lavanda su un divano, con un angolo che spunta", nl: 'Een opgevouwen roze papiertje, half onder een lila kussen op een bank geschoven, met één hoekje dat eruit steekt', ja: 'ソファのラベンダー色のクッションの下に、半分だけ隠れた折りたたまれたピンクのメモ' } },
  testLangageAmour:  { file: 'love-languages-gift',       old: 'test-langage-amour',  alt: { fr: 'Un cadeau, une carte vierge, un réveil, une tasse de thé et une écharpe alignés sur une table, pour le test des langages de l\'amour', en: 'A gift, a blank card, an alarm clock, a cup of tea and a scarf lined up on a table, for the love languages test', es: 'Un regalo, una tarjeta en blanco, un despertador, una taza de té y una bufanda alineados sobre una mesa, para el test de los lenguajes del amor', de: 'Ein Geschenk, eine leere Karte, ein Wecker, eine Tasse Tee und ein Schal in einer Reihe auf einem Tisch, für den Test der Sprachen der Liebe', it: 'Un regalo, un biglietto bianco, una sveglia, una tazza di tè e una sciarpa allineati su un tavolo, per il test dei linguaggi dell\'amore', nl: 'Een cadeautje, een lege kaart, een wekker, een kop thee en een sjaal naast elkaar op een tafel, voor de test van de liefdestalen', ja: 'テーブルに並んだプレゼント、白いカード、目覚まし時計、紅茶のカップとマフラー。ラブランゲージ診断のイメージ' } },
  testPersonnalite:  { file: 'love-personality-mirror',   old: null,                  alt: { fr: "Quatre cœurs de couleurs différentes posés côte à côte sur un fond clair", en: 'Four hearts in different colours side by side on a light background', es: 'Cuatro corazones de colores distintos, uno al lado del otro, sobre fondo claro', de: 'Vier Herzen in verschiedenen Farben nebeneinander auf hellem Hintergrund', it: 'Quattro cuori di colori diversi, uno accanto all\'altro, su fondo chiaro', nl: 'Vier hartjes in verschillende kleuren naast elkaar op een lichte achtergrond', ja: '明るい背景に並んだ、色のちがう4つのハート' } },
  quizTuPreferes:    { file: 'would-you-rather-doors',    old: 'quiz-tu-preferes',    alt: { fr: 'Deux portes, une rose et une bleue, symbolisant un choix', en: 'Two doors, one pink and one blue, symbolizing a choice', es: 'Dos puertas, una rosa y una azul, que simbolizan una elección', de: 'Zwei Türen, eine rosa und eine blaue, als Symbol einer Wahl', it: 'Due porte, una rosa e una blu, simbolo di una scelta', nl: 'Twee deuren, een roze en een blauwe, als symbool voor een keuze', ja: '選択をあらわす、ピンクと青のふたつのドア' } },
  testPurete:        { file: 'purity-thermometer',        old: null,                  alt: { fr: 'Cinq verres alignés sur une table, du plus clair au plus foncé, pour le test de pureté en couple', en: 'Five glasses lined up on a table, from the palest to the darkest, for the couple purity test', es: 'Cinco vasos alineados sobre una mesa, del más claro al más oscuro, para el test de pureza en pareja', de: 'Fünf Gläser in einer Reihe auf einem Tisch, vom hellsten zum dunkelsten, für den Reinheitstest für Paare', it: 'Cinque bicchieri allineati su un tavolo, dal più chiaro al più scuro, per il test di purezza di coppia', nl: 'Vijf glazen naast elkaar op een tafel, van het lichtste tot het donkerste, voor de puriteitstest voor koppels', ja: 'テーブルに並んだ5つのグラス。いちばん薄い色からいちばん濃い色まで、ピュア度診断のイメージ' } },
  quizVraiFaux:      { file: 'true-false-cards',          old: 'quiz-vrai-faux',      alt: { fr: 'Deux cartes en bois : une coche verte et une croix rouge', en: 'Two wooden cards: a green check and a red cross', es: 'Dos tarjetas de madera: una marca verde y una cruz roja', de: 'Zwei Holzkarten: ein grünes Häkchen und ein rotes Kreuz', it: 'Due carte di legno: un segno verde e una croce rossa', nl: 'Twee houten kaartjes: een groen vinkje en een rood kruis', ja: '緑のチェックマークと赤いバツ印が描かれた、2枚の木のカード' } },
  testAttachement:   { file: 'attachment-knot',           old: 'test-attachement',    alt: { fr: 'Deux rubans de soie rose et rouge noués ensemble', en: 'Two silk ribbons, pink and red, tied together in a knot', es: 'Dos cintas de seda, rosa y roja, atadas en un nudo', de: 'Zwei Seidenbänder, rosa und rot, zu einem Knoten gebunden', it: 'Due nastri di seta, rosa e rosso, annodati insieme', nl: 'Twee zijden linten, roze en rood, in een knoop aan elkaar gebonden', ja: 'ひとつに結ばれた、ピンクと赤の2本のシルクのリボン' } },
  testDependance:    { file: 'anchor-heart',            alt: { fr: "Petite ancre de bateau attachée à un ballon rouge en forme de cœur qui s'élève", en: 'Small boat anchor tied to a rising red heart-shaped balloon', es: 'Pequeña ancla de barco atada a un globo rojo en forma de corazón que se eleva', de: 'Kleiner Bootsanker an einem aufsteigenden roten Herzballon', it: 'Piccola ancora legata a un palloncino rosso a forma di cuore che sale', nl: 'Een klein scheepsanker vastgemaakt aan een rode hartballon die opstijgt', ja: '空にのぼっていく赤いハートの風船に結ばれた、小さな船のいかり' } },
  testConfiance:     { file: 'trust-bridge',             old: 'test-confiance',      alt: { fr: 'Pont de bois traversant une eau calme au lever du soleil', en: 'Wooden footbridge crossing calm water at sunrise', es: 'Puente de madera sobre aguas tranquilas al amanecer', de: 'Holzsteg über ruhigem Wasser bei Sonnenaufgang', it: "Ponte di legno su acque calme all'alba", nl: 'Een houten loopbrug over kalm water bij zonsopgang', ja: '朝日のなか、静かな水の上にかかる木の橋' } },
  testInfidelite:    { file: 'infidelity-hidden-phone',   old: null,                  alt: { fr: 'Alliance retirée à côté d\'un téléphone au message caché', en: 'A wedding ring removed beside a phone with a hidden message', es: 'Un anillo de boda junto a un teléfono con un mensaje oculto', de: 'Ein abgelegter Ehering neben einem Handy mit versteckter Nachricht', it: 'Una fede tolta accanto a un telefono con un messaggio nascosto', nl: 'Een afgedane trouwring naast een telefoon met een verborgen bericht', ja: '外された結婚指輪のそばに、メッセージを隠したスマートフォン' } },
  testCouche:        { file: 'unmade-bed-earring',       old: null,                  alt: { fr: "Un lit défait avec deux oreillers et une boucle d'oreille inconnue posée sur le drap", en: 'An unmade bed with two pillows and an unfamiliar earring left on the sheet', es: 'Una cama deshecha con dos almohadas y un pendiente desconocido sobre la sábana', de: 'Ein zerwühltes Bett mit zwei Kissen und einem fremden Ohrring auf dem Laken', it: "Un letto sfatto con due cuscini e un orecchino sconosciuto sul lenzuolo", nl: 'Een onopgemaakt bed met twee kussens en een onbekende oorbel op het laken', ja: '枕がふたつある乱れたベッドと、シーツの上に落ちた見覚えのないピアス' } },
  testSecret:        { file: 'heart-on-window',            old: null,                  alt: { fr: "Un cœur dessiné du bout du doigt sur une vitre embuée, devant une lumière douce", en: 'A heart drawn with a fingertip on a misted window, in front of soft light', es: 'Un corazón dibujado con el dedo en un cristal empañado, ante una luz suave', de: 'Ein mit dem Finger auf eine beschlagene Scheibe gemaltes Herz vor sanftem Licht', it: "Un cuore disegnato con un dito su un vetro appannato, davanti a una luce soffusa", nl: 'Een hartje dat met een vingertop op een beslagen ruit is getekend, voor een zacht licht', ja: '曇った窓ガラスに指先で描かれたハート。向こうにはやわらかな光' } },
  testDistanceAime:  { file: 'night-call-glow',            old: null,                  alt: { fr: "Un téléphone posé sur un lit la nuit, l'écran allumé qui éclaire un halo en forme de cœur", en: 'A phone lying on a bed at night, its lit screen casting a heart-shaped glow', es: 'Un móvil sobre una cama de noche, con la pantalla encendida proyectando un halo con forma de corazón', de: 'Ein Handy nachts auf einem Bett, dessen leuchtender Bildschirm einen herzförmigen Schein wirft', it: "Un telefono su un letto di notte, lo schermo acceso che proietta un alone a forma di cuore", nl: 'Een telefoon \'s nachts op een bed, het verlichte scherm geeft een gloed in de vorm van een hart', ja: '夜のベッドに置かれたスマホ。光る画面が、ハートの形をした光の輪をつくっている' } },
  testEx:            { file: 'unsent-message',             old: null,                  alt: { fr: "Un message écrit mais jamais envoyé sur un écran de téléphone, dans une pièce sombre", en: 'A message typed but never sent on a phone screen, in a dark room', es: 'Un mensaje escrito pero nunca enviado en la pantalla de un móvil, en una habitación a oscuras', de: 'Eine getippte, nie gesendete Nachricht auf einem Handybildschirm in einem dunklen Zimmer', it: "Un messaggio scritto ma mai inviato sullo schermo di un telefono, in una stanza buia", nl: 'Een getypt maar nooit verstuurd bericht op een telefoonscherm, in een donkere kamer', ja: '暗い部屋で光るスマホの画面に、書いたまま送らなかったメッセージ' } },
  // Photos générées pour la page (28 octobre 2026), jamais un visage.
  testEncoreAmoureuxEx: { file: 'ex-empty-bed',          old: null,                  alt: { fr: "Une femme de dos, assise sur un lit défait près de la fenêtre, et sur l'autre oreiller le pull gris de celui qui est parti", en: 'A woman seen from behind, sitting on an unmade bed by the window, with the grey sweater of the person who left lying on the other pillow', es: 'Una mujer de espaldas, sentada en una cama deshecha junto a la ventana, y en la otra almohada el jersey gris de quien se fue', de: 'Eine Frau von hinten, auf einem ungemachten Bett am Fenster, auf dem anderen Kissen der graue Pullover dessen, der gegangen ist', it: "Una donna di spalle, seduta su un letto disfatto vicino alla finestra, e sull'altro cuscino il maglione grigio di chi se n'è andato", nl: 'Een vrouw van achteren gezien, op een onopgemaakt bed bij het raam, met op het andere kussen de grijze trui van degene die is weggegaan', ja: '窓辺の乱れたベッドに、背を向けて座る女性。もう片方の枕には、出ていった人のグレーのセーター' } },
  testOublierEx:     { file: 'footprints-tide',          old: null,                  alt: { fr: "Des traces de pas sur une plage au soleil couchant, que la marée montante commence à effacer", en: 'Footprints on a beach at sunset, slowly being washed away by the rising tide', es: 'Huellas de pasos en una playa al atardecer, que la marea empieza a borrar', de: 'Fußspuren an einem Strand bei Sonnenuntergang, die die steigende Flut langsam verwischt', it: 'Impronte di passi su una spiaggia al tramonto, che la marea sta cominciando a cancellare', nl: 'Voetsporen op een strand bij zonsondergang, die het opkomende tij langzaam begint uit te wissen', ja: '夕暮れの砂浜に残った足あとを、満ちてくる潮が少しずつ消していく' } },
  testExRevenir:     { file: 'ex-door-ajar',             old: null,                  alt: { fr: "La porte d'entrée d'une maison restée entrouverte à la tombée de la nuit, une lumière chaude passe par l'entrebâillement", en: 'A front door left ajar at dusk, with warm light spilling out through the gap', es: 'La puerta de una casa entreabierta al anochecer, con una luz cálida que se cuela por la rendija', de: 'Eine Haustür, die in der Abenddämmerung einen Spalt offen steht, warmes Licht fällt nach draußen', it: 'La porta di casa socchiusa al tramonto, con una luce calda che filtra dallo spiraglio', nl: 'De voordeur van een huis die bij het vallen van de avond op een kier staat, met warm licht dat door de opening naar buiten valt', ja: '日が暮れるころ、少しだけ開いたままの玄関のドア。すき間から温かい光がもれている' } },
  testRemettreEx:    { file: 'kintsugi-vase',            old: null,                  alt: { fr: "Un vase en céramique cassé puis réparé à l'or, selon la technique japonaise du kintsugi, posé près d'une fenêtre", en: 'A ceramic vase that was broken and mended with gold using the Japanese kintsugi technique, standing by a window', es: 'Un jarrón de cerámica roto y reparado con oro, con la técnica japonesa del kintsugi, junto a una ventana', de: 'Eine zerbrochene Keramikvase, mit Gold repariert nach der japanischen Kintsugi-Technik, am Fenster', it: "Un vaso di ceramica rotto e riparato con l'oro, secondo la tecnica giapponese del kintsugi, vicino a una finestra", nl: 'Een keramische vaas die is gebroken en met goud is hersteld, volgens de Japanse kintsugi-techniek, bij een raam', ja: '割れたあと、金継ぎで金をつかって直された陶器の花びん。窓のそばに置かれている' } },
  testOublieSonEx:   { file: 'ex-keepsake-box',          old: null,                  alt: { fr: "Une vieille boîte à chaussures sortie de sous un lit, avec des lettres nouées, une rose séchée et des photos retournées", en: 'An old shoebox pulled out from under a bed, with tied-up letters, a dried rose and photos turned face down', es: 'Una vieja caja de zapatos sacada de debajo de la cama, con cartas atadas, una rosa seca y fotos boca abajo', de: 'Ein alter Schuhkarton, unter dem Bett hervorgezogen, mit zusammengebundenen Briefen, einer getrockneten Rose und umgedrehten Fotos', it: "Una vecchia scatola da scarpe tirata fuori da sotto il letto, con lettere legate, una rosa secca e foto girate al contrario", nl: 'Een oude schoenendoos onder een bed vandaan getrokken, met gebundelde brieven, een gedroogde roos en omgedraaide foto\'s', ja: 'ベッドの下から引き出された古い靴箱。ひもで束ねた手紙、ドライフラワーのバラ、裏返しの写真が入っている' } },
  testPourquoiQuitte: { file: 'keys-left-behind',        old: null,                  alt: { fr: "Un trousseau de clés et un mot plié laissés sur une console dans l'entrée, sous une patère vide", en: 'A set of keys and a folded note left on a console table in the entryway, under an empty coat hook', es: 'Un llavero y una nota doblada dejados sobre una consola en la entrada, bajo un perchero vacío', de: 'Ein Schlüsselbund und ein gefalteter Zettel auf einer Kommode im Flur, unter einem leeren Garderobenhaken', it: "Un mazzo di chiavi e un biglietto piegato lasciati su una consolle all'ingresso, sotto un appendiabiti vuoto", nl: 'Een sleutelbos en een opgevouwen briefje, achtergelaten op een tafeltje in de hal, onder een lege kapstok', ja: '玄関の台に置いていかれた鍵の束と、たたんだメモ。上には何もかかっていないコートかけ' } },
  testAimeEncore:     { file: 'two-pillows-one-untouched',   old: null,                  alt: { fr: "Un lit vu de dessus avec deux oreillers : l'un froissé, le drap rabattu, l'autre parfaitement lisse et intact", en: "A bed seen from above with two pillows: one crumpled with the sheet turned back, the other perfectly smooth and untouched", es: "Una cama vista desde arriba con dos almohadas: una arrugada con la sábana retirada, la otra perfectamente lisa e intacta", de: "Ein Bett von oben mit zwei Kissen: eines zerknittert mit zurückgeschlagenem Laken, das andere vollkommen glatt und unberührt", it: "Un letto visto dall'alto con due cuscini: uno spiegazzato con il lenzuolo ripiegato, l'altro perfettamente liscio e intatto", nl: 'Een bed van bovenaf met twee kussens: het ene verfrommeld met het laken teruggeslagen, het andere glad en onaangeroerd', ja: '上から見たベッドにふたつの枕。ひとつはしわが寄って布団がめくれ、もうひとつはしわひとつなく、手つかずのまま' } },
  testEmprise:       { file: 'open-birdcage-window',        old: null,                  alt: { fr: "Une cage à oiseaux vide, la porte grande ouverte, posée sur le rebord d'une fenêtre avec quelques plumes", en: 'An empty birdcage with its door wide open on a windowsill, a few feathers left behind', es: 'Una jaula de pájaros vacía con la puerta abierta de par en par en el alféizar de una ventana, con algunas plumas', de: 'Ein leerer Vogelkäfig mit weit offener Tür auf einer Fensterbank, ein paar Federn liegen daneben', it: 'Una gabbia per uccelli vuota con la porta spalancata sul davanzale di una finestra, con qualche piuma', nl: 'Een lege vogelkooi met het deurtje wijd open op een vensterbank, er liggen nog een paar veren', ja: '窓辺に置かれた、扉が大きく開いた空っぽの鳥かごと、何枚かの羽根' } },
  testTrouverAmour:   { file: 'compass-heart-map',           old: null,                  alt: { fr: "Une boussole en laiton ouverte sur une nappe en lin, l'aiguille remplacée par un petit cœur rose, à côté d'une carte pliée et d'un brin de lavande", en: "An open brass compass on a linen tablecloth, its needle replaced by a small pink heart, next to a folded map and a sprig of lavender", es: "Una brújula de latón abierta sobre un mantel de lino, con la aguja sustituida por un pequeño corazón rosa, junto a un mapa doblado y una ramita de lavanda", de: "Ein geöffneter Messingkompass auf einer Leinentischdecke, die Nadel durch ein kleines rosa Herz ersetzt, neben einer gefalteten Karte und einem Lavendelzweig", it: "Una bussola di ottone aperta su una tovaglia di lino, con l'ago sostituito da un piccolo cuore rosa, accanto a una mappa piegata e a un rametto di lavanda", nl: 'Een open koperen kompas op een linnen tafelkleed, met een klein roze hartje als naald, naast een opgevouwen kaart en een takje lavendel', ja: 'リネンのテーブルクロスの上で開いた真ちゅうのコンパス。針の代わりに小さなピンクのハートがついていて、横に折りたたんだ地図とラベンダーの小枝' } },
  testCelibataire:    { file: 'magnifier-paper-heart',       old: null,                  alt: { fr: "Une loupe ancienne à manche en bois posée sur une nappe en lin, sa lentille au-dessus d'un petit cœur en papier rose, à côté d'un carnet lavande fermé et d'un crayon", en: 'An old magnifying glass with a wooden handle on a linen tablecloth, its lens over a small pink paper heart, next to a closed lavender notebook and a pencil', es: 'Una lupa antigua con mango de madera sobre un mantel de lino, con la lente sobre un pequeño corazón de papel rosa, junto a un cuaderno lavanda cerrado y un lápiz', de: 'Eine alte Lupe mit Holzgriff auf einer Leinentischdecke, die Linse über einem kleinen rosa Papierherz, daneben ein geschlossenes lavendelfarbenes Notizbuch und ein Bleistift', it: "Una vecchia lente d'ingrandimento con manico di legno su una tovaglia di lino, la lente sopra un piccolo cuore di carta rosa, accanto a un quaderno lavanda chiuso e a una matita", nl: 'Een oude loep met een houten handvat op een linnen tafelkleed, de lens boven een klein roze papieren hartje, naast een dicht lavendelkleurig notitieboekje en een potlood', ja: 'リネンのテーブルクロスに置かれた、木の持ち手の古い虫めがね。レンズの下に小さなピンクの紙のハートがあり、横に閉じたラベンダー色のノートと鉛筆' } },
  testCoupleOuCelibat: { file: 'couple-ou-celibat',           old: null,                  alt: { fr: "Un fauteuil en velours rose à une place et un canapé lavande à deux places posés côte à côte devant une grande fenêtre, dans une pièce claire", en: 'A rose-pink velvet armchair for one and a lavender two-seater sofa side by side in front of a large window, in a bright room', es: 'Un sillón de terciopelo rosa para una persona y un sofá lavanda de dos plazas, uno al lado del otro delante de un gran ventanal, en una habitación luminosa', de: 'Ein rosa Samtsessel für eine Person und ein lavendelfarbenes Zweisitzersofa nebeneinander vor einem großen Fenster, in einem hellen Raum', it: "Una poltrona di velluto rosa a un posto e un divano lavanda a due posti, uno accanto all'altro davanti a una grande finestra, in una stanza luminosa", nl: 'Een roze fluwelen fauteuil voor één persoon en een lavendelkleurige tweezitsbank naast elkaar voor een groot raam, in een lichte kamer', ja: '明るい部屋の大きな窓の前に並んだ、ピンクのベルベットのひとり掛けソファと、ラベンダー色のふたり掛けソファ' } },
  testCompatSexuelle: { file: 'rubans-noues-draps',   old: null,                  alt: { fr: "Deux rubans de soie, un rose et un lavande, noués ensemble au milieu de draps de lin froissés, deux oreillers flous à l'arrière-plan dans la lumière du matin", en: 'Two silk ribbons, one pink and one lavender, knotted together in the middle of rumpled linen sheets, two blurred pillows in the background in the morning light', es: 'Dos cintas de seda, una rosa y otra lavanda, anudadas en medio de unas sábanas de lino arrugadas, con dos almohadas desenfocadas al fondo en la luz de la mañana', de: 'Zwei Seidenbänder, ein rosafarbenes und ein lavendelfarbenes, in der Mitte zerwühlter Leinenlaken miteinander verknotet, im Hintergrund zwei unscharfe Kissen im Morgenlicht', it: "Due nastri di seta, uno rosa e uno lavanda, annodati insieme in mezzo a lenzuola di lino stropicciate, con due cuscini sfocati sullo sfondo nella luce del mattino", nl: 'Twee zijden linten, een roze en een lavendelkleurige, aan elkaar geknoopt tussen verkreukelde linnen lakens, met twee wazige kussens op de achtergrond in het ochtendlicht', ja: '朝の光の中、しわの寄ったリネンのシーツの上で結ばれた、ピンクとラベンダーのシルクのリボン。奥にぼんやりと枕がふたつ' } },
  testQuiAime:       { file: 'qui-aime-balance',          old: null,                  alt: { fr: "Une balance ancienne en laiton sur une table en bois près d'une fenêtre, ses deux plateaux remplis de cœurs en papier rouges et roses, presque à l'équilibre, avec un brin de lavande posé à côté", en: 'An antique brass balance scale on a wooden table by a window, both pans filled with red and pink paper hearts, almost level, with a sprig of lavender beside it', es: 'Una balanza antigua de latón sobre una mesa de madera junto a una ventana, con los dos platillos llenos de corazones de papel rojos y rosas, casi en equilibrio, y una ramita de lavanda al lado', de: 'Eine alte Messingwaage auf einem Holztisch am Fenster, beide Schalen voller roter und rosa Papierherzen, fast im Gleichgewicht, daneben ein Lavendelzweig', it: "Un'antica bilancia di ottone su un tavolo di legno vicino a una finestra, con i due piatti pieni di cuori di carta rossi e rosa, quasi in equilibrio, e un rametto di lavanda accanto", nl: 'Een antieke koperen weegschaal op een houten tafel bij het raam, met in beide schalen rode en roze papieren hartjes, bijna in evenwicht, met een takje lavendel ernaast', ja: '窓辺の木のテーブルに置かれた、真鍮のアンティークの天秤。ふたつの皿には赤とピンクの紙のハートがのり、ほとんどつり合っている。そばにはラベンダーがひと枝' } },
  testEstCeLeBon:    { file: 'right-person-key',         old: null,                  alt: { fr: "Sur une table en bois clair, un trousseau de vieilles clés en laiton posé en désordre à gauche et, à droite, une seule clé glissée dans la serrure d'une petite porte peinte en bleu pâle, entrouverte, d'où passe une lumière chaude", en: "On a light wooden table, a bunch of old brass keys lying in a tangle on the left and, on the right, a single key in the lock of a small pale blue painted door, slightly ajar, with warm light coming through", es: "Sobre una mesa de madera clara, un manojo de viejas llaves de latón desordenado a la izquierda y, a la derecha, una sola llave metida en la cerradura de una pequeña puerta pintada de azul pálido, entreabierta, por la que pasa una luz cálida", de: "Auf einem hellen Holztisch links ein Bund alter Messingschlüssel in einem Durcheinander und rechts ein einzelner Schlüssel im Schloss einer kleinen, hellblau gestrichenen Tür, die einen Spalt offen steht und warmes Licht durchlässt", it: "Su un tavolo di legno chiaro, a sinistra un mazzo di vecchie chiavi d'ottone in disordine e, a destra, una sola chiave infilata nella serratura di una piccola porta dipinta di azzurro pallido, socchiusa, da cui passa una luce calda", nl: 'Op een lichte houten tafel ligt links een bos oude koperen sleutels door elkaar, en rechts zit één sleutel in het slot van een klein lichtblauw deurtje dat op een kier staat en warm licht doorlaat', ja: '明るい木のテーブルの左に古い真鍮の鍵の束、右には淡い水色の小さな扉の鍵穴に1本だけ差しこまれた鍵。少し開いた扉から、あたたかい光がもれている' } },
  testPretRelation:  { file: 'new-relationship-sprout',  old: null,                  alt: { fr: "Sur un rebord de fenêtre, un vieil album photo fermé à gauche et, à droite, une jeune pousse verte dans un pot en terre cuite, une petite clé en laiton posée à côté", en: "On a windowsill, an old closed photo album on the left and, on the right, a fresh green sprout in a terracotta pot with a small brass key beside it", es: "En el alféizar de una ventana, un viejo álbum de fotos cerrado a la izquierda y, a la derecha, un brote verde en una maceta de barro con una pequeña llave de latón al lado", de: "Auf einer Fensterbank links ein altes, geschlossenes Fotoalbum und rechts ein frischer grüner Trieb in einem Terrakottatopf, daneben ein kleiner Messingschlüssel", it: "Su un davanzale, a sinistra un vecchio album di foto chiuso e, a destra, un germoglio verde in un vaso di terracotta con una piccola chiave d'ottone accanto", nl: 'Op een vensterbank links een oud, gesloten fotoalbum en rechts een jong groen plantje in een terracotta pot, met een klein koperen sleuteltje ernaast', ja: '窓辺に置かれた古いアルバムと、素焼きの鉢から出た緑の新芽。アルバムは閉じていて、鉢のそばに小さな真ちゅうの鍵' } },
  testDureeCelibat:  { file: 'single-hourglass-cafe',    old: null,                  alt: {"fr": "Sur une petite table de café en marbre, un sablier en laiton au sable rose à moitié écoulé, un cappuccino et un cœur en papier plié, face à une chaise vide, dans la lumière dorée d'une fin d'après-midi", "en": "On a small marble cafe table, a brass hourglass with pink sand half run through, a cappuccino and a folded paper heart, facing an empty chair, in golden late-afternoon light", "es": "Sobre una mesita de mármol de una terraza, un reloj de arena de latón con arena rosa a medio caer, un capuchino y un corazón de papel doblado, frente a una silla vacía, con la luz dorada del final de la tarde", "de": "Auf einem kleinen Marmortisch eines Cafés eine Sanduhr aus Messing mit halb durchgelaufenem rosa Sand, ein Cappuccino und ein gefaltetes Papierherz, gegenüber ein leerer Stuhl, im goldenen Licht des späten Nachmittags", "it": "Su un tavolino di marmo di un caffè, una clessidra d'ottone con la sabbia rosa a metà, un cappuccino e un cuore di carta piegato, davanti a una sedia vuota, nella luce dorata del tardo pomeriggio", "nl": "Op een klein marmeren cafétafeltje een koperen zandloper met roze zand die half is doorgelopen, een cappuccino en een gevouwen papieren hartje, tegenover een lege stoel, in het gouden licht van het eind van de middag", "ja": "大理石の小さなカフェテーブルに、ピンクの砂が半分落ちた真ちゅうの砂時計とカプチーノ、折りたたんだ紙のハート。向かいには誰も座っていない椅子があり、夕方の金色の光が差している"} },
  testAmourAmi:      { file: 'friendship-bracelets-heart',  old: null,                  alt: { fr: "Deux bracelets d'amitié tressés, un rose et un lavande, entrelacés en forme de cœur sur une table en bois", en: 'Two braided friendship bracelets, one pink and one lavender, intertwined into a heart on a wooden table', es: 'Dos pulseras de la amistad trenzadas, una rosa y otra lavanda, entrelazadas en forma de corazón sobre una mesa de madera', de: 'Zwei geflochtene Freundschaftsbändchen, eines rosa und eines lavendelblau, herzförmig verschlungen auf einem Holztisch', it: "Due braccialetti dell'amicizia intrecciati, uno rosa e uno lavanda, uniti a forma di cuore su un tavolo di legno", nl: 'Twee gevlochten vriendschapsbandjes, een roze en een lila, in de vorm van een hart door elkaar gevlochten op een houten tafel', ja: 'ピンクとラベンダー色の、編んだミサンガがふたつ。木のテーブルの上で絡み合い、ハートの形になっている' } },
  testChargeMentale: { file: 'sticky-notes-fridge',        old: null,                  alt: { fr: "Une porte de réfrigérateur couverte de listes et de pense-bêtes qui se chevauchent", en: 'A fridge door covered in overlapping lists and reminder notes', es: 'Una puerta de nevera cubierta de listas y notas recordatorias superpuestas', de: 'Eine Kühlschranktür voller sich überlappender Listen und Merkzettel', it: "Una porta di frigorifero coperta di liste e promemoria sovrapposti", nl: 'Een koelkastdeur vol lijstjes en memobriefjes die over elkaar heen geplakt zijn', ja: 'リストやメモが重なり合って、すき間なく貼られた冷蔵庫のドア' } },
  quizRencontre:      { file: 'bistro-table-two-chairs',     old: null,                  alt: { fr: "Une petite table de bistrot en terrasse avec deux chaises vides face à face, une fleur dans un vase fin, des guirlandes lumineuses floues derrière", en: "A small bistro table on a terrace with two empty chairs facing each other, a flower in a slim vase, blurred string lights behind", es: "Una pequeña mesa de bistró en una terraza con dos sillas vacías frente a frente, una flor en un jarrón fino y luces de guirnalda desenfocadas detrás", de: "Ein kleiner Bistrotisch auf einer Terrasse mit zwei leeren Stühlen einander gegenüber, eine Blume in einer schmalen Vase, dahinter unscharfe Lichterketten", it: "Un tavolino da bistrot su una terrazza con due sedie vuote una di fronte all'altra, un fiore in un vaso sottile e ghirlande luminose sfocate dietro", nl: 'Een klein bistrotafeltje op een terras met twee lege stoelen tegenover elkaar, een bloem in een slank vaasje en wazige lichtslingers op de achtergrond', ja: 'テラス席の小さなカフェテーブルと、向かい合った空っぽの椅子ふたつ。細い花びんに一輪の花、うしろにぼんやり光るガーランド' } },
  // langues: sans-nl, sans-ja (jeu réservé au français, frOnly)
  zamours:            { file: 'game-show-buzzers',           old: null,                  alt: { fr: "Deux gros boutons de jeu télévisé, un rose et un violet, sur un pupitre brillant sous les lumières d'un plateau", en: "Two large game show buzzer buttons, one pink and one violet, on a glossy desk under studio lights", es: "Dos grandes pulsadores de concurso de televisión, uno rosa y otro violeta, sobre un pupitre brillante bajo las luces del plató", de: "Zwei große Buzzer einer Fernsehshow, einer rosa und einer violett, auf einem glänzenden Pult unter Studiolicht", it: "Due grossi pulsanti da quiz televisivo, uno rosa e uno viola, su un bancone lucido sotto le luci di uno studio" } },
  jeuPlateau:         { file: 'board-path-pawns',            old: null,                  alt: { fr: "Deux pions en bois, un rose et un lavande, côte à côte sur le chemin dessiné d'un plateau de jeu, un dé blanc posé à côté", en: "Two wooden pawns, one pink and one lavender, side by side on the drawn path of a board game, a white die resting nearby", es: "Dos peones de madera, uno rosa y otro lavanda, uno al lado del otro en el camino dibujado de un tablero, con un dado blanco al lado", de: "Zwei Holzspielfiguren, eine rosa und eine lavendelfarben, nebeneinander auf dem gezeichneten Pfad eines Spielbretts, ein weißer Würfel daneben", it: "Due pedine di legno, una rosa e una lavanda, fianco a fianco sul percorso disegnato di un tabellone, con un dado bianco accanto", nl: 'Twee houten pionnen, een roze en een lavendelkleurige, naast elkaar op het getekende pad van een spelbord, met een witte dobbelsteen ernaast', ja: 'ゲームボードに描かれた道の上に、ピンクとラベンダー色の木のコマがふたつ並んでいる。そばには白いサイコロ' } },
  jeuQuiDeNous:       { file: 'two-blank-signs',             old: null,                  alt: { fr: "Deux petites ardoises vierges sur chevalets, une rose et une lavande, face à face sur une nappe en lin, comme en attente de deux réponses", en: "Two small blank sign boards on easels, one pink and one lavender, facing each other on a linen tablecloth, as if waiting for two answers", es: "Dos pequeñas pizarras en blanco sobre caballetes, una rosa y otra lavanda, frente a frente en un mantel de lino, como esperando dos respuestas", de: "Zwei kleine leere Schilder auf Staffeleien, eines rosa und eines lavendelfarben, einander gegenüber auf einer Leinentischdecke, als warteten sie auf zwei Antworten", it: "Due piccole lavagnette bianche su cavalletti, una rosa e una lavanda, una di fronte all'altra su una tovaglia di lino, come in attesa di due risposte", nl: 'Twee kleine lege schoolbordjes op standaards, een roze en een lavendelkleurig, tegenover elkaar op een linnen tafelkleed, alsof ze op twee antwoorden wachten', ja: 'リネンのテーブルクロスの上で向かい合う、ピンクとラベンダーの小さな白紙のボード。ふたつの答えを待っているよう' } },
  jeuGages:           { file: 'pastel-prize-wheel',          old: null,                  alt: { fr: "Une petite roue de la fortune en bois peint aux cases pastel, rose, lavande, crème et menthe, posée sur une table de cuisine", en: "A small painted wooden prize wheel with pastel segments in pink, lavender, cream and mint, standing on a kitchen table", es: "Una pequeña ruleta de madera pintada con casillas pastel, rosa, lavanda, crema y menta, sobre una mesa de cocina", de: "Ein kleines bemaltes Glücksrad aus Holz mit Pastellfeldern in Rosa, Lavendel, Creme und Mint, auf einem Küchentisch", it: "Una piccola ruota della fortuna in legno dipinto con caselle pastello, rosa, lavanda, crema e menta, su un tavolo di cucina", nl: 'Een klein houten rad van fortuin met pastelkleurige vakken, roze, lavendel, crème en mint, op een keukentafel', ja: 'キッチンのテーブルに置かれた、木でできた小さなルーレット。マスはピンク、ラベンダー、クリーム、ミントのパステルカラー' } },
  jeuDilemmes:       { file: 'dilemma-scales-choice',    old: null,                  alt: { fr: 'Une balance en équilibre : un cadeau rose d\'un côté, un poids violet de l\'autre', en: 'A balanced scale: a pink gift on one side, a purple weight on the other', es: 'Una balanza en equilibrio: un regalo rosa a un lado, una pesa morada al otro', de: 'Eine Waage im Gleichgewicht: ein rosa Geschenk auf der einen Seite, ein violettes Gewicht auf der anderen', it: 'Una bilancia in equilibrio: un regalo rosa da un lato, un peso viola dall\'altro', nl: 'Een weegschaal in evenwicht: aan de ene kant een roze cadeautje, aan de andere kant een paars gewicht', ja: '左にピンクのプレゼント、右に紫のおもりがのって、つり合っている天びん' } },
  jeuxCouple:        { file: 'game-night-table',            old: null,                  alt: { fr: 'Soirée jeux à deux vue de dessus : plateau, pions roses et violets, dés, cartes, deux verres de vin et une bougie', en: 'Games night for two seen from above: a board, pink and purple pawns, dice, cards, two glasses of wine and a candle', es: 'Noche de juegos en pareja vista desde arriba: tablero, fichas rosas y moradas, dados, cartas, dos copas de vino y una vela', de: 'Spieleabend zu zweit von oben: Spielbrett, rosa und lila Spielfiguren, Würfel, Karten, zwei Weingläser und eine Kerze', it: 'Serata giochi in due vista dall\'alto: tabellone, pedine rosa e viola, dadi, carte, due bicchieri di vino e una candela', nl: 'Een spelletjesavond voor twee van bovenaf gezien: een speelbord, roze en paarse pionnen, dobbelstenen, kaarten, twee glazen wijn en een kaars', ja: '上から見たふたりのゲームナイト。ボードにピンクと紫のコマ、サイコロ、カード、ワインのグラスがふたつとキャンドル' } },
  testAmourAmitie:   { file: 'panneau-amour-amitie',      old: null,                  alt: { fr: 'Une rose rouge et un bracelet d\'amitié tressé posés côte à côte sur une table en bois, pour le test amour ou amitié', en: 'A red rose and a braided friendship bracelet side by side on a wooden table, for the love or friendship test', es: 'Una rosa roja y una pulsera de la amistad trenzada, una al lado de la otra sobre una mesa de madera, para el test amor o amistad', de: 'Eine rote Rose und ein geflochtenes Freundschaftsband nebeneinander auf einem Holztisch, für den Test Liebe oder Freundschaft', it: 'Una rosa rossa e un braccialetto dell\'amicizia intrecciato uno accanto all\'altro su un tavolo di legno, per il test amore o amicizia', nl: 'Een rode roos en een gevlochten vriendschapsbandje naast elkaar op een houten tafel, voor de test liefde of vriendschap', ja: '木のテーブルに並べて置かれた、赤いバラと編んだミサンガ' } },
  testCrush:          { file: 'locker-heart-note',           old: null,                  alt: { fr: "La porte d'un casier de lycée en métal clair avec un petit autocollant en forme de cœur et un mot plié glissé dans la grille", en: "A pale metal school locker door with a small heart-shaped sticker and a folded note slipped into the vent", es: "La puerta de una taquilla escolar de metal claro con una pequeña pegatina en forma de corazón y una nota doblada metida en la rejilla", de: "Eine helle Metalltür eines Schulspinds mit einem kleinen herzförmigen Aufkleber und einem gefalteten Zettel im Lüftungsschlitz", it: "La porta di un armadietto scolastico in metallo chiaro con un piccolo adesivo a forma di cuore e un biglietto piegato infilato nella griglia", nl: 'De lichte metalen deur van een schoolkluisje, met een klein hartjesstickertje en een opgevouwen briefje in de ventilatiesleuf', ja: '学校の明るい色の金属ロッカーの扉。小さなハートのシールが貼られ、通気口に折りたたんだメモが差しこまれている' } },
  testFinCouple:     { file: 'corde-effilochee',           old: null,                  alt: { fr: 'Une corde tendue, effilochée en son centre, dont il ne reste que quelques fils', en: 'A taut rope, frayed at its centre, with only a few threads still holding', es: 'Una cuerda tensa, deshilachada en el centro, de la que solo quedan unos hilos', de: 'Ein gespanntes Seil, in der Mitte ausgefranst, nur noch wenige Fäden halten', it: 'Una corda tesa, sfilacciata al centro, di cui restano solo pochi fili', nl: 'Een gespannen touw, in het midden gerafeld, waarvan nog maar een paar draden over zijn', ja: 'ぴんと張られ、まんなかがほつれて、数本の糸だけでつながっているロープ' } },
  pourContre:        { file: 'pour-contre-pouces',       old: null,                  alt: { fr: 'Une balance en laiton sur une table en bois, des pétales de rose sur un plateau et un galet sur l\'autre, pour le jeu pour ou contre en couple', en: 'A brass balance scale on a wooden table, rose petals on one pan and a pebble on the other, for the for or against couple game', es: 'Una balanza de latón sobre una mesa de madera, pétalos de rosa en un platillo y un guijarro en el otro, para el juego a favor o en contra en pareja', de: 'Eine Messingwaage auf einem Holztisch, Rosenblätter in der einen Schale und ein Kieselstein in der anderen, für das Paarspiel dafür oder dagegen', it: 'Una bilancia di ottone su un tavolo di legno, petali di rosa su un piatto e un ciottolo sull\'altro, per il gioco pro o contro in coppia', nl: 'Een koperen weegschaal op een houten tafel, rozenblaadjes in de ene schaal en een kiezelsteen in de andere, voor het spel voor of tegen als koppel', ja: '木のテーブルの上の真鍮の天びん。片方の皿にバラの花びら、もう片方に小石' } },
  jeuJamais:          { file: 'candles-blown-out',           old: null,                  alt: { fr: "Une rangée de petites bougies pastel sur un plateau en bois, trois déjà soufflées avec un filet de fumée, les autres encore allumées", en: "A row of small pastel candles on a wooden tray, three already blown out with wisps of smoke, the others still burning", es: "Una fila de pequeñas velas pastel sobre una bandeja de madera, tres ya apagadas con un hilo de humo, las demás aún encendidas", de: "Eine Reihe kleiner Pastellkerzen auf einem Holztablett, drei schon ausgeblasen mit dünnen Rauchfäden, die anderen brennen noch", it: "Una fila di piccole candele pastello su un vassoio di legno, tre già spente con un filo di fumo, le altre ancora accese", nl: 'Een rij kleine pastelkleurige kaarsjes op een houten dienblad, drie al uitgeblazen met een sliertje rook, de andere branden nog', ja: '火を吹き消したキャンドルと、まだ灯っているキャンドルが並んだ木のトレー' } },
  jeuQuestionsRapides: { file: 'rapid-buzzer',               old: null,                  alt: { fr: "Deux mains se précipitent vers un gros buzzer rouge posé sur une table en bois, dans un salon éclairé par une lampe", en: "Two hands racing toward a big red buzzer on a wooden table, in a living room lit by a lamp", es: "Dos manos se lanzan hacia un gran pulsador rojo sobre una mesa de madera, en un salón iluminado por una lámpara", de: "Zwei Hände greifen nach einem großen roten Buzzer auf einem Holztisch, in einem von einer Lampe beleuchteten Wohnzimmer", it: "Due mani si lanciano verso un grande pulsante rosso su un tavolo di legno, in un salotto illuminato da una lampada", nl: "Twee handen grijpen naar een grote rode buzzer op een houten tafel, in een woonkamer met een brandende lamp", ja: 'ランプが灯るリビングで、木のテーブルの大きな赤い早押しボタンにふたりの手がのびている' } },
  jeuxParMessage: { file: 'texting-phones', old: null, alt: {"fr": "Deux smartphones posés côte à côte sur une couverture en laine, l'un dans une coque rose, l'autre dans une coque violette, leurs écrans remplis de bulles de conversation colorées, avec un petit cœur en papier entre les deux", "en": "Two smartphones lying side by side on a wool blanket, one in a pink case and the other in a purple case, their screens full of colorful chat bubbles, with a small paper heart between them", "es": "Dos móviles uno al lado del otro sobre una manta de lana, uno con funda rosa y otro con funda morada, con las pantallas llenas de burbujas de chat de colores y un pequeño corazón de papel entre los dos", "de": "Zwei Smartphones nebeneinander auf einer Wolldecke, eines in einer rosa Hülle, das andere in einer lila Hülle, die Bildschirme voller bunter Chatblasen, dazwischen ein kleines Papierherz", "it": "Due smartphone uno accanto all'altro su una coperta di lana, uno con la cover rosa e l'altro con la cover viola, gli schermi pieni di fumetti di chat colorati, con un piccolo cuore di carta in mezzo", "nl": "Twee smartphones naast elkaar op een wollen deken, de ene in een roze hoesje, de andere in een paars hoesje, de schermen vol kleurige chatballonnen, met een klein papieren hartje ertussen", "ja": "ウールのブランケットの上に並んだスマホがふたつ。ひとつはピンク、もうひとつは紫のケースで、画面はカラフルなトークの吹き出しでいっぱい。あいだには紙の小さなハート"} },
  jeuMarguerite: { file: 'marguerite-effeuillee', old: null, alt: { fr: "Une marguerite blanche posée sur une table de jardin en bois, à moitié effeuillée, ses pétales éparpillés autour d'elle dans la lumière dorée de la fin d'après-midi", en: "A white daisy lying on a wooden garden table, half of its petals plucked and scattered around it in golden late-afternoon light", es: "Una margarita blanca sobre una mesa de jardín de madera, medio deshojada, con los pétalos esparcidos alrededor en la luz dorada del final de la tarde", de: "Eine weiße Margerite auf einem hölzernen Gartentisch, halb entblättert, die Blütenblätter rundherum verstreut im goldenen Licht des späten Nachmittags", it: "Una margherita bianca su un tavolo da giardino di legno, sfogliata a metà, con i petali sparsi intorno nella luce dorata del tardo pomeriggio", nl: "Een witte margriet op een houten tuintafel, half geplukt, met de blaadjes eromheen verspreid in het gouden licht van de late middag", ja: '夕方の金色の光のなか、木のガーデンテーブルに置かれた白いマーガレット。花びらは半分ほどつまれて、まわりに散っている' } },
  jeuNouvelAn: { file: 'nouvel-an-coupes', old: null, alt: { fr: "Deux coupes de champagne sur le rebord d'une fenêtre le soir du Nouvel An, à côté de quelques photos de l'année et de confettis dorés, avec un feu d'artifice flou dans le ciel de la ville", en: "Two coupes of champagne on a windowsill on New Year's Eve, next to a few photos from the year and gold confetti, with blurred fireworks in the city sky", es: "Dos copas de champán en el alféizar de una ventana en Nochevieja, junto a unas fotos del año y confeti dorado, con fuegos artificiales desenfocados en el cielo de la ciudad", de: "Zwei Sektschalen auf einer Fensterbank an Silvester, daneben ein paar Fotos des Jahres und goldenes Konfetti, dahinter ein unscharfes Feuerwerk über der Stadt", it: "Due coppe di champagne sul davanzale di una finestra la notte di Capodanno, accanto ad alcune foto dell'anno e a coriandoli dorati, con i fuochi d'artificio sfocati nel cielo della città", nl: "Twee champagneglazen op een vensterbank op oudejaarsavond, naast een paar foto's van het afgelopen jaar en gouden confetti, met wazig vuurwerk boven de stad", ja: '大みそかの夜、窓辺に置かれたシャンパングラスがふたつ。そばには今年の写真が何枚かと金色の紙吹雪、窓の外の夜空にはぼやけた花火' } },
  jeuQuiPourrait:     { file: 'two-cards-face-off',          old: null,                  alt: { fr: "Deux cartes vierges posées face à face sur une petite table ronde en bois, une verte et une jaune, comme prêtes à être retournées", en: "Two blank cards lying face to face on a small round wooden table, one green and one yellow, as if about to be flipped", es: "Dos cartas en blanco frente a frente sobre una pequeña mesa redonda de madera, una verde y otra amarilla, como a punto de darse la vuelta", de: "Zwei leere Karten liegen sich auf einem kleinen runden Holztisch gegenüber, eine grün und eine gelb, als würden sie gleich umgedreht", it: "Due carte bianche una di fronte all'altra su un tavolino rotondo di legno, una verde e una gialla, come pronte a essere girate", nl: 'Twee lege kaarten tegenover elkaar op een klein rond houten tafeltje, een groene en een gele, alsof ze zo omgedraaid worden', ja: '小さな丸い木のテーブルの上で向かい合う、緑と黄色の白紙のカード。今にもめくられそう' } },
  jeuOuiNon:         { file: 'oui-non-vote',           old: null,                  alt: { fr: 'Deux cartes de vote face à face, une verte pour le oui et une rouge pour le non', en: 'Two voting cards facing each other, a green one for yes and a red one for no', es: 'Dos tarjetas de voto frente a frente, una verde para el sí y una roja para el no', de: 'Zwei Abstimmungskarten einander gegenüber, eine grüne für Ja und eine rote für Nein', it: 'Due carte per votare una di fronte all\'altra, una verde per il sì e una rossa per il no', nl: 'Twee stemkaarten tegenover elkaar, een groene voor ja en een rode voor nee', ja: 'YESをあらわす緑のカードと、NOをあらわす赤のカードが向かい合った投票カード' } },
  jeuPhrases:        { file: 'deux-bulles-phrase',    old: null,                  alt: { fr: 'Deux bulles de conversation, une rose et une violette, qui finissent chacune par trois points de suspension', en: 'Two speech bubbles, one pink and one purple, each ending in three dots', es: 'Dos bocadillos de conversación, uno rosa y otro morado, que terminan con tres puntos suspensivos', de: 'Zwei Sprechblasen, eine rosa und eine violette, die beide mit drei Punkten enden', it: 'Due fumetti, uno rosa e uno viola, che finiscono entrambi con tre puntini', nl: 'Twee tekstballonnen, een roze en een paarse, die allebei eindigen op drie puntjes', ja: 'どちらも「……」で終わる、ピンクと紫のふたつのふきだし' } },
  jeuDixMais:        { file: 'macaron-fendu',         old: null,                  alt: { fr: "Une boîte de macarons pastel roses et lilas, tous parfaits sauf un, fendu en deux, quelques miettes tombées sur la nappe en lin à côté d'un ruban rose", en: 'A box of pastel pink and lilac macarons, all flawless except one cracked in half, a few crumbs on the linen tablecloth next to a pink ribbon', es: 'Una caja de macarons pastel rosas y lilas, todos perfectos menos uno, partido por la mitad, con unas migas sobre el mantel de lino junto a una cinta rosa', de: 'Eine Schachtel pastellrosa und lila Macarons, alle makellos bis auf einen, der in der Mitte gebrochen ist, daneben ein paar Krümel auf der Leinentischdecke und ein rosa Band', it: 'Una scatola di macaron pastello rosa e lilla, tutti perfetti tranne uno, spezzato a metà, con qualche briciola sulla tovaglia di lino accanto a un nastro rosa', nl: 'Een doos pastelroze en lila macarons, allemaal perfect behalve één die in tweeën is gebroken, met een paar kruimels op het linnen tafelkleed naast een roze lint', ja: 'ピンクとうす紫のマカロンが並ぶ箱。どれも完璧なのに、ひとつだけまっぷたつに割れていて、リネンのクロスにかけらが落ちている' } },
  // Le jeu de soirée pour couples : trois couples de mascottes autour d'un
  // téléphone, dessinés avec reseaux/charte/mascottes.js et rendus par
  // Chromium (pas de générateur d'images depuis une session de travail).
  jeuSoireeCouples:  { file: 'soiree-couples-mascottes', old: null, alt: { fr: "Trois couples de mascottes, roses et violettes, réunis autour d'une table basse où un téléphone affiche un point d'interrogation, sous une guirlande lumineuse et des confettis", en: 'Three couples of mascots, pink and purple, gathered around a coffee table where a phone shows a question mark, under fairy lights and confetti', es: 'Tres parejas de mascotas, rosas y moradas, reunidas alrededor de una mesa baja donde un móvil muestra un signo de interrogación, bajo una guirnalda de luces y confeti', de: 'Drei Maskottchen-Paare, rosa und lila, um einen Couchtisch versammelt, auf dem ein Handy ein Fragezeichen zeigt, unter einer Lichterkette und Konfetti', it: 'Tre coppie di mascotte, rosa e viola, riunite attorno a un tavolino dove un telefono mostra un punto interrogativo, sotto una ghirlanda di luci e coriandoli', nl: 'Drie koppels mascottes, roze en paars, rond een salontafel waarop een telefoon een vraagteken laat zien, onder een lichtslinger en confetti', ja: 'ガーランドライトと紙吹雪の下、ピンクと紫のマスコットのカップルが3組、ローテーブルを囲んでいる。テーブルの上のスマホには、はてなマーク' } },
  // Les quiz spéciaux d'Halloween (16 octobre 2026) : des illustrations dessinées pour les pages, jamais une photo de vraie personne ni une image des films
  speciauxCouple:    { file: 'quiz-fun-photos',   old: null, alt: { fr: "Cinq photos instantanées posées sur une table : un corgi, une maison en pierre aux volets bleus, un chalet au bord d'un lac, une arche de roses et un van au coucher du soleil, avec un crayon rose et un crayon violet", en: 'Five instant photos laid out on a table: a corgi, a stone house with blue shutters, a cabin by a lake, a rose arch and a camper van at sunset, with a pink pencil and a purple pencil', es: 'Cinco fotos instantáneas sobre una mesa: un corgi, una casa de piedra con contraventanas azules, una cabaña junto a un lago, un arco de rosas y una furgoneta al atardecer, con un lápiz rosa y otro violeta', de: 'Fünf Sofortbilder auf einem Tisch: ein Corgi, ein Steinhaus mit blauen Fensterläden, eine Hütte am See, ein Rosenbogen und ein Campervan bei Sonnenuntergang, daneben ein rosa und ein lila Stift', it: 'Cinque foto istantanee su un tavolo: un corgi, una casa in pietra con le persiane azzurre, una baita in riva a un lago, un arco di rose e un van al tramonto, con una matita rosa e una viola', nl: 'Vijf instantfoto\'s op een tafel: een corgi, een stenen huis met blauwe luiken, een hut aan een meer, een rozenboog en een camperbus bij zonsondergang, met een roze en een paars potlood', ja: 'テーブルに並んだ5枚のインスタント写真。コーギー、青い雨戸の石造りの家、湖畔の山小屋、バラのアーチ、夕暮れのキャンピングカー。ピンクと紫の色鉛筆も一緒に' } },
  quizSerialKiller:  { file: 'halloween-serial-killer', old: null, alt: { fr: "Une ruelle victorienne dans le brouillard, la nuit : un réverbère, l'ombre d'un chapeau haut de forme sur les pavés mouillés, et deux parapluies, un rose et un violet, appuyés contre un mur", en: 'A Victorian alley in the fog at night: a gas lamp, the shadow of a top hat on wet cobblestones, and two umbrellas, one pink and one purple, leaning against a wall', es: 'Un callejón victoriano entre la niebla, de noche: una farola, la sombra de un sombrero de copa sobre los adoquines mojados y dos paraguas, uno rosa y otro morado, apoyados en una pared', de: 'Eine viktorianische Gasse im Nebel bei Nacht: eine Gaslaterne, der Schatten eines Zylinders auf nassem Kopfsteinpflaster und zwei Regenschirme, ein rosa und ein lila, an einer Mauer', it: "Un vicolo vittoriano nella nebbia, di notte: un lampione, l'ombra di un cilindro sui ciottoli bagnati e due ombrelli, uno rosa e uno viola, appoggiati a un muro", nl: "Een Victoriaans steegje in de mist, ’s nachts: een gaslantaarn, de schaduw van een hoge hoed op natte kinderkopjes, en twee paraplu’s, een roze en een paarse, tegen een muur", ja: '夜の霧に包まれたヴィクトリア朝の路地。ガス灯と、ぬれた石畳に落ちるシルクハットの影、壁に立てかけたピンクと紫の2本の傘' } },
  quizMortFilmHorreur: { file: 'halloween-film-horreur', old: null, alt: { fr: "Un salon le soir d'un film d'horreur : la télévision montre un chalet abandonné dans les bois, du pop-corn renversé sur le canapé, une couverture rose et une couverture violette, le faisceau d'une lampe de poche", en: 'A living room on horror movie night: the TV shows an abandoned cabin in the woods, popcorn spilled on the sofa, a pink blanket and a purple blanket, a flashlight beam', es: 'Un salón en una noche de película de terror: la tele muestra una cabaña abandonada en el bosque, palomitas volcadas en el sofá, una manta rosa y otra morada, el haz de una linterna', de: 'Ein Wohnzimmer am Horrorfilmabend: der Fernseher zeigt eine verlassene Hütte im Wald, verschüttetes Popcorn auf dem Sofa, eine rosa und eine lila Decke, der Strahl einer Taschenlampe', it: 'Un salotto la sera di un film horror: la TV mostra una baita abbandonata nel bosco, popcorn rovesciati sul divano, una coperta rosa e una viola, il fascio di una torcia', nl: "Een woonkamer op een horrorfilmavond: de tv toont een verlaten blokhut in het bos, gemorste popcorn op de bank, een roze en een paarse deken, de lichtbundel van een zaklamp", ja: 'ホラー映画の夜のリビング。テレビに映る森の中の古びた山小屋、ソファにこぼれたポップコーン、ピンクと紫の毛布、懐中電灯の光' } },
  quizPossession:    { file: 'halloween-possession',   old: null, alt: { fr: "Un vieux grenier : une planche de Ouija sur une table en bois, une bougie, de la poussière en suspension, un miroir fêlé qui reflète une lueur, et deux tasses côte à côte, une rose et une violette", en: 'An old attic: a ouija board on a wooden table, a candle, dust in the air, a cracked mirror reflecting a faint glow, and two mugs side by side, one pink and one purple', es: 'Un viejo desván: una tabla de ouija sobre una mesa de madera, una vela, polvo en el aire, un espejo agrietado que refleja un resplandor y dos tazas juntas, una rosa y otra morada', de: 'Ein alter Dachboden: ein Ouija-Brett auf einem Holztisch, eine Kerze, Staub in der Luft, ein gesprungener Spiegel mit einem schwachen Schimmer und zwei Tassen nebeneinander, eine rosa und eine lila', it: 'Una vecchia soffitta: una tavola ouija su un tavolo di legno, una candela, polvere nell\'aria, uno specchio incrinato che riflette un bagliore e due tazze affiancate, una rosa e una viola', nl: "Een oude zolder: een ouijabord op een houten tafel, een kaars, stof in de lucht, een gebarsten spiegel met een vaag schijnsel, en twee mokken naast elkaar, een roze en een paarse", ja: '古い屋根裏部屋。木のテーブルにウィジャボードとろうそく、宙に舞うほこり、かすかな光を映すひび割れた鏡、並んだピンクと紫のマグカップ' } },
  quizSuperVilain:   { file: 'halloween-super-vilain', old: null, alt: { fr: "Le repaire d'un super-vilain la nuit, vu de derrière un grand fauteuil : les gratte-ciel par la baie vitrée, une cape violette au portemanteau et un masque rose posé sur une table", en: "A supervillain's lair at night seen from behind a big armchair: the skyline through the window, a purple cape on a coat rack and a pink mask on a table", es: 'La guarida de un supervillano de noche, vista desde detrás de un gran sillón: los rascacielos tras la cristalera, una capa morada en el perchero y una máscara rosa sobre una mesa', de: 'Das Versteck eines Superschurken bei Nacht, von hinter einem großen Sessel aus: die Skyline durch das Fenster, ein lila Umhang an der Garderobe und eine rosa Maske auf einem Tisch', it: 'Il covo di un supercattivo di notte, visto da dietro una grande poltrona: i grattacieli oltre la vetrata, un mantello viola sull\'attaccapanni e una maschera rosa su un tavolo', nl: "De schuilplaats van een superschurk ’s nachts, gezien van achter een grote fauteuil: de skyline door het raam, een paarse cape aan de kapstok en een roze masker op een tafel", ja: '夜の悪役のアジトを、大きなひじかけいすのうしろから見たところ。窓の外の高層ビル、コート掛けの紫のマント、テーブルの上のピンクの仮面' } },
  quizDuoVilains:    { file: 'halloween-duo-vilains',  old: null, alt: { fr: "Deux silhouettes de méchants main dans la main, de dos, vers la porte d'un coffre-fort, l'une auréolée de rose et l'autre de violet, des plans et une carte au sol", en: 'Two villain silhouettes hand in hand, seen from behind, walking toward a vault door, one with a pink glow and one with a purple glow, blueprints and a map on the floor', es: 'Dos siluetas de villanos de la mano, de espaldas, hacia la puerta de una caja fuerte, una con un halo rosa y otra morado, planos y un mapa en el suelo', de: 'Zwei Schurken-Silhouetten Hand in Hand, von hinten, auf dem Weg zu einer Tresortür, eine mit rosa, eine mit lila Schein, Baupläne und eine Karte auf dem Boden', it: 'Due sagome di cattivi mano nella mano, di spalle, verso la porta di un caveau, una con un alone rosa e l\'altra viola, planimetrie e una mappa a terra', nl: "Twee schurkensilhouetten hand in hand, van achteren, op weg naar een kluisdeur, de een met een roze gloed en de ander met een paarse, bouwtekeningen en een kaart op de grond", ja: '金庫の扉へ向かって手をつなぐ、うしろ姿の悪役ふたりのシルエット。ひとりはピンク、もうひとりは紫の光をまとい、床には図面と地図' } },
  // Les quiz fun « pour nous » (11 novembre 2026) : des photos générées pour les pages, sans personne
  quizChienNous:     { file: 'chien-laisses-entree', old: null, alt: { fr: "L'entrée d'une maison : deux laisses, une rose et une violette, accrochées au mur au-dessus d'un panier vide avec une balle de tennis et d'une gamelle", en: 'A home entrance: two dog leashes, one pink and one purple, hanging on the wall above an empty dog bed with a tennis ball and a bowl', es: 'La entrada de una casa: dos correas, una rosa y una morada, colgadas en la pared sobre una cama de perro vacía con una pelota de tenis y un cuenco', de: 'Ein Hausflur: zwei Hundeleinen, eine rosa und eine lila, hängen an der Wand über einem leeren Hundekorb mit einem Tennisball und einem Napf', it: "L'ingresso di una casa: due guinzagli, uno rosa e uno viola, appesi al muro sopra una cuccia vuota con una pallina da tennis e una ciotola", nl: 'De hal van een huis: twee hondenriemen, een roze en een paarse, aan de muur boven een lege hondenmand met een tennisbal en een voerbak', ja: '家の玄関。壁にかかったピンクと紫の2本のリードの下に、テニスボールの入った空っぽの犬用ベッドと、フードボウルが置いてある' } },
  quizMaisonNous:    { file: 'maison-cles-maquette', old: null, alt: { fr: "Une petite maison en bois posée sur une table à côté d'un trousseau de clés aux porte-clés rose et violet, de plans roulés et d'un mètre ruban", en: 'A small wooden model house on a table next to a bunch of keys with pink and purple key tags, rolled-up plans and a tape measure', es: 'Una casita de madera sobre una mesa junto a un manojo de llaves con llaveros rosa y morado, planos enrollados y una cinta métrica', de: 'Ein kleines Holzhaus auf einem Tisch neben einem Schlüsselbund mit einem rosa und einem lila Anhänger, gerollten Bauplänen und einem Maßband', it: 'Una casetta di legno su un tavolo accanto a un mazzo di chiavi con portachiavi rosa e viola, progetti arrotolati e un metro a nastro', nl: 'Een houten huisje op een tafel naast een sleutelbos met een roze en een paarse sleutelhanger, opgerolde bouwtekeningen en een rolmaat', ja: 'テーブルに置かれた小さな木の家の模型。そばにピンクと紫のキーホルダーがついた鍵の束、丸めた図面、メジャー' } },
  quizOuVivre:       { file: 'ou-vivre-carte-boussole', old: null, alt: { fr: 'Une table en bois vue de dessus : une vieille carte, une boussole en laiton, deux trousseaux de clés aux porte-clés rose et violet, et trois photos instantanées d\'un chalet de montagne, d\'un port et d\'une grande ville au crépuscule', en: 'A wooden table seen from above: an old map, a brass compass, two bunches of keys with a pink and a purple key ring, and three instant photos of a mountain chalet, a harbour and a city skyline at dusk', es: 'Una mesa de madera vista desde arriba: un mapa antiguo, una brújula de latón, dos manojos de llaves con llaveros rosa y morado, y tres fotos instantáneas de un chalet de montaña, un puerto y una gran ciudad al anochecer', de: 'Ein Holztisch von oben: eine alte Landkarte, ein Messingkompass, zwei Schlüsselbunde mit einem rosa und einem lila Anhänger und drei Sofortbilder von einem Berghaus, einem Hafen und einer Großstadt in der Abenddämmerung', it: 'Un tavolo di legno visto dall\'alto: una vecchia mappa, una bussola di ottone, due mazzi di chiavi con portachiavi rosa e viola, e tre foto istantanee di uno chalet di montagna, di un porto e di una grande città al tramonto', nl: 'Een houten tafel van bovenaf: een oude landkaart, een koperen kompas, twee sleutelbossen met een roze en een paarse sleutelhanger, en drie polaroidfoto\'s van een berghut, een haven en een grote stad in de schemering', ja: '上から見た木のテーブル。古い地図、真ちゅうのコンパス、ピンクと紫のキーホルダーがついた2つの鍵の束、山小屋と港と夕暮れの大きな街を写した3枚のインスタント写真' } },
  quizMariageNous:   { file: 'mariage-nous-alliances-tissus', old: null, alt: { fr: 'Une table en bois vue de dessus : des échantillons de tissu roses et violets, deux alliances dans une coupelle, des fleurs séchées, un ruban de soie, et trois photos instantanées d\'un château fleuri, d\'une arche de fleurs en forêt et d\'une arche blanche sur la plage', en: 'A wooden table seen from above: pink and purple fabric swatches, two wedding rings in a small dish, dried flowers, a silk ribbon, and three instant photos of a château with flowers, a flower arch in a forest and a white arch on a beach', es: 'Una mesa de madera vista desde arriba: muestras de tela rosas y moradas, dos alianzas en un platito, flores secas, una cinta de seda, y tres fotos instantáneas de un castillo con flores, un arco de flores en el bosque y un arco blanco en la playa', de: 'Ein Holztisch von oben: rosa und lila Stoffmuster, zwei Eheringe in einem Schälchen, Trockenblumen, ein Seidenband und drei Sofortbilder von einem Schloss mit Blumen, einem Blumenbogen im Wald und einem weißen Bogen am Strand', it: 'Un tavolo di legno visto dall\'alto: campioni di stoffa rosa e viola, due fedi in un piattino, fiori secchi, un nastro di seta, e tre foto istantanee di un castello fiorito, di un arco di fiori nel bosco e di un arco bianco sulla spiaggia', nl: 'Een houten tafel van bovenaf: roze en paarse stofstalen, twee trouwringen in een schaaltje, droogbloemen, een zijden lint, en drie polaroidfoto\'s van een kasteel met bloemen, een bloemenboog in het bos en een witte boog op het strand', ja: '上から見た木のテーブル。ピンクと紫の布見本、小皿にのった2つの結婚指輪、ドライフラワー、シルクのリボン、花で飾られたお城と森の花のアーチと浜辺の白いアーチを写した3枚のインスタント写真' } },
  // Les deux quiz de Noël (novembre 2026) : des photos générées pour les pages, sans personne
  quizListeNoel:     { file: 'noel-chaussettes-cheminee', old: null, alt: { fr: "Deux chaussettes de Noël accrochées à une cheminée décorée : la rose déborde de petits cadeaux et de sucres d'orge, la violette laisse dépasser des morceaux de charbon", en: 'Two Christmas stockings hanging on a decorated mantelpiece: the pink one overflows with small gifts and candy canes, the purple one has lumps of coal sticking out', es: 'Dos calcetines de Navidad colgados de una chimenea decorada: el rosa rebosa de regalitos y bastones de caramelo, del morado asoman trozos de carbón', de: 'Zwei Weihnachtsstrümpfe an einem geschmückten Kaminsims: der rosa quillt über vor kleinen Geschenken und Zuckerstangen, aus dem lila ragen Kohlestücke', it: "Due calze di Natale appese a un camino decorato: quella rosa trabocca di regalini e bastoncini di zucchero, da quella viola spuntano pezzi di carbone", nl: 'Twee kerstsokken aan een versierde schoorsteenmantel: de roze puilt uit van de cadeautjes en zuurstokken, uit de paarse steken stukken steenkool', ja: '飾りつけた暖炉にかけた2つのクリスマスの靴下。ピンクの靴下には小さなプレゼントとキャンディケインがあふれ、紫の靴下からは石炭がのぞいている' } },
  quizDuoNoel:       { file: 'noel-figurines-duos', old: null, alt: { fr: "Une étagère décorée d'une guirlande de sapin et de boules roses et violettes, où des figurines de Noël sont rangées deux par deux : le Père Noël et la Mère Noël, deux lutins, deux rennes, un casse-noisette et une danseuse, deux gnomes", en: 'A shelf decorated with a pine garland and pink and purple baubles, lined with Christmas figurines two by two: Santa and Mrs. Claus, two elves, two reindeer, a nutcracker and a ballerina, two gnomes', es: 'Una repisa decorada con una guirnalda de abeto y bolas rosas y moradas, con figuritas de Navidad de dos en dos: Papá Noel y Mamá Noel, dos elfos, dos renos, un cascanueces y una bailarina, dos gnomos', de: 'Ein Regal mit Tannengirlande und rosa und lila Kugeln, auf dem Weihnachtsfiguren paarweise stehen: der Weihnachtsmann und seine Frau, zwei Elfen, zwei Rentiere, ein Nussknacker und eine Ballerina, zwei Wichtel', it: "Una mensola decorata con una ghirlanda di abete e palline rosa e viola, con statuine di Natale a due a due: Babbo Natale e Mamma Natale, due elfi, due renne, uno schiaccianoci e una ballerina, due gnomi", nl: 'Een plank met een dennenslinger en roze en paarse kerstballen, met kerstfiguurtjes twee aan twee: de Kerstman en de Kerstvrouw, twee elfjes, twee rendieren, een notenkraker en een ballerina, twee kerstkabouters', ja: 'もみの木のガーランドとピンクと紫のオーナメントで飾った棚に、クリスマスの人形が2体ずつ並んでいる。サンタとミセス・クロース、2人の小人、2頭のトナカイ、くるみ割り人形とバレリーナ、2人のノーム' } },
  // Qui porte la culotte : une scène dessinée avec les deux mascottes (pas de photo)
  quizSaintValentin: { file: 'saint-valentin-ballons', old: null, alt: { fr: "La rose, des cœurs dans les yeux, et le violet tiennent des ballons en forme de cœur de part et d'autre d'une carte de quiz de la Saint-Valentin.", en: "The pink character with hearts in its eyes and the purple one hold heart balloons on either side of a Valentine's Day quiz card.", es: "El personaje rosa, con corazones en los ojos, y el violeta sostienen globos de corazón a los lados de una tarjeta de quiz de San Valentín.", de: "Die rosa Figur mit Herzen in den Augen und die lila Figur halten Herzballons links und rechts von einer Valentinstag-Quizkarte.", it: "Il personaggio rosa, con i cuori negli occhi, e quello viola tengono palloncini a cuore ai lati di una scheda del quiz di San Valentino.", nl: "Het roze figuurtje met hartjes in de ogen en het paarse houden hartballonnen vast aan weerszijden van een valentijnskaart met quizvragen.", ja: "目がハートのピンクのキャラクターと紫のキャラクターが、バレンタイン診断のカードをはさんで、ハートの風船を持っています。" } },
  quizMeConnais: { file: 'me-connais-tu', old: null, alt: { fr: "Les deux mascottes de Quiz Couple : la rose tend un téléphone où s'affiche un point d'interrogation, le violet réfléchit", en: "The two Quiz Couple mascots: the pink one holds out a phone showing a question mark, the purple one is thinking", es: "Las dos mascotas de Quiz Couple: la rosa muestra un móvil con un signo de interrogación, la violeta piensa", de: "Die beiden Maskottchen von Quiz Couple: Das rosa hält ein Handy mit einem Fragezeichen hin, das violette denkt nach", it: "Le due mascotte di Quiz Couple: la rosa mostra un telefono con un punto interrogativo, il viola ci pensa su", nl: "De twee mascottes van Quiz Couple: de roze houdt een telefoon met een vraagteken omhoog, de paarse denkt na", ja: "Quiz Coupleの2体のマスコット。ピンクがはてなマークの出たスマホを見せて、紫が考えている" } },
  quizPorteCulotte:  { file: 'culotte-jean-tire', old: null, alt: { fr: "Les deux mascottes de Quiz Couple, la rose et le violet, tirent chacune sur une jambe d'un même jean, sous une petite couronne dorée", en: 'The two Quiz Couple mascots, the pink one and the purple one, each pulling on one leg of the same pair of jeans, under a small golden crown', es: 'Las dos mascotas de Quiz Couple, la rosa y la violeta, tiran cada una de una pernera del mismo pantalón vaquero, bajo una pequeña corona dorada', de: 'Die beiden Maskottchen von Quiz Couple, das rosa und das violette, ziehen jeweils an einem Bein derselben Jeans, darüber eine kleine goldene Krone', it: 'Le due mascotte di Quiz Couple, la rosa e il viola, tirano ognuna una gamba dello stesso paio di jeans, sotto una piccola corona dorata', nl: 'De twee mascottes van Quiz Couple, de roze en de paarse, trekken elk aan een pijp van dezelfde spijkerbroek, onder een klein gouden kroontje', ja: 'Quiz Coupleの2体のマスコット、ピンクと紫が、小さな金の王冠の下で、1本のジーンズの片足ずつを引っぱり合っている' } },
  quizAnimauxNous:    { file: 'animaux-nous-jumelles-photos', old: null, alt: { fr: "Des jumelles anciennes, un carnet en cuir et trois photos instantanées de deux loutres, de deux cygnes et de deux renardeaux, sur une table en bois au milieu de feuilles d'automne", en: "Old binoculars, a leather notebook and three instant photos of two otters, two swans and two fox cubs, on a wooden table among autumn leaves", es: "Unos prismáticos antiguos, un cuaderno de cuero y tres fotos instantáneas de dos nutrias, dos cisnes y dos crías de zorro, sobre una mesa de madera entre hojas de otoño", de: "Ein altes Fernglas, ein Notizbuch aus Leder und drei Sofortbilder von zwei Ottern, zwei Schwänen und zwei Fuchswelpen auf einem Holztisch zwischen Herbstblättern", it: "Un vecchio binocolo, un taccuino di pelle e tre foto istantanee di due lontre, due cigni e due cuccioli di volpe, su un tavolo di legno tra le foglie d'autunno", nl: "Een oude verrekijker, een leren notitieboekje en drie polaroidfoto's van twee otters, twee zwanen en twee vossenwelpen, op een houten tafel tussen herfstbladeren", ja: '秋の落ち葉が散らばる木のテーブルに、古い双眼鏡、革の手帳、2匹のラッコと2羽の白鳥と2匹の子ギツネを写した3枚のインスタント写真' } },
  quizPartenairesNous: { file: 'partenaires-nous-cles-photos', old: null, alt: { fr: "Deux clés aux anneaux rose et violet, un cœur en papier rouge, un bouquet de fleurs des champs et trois photos instantanées d'un dîner aux chandelles, de deux sacs à dos et de deux ours en peluche, sur une table en bois", en: "Two keys with a pink and a purple ring, a red paper heart, a bunch of wild flowers and three instant photos of a candlelit dinner, two backpacks and two teddy bears, on a wooden table", es: "Dos llaves con anillas rosa y morada, un corazón de papel rojo, un ramo de flores silvestres y tres fotos instantáneas de una cena con velas, dos mochilas y dos osos de peluche, sobre una mesa de madera", de: "Zwei Schlüssel mit einem rosa und einem lila Ring, ein rotes Papierherz, ein Strauß Wiesenblumen und drei Sofortbilder von einem Abendessen bei Kerzenlicht, zwei Rucksäcken und zwei Teddybären auf einem Holztisch", it: "Due chiavi con un anello rosa e uno viola, un cuore di carta rosso, un mazzo di fiori di campo e tre foto istantanee di una cena a lume di candela, di due zaini e di due orsacchiotti, su un tavolo di legno", nl: "Twee sleutels met een roze en een paarse ring, een rood papieren hart, een bos veldbloemen en drie polaroidfoto's van een etentje bij kaarslicht, twee rugzakken en twee teddyberen, op een houten tafel", ja: '木のテーブルに、ピンクと紫のリングがついた2本の鍵、赤い紙のハート、野の花の花束、キャンドルディナーと2つのリュックと2匹のクマのぬいぐるみを写した3枚のインスタント写真' } },
  quizEnfantsNous: { file: 'enfants-nous-boulier-photos', old: null, alt: { fr: "Un boulier en bois aux perles de couleur, des cubes en bois, un ours en peluche au crochet et trois photos instantanées d'une décapotable au bord de la mer, d'un lit superposé et de bottes de pluie alignées devant une porte, sur une table en bois", en: "A wooden abacus with coloured beads, wooden blocks, a crocheted teddy bear and three instant photos of a convertible by the sea, a bunk bed and wellies lined up in front of a door, on a wooden table", es: "Un ábaco de madera con cuentas de colores, cubos de madera, un osito de ganchillo y tres fotos instantáneas de un descapotable junto al mar, de una litera y de botas de agua alineadas delante de una puerta, sobre una mesa de madera", de: "Ein Rechenschieber aus Holz mit bunten Perlen, Holzwürfel, ein gehäkelter Teddybär und drei Sofortbilder von einem Cabrio am Meer, einem Stockbett und Gummistiefeln in einer Reihe vor einer Tür, auf einem Holztisch", it: "Un pallottoliere di legno con le perle colorate, dei cubi di legno, un orsacchiotto all'uncinetto e tre foto istantanee di una decappottabile in riva al mare, di un letto a castello e di stivali da pioggia in fila davanti a una porta, su un tavolo di legno", nl: "Een houten telraam met gekleurde kralen, houten blokken, een gehaakte teddybeer en drie polaroidfoto's van een cabrio aan zee, een stapelbed en regenlaarzen op een rij voor een deur, op een houten tafel", ja: '木のテーブルの上に、カラフルな玉がついた木のそろばん、積み木、編みぐるみのクマ、海辺のオープンカーと二段ベッドと玄関に並んだレインブーツを写した3枚のインスタント写真' } },
  quizCoupleLegende: { file: 'couple-legende-livres-photos', old: null, alt: { fr: "Trois vieux livres reliés en cuir, un masque vénitien doré, une rose rouge séchée, une plume blanche et trois photos instantanées d'un balcon couvert de roses, d'un bateau aux voiles pourpres au coucher du soleil et de deux vieux arbres aux troncs noueux, sur une table en bois", en: "Three old leather-bound books, a gilded Venetian mask, a dried red rose, a white quill and three instant photos of a balcony covered in roses, a boat with purple sails at sunset and two old trees with gnarled trunks, on a wooden table", es: "Tres libros antiguos encuadernados en piel, una máscara veneciana dorada, una rosa roja seca, una pluma blanca y tres fotos instantáneas de un balcón cubierto de rosas, de un barco con velas púrpura al atardecer y de dos árboles viejos de troncos nudosos, sobre una mesa de madera", de: "Drei alte Bücher in Ledereinband, eine vergoldete venezianische Maske, eine getrocknete rote Rose, eine weiße Feder und drei Sofortbilder von einem Balkon voller Rosen, einem Schiff mit purpurnen Segeln bei Sonnenuntergang und zwei alten Bäumen mit knorrigen Stämmen, auf einem Holztisch", it: "Tre vecchi libri rilegati in pelle, una maschera veneziana dorata, una rosa rossa secca, una penna d'oca bianca e tre foto istantanee di un balcone coperto di rose, di una barca con le vele color porpora al tramonto e di due vecchi alberi dai tronchi nodosi, su un tavolo di legno", nl: "Drie oude boeken met een leren band, een verguld Venetiaans masker, een gedroogde rode roos, een witte ganzenveer en drie polaroidfoto's van een balkon vol rozen, een boot met paarse zeilen bij zonsondergang en twee oude bomen met knoestige stammen, op een houten tafel", ja: '木のテーブルに、革装の古い本3冊、金色のヴェネチアンマスク、赤いバラのドライフラワー、白い羽根ペン、バラにおおわれたバルコニーと夕日の中の紫の帆の船と、節くれだった2本の古木を写した3枚のインスタント写真' } },
  quizTentation:     { file: 'island-bonfire',            old: null,                  alt: { fr: 'Feu de camp sur une plage tropicale la nuit, avec palmiers et pleine lune', en: 'Bonfire on a tropical beach at night, with palm trees and a full moon', es: 'Hoguera en una playa tropical de noche, con palmeras y luna llena', de: 'Lagerfeuer an einem tropischen Strand bei Nacht, mit Palmen und Vollmond', it: 'Falò su una spiaggia tropicale di notte, con palme e luna piena', nl: 'Kampvuur op een tropisch strand bij nacht, met palmbomen en een volle maan', ja: '夜の南国のビーチで燃えるたき火。ヤシの木と満月' } },
};

// Map route keys to their page template and translation namespaces

export const ROUTE_CONFIG = {
  home: { template: 'home', namespaces: ['home', 'common', 'quizzes'] },
  testCouple: { template: 'quiz-tester-couple', namespaces: ['quiz-tester-couple', 'quizzes', 'quizGames', 'gd', 'common'] },
  testCommonPoints: { template: 'quiz-common-points', namespaces: ['quiz-common-points', 'quizzes', 'quizGames', 'gd', 'common'] },
  testCompatibilite: { template: 'quiz-compatibilite', namespaces: ['quiz-compatibilite', 'quizzes', 'quizGames', 'gd', 'common'] },
  testDistance: { template: 'quiz-distance', namespaces: ['quiz-distance', 'quizzes', 'quizGames', 'gd', 'common'] },
  testToxic: { template: 'quiz-toxic', namespaces: ['quiz-toxic', 'quizzes', 'quizGames', 'gd', 'common'] },
  testRedFlag: { template: 'quiz-red-flag', namespaces: ['quiz-red-flag', 'quizzes', 'quizGames', 'gd', 'common'] },
  testTherapieCouple: { template: 'quiz-therapie-couple', namespaces: ['quiz-therapie-couple', 'quizzes', 'quizGames', 'gd', 'common'] },
  testCavaliers: { template: 'quiz-cavaliers', namespaces: ['quiz-cavaliers', 'quizzes', 'quizGames', 'gd', 'common'] },
  testGaslighting: { template: 'quiz-gaslighting', namespaces: ['quiz-gaslighting', 'quizzes', 'quizGames', 'gd', 'common'] },
  testSituationship: { template: 'quiz-situationship', namespaces: ['quiz-situationship', 'quizzes', 'quizGames', 'gd', 'common'] },
  testLoveBombing: { template: 'quiz-love-bombing', namespaces: ['quiz-love-bombing', 'quizzes', 'quizGames', 'gd', 'common'] },
  testPervers: { template: 'quiz-pervers-narcissique', namespaces: ['quiz-pervers-narcissique', 'quizzes', 'quizGames', 'gd', 'common'] },
  testAmourHabitude: { template: 'quiz-amour-habitude', namespaces: ['quiz-amour-habitude', 'quizzes', 'quizGames', 'gd', 'common'] },
  testAmourAttachement: { template: 'quiz-amour-attachement', namespaces: ['quiz-amour-attachement', 'quizzes', 'quizGames', 'gd', 'common'] },
  testJeLaimeEncore: { template: 'quiz-je-l-aime-encore', namespaces: ['quiz-je-l-aime-encore', 'quizzes', 'quizGames', 'gd', 'common'] },
  testCoupleSain: { template: 'quiz-couple-sain', namespaces: ['quiz-couple-sain', 'quizzes', 'quizGames', 'gd', 'common'] },
  testMariage: { template: 'quiz-mariage', namespaces: ['quiz-mariage', 'quizzes', 'quizGames', 'gd', 'common'] },
  testDivorce: { template: 'quiz-divorce', namespaces: ['quiz-divorce', 'quizzes', 'quizGames', 'gd', 'common'] },
  quizAmoureux: { template: 'quiz-amoureux', namespaces: ['quiz-amoureux', 'quizzes', 'quizGames', 'gd', 'common'] },
  quizTypeCouple: { template: 'quiz-type-couple', namespaces: ['quiz-type-couple', 'quizzes', 'quizGames', 'gd', 'common'] },
  quizCoquin: { template: 'quiz-coquin', namespaces: ['quiz-coquin', 'quizzes', 'quizGames', 'gd', 'common'] },
  quizMarrant: { template: 'quiz-marrant', namespaces: ['quiz-marrant', 'quizzes', 'quizGames', 'gd', 'common'] },
  quizKnowledge: { template: 'quiz-knowledge', namespaces: ['quiz-knowledge', 'quizzes', 'quizGames', 'gd', 'common'] },
  quizMost: { template: 'quiz-most', namespaces: ['quiz-most', 'quizzes', 'quizGames', 'gd', 'common'] },
  questionsCouple: { template: 'questions-couple', namespaces: ['quiz-questions-couple', 'quizzes', 'common'] },
  legalMentions: { template: 'legal', namespaces: ['legal', 'cgv', 'common'] },
  privacy: { template: 'privacy', namespaces: ['legal', 'common'] },
  blog: { template: 'blog-listing', namespaces: ['common'] },
  quizAdo: { template: 'quiz-ado', namespaces: ['quiz-ado', 'quizzes', 'quizGames', 'gd', 'common'] },
  testParentalite: { template: 'quiz-parentalite', namespaces: ['quiz-parentalite', 'quizzes', 'quizGames', 'gd', 'common'] },
  testVeuxEnfant: { template: 'quiz-veux-enfant', namespaces: ['quiz-veux-enfant', 'quizzes', 'quizGames', 'gd', 'common'] },
  testEmmenager: { template: 'quiz-emmenager', namespaces: ['quiz-emmenager', 'quizzes', 'quizGames', 'gd', 'common'] },
  testAstroPrenoms: { template: 'quiz-astro-prenoms', namespaces: ['quiz-astro-prenoms', 'quizzes', 'common'] },
  calculatriceAmour: { template: 'calculatrice-amour', namespaces: ['calculatrice-amour', 'quizzes', 'common'] },
  compteurCouple: { template: 'compteur-couple', namespaces: ['compteur-couple', 'quizzes', 'common'] },
  bonsAmour: { template: 'bons-amour', namespaces: ['bons-amour', 'quizzes', 'common'] },
  nocesMariage: { template: 'noces-mariage', namespaces: ['noces-mariage', 'quizzes', 'common'] },
  differenceAge: { template: 'difference-age', namespaces: ['difference-age', 'quizzes', 'common'] },
  bilanCouple: { template: 'bilan-couple', namespaces: ['bilan', 'quizzes', 'common'] },
  bilanCelib: { template: 'bilan-celibataire', namespaces: ['bilan-celibataire', 'bilan-celib', 'bilan', 'quizzes', 'common'] },
  cgv: { template: 'cgv', namespaces: ['cgv', 'common'] },
  testDateNaissance: { template: 'quiz-date-naissance', namespaces: ['quiz-date-naissance', 'quizzes', 'common'] },
  testSignesChinois: { template: 'quiz-signes-chinois', namespaces: ['quiz-signes-chinois', 'quizzes', 'common'] },
  testJalousie: { template: 'quiz-jalousie', namespaces: ['quiz-jalousie', 'quizzes', 'quizGames', 'gd', 'common'] },
  testKarmique: { template: 'quiz-karmique', namespaces: ['quiz-karmique', 'quizzes', 'quizGames', 'gd', 'common'] },
  testAmeSoeur: { template: 'quiz-ame-soeur', namespaces: ['quiz-ame-soeur', 'quizzes', 'quizGames', 'gd', 'common'] },
  testSuisJeAmoureux: { template: 'quiz-suis-je-amoureux', namespaces: ['quiz-suis-je-amoureux', 'quizzes', 'quizGames', 'gd', 'common'] },
  jeuxCouple: { template: 'jeux-couple', namespaces: ['jeux-couple', 'quizzes', 'common'] },
  jeuGages: { template: 'jeu-gages', namespaces: ['jeu-gages', 'quizzes', 'quizGames', 'gd', 'common'] },
  jeuPlateau: { template: 'jeu-plateau', namespaces: ['jeu-plateau', 'quizzes', 'quizGames', 'gd', 'common'] },
  jeuQuiDeNous: { template: 'jeu-qui-de-nous', namespaces: ['jeu-qui-de-nous', 'quizzes', 'quizGames', 'gd', 'common'] },
  jeuActionVerite: { template: 'jeu-action-verite', namespaces: ['jeu-action-verite', 'quizzes', 'quizGames', 'gd', 'common'] },
  jeuActionVeriteHot: { template: 'jeu-action-verite-hot', namespaces: ['jeu-action-verite-hot', 'quizzes', 'quizGames', 'gd', 'common'] },
  quizGenant: { template: 'quiz-genant', namespaces: ['quiz-genant', 'quizzes', 'quizGames', 'gd', 'common'] },
  testLangageAmour: { template: 'quiz-langage-amour', namespaces: ['quiz-langage-amour', 'quizzes', 'quizGames', 'gd', 'common'] },
  testPersonnalite: { template: 'quiz-personnalite', namespaces: ['quiz-personnalite', 'quizzes', 'quizGames', 'gd', 'common'] },
  quizTuPreferes: { template: 'quiz-tu-preferes', namespaces: ['quiz-tu-preferes', 'quizzes', 'quizGames', 'gd', 'common'] },
  quizVraiFaux: { template: 'quiz-vrai-faux', namespaces: ['quiz-vrai-faux', 'quizzes', 'quizGames', 'gd', 'common'] },
  testAttachement: { template: 'quiz-attachement', namespaces: ['quiz-attachement', 'quizzes', 'quizGames', 'gd', 'common'] },
  testDependance: { template: 'quiz-dependance', namespaces: ['quiz-dependance', 'quizzes', 'quizGames', 'gd', 'common'] },
  testConfiance: { template: 'quiz-confiance', namespaces: ['quiz-confiance', 'quizzes', 'quizGames', 'gd', 'common'] },
  testInfidelite: { template: 'quiz-infidelite', namespaces: ['quiz-infidelite', 'quizzes', 'quizGames', 'gd', 'common'] },
  testCouche: { template: 'quiz-couche', namespaces: ['quiz-couche', 'quizzes', 'quizGames', 'gd', 'common'] },
  testSecret: { template: 'quiz-secret', namespaces: ['quiz-secret', 'quizzes', 'quizGames', 'gd', 'common'] },
  testDistanceAime: { template: 'quiz-distance-aime', namespaces: ['quiz-distance-aime', 'quizzes', 'quizGames', 'gd', 'common'] },
  testEx: { template: 'quiz-ex', namespaces: ['quiz-ex', 'quizzes', 'quizGames', 'gd', 'common'] },
  testEncoreAmoureuxEx: { template: 'quiz-encore-amoureux-ex', namespaces: ['quiz-encore-amoureux-ex', 'quizzes', 'quizGames', 'gd', 'common'] },
  testOublierEx: { template: 'quiz-oublier-ex', namespaces: ['quiz-oublier-ex', 'quizzes', 'quizGames', 'gd', 'common'] },
  testExRevenir: { template: 'quiz-ex-revenir', namespaces: ['quiz-ex-revenir', 'quizzes', 'quizGames', 'gd', 'common'] },
  testRemettreEx: { template: 'quiz-remettre-ex', namespaces: ['quiz-remettre-ex', 'quizzes', 'quizGames', 'gd', 'common'] },
  testOublieSonEx: { template: 'quiz-oublie-son-ex', namespaces: ['quiz-oublie-son-ex', 'quizzes', 'quizGames', 'gd', 'common'] },
  testPourquoiQuitte: { template: 'quiz-pourquoi-quitte', namespaces: ['quiz-pourquoi-quitte', 'quizzes', 'quizGames', 'gd', 'common'] },
  testAimeEncore: { template: 'quiz-aime-encore', namespaces: ['quiz-aime-encore', 'quizzes', 'quizGames', 'gd', 'common'] },
  testEmprise: { template: 'quiz-emprise', namespaces: ['quiz-emprise', 'quizzes', 'quizGames', 'gd', 'common'] },
  testTrouverAmour: { template: 'quiz-trouver-amour', namespaces: ['quiz-trouver-amour', 'quizzes', 'quizGames', 'gd', 'common'] },
  testCelibataire: { template: 'quiz-celibataire', namespaces: ['quiz-celibataire', 'quizzes', 'quizGames', 'gd', 'common'] },
  testCoupleOuCelibat: { template: 'quiz-couple-ou-celibat', namespaces: ['quiz-couple-ou-celibat', 'quizzes', 'quizGames', 'gd', 'common'] },
  testCompatSexuelle: { template: 'quiz-compatibilite-sexuelle', namespaces: ['quiz-compatibilite-sexuelle', 'quizzes', 'quizGames', 'gd', 'common'] },
  testQuiAime: { template: 'quiz-qui-aime', namespaces: ['quiz-qui-aime', 'quizzes', 'quizGames', 'gd', 'common'] },
  testEstCeLeBon: { template: 'quiz-est-ce-le-bon', namespaces: ['quiz-est-ce-le-bon', 'quizzes', 'quizGames', 'gd', 'common'] },
  testPretRelation: { template: 'quiz-pret-nouvelle-relation', namespaces: ['quiz-pret-nouvelle-relation', 'quizzes', 'quizGames', 'gd', 'common'] },
  testDureeCelibat: { template: 'quiz-duree-celibat', namespaces: ['quiz-duree-celibat', 'quizzes', 'quizGames', 'gd', 'common'] },
  testAmourAmi: { template: 'quiz-amour-ami', namespaces: ['quiz-amour-ami', 'quizzes', 'quizGames', 'gd', 'common'] },
  testChargeMentale: { template: 'quiz-charge-mentale', namespaces: ['quiz-charge-mentale', 'quizzes', 'quizGames', 'gd', 'common'] },
  quizRencontre: { template: 'quiz-rencontre', namespaces: ['quiz-rencontre', 'quizzes', 'quizGames', 'gd', 'common'] },
  zamours: { template: 'quiz-zamours', namespaces: ['quiz-zamours', 'quizzes', 'quizGames', 'gd', 'common'], frOnly: true },
  jeuDilemmes: { template: 'jeu-dilemmes', namespaces: ['jeu-dilemmes', 'quizzes', 'quizGames', 'gd', 'common'] },
  testAmourAmitie: { template: 'quiz-amour-amitie', namespaces: ['quiz-amour-amitie', 'quizzes', 'quizGames', 'gd', 'common'] },
  testCrush: { template: 'quiz-crush', namespaces: ['quiz-crush', 'quizzes', 'quizGames', 'gd', 'common'] },
  testFinCouple: { template: 'quiz-fin-couple', namespaces: ['quiz-fin-couple', 'quizzes', 'quizGames', 'gd', 'common'] },
  pourContre: { template: 'jeu-pour-contre', namespaces: ['jeu-pour-contre', 'quizzes', 'quizGames', 'gd', 'common'] },
  jeuJamais: { template: 'jeu-jamais', namespaces: ['jeu-jamais', 'quizzes', 'quizGames', 'gd', 'common'] },
  jeuQuiPourrait: { template: 'jeu-qui-pourrait', namespaces: ['jeu-qui-pourrait', 'quizzes', 'quizGames', 'gd', 'common'] },
  jeuQuestionsRapides: { template: 'jeu-questions-rapides', namespaces: ['jeu-questions-rapides', 'quizzes', 'quizGames', 'gd', 'common'] },
  jeuxParMessage: { template: 'jeux-par-message', namespaces: ['jeux-par-message', 'quizzes', 'quizGames', 'gd', 'common'] },
  jeuMarguerite: { template: 'jeu-marguerite', namespaces: ['jeu-marguerite', 'quizzes', 'quizGames', 'common'] },
  jeuNouvelAn: { template: 'jeu-nouvel-an', namespaces: ['jeu-nouvel-an', 'quizzes', 'quizGames', 'gd', 'common'] },
  jeuOuiNon: { template: 'jeu-oui-non', namespaces: ['jeu-oui-non', 'quizzes', 'quizGames', 'gd', 'common'] },
  jeuPhrases: { template: 'jeu-phrases', namespaces: ['jeu-phrases', 'quizzes', 'quizGames', 'gd', 'common'] },
  jeuDixMais: { template: 'jeu-dix-mais', namespaces: ['jeu-dix-mais', 'quizzes', 'quizGames', 'gd', 'common'] },
  jeuSoireeCouples: { template: 'jeu-soiree-couples', namespaces: ['jeu-soiree-couples', 'quizzes', 'quizGames', 'gd', 'common'] },
  speciauxCouple: { template: 'quiz-speciaux', namespaces: ['quiz-speciaux', 'quizzes', 'common'] },
  quizSerialKiller: { template: 'quiz-serial-killer', namespaces: ['quiz-serial-killer', 'quizzes', 'quizGames', 'gd', 'common'] },
  quizMortFilmHorreur: { template: 'quiz-film-horreur', namespaces: ['quiz-film-horreur', 'quizzes', 'quizGames', 'gd', 'common'] },
  quizPossession: { template: 'quiz-possession', namespaces: ['quiz-possession', 'quizzes', 'quizGames', 'gd', 'common'] },
  quizSuperVilain: { template: 'quiz-super-vilain', namespaces: ['quiz-super-vilain', 'quizzes', 'quizGames', 'gd', 'common'] },
  quizDuoVilains: { template: 'quiz-duo-vilains', namespaces: ['quiz-duo-vilains', 'quizzes', 'quizGames', 'gd', 'common'] },
  quizChienNous: { template: 'quiz-chien-nous', namespaces: ['quiz-chien-nous', 'quizzes', 'quizGames', 'gd', 'common'] },
  quizMaisonNous: { template: 'quiz-maison-nous', namespaces: ['quiz-maison-nous', 'quizzes', 'quizGames', 'gd', 'common'] },
  quizOuVivre: { template: 'quiz-ou-vivre', namespaces: ['quiz-ou-vivre', 'quizzes', 'quizGames', 'gd', 'common'] },
  quizMariageNous: { template: 'quiz-mariage-nous', namespaces: ['quiz-mariage-nous', 'quizzes', 'quizGames', 'gd', 'common'] },
  quizListeNoel: { template: 'quiz-liste-noel', namespaces: ['quiz-liste-noel', 'quizzes', 'quizGames', 'gd', 'common'] },
  quizDuoNoel: { template: 'quiz-duo-noel', namespaces: ['quiz-duo-noel', 'quizzes', 'quizGames', 'gd', 'common'] },
  quizSaintValentin: { template: 'quiz-saint-valentin', namespaces: ['quiz-saint-valentin', 'quizzes', 'quizGames', 'gd', 'common'] },
  quizMeConnais: { template: 'quiz-me-connais', namespaces: ['quiz-me-connais', 'quizzes', 'quizGames', 'gd', 'common'] },
  quizPorteCulotte: { template: 'quiz-porte-culotte', namespaces: ['quiz-porte-culotte', 'quizzes', 'quizGames', 'gd', 'common'] },
  quizCoupleLegende: { template: 'quiz-couple-legende', namespaces: ['quiz-couple-legende', 'quizzes', 'quizGames', 'gd', 'common'] },
  quizEnfantsNous: { template: 'quiz-enfants-nous', namespaces: ['quiz-enfants-nous', 'quizzes', 'quizGames', 'gd', 'common'] },
  quizPartenairesNous: { template: 'quiz-partenaires-nous', namespaces: ['quiz-partenaires-nous', 'quizzes', 'quizGames', 'gd', 'common'] },
  quizAnimauxNous: { template: 'quiz-animaux-nous', namespaces: ['quiz-animaux-nous', 'quizzes', 'quizGames', 'gd', 'common'] },
  quizTentation: { template: 'quiz-tentation', namespaces: ['quiz-tentation', 'quizzes', 'quizGames', 'gd', 'common'] },
  testPurete: { template: 'test-purete', namespaces: ['test-purete', 'quizzes', 'common'] },
  admin: { template: 'admin', namespaces: ['common'] },
  contact: { template: 'contact', namespaces: ['contact', 'common'] },
  about: { template: 'about', namespaces: ['common'] },
  customQuiz: { template: 'custom-quiz', namespaces: ['custom-quiz', 'common'] },
  sitemap: { template: 'sitemap', namespaces: ['common'] },
  ebookConfirm: { template: 'ebook-confirm', namespaces: ['common'], frOnly: true },
  livreQuizCouple: { template: 'livre-quiz-couple', namespaces: ['livre', 'common'], frOnly: true },
  themeAstral: { template: 'theme-astral', namespaces: ['theme-astral', 'common'] },
};

// Supabase config — piloté par les secrets GitHub (SUPABASE_URL / SUPABASE_ANON_KEY)
// injectés au build par les workflows. La valeur en dur ne sert que de repli local.
// Ces valeurs (URL + clé anon) sont publiques par nature (embarquées côté client).
export const SUPABASE_URL = process.env.SUPABASE_URL || 'https://lojvajnnvhatfplevyvy.supabase.co';
export const SUPABASE_ANON_KEY = process.env.SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImxvanZham5udmhhdGZwbGV2eXZ5Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzIyNzk3NDIsImV4cCI6MjA4Nzg1NTc0Mn0.gdd9HRbRvfQr6io9jGN6hUCW6tBOtognhwbsTJtSTng';

// Google Analytics
export const GA_ID = 'G-XZV8V6FEK5';

// ── Le bilan de couple payant ───────────────────────────────────────────
// Un seul interrupteur (docs/bilan/CONCEPTION.md, « Ce qu'il faut de Thomas
// avant d'ouvrir »). Tant qu'il est à false : la page existe mais n'est pas
// indexée ni dans le sitemap, elle n'est dans aucun menu, les liens écrits
// vers elle dans les textes sont neutralisés à la construction, et les
// écrans de résultat des tests ne la proposent pas. Ouvert le 20 octobre
// 2026 (Thomas : « Met tout en on, on lance la machine. Ouvre. »), une fois
// le compte Stripe branché (secrets STRIPE_SECRET_KEY et
// STRIPE_WEBHOOK_SECRET chez Supabase) et VENDEUR rempli ; le workflow
// « Évaluation de couple · santé » (bilan-sante.yml) vérifie que les secrets
// sont là et que les fonctions répondent.
// QC_BILAN=ouvert ou QC_BILAN=ferme force le choix pour une construction.
export const BILAN_OUVERT = process.env.QC_BILAN === 'ouvert' ? true
  : process.env.QC_BILAN === 'ferme' ? false
  : true;
// Les langues où l'évaluation reste fermée alors qu'elle est ouverte
// ailleurs : celles dont les textes ne sont pas encore écrits (le néerlandais
// jusqu'à la fin de son lot 8, le 31 octobre 2026, docs/langues/CADRAGE-NL.md ;
// le japonais jusqu'à son lot 8, docs/langues/CADRAGE-JA.md).
// Fermée dans une langue, elle y est comme partout quand BILAN_OUVERT est à
// false : aucun lien ni encart, page en noindex, hors du plan du site et du
// hreflang.
// Le japonais en est sorti le 9 décembre 2026 (lot 8g), ses textes, ses
// e-mails, son PDF et ses conditions prêts ; la langue reste cachée
// (LANGUES_CACHEES), donc ses pages restent en noindex jusqu'à l'ouverture.
export const BILAN_LANGUES_FERMEES = [];
export function bilanOuvertPour(lang) {
  return BILAN_OUVERT && !BILAN_LANGUES_FERMEES.includes(lang);
}
// Les pages qui envoient vers le bilan, une fois ouvert : l'encart sous le
// verdict (encartBilan, quiz-engine-core.js) et la bannière au-dessus des
// cartes « À faire ensuite » (related-tests.ejs). Le groupe choisit le texte :
// `score`, un test fait à deux qui rend un chiffre ou un profil ; `projet`,
// avant une grande étape ; `doute`, quand on se pose des questions sur son
// couple. L'identifiant part avec le clic (data-bilan-src="resultat-<id>"
// ou "bas-<id>", lu par audience.js, jamais dans l'adresse) et se lit dans l'onglet Bilan de l'admin. Jamais les pages
// d'emprise, de violence, de manipulation ou d'infidélité : le bilan montre à
// chacun les réponses de l'autre.
export const BILAN_ENTREES = {
  // `formule: 'point'` (4 novembre 2026, Thomas : « que du coup le test solo
  // est mis en avant sur les pages de tests à faire seul les plus propices ») :
  // sur les tests où l'on se pose seul(e) une question sur sa relation (fin,
  // confiance, jalousie, toxique, attachement...), l'encart sous le verdict et
  // la bannière du bas proposent « Le point sur ma relation » (4,90 €, sans
  // réduction) au lieu de l'évaluation à deux, avec un lien discret vers
  // celle-ci. Leur bouton mène à la page de l'évaluation avec #point, qui
  // ouvre directement le départ du point (bilan.js, demarrer). Les tests qui
  // se jouent à deux (couple sain, distance, charge mentale) gardent l'encart
  // à deux.
  // `sousMoteur` : la carte de l'évaluation juste sous le moteur, en plus de
  // l'encart du résultat et de la bannière du bas (20 octobre 2026, Thomas :
  // « mettre mieux en avant l'évaluation de couple » sur ces deux tests) ;
  // partials/bilan-sous-moteur.ejs, inclus par quiz-generic.ejs.
  testCouple: { groupe: 'score', id: 'tester-couple', sousMoteur: true },
  testCompatibilite: { groupe: 'score', id: 'compatibilite', sousMoteur: true },
  testCommonPoints: { groupe: 'score', id: 'points-communs' },
  quizAmoureux: { groupe: 'score', id: 'amoureux' },
  quizTypeCouple: { groupe: 'score', id: 'type-couple' },
  testCompatSexuelle: { groupe: 'score', id: 'compat-sexuelle' },
  testQuiAime: { groupe: 'score', id: 'qui-aime' },
  testLangageAmour: { groupe: 'score', id: 'langage-amour' },
  testEmmenager: { groupe: 'projet', id: 'emmenager' },
  testMariage: { groupe: 'projet', id: 'mariage' },
  testParentalite: { groupe: 'projet', id: 'parentalite' },
  testVeuxEnfant: { groupe: 'projet', id: 'veux-enfant' },
  testEstCeLeBon: { groupe: 'projet', id: 'est-ce-le-bon', formule: 'point' },
  testFinCouple: { groupe: 'doute', id: 'fin-couple', formule: 'point' },
  testTherapieCouple: { groupe: 'doute', id: 'therapie-couple' },
  testCavaliers: { groupe: 'doute', id: 'cavaliers' },
  testCoupleSain: { groupe: 'doute', id: 'couple-sain' },
  testChargeMentale: { groupe: 'doute', id: 'charge-mentale' },
  testDistance: { groupe: 'doute', id: 'distance' },
  testDivorce: { groupe: 'doute', id: 'divorce', formule: 'point' },
  testConfiance: { groupe: 'doute', id: 'confiance', formule: 'point' },
  testAmourHabitude: { groupe: 'doute', id: 'amour-habitude', formule: 'point' },
  testJeLaimeEncore: { groupe: 'doute', id: 'je-l-aime-encore', formule: 'point' },
  // Depuis le 19 octobre 2026 (Thomas : « on ne va pas compter sur le SEO
  // pour vendre »), presque toute la famille des tests de couple, les jeux
  // (groupe `jeu`) et le hub des questions (groupe `questions`) ; le mode
  // seul(e) permet d'y renvoyer depuis les tests où l'on doute. Toujours
  // rien depuis l'emprise, la manipulation et l'infidélité.
  testToxic: { groupe: 'doute', id: 'toxique', formule: 'point' },
  testRedFlag: { groupe: 'doute', id: 'red-flag', formule: 'point' },
  testOublieSonEx: { groupe: 'doute', id: 'oublie-son-ex', formule: 'point' },
  testJalousie: { groupe: 'doute', id: 'jalousie', formule: 'point' },
  testAmourAttachement: { groupe: 'doute', id: 'amour-attachement', formule: 'point' },
  testAimeEncore: { groupe: 'doute', id: 'aime-encore', formule: 'point' },
  testDistanceAime: { groupe: 'doute', id: 'distance-aime', formule: 'point' },
  testDependance: { groupe: 'doute', id: 'dependance', formule: 'point' },
  testAttachement: { groupe: 'score', id: 'attachement', formule: 'point' },
  testAmeSoeur: { groupe: 'score', id: 'ame-soeur' },
  testCouche: { groupe: 'score', id: 'couche', formule: 'point' },
  testPersonnalite: { groupe: 'score', id: 'personnalite' },
  testKarmique: { groupe: 'score', id: 'karmique', formule: 'point' },
  quizCoquin: { groupe: 'score', id: 'coquin' },
  quizKnowledge: { groupe: 'score', id: 'connaissance' },
  quizGenant: { groupe: 'score', id: 'genant' },
  quizTuPreferes: { groupe: 'jeu', id: 'tu-preferes' },
  jeuDilemmes: { groupe: 'jeu', id: 'dilemmes' },
  jeuQuiDeNous: { groupe: 'jeu', id: 'qui-de-nous' },
  jeuJamais: { groupe: 'jeu', id: 'jamais' },
  jeuQuiPourrait: { groupe: 'jeu', id: 'qui-pourrait' },
  jeuQuestionsRapides: { groupe: 'jeu', id: 'questions-rapides' },
  jeuxParMessage: { groupe: 'jeu', id: 'jeux-message' },
  jeuNouvelAn: { groupe: 'jeu', id: 'nouvel-an' },
  jeuDixMais: { groupe: 'jeu', id: 'dix-mais' },
  jeuSoireeCouples: { groupe: 'jeu', id: 'soiree' },
  jeuOuiNon: { groupe: 'jeu', id: 'oui-non' },
  pourContre: { groupe: 'jeu', id: 'pour-contre' },
  jeuPhrases: { groupe: 'jeu', id: 'phrases' },
  jeuActionVerite: { groupe: 'jeu', id: 'action-verite' },
  jeuGages: { groupe: 'jeu', id: 'gages' },
  jeuPlateau: { groupe: 'jeu', id: 'plateau' },
  // Les quiz fun « pour nous » (11 novembre 2026) : des projets à deux, donc
  // l'encart et la bannière de l'évaluation, sans la porte e-mail.
  quizChienNous: { groupe: 'jeu', id: 'chien-nous' },
  quizMaisonNous: { groupe: 'jeu', id: 'maison-nous' },
  quizOuVivre: { groupe: 'jeu', id: 'ou-vivre' },
  quizMariageNous: { groupe: 'jeu', id: 'mariage-nous' },
  // Les deux quiz de Noël (novembre 2026), comme les autres quiz fun.
  quizListeNoel: { groupe: 'jeu', id: 'liste-noel' },
  quizDuoNoel: { groupe: 'jeu', id: 'duo-noel' },
  // Qui porte la culotte (11 novembre 2026), un quiz fun comme les autres.
  quizSaintValentin: { groupe: 'jeu', id: 'saint-valentin' },
  quizMeConnais: { groupe: 'jeu', id: 'me-connais' },
  quizPorteCulotte: { groupe: 'jeu', id: 'porte-culotte' },
  quizCoupleLegende: { groupe: 'jeu', id: 'couple-legende' },
  quizEnfantsNous: { groupe: 'jeu', id: 'enfants-nous' },
  quizPartenairesNous: { groupe: 'jeu', id: 'partenaires-nous' },
  quizAnimauxNous: { groupe: 'jeu', id: 'animaux-nous' },
  questionsCouple: { groupe: 'questions', id: 'questions-couple' },
};
// Les mentions obligatoires d'un vendeur (mentions légales et conditions de
// vente). Un champ vide n'est pas affiché. L'entreprise de Thomas est une
// entreprise individuelle (nom de l'entrepreneur suivi de « EI » dans les
// mentions légales), sans TVA (franchise en base). Pas de médiateur de la
// consommation : choix de Thomas (18 octobre 2026), la section « Réclamations »
// des CGV s'écrit alors sans (pSans de {lang}/cgv.json) ; un médiateur se
// déclare ici, mediateur: { nom, site }, et la phrase revient d'elle-même.
// La porte e-mail des écrans de résultat (19 octobre 2026, Thomas : « si je
// récolte des emails tous les jours, je vais pouvoir contacter les gens pour
// leur promouvoir le test payant, avec des codes de réduction ») : les tests
// de couple et les quiz à résultat (les groupes score, projet et doute de
// BILAN_ENTREES), jamais les tests célibataires, les jeux ni les questions.
// Le body porte data-capture="<id>", capture.js floute le résultat après le
// titre jusqu'à ce qu'une adresse soit laissée (table abonnes, fonction
// lead-capture) ; l'id est la source gardée avec l'adresse.
// Le jeu de soirée pour couples est la seule exception parmi les jeux
// (27 octobre 2026, Thomas : « pour avoir les résultats, il faut qu'ils
// mettent leur mail, 5 couples c'est 5 adresses voire 10 ! ») : le podium
// s'affiche sur chaque téléphone derrière la porte, source `soiree`.
// Retirée le 18 décembre 2026 (Thomas : « retire la récolte d'email des
// résultats. Je veux augmenter le nb de pages vues et les achats de tests et
// livre ») : PORTE_EMAIL à false, aucune page ne charge plus capture.js ni ne
// porte data-capture, et le résultat s'affiche en entier, avec les offres de
// l'évaluation et du livre lisibles tout de suite. CAPTURE_PAGES reste : le
// relevé du trafic (trafic-chiffres.yml, entrée coupure) s'en sert pour
// comparer ces pages avant et après, et l'admin pour le taux de capture.
// Remettre la porte : PORTE_EMAIL à true, et les phrases des FAQ qui disaient
// « votre adresse est demandée une fois » (retirées le même jour, sept langues).
export const PORTE_EMAIL = false;

export const CAPTURE_PAGES = {
  ...Object.fromEntries(Object.entries(BILAN_ENTREES)
    .filter(([, e]) => e.groupe === 'score' || e.groupe === 'projet' || e.groupe === 'doute')
    .map(([cle, e]) => [cle, e.id])),
  jeuSoireeCouples: 'soiree',
};

// Les compteurs d'achats des pages de vente (28 novembre 2026, Thomas : « sur
// les pages de vente il faut de la réassurance [...] des compteurs bien mis en
// avant et aux bons endroits pour que les gens aient confiance [...] ça doit
// se mettre à jour tout seul ») : le nombre sous lequel un compteur ne
// s'affiche pas, un petit nombre disant plutôt « presque personne ». Au-dessus,
// la phrase donne le nombre exact, relu à chaque construction
// (get_preuves_achats, fetchPreuvesAchats dans generate.js). `evaluation` :
// les personnes qui ont débloqué leur rapport d'évaluation (une évaluation à
// deux compte deux personnes) ; `seul` : celles du point sur ma relation
// (encarts du point) ; `theme` : les couples qui ont débloqué leur thème
// astral. Le 28 novembre 2026 : 50 personnes pour l'évaluation (22 à deux,
// 6 seules), le point et le thème astral sous leur seuil.
export const PREUVES_MIN = { evaluation: 30, seul: 30, celib: 30, theme: 30 };

// Les moyens de paiement dessinés sous le prix, dans le hero de la page de
// vente (20 octobre 2026, Thomas : « le pictogramme carte, apple pay, amazon
// pay, ça peut rassurer »). Stripe Checkout propose ce que le tableau de bord
// Stripe a d'activé : les cartes toujours, Apple Pay et Google Pay d'office sur
// les appareils qui les ont, Amazon Pay seulement s'il est activé dans
// Paramètres > Moyens de paiement. On retire d'ici un moyen qui n'est pas
// activé : un pictogramme qui promet un moyen absent de la page de paiement
// ferait l'inverse de rassurer. Les dessins sont dans bilan-couple.ejs
// (PICTOS_PAIEMENT), un nom inconnu ici n'affiche rien. Amazon Pay est sorti
// de la liste le 23 octobre 2026, à la demande de Thomas (son dessin reste).
export const MOYENS_PAIEMENT = ['visa', 'mastercard', 'cb', 'applepay', 'googlepay'];

// La liste d'une langue dont les acheteurs ont d'autres cartes : au Japon, la
// JCB, que Stripe accepte sur un compte français sans réglage (page
// « Supported card brands » de Stripe, lue le 9 décembre 2026 : compte de
// l'Espace économique européen, porteurs du monde entier), à la place de la
// CB, dont les porteurs sont en France.
const MOYENS_PAIEMENT_LANGUE = { ja: ['visa', 'mastercard', 'jcb', 'applepay', 'googlepay'] }; // langues: sans-nl (seul le japonais a sa liste, les autres prennent MOYENS_PAIEMENT)
export function moyensPaiementPour(lang) {
  return MOYENS_PAIEMENT_LANGUE[lang] || MOYENS_PAIEMENT;
}

export const VENDEUR = {
  nom: 'Visibilitea',
  dirigeant: 'Thomas Owaller',
  statut: { fr: 'Entreprise individuelle (EI) de Thomas Owaller', en: 'Sole proprietorship of Thomas Owaller (French entreprise individuelle)', es: 'Empresa individual de Thomas Owaller (entreprise individuelle francesa)', de: 'Einzelunternehmen von Thomas Owaller (französische entreprise individuelle)', it: 'Impresa individuale di Thomas Owaller (entreprise individuelle francese)', nl: 'Eenmanszaak van Thomas Owaller (Franse entreprise individuelle)', ja: 'Thomas Owallerの個人事業（フランスの個人企業 entreprise individuelle）' },
  siret: '940 106 800 00011',
  adresse: '4 rue de Bruges, 67000 Strasbourg',
  email: 'infoquizcouple@gmail.com',
  // La LCEN (art. 6-III) et le Code de la consommation (L221-5) demandent un
  // numéro de téléphone ; vide tant que Thomas n'en donne pas, et alors rien
  // n'est affiché. Le médiateur de la consommation (L612-1, obligatoire) se
  // renseigne de même : mediateur: { nom: '...', site: 'https://...' }, et la
  // section « Réclamations et médiation » des CGV s'écrit alors avec son nom.
  telephone: '',
};

// ── La saison du site ────────────────────────────────────────────────────
// Un habillage léger, posé et retiré d'un seul geste (Thomas, 16 octobre
// 2026 : « un design Halloween du site, vraiment léger... un truc qui peut
// facilement s'ajouter et facilement s'enlever »). Entre `du` et `au` (jours
// inclus, heure de Paris), le body porte la classe saison-<nom> et
// data-saison="<nom>", la feuille css/saison/<nom>.css est écrite dans le
// <head> (jamais sur l'admin), et les mascottes reçoivent leurs déguisements
// (SAISONS dans reseaux/charte/mascottes.js) sur le hero de l'accueil et dans
// les moteurs. La reconstruction programmée (sept fois par jour) l'allume et
// l'éteint toute seule aux dates ; QC_SAISON=aucune ou QC_SAISON=halloween
// force le choix pour une construction. Rien de tout ça ne touche les
// réseaux sociaux. Pour retirer l'habillage avant la date : SAISON = null.
export const SAISON = { nom: 'halloween', du: '2026-10-16', au: '2026-11-01' };
export function saisonActive(maintenant = new Date()) {
  const force = process.env.QC_SAISON;
  if (force) return ['aucune', 'none', '0', ''].includes(force) ? null : force;
  if (!SAISON) return null;
  const jour = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Paris', year: 'numeric', month: '2-digit', day: '2-digit' }).format(maintenant);
  return jour >= SAISON.du && jour <= SAISON.au ? SAISON.nom : null;
}
// Le calendrier des quiz de saison (novembre 2026) : la saison que le hub des
// quiz fun, l'accueil et le menu mettent en avant, sans habillage du site
// (l'habillage, c'est SAISON, plus haut). Les dates sont des mois-jours, les
// mêmes chaque année, jours inclus, heure de Paris ; hors de ces périodes
// aucune saison n'est en avant, et les quiz restent jouables toute l'année. La
// reconstruction programmée fait passer d'une saison à l'autre ;
// QC_SAISON_QUIZ=aucune, halloween ou noel force le choix pour une
// construction.
export const SAISONS_QUIZ = [
  { nom: 'halloween', du: '10-01', au: '11-01' },
  { nom: 'noel', du: '11-10', au: '12-26' },
  // La Saint-Valentin prend la suite des fêtes, à cheval sur deux années : Google
  // met des semaines à classer une page, et les gens cherchent dès janvier.
  { nom: 'valentin', du: '12-27', au: '12-31' },
  { nom: 'valentin', du: '01-01', au: '02-14' },
];
// La prochaine Saint-Valentin, pour les textes de sa page (quiz-saint-valentin) :
// l'année, le jour de la semaine, la date écrite, et où l'on en est (« bientot »
// du 27 décembre au 31 janvier, « la » du 1er au 14 février, « hors » ensuite).
// L'adresse de la page ne porte pas d'année : le texte change tout seul, à la
// reconstruction qui suit.
export function saintValentin(lang, maintenant = new Date()) {
  const [a, m, j] = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Paris', year: 'numeric', month: '2-digit', day: '2-digit' }).format(maintenant).split('-').map(Number);
  const jourMois = m * 100 + j;
  const annee = jourMois <= 214 ? a : a + 1;
  const d = new Date(Date.UTC(annee, 1, 14, 12));
  const jour = new Intl.DateTimeFormat(lang, { weekday: 'long', timeZone: 'UTC' }).format(d);
  const date = lang === 'ja' ? `${annee}年2月14日（${jour}）`
    : new Intl.DateTimeFormat(lang === 'en' ? 'en-US' : lang, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(d).replace(/^(domingo|lunes|martes|miércoles|jueves|viernes|sábado),/, '$1');
  return { annee, jour, date, moment: jourMois >= 201 && jourMois <= 214 ? 'la' : jourMois <= 131 || jourMois >= 1227 ? 'bientot' : 'hors' };
}
export function saisonQuizActive(maintenant = new Date()) {
  const force = process.env.QC_SAISON_QUIZ;
  if (force) return ['aucune', 'none', '0'].includes(force) ? null : force;
  const morceaux = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Paris', year: 'numeric', month: '2-digit', day: '2-digit' }).format(maintenant).split('-');
  const jour = morceaux[1] + '-' + morceaux[2];
  const s = SAISONS_QUIZ.find((x) => jour >= x.du && jour <= x.au);
  return s ? s.nom : null;
}
// La section de la saison en cours passe en tête de sa famille (menu, plan du
// site, pied de page) ; hors saison, l'ordre écrit dans SECTIONS_NAV.
function saisonEnTete(sections) {
  const s = saisonQuizActive();
  return s ? [...sections.filter((x) => x.cle === s), ...sections.filter((x) => x.cle !== s)] : sections;
}

// ── Le livre « 100 aventures à deux » (14 novembre 2026) ─────────────────
// Le livre de Quiz Couple, imprimé et vendu par Amazon (KDP, voir
// docs/livre/KDP.md). Thomas, le 14 novembre 2026 : « Il faut maintenant le
// mettre en avant sur Quiz Couple, uniquement en FR pour le moment », par son
// lien de Partenaire Amazon (il touche une commission sur ses propres ventes,
// ce qu'il a vérifié comme autorisé). Une édition se déclare ici le jour où
// elle est en vente : son lien, sa fiche, son prix, son ISBN. La page
// (livreQuizCouple) n'existe que dans les langues qui ont une adresse dans
// ROUTE_SLUGS et leurs textes dans {lang}/livre.json ; le bouton du menu suit.
export const LIVRE = {
  fr: {
    // Le lien de Partenaire de Thomas : link.amazon puis amzlinks.in mènent à
    // la fiche avec son identifiant (tag=…-21), vérifié le 14 novembre 2026.
    lien: 'https://link.amazon/B00Ral9bE',
    // La fiche sans suivi, pour les données structurées.
    fiche: 'https://www.amazon.fr/dp/B0HRPDXPRJ',
    asin: 'B0HRPDXPRJ',
    isbn: '9798141209154',
    // Le prix qu'affiche amazon.fr, relevé par Thomas le 2 décembre 2026 :
    // 22,74 €, soit 18,95 € hors TVA avec la TVA à 20 % (docs/livre/KDP.md,
    // « Les prix à saisir dans KDP »). La page dit toujours le prix de la
    // boutique : un nouveau prix se reporte ici.
    prix: '22,74 €',
    prixNombre: '22.74',
    devise: 'EUR',
    // Un lien de Partenaire : rel="sponsored" et la mention du programme en
    // bas de la page (fin.affiliation de livre.json).
    affilie: true,
    // Les images de la page, du menu et des encarts (public/livre/) et
    // l'image de partage de la page.
    images: '/livre/',
    og: '/og/livre-100-aventures.jpg',
  },
  // L'édition anglaise (16 novembre 2026, Thomas : « Le livre a été publié en
  // anglais, 19,99 $ [...] Met en ligne la page anglaise »), sur amazon.com.
  en: {
    // Le lien de Partenaire amazon.com de Thomas, donné le 16 novembre 2026
    // (le programme américain est un compte à part de celui d'amazon.fr) :
    // link.amazon puis amzlinks.in mènent à la fiche B0HRSXQMPP avec son
    // identifiant, vérifié le jour même.
    lien: 'https://link.amazon/B08J8aBoe',
    fiche: 'https://www.amazon.com/dp/B0HRSXQMPP',
    asin: 'B0HRSXQMPP',
    // Attribué par KDP le 15 novembre 2026 (livre/formats/aventures/en.mjs).
    isbn: '9798143015807',
    prix: '$19.99',
    prixNombre: '19.99',
    devise: 'USD',
    // rel="sponsored" et la mention du programme américain en bas de la page
    // (fin.affiliation de en/livre.json : « As an Amazon Associate, Quiz
    // Couple earns from qualifying purchases. », la forme « [nom] earns »
    // que l'accord des Partenaires d'amazon.com accepte).
    affilie: true,
    // Les images tirées de l'édition anglaise (node livre/fabrique.mjs
    // aventures:en), aux mêmes noms que celles de la page française.
    images: '/livre/en/',
    og: '/og/livre-100-adventures-en.jpg',
  },
  // L'édition espagnole (2 décembre 2026, Thomas : « le livre est maintenant
  // dispo en espagnol »), « 100 aventuras en pareja » sur amazon.es.
  es: {
    // Le lien de Partenaire amazon.es de Thomas : link.amazon puis
    // amzlinks.in mènent à la fiche B0HTJQXTDS avec son identifiant
    // (tag=…es-21), vérifié le 2 décembre 2026.
    lien: 'https://link.amazon/B02kTeFQ8',
    fiche: 'https://www.amazon.es/dp/B0HTJQXTDS',
    asin: 'B0HTJQXTDS',
    // Attribué par KDP le 29 novembre 2026 (livre/formats/aventures/es.mjs).
    isbn: '9798147180594',
    // Le prix qu'affiche amazon.es, relevé par Thomas le 2 décembre 2026.
    // L'espace avant € est insécable : le gabarit ne pose les insécables
    // qu'en français.
    prix: '19,97 €',
    prixNombre: '19.97',
    devise: 'EUR',
    // rel="sponsored" et la mention du programme des Afiliados en bas de la
    // page (fin.affiliation de es/livre.json : « En calidad de Afiliado de
    // Amazon, Quiz Couple obtiene ingresos por las compras adscritas que
    // cumplen los requisitos aplicables. », la formule du programme au nom
    // du site, comme en français et en anglais).
    affilie: true,
    // Les images tirées de l'édition espagnole (node livre/fabrique.mjs
    // aventures:es), aux mêmes noms que celles des pages française et anglaise.
    images: '/livre/es/',
    og: '/og/livre-100-aventuras-es.jpg',
  },
};
// Le nombre d'exemplaires vendus, toutes éditions réunies, que la page du livre
// affiche (1er janvier 2027, Thomas : « mettre un truc "10 exemplaires vendus !"
// pour montrer que y'a déjà eu des acheteurs »). Le site ne peut pas le lire :
// il vient des rapports KDP de Thomas et se change ici, à la main, toujours au
// vrai nombre. À 0, rien ne s'affiche.
export const LIVRE_VENDUS = 10;
// Pendant les fêtes, la page et le bouton du menu parlent du cadeau de Noël ;
// le reste de l'année, d'un cadeau tout court. Du 1er novembre au 24 décembre
// inclus, heure de Paris : après le 24, un livre commandé n'arrive plus pour
// Noël. La reconstruction programmée fait le changement ; QC_LIVRE_NOEL=oui ou
// non force le choix pour une construction.
export function livreNoelActif(maintenant = new Date()) {
  const force = process.env.QC_LIVRE_NOEL;
  if (force) return ['oui', '1', 'true'].includes(force);
  const [, mois, jour] = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Paris', year: 'numeric', month: '2-digit', day: '2-digit' }).format(maintenant).split('-');
  return mois === '11' || (mois === '12' && jour <= '24');
}
// La carte du livre dans « Et maintenant ? » (19 novembre 2026, Thomas :
// « oui fais la carte du livre dans les pages qui sont propices à afficher
// ça ») : à l'écran de résultat, le bloc « Et maintenant ? » (en tête des
// cartes de la suite) propose le livre, là où un couple vient de passer un bon
// moment à deux. Du 14 au 18 novembre 2026, sur 154 visites de la page du
// livre, une seule venait des encarts des écrans de résultat (le livre à côté
// de l'évaluation, sous le score ou sous le verdict), qu'on lit comme une
// publicité ; « Et maintenant ? » est l'endroit où l'on choisit la suite.
// Quand la carte y est, l'encart montre l'évaluation seule : le livre n'est
// jamais deux fois sur le même écran.
//   des : le score (en %) à partir duquel le livre est proposé, pour les
//         tests qui notent le couple (la tranche du meilleur verdict) ; sans
//         des, à chaque résultat.
//   raison : la phrase qui l'amène (suite.raison.<raison> de livre.json).
// Les jeux et les quiz fun « pour nous » (groupe jeu de BILAN_ENTREES) y sont
// tous, et un jeu ajouté au groupe y entre de lui-même, sauf le jeu de soirée
// et les jeux par message, qui n'ont pas d'écran de résultat du moteur. Les
// jeux sans fin la montrent aussi sur leur pause des dix cartes. Jamais : les
// tests où l'on doute (groupe doute, point sur ma relation), les tests
// célibataires et sur l'ex, le quiz des ados, les pages coquines, et les
// langues où le livre n'est pas en vente (LIVRE, livreApresResultatPour).
const LIVRE_HORS_JEUX = new Set(['jeuSoireeCouples', 'jeuxParMessage']);
export const LIVRE_APRES_RESULTAT = {
  // Les tests qui notent le couple : seulement avec un bon score.
  testCouple: { des: 75, raison: 'score' },
  testCompatibilite: { des: 75, raison: 'score' },
  testCommonPoints: { des: 75, raison: 'score' },
  quizAmoureux: { des: 75, raison: 'score' },
  // « Prêts à vous marier » : le verdict « Feu vert » (le tiers du haut) ;
  // « prêts à emménager » : « Foncez, vous êtes prêts » (le quart du haut).
  testMariage: { des: 67, raison: 'score' },
  testEmmenager: { des: 75, raison: 'score' },
  // Les jeux, les quiz fun et les quiz à deux, à chaque résultat.
  ...Object.fromEntries(Object.keys(BILAN_ENTREES)
    .filter((k) => BILAN_ENTREES[k].groupe === 'jeu' && !LIVRE_HORS_JEUX.has(k))
    .map((k) => [k, { raison: 'jeu' }])),
  quizTypeCouple: { raison: 'jeu' },
  testQuiAime: { raison: 'jeu' },
  quizKnowledge: { raison: 'jeu' },
  quizGenant: { raison: 'jeu' },
  testLangageAmour: { raison: 'jeu' },
  quizMarrant: { raison: 'jeu' },
  zamours: { raison: 'jeu' },
  quizRencontre: { raison: 'jeu' },
  // Deux outils : les jours ensemble, les noces.
  compteurCouple: { raison: 'compteur' },
  nocesMariage: { raison: 'noces' },
};
// La régie du site est The Moneytizer. Le fichier ads.txt qu'elle fournit est
// écrit tel quel dans public/, il déclare quiz-couple.com comme propriétaire
// et themoneytizer.com comme gestionnaire. Il n'y a plus d'identifiant
// publicitaire à poser dans les pages : leurs tags viennent de leur régie.

// ── Google AdSense, en test à côté de la régie ──────────────────────────
// Le site est accepté dans AdSense le 5 décembre 2026 (compte
// pub-3699606544344200 ; sa ligne DIRECT est dans public/ads-extra.txt, que
// rafraichir-ads-txt.mjs ajoute à l'ads.txt de la régie). Une part des
// appareils, tirée au hasard et gardée sept jours par js/pub.js, reçoit
// AdSense à la place de The Moneytizer ; les autres gardent la régie. À 0,
// rien ne change. La régie demande un préavis de 30 jours, et une baisse de
// 80 % ou plus de ses demandes d'annonces vaut résiliation sans préavis : la
// part reste donc loin de 0,8 tant que la régie est sur le site.
export const ADSENSE = {
  client: 'ca-pub-3699606544344200',
  // Le test a commencé le 5 décembre 2026 au soir, à 0,3. Le lendemain,
  // AdSense rapportait près de trois fois plus pour mille impressions que
  // The Moneytizer (Thomas : « 10 € générés aujourd'hui avec un RPM page de
  // 2 € et un RPM impression de 1,15 contre 0,44 chez The Moneytizer »), et
  // Thomas a lancé son préavis de fin de contrat (30 jours) : 0,7 depuis le
  // 7 décembre 2026. Pas plus pendant le préavis : les conditions de la
  // régie (themoneytizer.com/cgu, section 5) comptent « a drop in
  // traffic/ad requests on the publisher's account of 80% or more » comme
  // une rupture sans préavis, et les revenus de la dernière période
  // pourraient alors ne pas être payés. À 0,7, la régie garde trois
  // appareils sur dix, une baisse de 70 %, avec de la marge pour les jours
  // de fête où le trafic baisse. Le tirage gardé dans qc-regie est refait
  // quand la part change.
  part: 0.7,
  // Les numéros des blocs d'annonces créés dans AdSense (data-ad-slot), par
  // emplacement : 31 sous le moteur, 2 dans le texte (1, au-dessus de la
  // question, retiré, voir plus bas). Un emplacement sans numéro reste vide
  // dans le groupe AdSense.
  // Le bandeau collé en bas et la pleine page entre deux pages viennent des
  // annonces automatiques, réglées dans AdSense (formats « ancre » et
  // « vignette », formats dans la page désactivés).
  // Créés par Thomas le 5 décembre 2026, en « Responsive » : « QC sous le
  // jeu » et « QC dans le texte » au format carré, « QC au-dessus de la
  // question » au format horizontal. Le code d'AdSense les déclare en
  // data-ad-format="auto" et pleine largeur ; pub.js n'en garde que le
  // numéro et fixe la taille par le style.
  //
  // Les emplacements suivants n'existent que dans le groupe AdSense, et
  // seulement quand leur bloc a un numéro ici (7 décembre 2026, voir
  // docs/pub/ADSENSE.md) : « resultat » (QC résultat, l'écran de résultat du
  // moteur commun, une fois par page vue), « texte2 » et « texte3 » (QC
  // texte milieu et QC texte bas, posés par pub.js entre deux parties du
  // texte d'une page de test), « hub » (QC hub, dans le texte des hubs des
  // jeux, des quiz fun et de la page des questions), « article1 » et
  // « article2 » (QC article haut et QC article milieu, dans un article du
  // blog). Tous en « Annonces display », format carré, « Responsive » ;
  // pub.js leur réserve 280 px de haut, la place d'un 336 x 280. Les six
  // ont été créés par Thomas le 7 décembre 2026 ; « hub » sert aux deux
  // places d'un hub.
  //
  // Le bloc 1 (« QC au-dessus de la question », 5482802989) est retiré le
  // 7 décembre 2026 au soir, le jour où AdSense a limité la diffusion du
  // compte le temps de l'examiner : le bandeau était posé juste au-dessus de
  // la carte du test, et le règlement sur l'emplacement des annonces
  // (support.google.com/adsense/answer/1346295) « recommande vivement » au
  // moins 150 pixels entre une annonce et le cadre d'un jeu, à cause des
  // clics accidentels. Sans numéro, le groupe AdSense n'a plus de bandeau du
  // test ; le groupe de la régie garde le sien. Ne pas le remettre.
  blocs: {
    31: '4006069782', 2: '8108966327',
    resultat: '9328417333', texte2: '5389172320', texte3: '4871839560',
    hub: '2735475864', article1: '6979128153', article2: '4352964811',
  },
};

// La balise « Récupération sur le blocage des annonces » d'AdSense (22 décembre
// 2026, Thomas). js/soutien.js ne la charge que chez ceux qui ont un bloqueur ;
// le message lui-même se règle et se publie dans AdSense (Confidentialité et
// messages). `null` retire tout : la balise, notre barre et la détection.
export const BALISE_BLOQUEUR = 'https://fundingchoicesmessages.google.com/i/pub-3699606544344200?ers=1';

// Pages qui gardent la régie quel que soit le groupe. Vide depuis la
// relecture du 5 décembre 2026 : le quiz coquin, l'action ou vérité coquine,
// la compatibilité sexuelle et le test de pureté sont suggestifs (strip-tease,
// lingerie, fantasmes, bandeau, menottes et jouets évoqués) sans rien décrire
// de cru. Google interdit le contenu « sexuellement explicite » (actes sexuels
// décrits, nudité) et range le suggestif dans « contenu à caractère sexuel »,
// une restriction : moins d'annonceurs sur la page, mais la monétisation est
// permise et le compte n'est pas en jeu (Google Publisher Policies et
// Restrictions). Ces pages sont donc dans le test comme les autres. Une page
// que le centre de règles d'AdSense signalerait se poserait ici.
const ROUTES_SANS_ADSENSE = [];

// Les pages où l'on vend nos propres produits. Un lien vers elles ne doit
// jamais déclencher la pleine page d'AdSense (la « vignette », qui s'affiche
// au clic sur un lien du site) : une annonce plein écran entre « Évaluer son
// couple » et la page de l'évaluation, c'est un acheteur qu'on perd pour
// quelques centimes. pub.js pose data-google-vignette="false" sur ces liens
// (aide AdSense 17016693, « Prevent a link from triggering vignette ads »).
const ROUTES_SANS_VIGNETTE = ['bilanCouple', 'bilanCelib', 'themeAstral', 'livreQuizCouple'];

// Les hubs, qui reçoivent leurs annonces dans le texte comme un test, sur
// leur propre bloc (« hub »).
const ROUTES_HUB = ['jeuxCouple', 'speciauxCouple', 'questionsCouple'];

// Ce que js/pub.js lit sur sa balise (data-adsense) : le compte, la part, les
// blocs, pour une page exclue x à 1, le genre de page (t : « test », « hub »
// ou « article », qui choisit les blocs posés dans le texte) et les adresses
// des pages de vente de la langue (v), dont les liens ne déclenchent jamais
// de vignette.
export function adsensePour(routeKey, lang, genre) {
  const t = genre || (estPageJouable(routeKey) ? 'test' : ROUTES_HUB.includes(routeKey) ? 'hub' : '');
  const v = lang ? ROUTES_SANS_VIGNETTE.map((r) => cheminDeclare(r, lang)).filter(Boolean) : [];
  return JSON.stringify({
    c: ADSENSE.client,
    p: ADSENSE.part,
    b: ADSENSE.blocs,
    x: ROUTES_SANS_ADSENSE.includes(routeKey) ? 1 : 0,
    t,
    v,
  });
}

// Pages jouables. Elles portent le bloc d'avis, le compteur de parties et,
// des qu'elles ont de vrais avis, la note structuree. Les tests et les quiz
// se reconnaissent a leur cle ; les jeux, non, il faut donc les nommer.
// Sans cette liste, les six jeux ne remontaient aucune partie a l'admin.
export const ROUTES_JEUX = [
  'jeuActionVerite', 'jeuActionVeriteHot', 'jeuGages',
  'jeuPlateau', 'jeuQuiDeNous', 'jeuDilemmes', 'pourContre', 'jeuJamais', 'jeuQuiPourrait',
  'jeuOuiNon', 'jeuPhrases', 'jeuDixMais', 'jeuSoireeCouples', 'jeuQuestionsRapides', 'jeuxParMessage',
  'jeuMarguerite', 'jeuNouvelAn',
];

// ── La durée d'une partie, en minutes ──────────────────────────────────
// La médiane entre le premier geste et le résultat, relevée du 1er au
// 23 décembre 2026 (quiz_starts et quiz_completions), arrondie : c'est elle
// que dit l'écran de départ (data-duree sur #quiz-engine, pastilleMeta de
// quiz-engine-core.js). Jusque-là, toutes les pages annonçaient « 5 min ».
// Une page sans entrée prend une durée estimée d'après son nombre de
// questions ; un test à deux sur le même écran, qui n'existait pas alors, la
// sienne (SECONDES_A_DEUX).
export const DUREES = {
  testCrush: 6, testSuisJeAmoureux: 5, testJalousie: 5, testKarmique: 5, testSecret: 2, testDistance: 5,
  testAmourAmitie: 4, testAmourHabitude: 4, testJeLaimeEncore: 3, testInfidelite: 4, testEstCeLeBon: 4, testToxic: 4,
  testFinCouple: 4, testVeuxEnfant: 3, testTrouverAmour: 4, testAimeEncore: 4, testConfiance: 5, testAmourAmi: 3,
  testExRevenir: 3, testCelibataire: 5, testDureeCelibat: 3, testMariage: 4, testPersonnalite: 4, testSituationship: 2,
  testEncoreAmoureuxEx: 4, testEx: 3, testCoupleOuCelibat: 5, testCavaliers: 5, testPervers: 5, testDistanceAime: 4,
  testDivorce: 3, testAmourAttachement: 4, testCouche: 3, testAttachement: 6, testPretRelation: 4, testRemettreEx: 4,
  testOublieSonEx: 4, testLoveBombing: 5, testDependance: 5, testEmprise: 5, testTherapieCouple: 5, testPourquoiQuitte: 4,
  testOublierEx: 2, testRedFlag: 5, testGaslighting: 5, quizTypeCouple: 6, quizTentation: 5, quizVraiFaux: 9, quizMeConnais: 1, quizSaintValentin: 1,
};

// Les familles de navigation et leurs sections, dans l'ordre d'affichage. C'est
// la seule liste : le menu (header.ejs), les carrousels de l'accueil
// (home.ejs), le pied de page (footer.ejs) et le plan du site (sitemap.ejs) la
// lisent tous. Écrites à la main dans chaque gabarit, les copies avaient
// dérivé jusqu'en octobre 2026 (pas le même ordre, quatre tests absents du
// plan du site). Une page réservée au français disparaît d'elle-même
// ailleurs, getLocalizedUrl ne lui donnant pas d'adresse. Le libellé de chaque
// lien est `nav.<clé>` dans common.json, le même partout.
//
// Les sections (9 novembre 2026, Thomas : « Au sein de chaque menu, je veux
// que tu tries les pages des sous menus dans des sections [...] tu peux
// distinguer les tests de compatibilité version questions et ceux genre
// résultats instantanés [...] pour le célibat tu peux mettre tous ceux qui
// parlent de son ex ensemble ») : le menu, sur téléphone comme sur ordinateur,
// et le plan du site rangent les pages de chaque famille sous un titre de
// section, `nav.sections.<clé>` dans common.json. Une famille qui n'a qu'une
// section (les quiz spéciaux) s'affiche sans titre. Une page ajoutée se range
// dans la section qui dit ce qu'elle fait pour celui qui la cherche, jamais à
// la fin de la famille.
export const SECTIONS_NAV = {
  tests: [
    { cle: 'compatibilite', routes: ['testCouple', 'testCompatibilite', 'testCommonPoints', 'testCompatSexuelle', 'testAmeSoeur', 'testKarmique'] },
    // Deux prénoms ou deux dates, et le résultat tombe : aucune question.
    { cle: 'instantanee', routes: ['calculatriceAmour', 'testAstroPrenoms', 'testDateNaissance', 'testSignesChinois'] },
    { cle: 'sante', routes: [
      // L'évaluation de couple, une fois ouverte, en tête de la section qui
      // fait le point sur la relation (et de la famille, voir FAMILLES_NAV).
      ...(BILAN_OUVERT ? ['bilanCouple'] : []),
      'testCoupleSain', 'testCavaliers', 'testAmourHabitude', 'testEstCeLeBon', 'testChargeMentale', 'testDistance', 'testTherapieCouple', 'testFinCouple', 'testDivorce',
    ] },
    { cle: 'sentiments', routes: ['testAimeEncore', 'testJeLaimeEncore', 'testDistanceAime', 'testAmourAttachement', 'testQuiAime'] },
    { cle: 'confiance', routes: ['testConfiance', 'testJalousie', 'testInfidelite', 'testCouche', 'testOublieSonEx'] },
    { cle: 'alerte', routes: ['testToxic', 'testRedFlag', 'testLoveBombing', 'testGaslighting', 'testPervers', 'testEmprise'] },
    { cle: 'projets', routes: ['testMariage', 'testEmmenager', 'testParentalite', 'testVeuxEnfant'] },
    { cle: 'profil', routes: ['testLangageAmour', 'testAttachement', 'testPersonnalite', 'testDependance', 'testPurete'] },
    { cle: 'outils', routes: ['compteurCouple', 'bonsAmour', 'nocesMariage', 'differenceAge'] },
  ],
  celib: [
    // Le bilan célibataire (24 décembre 2026) en tête de la famille, comme
    // l'évaluation de couple dans la sienne.
    { cle: 'trouverAmour', routes: [...(BILAN_OUVERT ? ['bilanCelib'] : []), 'testTrouverAmour', 'testCelibataire', 'testDureeCelibat', 'testCoupleOuCelibat', 'testPretRelation'] },
    { cle: 'crush', routes: ['testSuisJeAmoureux', 'testCrush', 'testSituationship', 'testSecret', 'testAmourAmitie', 'testAmourAmi'] },
    { cle: 'ex', routes: ['testEx', 'testEncoreAmoureuxEx', 'testOublierEx', 'testExRevenir', 'testRemettreEx', 'testPourquoiQuitte'] },
  ],
  quiz: [
    { cle: 'connaitre', routes: ['quizKnowledge', 'quizMeConnais', 'quizAmoureux', 'quizTypeCouple', 'quizRencontre', 'quizVraiFaux', 'quizAdo'] },
    { cle: 'amuser', routes: ['quizMost', 'quizMarrant', 'quizGenant', 'quizCoquin', 'quizTentation', 'zamours'] },
  ],
  jeux: [
    // Le jeu de soirée pour couples en tête de la famille (27 octobre 2026).
    { cle: 'soiree', routes: ['jeuSoireeCouples', 'jeuPlateau', 'jeuNouvelAn'] },
    { cle: 'questions', routes: ['quizTuPreferes', 'jeuJamais', 'jeuPhrases', 'jeuOuiNon', 'jeuDilemmes', 'pourContre', 'jeuxParMessage'] },
    { cle: 'rire', routes: ['jeuQuiDeNous', 'jeuQuiPourrait', 'jeuDixMais', 'jeuQuestionsRapides', 'jeuMarguerite'] },
    { cle: 'pimenter', routes: ['jeuActionVerite', 'jeuActionVeriteHot', 'jeuGages'] },
  ],
  // Les quiz fun (« quiz spéciaux » dans le code ; 16 octobre 2026, Thomas :
  // « tous les quiz un peu fun »). Depuis le 11 novembre 2026 la famille vit
  // toute l'année : les quiz « pour nous » (votre chien, votre maison...) dans
  // la section `futur`, ceux qui parlent du couple tel qu'il est (qui porte la
  // culotte) dans la section `vous`, puis les quiz de saison, chaque saison dans sa section
  // (Halloween, Noël). Le hub speciauxCouple les répertorie tous et met en
  // avant ceux de la saison en cours, dont la section passe aussi en tête du
  // menu (SAISONS_QUIZ, saisonEnTete).
  speciaux: saisonEnTete([
    { cle: 'futur', routes: ['quizChienNous', 'quizMaisonNous', 'quizOuVivre', 'quizMariageNous', 'quizEnfantsNous'] },
    { cle: 'vous', routes: ['quizPorteCulotte', 'quizAnimauxNous', 'quizPartenairesNous', 'quizCoupleLegende'] },
    { cle: 'halloween', routes: ['quizSerialKiller', 'quizMortFilmHorreur', 'quizPossession', 'quizSuperVilain', 'quizDuoVilains'] },
    { cle: 'noel', routes: ['quizListeNoel', 'quizDuoNoel'] },
    { cle: 'valentin', routes: ['quizSaintValentin'] },
  ]),
};
// Les mêmes pages à plat, famille par famille, dans l'ordre des sections :
// c'est ce que lisent l'accueil, le pied de page, les cartes « À faire
// ensuite » et la carte des célibataires. L'évaluation de couple, une fois
// ouverte, reste la première des tests de couple partout (accueil, pied de
// page), comme depuis le 19 octobre 2026.
export const FAMILLES_NAV = Object.fromEntries(Object.entries(SECTIONS_NAV).map(([famille, sections]) => {
  const pages = sections.flatMap((s) => s.routes);
  return [famille, pages.includes('bilanCouple') ? ['bilanCouple', ...pages.filter((k) => k !== 'bilanCouple')] : pages];
}));
// La saison de chaque quiz spécial : le hub et l'accueil mettent en avant ceux
// de la saison en cours, les autres restent jouables toute l'année.
export const SAISON_DES_QUIZ = {
  quizSerialKiller: 'halloween', quizMortFilmHorreur: 'halloween', quizPossession: 'halloween',
  quizSuperVilain: 'halloween', quizDuoVilains: 'halloween',
  quizListeNoel: 'noel', quizDuoNoel: 'noel',
  quizSaintValentin: 'valentin',
};

// Les outils : on donne deux prenoms ou deux dates, la page rend un resultat,
// il n'y a pas de question posee. Ils ne se reconnaissent ni a leur cle ni a
// leur gabarit, il faut donc les nommer aussi. Sans ca, la calculatrice de
// l'amour n'avait ni compteur, ni bloc d'avis, ni interstitiel au resultat,
// alors que la compatibilite par date de naissance, qui marche pareil, a les
// trois (sa cle commence par « quiz »).
const ROUTES_OUTILS = ['calculatriceAmour', 'compteurCouple', 'bonsAmour', 'nocesMariage', 'differenceAge'];

export function estPageJouable(routeKey) {
  if (!routeKey || routeKey === 'home') return false;
  return /^(test|quiz)/.test(routeKey) || routeKey === 'zamours' ||
         ROUTES_JEUX.includes(routeKey) || ROUTES_OUTILS.includes(routeKey);
}

// Pages qui portent de la publicite. La liste dit l'inverse de la precedente :
// on nomme ce qui n'en porte pas, parce que c'est le petit nombre et parce que
// c'est ce qui doit rester vrai quoi qu'il arrive. Une page de mentions
// legales, un formulaire de contact ou le tableau de bord n'ont rien a
// monetiser, et une publicite sur la page de confirmation d'un ebook qu'on
// vient de promettre ferait mauvais genre.
const ROUTES_SANS_PUB = [
  'admin', 'legalMentions', 'privacy', 'contact', 'ebookConfirm', 'sitemap', '404',
  // Le bilan est un produit payant : une page de publicité à côté le
  // dévaloriserait, et ses écrans se succèdent sans fin de page.
  'bilanCouple', 'bilanCelib', 'cgv',
  // La page du livre vend notre propre livre : une publicité d'un autre
  // annonceur à côté de son bouton d'achat ferait fuir l'acheteur.
  'livreQuizCouple',
  // Le thème astral de couple, produit payant, même raison.
  'themeAstral',
];

export function pagePublicitaire(routeKey) {
  if (!routeKey) return false;
  return !ROUTES_SANS_PUB.includes(routeKey);
}

// « Ce jeu a deja ete joue » / « ce quiz a deja ete joue » / « ce test a deja
// ete realise » : le mot depend du genre de page, pas du prefixe de la cle.
// Les Z'Amours porte la cle « zamours » mais reste un quiz.
export function genrePageJouable(routeKey) {
  if (ROUTES_OUTILS.includes(routeKey)) return 'outil';
  if (ROUTES_JEUX.includes(routeKey)) return 'jeu';
  if (routeKey === 'zamours' || /^quiz/.test(routeKey)) return 'quiz';
  return 'test';
}

// Helper functions
// L'adresse déclarée d'une page dans une langue, qu'elle y soit construite ou
// encore en attente de traduction (PAGES_EN_ATTENTE) : c'est elle qu'on
// neutralise dans les textes, et que le contrôle des liens reconnaît.
export function cheminDeclare(routeKey, lang) {
  const slug = ROUTE_SLUGS[routeKey]?.[lang];
  if (slug === undefined) return null;
  if (lang === 'fr') return slug ? `/${slug}/` : '/';
  return slug ? `/${lang}/${slug}/` : `/${lang}/`;
}

// L'adresse d'une page qui existe dans la langue : null pour une page qui
// n'y est pas, ou qui attend sa traduction.
export function getLocalizedPath(routeKey, lang) {
  if (pageEnAttente(routeKey, lang)) return null;
  return cheminDeclare(routeKey, lang);
}

export function getLocalizedUrl(routeKey, lang) {
  const path = getLocalizedPath(routeKey, lang);
  return path !== null ? `${BASE_URL}${path}` : null;
}

export function getRouteAlternates(routeKey) {
  const langues = (routeKey === 'bilanCouple' || routeKey === 'bilanCelib') ? LANGUES_PUBLIQUES.filter(bilanOuvertPour) : LANGUES_PUBLIQUES;
  const alts = langues.map(lang => ({
    hreflang: lang,
    href: getLocalizedUrl(routeKey, lang),
  }));
  alts.push({ hreflang: 'x-default', href: getLocalizedUrl(routeKey, 'fr') });
  return alts;
}

// Blog categories with translations
export const BLOG_CATEGORIES = {
  astrologie: {
    fr: 'Astrologie',
    en: 'Astrology',
    es: 'Astrología',
    de: 'Astrologie',
    it: 'Astrologia',
    nl: 'Astrologie',
    ja: '星座占い',
  },
  'vie-de-couple': {
    fr: 'Vie de couple',
    en: 'Relationship',
    es: 'Vida en pareja',
    de: 'Beziehung',
    it: 'Vita di coppia',
    nl: 'Relatie',
    ja: '恋愛・カップル',
  },
  psychologie: {
    fr: 'Psychologie',
    en: 'Psychology',
    es: 'Psicología',
    de: 'Psychologie',
    it: 'Psicologia',
    nl: 'Psychologie',
    ja: '恋愛心理',
  },
  // Les ex (28 octobre 2026, Thomas : « nouvelle catégorie de blog « Ex » ») :
  // rester ami, être quitté pour quelqu'un d'autre, les phases de la rupture.
  ex: {
    fr: 'Ex',
    en: 'Exes',
    es: 'Ex',
    de: 'Ex',
    it: 'Ex',
    nl: 'Exen',
    ja: '元カレ・元カノ',
  },
  // Les histoires vraies de couples célèbres (22 octobre 2026), écrites pour
  // Google Discover : un couple, un fait vérifié, des sources citées.
  histoires: {
    fr: "Histoires d'amour",
    en: 'Love stories',
    es: 'Historias de amor',
    de: 'Liebesgeschichten',
    it: "Storie d'amore",
    nl: 'Liefdesverhalen',
    ja: 'ラブストーリー',
  },
  // Les chiffres du site (13 novembre 2026, Thomas : « quiz couple est un
  // institut de sondage énorme ! On pourrait créer plein d'articles de blog
  // visant Google Discover avec des chiffres basés sur nos propres études ») :
  // un sujet par article, bâti sur les votes des jeux « Pour ou contre »,
  // « Oui ou non » et « Dilemmes de couple », avec le nombre de votes, la
  // période et la phrase qui dit que ce n'est pas un sondage représentatif.
  chiffres: {
    fr: 'En chiffres',
    en: 'By the numbers',
    es: 'En cifras',
    de: 'In Zahlen',
    it: 'In cifre',
    nl: 'In cijfers',
    ja: 'データで見る恋愛',
  },
};

// Blog article metadata
export const BLOG_ARTICLES = [
  {
    internalSlug: 'homme-nerveux-devant-une-femme',
    category: 'psychologie',
    featuredImage: '/blog/homme-nerveux-devant-une-femme.webp',
    slugs: {
      fr: 'homme-nerveux-devant-une-femme',
      en: 'signs-a-man-is-nervous-around-you',
      es: 'hombre-nervioso-delante-de-una-mujer',
      de: 'mann-nervoes-vor-einer-frau',
      it: 'uomo-nervoso-davanti-a-una-donna',
      nl: 'man-zenuwachtig-in-je-buurt',
      ja: 'dansei-kincho-koui',
    },
    publishedAt: '2026-08-26T16:20:00+02:00',
  },
  {
    internalSlug: 'il-annule-au-dernier-moment',
    category: 'psychologie',
    featuredImage: '/blog/il-annule-au-dernier-moment.webp',
    slugs: {
      fr: 'il-annule-au-dernier-moment',
      en: 'he-cancelled-last-minute',
      es: 'cancela-en-el-ultimo-momento',
      de: 'er-sagt-in-letzter-minute-ab',
      it: 'annulla-all-ultimo-momento',
      nl: 'hij-zegt-op-het-laatste-moment-af',
      ja: 'dotakyan-dansei-shinri',
    },
    publishedAt: '2026-08-28T14:41:00+02:00',
  },
  {
    internalSlug: 'homme-qu-on-ignore',
    category: 'psychologie',
    featuredImage: '/blog/homme-qu-on-ignore.webp',
    slugs: {
      fr: 'homme-qu-on-ignore',
      en: 'how-men-feel-when-ignored',
      es: 'que-siente-un-hombre-cuando-lo-ignoras',
      de: 'was-fuehlt-ein-mann-wenn-man-ihn-ignoriert',
      it: 'cosa-prova-un-uomo-quando-lo-ignori',
      nl: 'wat-voelt-een-man-als-je-hem-negeert',
      ja: 'dansei-mushi-shinri',
    },
    publishedAt: '2026-08-26T09:30:00+02:00',
  },
  {
    // Article français uniquement : les citations signées sont des textes
    // français (Hugo, Sand, Prévert, Lamartine) et la requête n'a pas
    // d'équivalent dans les autres langues. Les traduire donnerait quatre
    // pages faibles au lieu d'une bonne.
    internalSlug: 'citation-ame-soeur',
    category: 'vie-de-couple',
    frOnly: true,
    featuredImage: '/blog/citation-ame-soeur.webp',
    slugs: {
      fr: 'citation-ame-soeur',
    },
    publishedAt: '2026-08-25T17:34:00+02:00',
  },
  {
    internalSlug: 'disputes-couple-vacances',
    category: 'vie-de-couple',
    featuredImage: '/blog/disputes-couple-vacances.webp',
    slugs: {
      fr: 'disputes-couple-vacances',
      en: 'couples-arguing-on-holiday',
      es: 'discusiones-pareja-vacaciones',
      de: 'streit-im-paar-im-urlaub',
      it: 'litigi-di-coppia-in-vacanza',
      nl: 'ruzie-op-vakantie',
      ja: 'ryoko-kenka-couple',
    },
    publishedAt: '2026-08-12',
  },
  {
    internalSlug: 'sentiments-chez-un-homme',
    category: 'vie-de-couple',
    featuredImage: '/blog/sentiments-chez-un-homme.webp',
    slugs: {
      fr: 'sentiments-chez-un-homme',
      en: 'how-men-develop-feelings',
      es: 'como-nacen-los-sentimientos-en-un-hombre',
      de: 'wie-gefuehle-bei-einem-mann-entstehen',
      it: 'come-nascono-i-sentimenti-in-un-uomo',
      nl: 'gevoelens-bij-een-man',
      ja: 'dansei-honki-sign',
    },
    publishedAt: '2026-08-12',
  },
  {
    internalSlug: 'arreter-ou-continuer-relation',
    category: 'vie-de-couple',
    featuredImage: '/blog/arreter-ou-continuer-relation.webp',
    slugs: {
      fr: 'arreter-ou-continuer-relation',
      en: 'stay-or-leave-relationship-signs',
      es: 'dejarlo-o-seguir-pareja',
      de: 'beziehung-beenden-oder-weitermachen',
      it: 'lasciarsi-o-continuare-coppia',
      nl: 'relatie-stoppen-of-doorgaan',
      ja: 'wakareru-ka-tsuzukeru-ka',
    },
    publishedAt: '2026-08-11',
  },
  {
    internalSlug: 'les-phases-de-la-rupture-chez-l-homme',
    category: 'ex',
    slugs: {
      fr: 'les-phases-de-la-rupture-chez-l-homme',
      en: 'breakup-stages-for-men',
      es: 'fases-de-la-ruptura-en-el-hombre',
      de: 'trennungsphasen-beim-mann',
      it: 'fasi-della-rottura-nell-uomo',
      nl: 'fases-van-een-breuk-bij-een-man',
      ja: 'wakareta-ato-dansei-shinri',
    },
    publishedAt: '2026-02-21',
  },
  {
    internalSlug: 'choses-pas-accepter-couple',
    category: 'vie-de-couple',
    slugs: {
      fr: 'choses-pas-accepter-couple',
      en: 'things-not-accept-relationship',
      es: 'cosas-no-aceptar-pareja',
      de: 'grenzen-beziehung-nicht-akzeptieren',
      it: 'cose-non-accettare-coppia',
      nl: 'dingen-die-je-niet-accepteert-in-een-relatie',
      ja: 'koibito-yurusenai-koto',
    },
    publishedAt: '2026-02-21',
  },
  {
    internalSlug: 'cadeau-mariage-combien-donner',
    category: 'vie-de-couple',
    frOnly: true,
    featuredImage: '/blog/cadeau-mariage.webp',
    slugs: {
      fr: 'cadeau-mariage-combien-donner',
    },
    publishedAt: '2026-08-09',
  },
  {
    internalSlug: 'femme-malheureuse-en-couple',
    featuredImage: '/blog/femme-malheureuse-en-couple.webp',
    category: 'vie-de-couple',
    slugs: {
      fr: 'femme-malheureuse-en-couple',
      en: 'unhappy-woman-in-relationship-signs',
      es: 'mujer-infeliz-en-pareja-senales',
      de: 'unglueckliche-frau-in-beziehung-anzeichen',
      it: 'donna-infelice-in-coppia-segnali',
      nl: 'ongelukkige-vrouw-in-een-relatie',
      ja: 'shiawase-janai-renai',
    },
    publishedAt: '2026-03-01',
  },
  {
    category: 'astrologie',
    internalSlug: 'compatibilite-amoureuse-belier',
    slugs: {
      fr: 'compatibilite-amoureuse-belier',
      en: 'aries-love-compatibility',
      es: 'compatibilidad-amorosa-aries',
      de: 'liebeskompatibilitaet-widder',
      it: 'compatibilita-amorosa-ariete',
      nl: 'welk-sterrenbeeld-past-bij-ram',
      ja: 'ohitsujiza-aisho',
    },
    publishedAt: '2026-03-03',
  },
  {
    category: 'astrologie',
    internalSlug: 'compatibilite-amoureuse-taureau',
    slugs: {
      fr: 'compatibilite-amoureuse-taureau',
      en: 'taurus-love-compatibility',
      es: 'compatibilidad-amorosa-tauro',
      de: 'liebeskompatibilitaet-stier',
      it: 'compatibilita-amorosa-toro',
      nl: 'welk-sterrenbeeld-past-bij-stier',
      ja: 'oushiza-aisho',
    },
    publishedAt: '2026-03-03',
  },
  {
    category: 'astrologie',
    internalSlug: 'compatibilite-amoureuse-gemeaux',
    slugs: {
      fr: 'compatibilite-amoureuse-gemeaux',
      en: 'gemini-love-compatibility',
      es: 'compatibilidad-amorosa-geminis',
      de: 'liebeskompatibilitaet-zwillinge',
      it: 'compatibilita-amorosa-gemelli',
      nl: 'welk-sterrenbeeld-past-bij-tweelingen',
      ja: 'futagoza-aisho',
    },
    publishedAt: '2026-03-03',
  },
  {
    category: 'astrologie',
    internalSlug: 'compatibilite-amoureuse-cancer',
    slugs: {
      fr: 'compatibilite-amoureuse-cancer',
      en: 'cancer-love-compatibility',
      es: 'compatibilidad-amorosa-cancer',
      de: 'liebeskompatibilitaet-krebs',
      it: 'compatibilita-amorosa-cancro',
      nl: 'welk-sterrenbeeld-past-bij-kreeft',
      ja: 'kaniza-aisho',
    },
    publishedAt: '2026-03-03',
  },
  {
    category: 'astrologie',
    internalSlug: 'compatibilite-amoureuse-lion',
    slugs: {
      fr: 'compatibilite-amoureuse-lion',
      en: 'leo-love-compatibility',
      es: 'compatibilidad-amorosa-leo',
      de: 'liebeskompatibilitaet-loewe',
      it: 'compatibilita-amorosa-leone',
      nl: 'welk-sterrenbeeld-past-bij-leeuw',
      ja: 'shishiza-aisho',
    },
    publishedAt: '2026-03-03',
  },
  {
    category: 'astrologie',
    internalSlug: 'compatibilite-amoureuse-vierge',
    slugs: {
      fr: 'compatibilite-amoureuse-vierge',
      en: 'virgo-love-compatibility',
      es: 'compatibilidad-amorosa-virgo',
      de: 'liebeskompatibilitaet-jungfrau',
      it: 'compatibilita-amorosa-vergine',
      nl: 'welk-sterrenbeeld-past-bij-maagd',
      ja: 'otomeza-aisho',
    },
    publishedAt: '2026-03-03',
  },
  {
    category: 'astrologie',
    internalSlug: 'compatibilite-amoureuse-balance',
    slugs: {
      fr: 'compatibilite-amoureuse-balance',
      en: 'libra-love-compatibility',
      es: 'compatibilidad-amorosa-libra',
      de: 'liebeskompatibilitaet-waage',
      it: 'compatibilita-amorosa-bilancia',
      nl: 'welk-sterrenbeeld-past-bij-weegschaal',
      ja: 'tenbinza-aisho',
    },
    publishedAt: '2026-03-03',
  },
  {
    category: 'astrologie',
    internalSlug: 'compatibilite-amoureuse-scorpion',
    slugs: {
      fr: 'compatibilite-amoureuse-scorpion',
      en: 'scorpio-love-compatibility',
      es: 'compatibilidad-amorosa-escorpio',
      de: 'liebeskompatibilitaet-skorpion',
      it: 'compatibilita-amorosa-scorpione',
      nl: 'welk-sterrenbeeld-past-bij-schorpioen',
      ja: 'sasoriza-aisho',
    },
    publishedAt: '2026-03-03',
  },
  {
    category: 'astrologie',
    internalSlug: 'compatibilite-amoureuse-sagittaire',
    slugs: {
      fr: 'compatibilite-amoureuse-sagittaire',
      en: 'sagittarius-love-compatibility',
      es: 'compatibilidad-amorosa-sagitario',
      de: 'liebeskompatibilitaet-schuetze',
      it: 'compatibilita-amorosa-sagittario',
      nl: 'welk-sterrenbeeld-past-bij-boogschutter',
      ja: 'iteza-aisho',
    },
    publishedAt: '2026-03-03',
  },
  {
    category: 'astrologie',
    internalSlug: 'compatibilite-amoureuse-capricorne',
    slugs: {
      fr: 'compatibilite-amoureuse-capricorne',
      en: 'capricorn-love-compatibility',
      es: 'compatibilidad-amorosa-capricornio',
      de: 'liebeskompatibilitaet-steinbock',
      it: 'compatibilita-amorosa-capricorno',
      nl: 'welk-sterrenbeeld-past-bij-steenbok',
      ja: 'yagiza-aisho',
    },
    publishedAt: '2026-03-03',
  },
  {
    category: 'astrologie',
    internalSlug: 'compatibilite-amoureuse-verseau',
    slugs: {
      fr: 'compatibilite-amoureuse-verseau',
      en: 'aquarius-love-compatibility',
      es: 'compatibilidad-amorosa-acuario',
      de: 'liebeskompatibilitaet-wassermann',
      it: 'compatibilita-amorosa-acquario',
      nl: 'welk-sterrenbeeld-past-bij-waterman',
      ja: 'mizugameza-aisho',
    },
    publishedAt: '2026-03-03',
  },
  {
    category: 'astrologie',
    internalSlug: 'compatibilite-amoureuse-poissons',
    slugs: {
      fr: 'compatibilite-amoureuse-poissons',
      en: 'pisces-love-compatibility',
      es: 'compatibilidad-amorosa-piscis',
      de: 'liebeskompatibilitaet-fische',
      it: 'compatibilita-amorosa-pesci',
      nl: 'welk-sterrenbeeld-past-bij-vissen',
      ja: 'uoza-aisho',
    },
    publishedAt: '2026-03-03',
  },
  {
    internalSlug: 'red-flags-homme',
    featuredImage: '/blog/red-flags-homme.webp',
    category: 'vie-de-couple',
    slugs: {
      fr: 'red-flags-homme',
      en: 'red-flags-in-a-man',
      es: 'red-flags-en-un-hombre',
      de: 'red-flags-bei-einem-mann',
      it: 'red-flag-in-un-uomo',
      nl: 'red-flags-bij-een-man',
      ja: 'tsukiatte-wa-ikenai-otoko',
    },
    publishedAt: '2026-03-05',
  },
  {
    internalSlug: 'red-flags-femme',
    featuredImage: '/blog/red-flags-femme.webp',
    category: 'vie-de-couple',
    slugs: {
      fr: 'red-flags-femme',
      en: 'red-flags-in-a-woman',
      es: 'red-flags-en-una-mujer',
      de: 'red-flags-bei-einer-frau',
      it: 'red-flag-in-una-donna',
      nl: 'red-flags-bij-een-vrouw',
      ja: 'tsukiatte-wa-ikenai-onna',
    },
    publishedAt: '2026-03-07',
  },
  {
    internalSlug: 'love-bombing',
    featuredImage: '/blog/love-bombing.webp',
    category: 'vie-de-couple',
    slugs: {
      fr: 'love-bombing',
      en: 'love-bombing-signs',
      es: 'love-bombing-senales',
      de: 'love-bombing-anzeichen',
      it: 'love-bombing-segnali',
      nl: 'love-bombing-signalen',
      ja: 'love-bombing',
    },
    publishedAt: '2026-08-02',
  },
  {
    internalSlug: 'copain-ne-fait-pas-effort',
    featuredImage: '/blog/copain-ne-fait-pas-effort.webp',
    category: 'vie-de-couple',
    slugs: {
      fr: 'copain-ne-fait-pas-effort',
      en: 'boyfriend-doesnt-make-effort',
      es: 'novio-no-hace-esfuerzo',
      de: 'freund-gibt-sich-keine-muehe',
      it: 'ragazzo-non-si-impegna',
      nl: 'mijn-vriend-doet-geen-moeite',
      ja: 'kareshi-nanimo-shite-kurenai',
    },
    publishedAt: '2026-03-08',
  },
  {
    internalSlug: 'lexique-relations-2026',
    featuredImage: '/blog/lexique-relations-2026.webp',
    category: 'vie-de-couple',
    frOnly: true,
    slugs: {
      fr: 'lexique-relations-2026',
    },
    publishedAt: '2026-03-11',
  },
  {
    internalSlug: 'dependance-affective',
    featuredImage: '/blog/dependance-affective.webp',
    category: 'vie-de-couple',
    slugs: {
      fr: 'dependance-affective',
      en: 'emotional-dependency-in-relationships',
      es: 'dependencia-emocional-en-la-pareja',
      de: 'emotionale-abhaengigkeit-in-beziehungen',
      it: 'dipendenza-affettiva-nella-coppia',
      nl: 'emotionele-afhankelijkheid',
      ja: 'renai-izonsho',
    },
    publishedAt: '2026-03-24',
  },
  {
    internalSlug: 'sauver-son-couple',
    category: 'vie-de-couple',
    frOnly: true,
    slugs: {
      fr: 'sauver-son-couple',
    },
    publishedAt: '2026-05-26',
  },
  {
    internalSlug: 'disputes-couple',
    category: 'vie-de-couple',
    frOnly: true,
    slugs: {
      fr: 'disputes-couple',
    },
    publishedAt: '2026-05-26',
  },
  {
    internalSlug: 'charge-mentale-couple',
    category: 'vie-de-couple',
    frOnly: true,
    slugs: {
      fr: 'charge-mentale-couple',
    },
    publishedAt: '2026-05-26',
  },
  {
    internalSlug: 'manque-communication-couple',
    category: 'vie-de-couple',
    frOnly: true,
    slugs: {
      fr: 'manque-communication-couple',
    },
    publishedAt: '2026-05-26',
  },
  {
    internalSlug: 'comment-savoir-si-cest-le-bon',
    category: 'vie-de-couple',
    frOnly: true,
    slugs: {
      fr: 'comment-savoir-si-cest-le-bon',
    },
    publishedAt: '2026-05-26',
  },
  {
    internalSlug: 'activites-couple-ete',
    featuredImage: '/blog/activites-couple-ete.webp',
    category: 'vie-de-couple',
    slugs: {
      fr: 'activites-couple-ete',
      en: 'summer-couple-activities',
      es: 'actividades-en-pareja-verano',
      de: 'paar-aktivitaeten-im-sommer',
      it: 'attivita-di-coppia-in-estate',
      nl: 'zomeruitjes-voor-koppels',
      ja: 'natsu-date',
    },
    publishedAt: '2026-07-29',
  },
  {
    internalSlug: 'pervers-narcissique-amour',
    category: 'psychologie',
    featuredImage: '/blog/pervers-narcissique-amour.webp',
    slugs: {
      fr: 'pervers-narcissique-amour',
      en: 'narcissist-in-love-signs',
      es: 'narcisista-en-el-amor',
      de: 'narzisst-in-der-liebe',
      it: 'narcisista-in-amore',
      nl: 'narcist-in-de-liefde',
      ja: 'morahara-renai',
    },
    publishedAt: '2026-08-22T15:20:00+02:00',
  },
  {
    internalSlug: 'questions-a-poser-a-son-copain',
    category: 'vie-de-couple',
    featuredImage: '/blog/questions-a-poser-a-son-copain.webp',
    slugs: {
      fr: 'questions-a-poser-a-son-copain',
      en: 'questions-to-ask-your-boyfriend',
      es: 'preguntas-para-tu-novio',
      de: 'fragen-an-deinen-freund',
      it: 'domande-da-fare-al-tuo-ragazzo',
      nl: 'vragen-om-aan-je-vriend-te-stellen',
      ja: 'kareshi-ni-kikitai-shitsumon',
    },
    publishedAt: '2026-08-25T13:18:00+02:00',
  },
  {
    internalSlug: 'homme-pervers-narcissique-signes',
    category: 'psychologie',
    featuredImage: '/blog/homme-pervers-narcissique-signes.webp',
    slugs: {
      fr: 'homme-pervers-narcissique-signes',
      en: 'narcissistic-man-signs',
      es: 'hombre-narcisista-senales',
      de: 'narzisstischer-mann-anzeichen',
      it: 'uomo-narcisista-segnali',
      nl: 'kenmerken-narcistische-man',
      ja: 'morahara-otoko-tokucho',
    },
    publishedAt: '2026-08-29T15:25:00+02:00',
  },
  {
    internalSlug: 'questions-a-poser-a-son-crush',
    category: 'vie-de-couple',
    featuredImage: '/blog/questions-a-poser-a-son-crush.webp',
    slugs: {
      fr: 'questions-a-poser-a-son-crush',
      en: 'questions-to-ask-your-crush',
      es: 'preguntas-para-tu-crush',
      de: 'fragen-an-deinen-crush',
      it: 'domande-da-fare-al-tuo-crush',
      nl: 'vragen-om-aan-je-crush-te-stellen',
      ja: 'suki-na-hito-ni-kiku-shitsumon',
    },
    publishedAt: '2026-09-01T11:34:00+02:00',
  },
  {
    internalSlug: 'phrases-preferees-des-manipulateurs',
    category: 'psychologie',
    featuredImage: '/blog/phrases-preferees-des-manipulateurs.webp',
    slugs: {
      fr: 'phrases-preferees-des-manipulateurs',
      en: 'manipulator-phrases',
      es: 'frases-de-manipuladores',
      de: 'saetze-von-manipulatoren',
      it: 'frasi-dei-manipolatori',
      nl: 'zinnen-van-een-manipulator',
      ja: 'morahara-kotoba',
    },
    publishedAt: '2026-09-05T09:15:00+02:00',
  },
  {
    internalSlug: 'questions-a-poser-a-une-fille',
    category: 'vie-de-couple',
    featuredImage: '/blog/questions-a-poser-a-une-fille.webp',
    slugs: {
      fr: 'questions-a-poser-a-une-fille',
      en: 'questions-to-ask-a-girl',
      es: 'preguntas-para-una-chica',
      de: 'fragen-an-ein-maedchen',
      it: 'domande-da-fare-a-una-ragazza',
      nl: 'vragen-om-aan-een-meisje-te-stellen',
      ja: 'onnanoko-ni-kiku-shitsumon',
    },
    publishedAt: '2026-09-08T13:26:00+02:00',
  },
  {
    internalSlug: 'dependance-affective-symptomes',
    category: 'psychologie',
    featuredImage: '/blog/dependance-affective-symptomes.webp',
    slugs: {
      fr: 'dependance-affective-symptomes',
      en: 'emotional-dependency-symptoms',
      es: 'sintomas-dependencia-emocional',
      de: 'emotionale-abhaengigkeit-symptome',
      it: 'sintomi-dipendenza-affettiva',
      nl: 'emotionele-afhankelijkheid-symptomen',
      ja: 'renai-izonsho-check',
    },
    publishedAt: '2026-09-12T11:33:00+02:00',
  },
  {
    internalSlug: 'manipulateur-narcissique',
    category: 'psychologie',
    featuredImage: '/blog/manipulateur-narcissique.webp',
    slugs: {
      fr: 'manipulateur-narcissique',
      en: 'narcissistic-manipulator',
      es: 'manipulador-narcisista',
      de: 'narzisstischer-manipulator',
      it: 'manipolatore-narcisista',
      nl: 'narcistische-manipulator',
      ja: 'jikoaisei-personality-renai',
    },
    publishedAt: '2026-09-15T13:53:00+02:00',
  },
  {
    internalSlug: 'questions-intimes-couple',
    category: 'vie-de-couple',
    featuredImage: '/blog/questions-intimes-couple.webp',
    slugs: {
      fr: 'questions-intimes-couple',
      en: 'intimate-questions-for-couples',
      es: 'preguntas-intimas-pareja',
      de: 'intime-fragen-fuer-paare',
      it: 'domande-intime-di-coppia',
      nl: 'intieme-vragen-voor-koppels',
      ja: 'couple-fukai-shitsumon',
    },
    publishedAt: '2026-09-19T09:26:00+02:00',
  },
  {
    internalSlug: 'sortir-de-la-dependance-affective',
    category: 'psychologie',
    featuredImage: '/blog/sortir-de-la-dependance-affective.webp',
    slugs: {
      fr: 'sortir-de-la-dependance-affective',
      en: 'overcome-emotional-dependency',
      es: 'superar-la-dependencia-emocional',
      de: 'emotionale-abhaengigkeit-ueberwinden',
      it: 'superare-la-dipendenza-affettiva',
      nl: 'emotionele-afhankelijkheid-doorbreken',
      ja: 'renai-izonsho-naoshikata',
    },
    publishedAt: '2026-09-22T11:32:00+02:00',
  },
  {
    internalSlug: 'femme-perverse-narcissique-signes',
    category: 'psychologie',
    featuredImage: '/blog/femme-perverse-narcissique-signes.webp',
    slugs: {
      fr: 'femme-perverse-narcissique-signes',
      en: 'narcissistic-woman-signs',
      es: 'mujer-narcisista-senales',
      de: 'narzisstische-frau-anzeichen',
      it: 'donna-narcisista-segnali',
      nl: 'kenmerken-narcistische-vrouw',
      ja: 'morahara-onna-tokucho',
    },
    publishedAt: '2026-09-26T09:25:00+02:00',
  },
  {
    internalSlug: 'questions-a-poser-a-sa-copine',
    category: 'vie-de-couple',
    featuredImage: '/blog/questions-a-poser-a-sa-copine.webp',
    slugs: {
      fr: 'questions-a-poser-a-sa-copine',
      en: 'questions-to-ask-your-girlfriend',
      es: 'preguntas-para-tu-novia',
      de: 'fragen-an-deine-freundin',
      it: 'domande-da-fare-alla-tua-ragazza',
      nl: 'vragen-om-aan-je-vriendin-te-stellen',
      ja: 'kanojo-ni-kikitai-shitsumon',
    },
    publishedAt: '2026-09-29T17:24:00+02:00',
  },
  {
    internalSlug: 'relation-toxique-signes',
    category: 'psychologie',
    featuredImage: '/blog/relation-toxique-signes.webp',
    slugs: {
      fr: 'relation-toxique-signes',
      en: 'toxic-relationship-signs',
      es: 'senales-relacion-toxica',
      de: 'toxische-beziehung-anzeichen',
      it: 'segnali-relazione-tossica',
      nl: 'kenmerken-toxische-relatie',
      ja: 'toxic-na-kankei',
    },
    publishedAt: '2026-10-03T11:34:00+02:00',
  },
  {
    internalSlug: 'amour-ou-dependance-affective',
    category: 'psychologie',
    featuredImage: '/blog/amour-ou-dependance-affective.webp',
    slugs: {
      fr: 'amour-ou-dependance-affective',
      en: 'love-or-emotional-dependency',
      es: 'amor-o-dependencia-emocional',
      de: 'liebe-oder-emotionale-abhaengigkeit',
      it: 'amore-o-dipendenza-affettiva',
      nl: 'liefde-of-emotionele-afhankelijkheid',
      ja: 'suki-to-izon-no-chigai',
    },
    publishedAt: '2026-10-06T09:45:00+02:00',
  },
  {
    internalSlug: 'questions-pour-mieux-se-connaitre-en-couple',
    category: 'vie-de-couple',
    featuredImage: '/blog/questions-pour-mieux-se-connaitre-en-couple.webp',
    slugs: {
      fr: 'questions-pour-mieux-se-connaitre-en-couple',
      en: 'questions-to-get-to-know-each-other',
      es: 'preguntas-para-conoceros-mejor',
      de: 'fragen-um-sich-besser-kennenzulernen',
      it: 'domande-per-conoscersi-meglio',
      nl: 'vragen-om-elkaar-beter-te-leren-kennen',
      ja: 'otagai-wo-shiru-shitsumon',
    },
    publishedAt: '2026-10-10T13:37:00+02:00',
  },
  {
    internalSlug: 'dependance-affective-chez-l-homme',
    category: 'psychologie',
    featuredImage: '/blog/dependance-affective-chez-l-homme.webp',
    slugs: {
      fr: 'dependance-affective-chez-l-homme',
      en: 'emotional-dependency-in-men',
      es: 'dependencia-emocional-en-el-hombre',
      de: 'emotionale-abhaengigkeit-bei-maennern',
      it: 'dipendenza-affettiva-negli-uomini',
      nl: 'emotionele-afhankelijkheid-bij-mannen',
      ja: 'renai-izon-dansei',
    },
    publishedAt: '2026-10-13T17:47:00+02:00',
  },
  {
    internalSlug: 'rupture-pervers-narcissique',
    category: 'psychologie',
    featuredImage: '/blog/rupture-pervers-narcissique.webp',
    slugs: {
      fr: 'rupture-pervers-narcissique',
      en: 'breaking-up-with-a-narcissist',
      es: 'ruptura-con-un-narcisista',
      de: 'trennung-von-einem-narzissten',
      it: 'rottura-con-un-narcisista',
      nl: 'breken-met-een-narcist',
      ja: 'morahara-wakarekata',
    },
    publishedAt: '2026-10-17T09:54:00+02:00',
  },
  {
    internalSlug: 'questions-debut-de-relation',
    category: 'vie-de-couple',
    featuredImage: '/blog/questions-debut-de-relation.webp',
    slugs: {
      fr: 'questions-debut-de-relation',
      en: 'questions-early-relationship',
      es: 'preguntas-inicio-relacion',
      de: 'fragen-beziehungsanfang',
      it: 'domande-inizio-relazione',
      nl: 'vragen-begin-relatie',
      ja: 'tsukiaitate-shitsumon',
    },
    publishedAt: '2026-10-20T11:16:00+02:00',
  },
  {
    internalSlug: 'marie-antoinette-fersen-lettres',
    category: 'histoires',
    featuredImage: '/blog/marie-antoinette-fersen-lettres.webp',
    slugs: {
      fr: 'marie-antoinette-fersen-lettres',
      en: 'marie-antoinette-fersen-letters',
      es: 'maria-antonieta-fersen-cartas',
      de: 'marie-antoinette-fersen-briefe',
      it: 'maria-antonietta-fersen-lettere',
      nl: 'marie-antoinette-fersen-brieven',
      ja: 'marie-antoinette-fersen',
    },
    publishedAt: '2026-10-22T16:30:00+02:00',
  },
  {
    internalSlug: 'pierre-marie-curie-histoire-amour',
    category: 'histoires',
    featuredImage: '/blog/pierre-marie-curie-histoire-amour.webp',
    slugs: {
      fr: 'pierre-marie-curie-histoire-amour',
      en: 'pierre-marie-curie-love-story',
      es: 'pierre-marie-curie-historia-amor',
      de: 'pierre-marie-curie-liebesgeschichte',
      it: 'pierre-marie-curie-storia-amore',
      nl: 'pierre-en-marie-curie-liefdesverhaal',
      ja: 'curie-fusai',
    },
    publishedAt: '2026-10-23T08:10:00+02:00',
  },
  {
    internalSlug: 'juliette-drouet-victor-hugo-lettres',
    category: 'histoires',
    featuredImage: '/blog/juliette-drouet-victor-hugo-lettres.webp',
    slugs: {
      fr: 'juliette-drouet-victor-hugo-lettres',
      en: 'juliette-drouet-victor-hugo-letters',
      es: 'juliette-drouet-victor-hugo-cartas',
      de: 'juliette-drouet-victor-hugo-briefe',
      it: 'juliette-drouet-victor-hugo-lettere',
      nl: 'juliette-drouet-victor-hugo-brieven',
      ja: 'juliette-drouet-victor-hugo',
    },
    publishedAt: '2026-10-24T08:20:00+02:00',
  },
  // Série « En chiffres » : les votes du site, un sujet par article (relevé du
  // 13 novembre 2026, réécrits le 5 décembre avec le relevé de ce jour-là).
  // Thomas, le 13 novembre : « ne publie pas tous les articles d'un coup » :
  // le premier le jour même, puis un tous les trois jours à 8 h 30. Français
  // d'abord ; une autre langue a ses propres articles, écrits avec les votes
  // de ses pages et publiés dans elle seule (`langue`), comme l'essai en
  // espagnol du 5 décembre 2026, plus bas.
  {
    internalSlug: 'lire-les-messages-de-son-partenaire',
    category: 'chiffres',
    frOnly: true,
    featuredImage: '/blog/lire-les-messages-de-son-partenaire.webp',
    slugs: {
      fr: 'lire-les-messages-de-son-partenaire',
    },
    publishedAt: '2026-11-13T18:45:00+01:00',
  },
  {
    internalSlug: 'supprimer-les-photos-de-son-ex',
    category: 'chiffres',
    frOnly: true,
    featuredImage: '/blog/supprimer-les-photos-de-son-ex.webp',
    slugs: {
      fr: 'supprimer-les-photos-de-son-ex',
    },
    publishedAt: '2026-11-16T08:30:00+01:00',
  },
  {
    internalSlug: 'meilleur-ami-du-sexe-oppose-en-couple',
    category: 'chiffres',
    frOnly: true,
    featuredImage: '/blog/meilleur-ami-du-sexe-oppose-en-couple.webp',
    slugs: {
      fr: 'meilleur-ami-du-sexe-oppose-en-couple',
    },
    publishedAt: '2026-11-19T08:30:00+01:00',
  },
  {
    internalSlug: 'faire-chambre-a-part-en-couple',
    category: 'chiffres',
    frOnly: true,
    featuredImage: '/blog/faire-chambre-a-part-en-couple.webp',
    slugs: {
      fr: 'faire-chambre-a-part-en-couple',
    },
    publishedAt: '2026-11-22T08:30:00+01:00',
  },
  {
    internalSlug: 'compte-commun-couple-votes',
    category: 'chiffres',
    frOnly: true,
    featuredImage: '/blog/compte-commun-couple-votes.webp',
    slugs: {
      fr: 'compte-commun-couple-votes',
    },
    publishedAt: '2026-11-25T08:30:00+01:00',
  },
  {
    internalSlug: 'chien-dans-le-lit-couple',
    category: 'chiffres',
    frOnly: true,
    featuredImage: '/blog/chien-dans-le-lit-couple.webp',
    slugs: {
      fr: 'chien-dans-le-lit-couple',
    },
    publishedAt: '2026-11-28T08:30:00+01:00',
  },
  {
    internalSlug: 'noel-a-deux-ou-en-famille',
    category: 'chiffres',
    frOnly: true,
    featuredImage: '/blog/noel-a-deux-ou-en-famille.webp',
    slugs: {
      fr: 'noel-a-deux-ou-en-famille',
    },
    publishedAt: '2026-12-01T08:30:00+01:00',
  },
  {
    internalSlug: 'se-coucher-faches',
    category: 'chiffres',
    frOnly: true,
    featuredImage: '/blog/se-coucher-faches.webp',
    slugs: {
      fr: 'se-coucher-faches',
    },
    publishedAt: '2026-12-04T08:30:00+01:00',
  },
  // L'essai en espagnol (5 décembre 2026, Thomas d'accord : « Oui je suis
  // d'accord ») : trois articles écrits avec les réponses des pages en
  // espagnol, dans cette langue seulement (`langue: 'es'`), un tous les trois
  // jours. Les photos sont celles des articles français sur le même sujet.
  {
    internalSlug: 'pasar-la-navidad-en-pareja',
    category: 'chiffres',
    langue: 'es',
    featuredImage: '/blog/noel-a-deux-ou-en-famille.webp',
    slugs: {
      es: 'pasar-la-navidad-en-pareja',
    },
    publishedAt: '2026-12-05T11:30:00+01:00',
  },
  {
    internalSlug: 'borrar-las-fotos-de-tu-ex',
    category: 'chiffres',
    langue: 'es',
    featuredImage: '/blog/supprimer-les-photos-de-son-ex.webp',
    slugs: {
      es: 'borrar-las-fotos-de-tu-ex',
    },
    publishedAt: '2026-12-08T08:30:00+01:00',
  },
  {
    internalSlug: 'leer-los-mensajes-de-tu-pareja',
    category: 'chiffres',
    langue: 'es',
    featuredImage: '/blog/lire-les-messages-de-son-partenaire.webp',
    slugs: {
      es: 'leer-los-mensajes-de-tu-pareja',
    },
    publishedAt: '2026-12-11T08:30:00+01:00',
  },
  {
    internalSlug: 'homme-toxique-en-amour',
    category: 'psychologie',
    featuredImage: '/blog/homme-toxique-en-amour.webp',
    slugs: {
      fr: 'homme-toxique-en-amour',
      en: 'toxic-man-in-love',
      es: 'hombre-toxico-en-el-amor',
      de: 'toxischer-mann-in-der-liebe',
      it: 'uomo-tossico-in-amore',
      nl: 'toxische-man-in-een-relatie',
      ja: 'dameo-tokucho',
    },
    publishedAt: '2026-10-24T13:37:00+02:00',
  },
  {
    internalSlug: 'questions-avenir-couple',
    category: 'vie-de-couple',
    featuredImage: '/blog/questions-avenir-couple.webp',
    slugs: {
      fr: 'questions-avenir-couple',
      en: 'future-questions-for-couples',
      es: 'preguntas-sobre-el-futuro-pareja',
      de: 'zukunftsfragen-fuer-paare',
      it: 'domande-sul-futuro-di-coppia',
      nl: 'vragen-over-de-toekomst-als-koppel',
      ja: 'kekkon-mae-hanashiau-koto',
    },
    publishedAt: '2026-10-27T14:30:00+01:00',
  },
  {
    internalSlug: 'femme-toxique-en-amour',
    category: 'psychologie',
    featuredImage: '/blog/femme-toxique-en-amour.webp',
    slugs: {
      fr: 'femme-toxique-en-amour',
      en: 'toxic-woman-in-love',
      es: 'mujer-toxica-en-el-amor',
      de: 'toxische-frau-in-der-liebe',
      it: 'donna-tossica-in-amore',
      nl: 'toxische-vrouw-in-een-relatie',
      ja: 'toxic-na-onna',
    },
    publishedAt: '2026-10-31T08:38:00+01:00',
  },
  {
    internalSlug: '36-questions-pour-tomber-amoureux',
    category: 'vie-de-couple',
    featuredImage: '/blog/36-questions-pour-tomber-amoureux.webp',
    slugs: {
      fr: '36-questions-pour-tomber-amoureux',
      en: '36-questions-to-fall-in-love',
      es: '36-preguntas-para-enamorarse',
      de: '36-fragen-um-sich-zu-verlieben',
      it: '36-domande-per-innamorarsi',
      nl: '36-vragen-om-verliefd-te-worden',
      ja: 'koi-ni-ochiru-36-no-shitsumon',
    },
    publishedAt: '2026-11-03T10:33:00+01:00',
  },
  {
    internalSlug: 'dependant-affectif-et-manipulateur',
    category: 'psychologie',
    featuredImage: '/blog/dependant-affectif-et-manipulateur.webp',
    slugs: {
      fr: 'dependant-affectif-et-manipulateur',
      en: 'codependent-and-manipulator',
      es: 'dependiente-emocional-y-manipulador',
      de: 'emotional-abhaengig-und-manipulator',
      it: 'dipendente-affettivo-e-manipolatore',
      nl: 'emotioneel-afhankelijk-en-manipulator',
      ja: 'kyoizon-morahara',
    },
    publishedAt: '2026-11-07T12:21:00+01:00',
  },
  {
    internalSlug: 'sortir-emprise-pervers-narcissique',
    category: 'psychologie',
    featuredImage: '/blog/sortir-emprise-pervers-narcissique.webp',
    slugs: {
      fr: 'sortir-emprise-pervers-narcissique',
      en: 'escape-narcissistic-abuse',
      es: 'salir-del-control-de-un-narcisista',
      de: 'aus-narzisstischem-missbrauch-ausbrechen',
      it: 'uscire-dal-controllo-di-un-narcisista',
      nl: 'loskomen-van-een-narcist',
      ja: 'morahara-nukedasu',
    },
    publishedAt: '2026-11-10T10:20:00+01:00',
  },
  {
    internalSlug: 'dependance-affective-amitie',
    category: 'psychologie',
    featuredImage: '/blog/dependance-affective-amitie.webp',
    slugs: {
      fr: 'dependance-affective-amitie',
      en: 'emotional-dependency-in-friendship',
      es: 'dependencia-emocional-en-la-amistad',
      de: 'emotionale-abhaengigkeit-in-freundschaften',
      it: 'dipendenza-affettiva-in-amicizia',
      nl: 'emotionele-afhankelijkheid-in-vriendschap',
      ja: 'tomodachi-izon',
    },
    publishedAt: '2026-11-14T16:55:00+01:00',
  },
  {
    internalSlug: 'dependance-affective-rupture',
    category: 'psychologie',
    featuredImage: '/blog/dependance-affective-rupture.webp',
    slugs: {
      fr: 'dependance-affective-rupture',
      en: 'emotional-dependency-after-a-breakup',
      es: 'dependencia-emocional-tras-una-ruptura',
      de: 'emotionale-abhaengigkeit-nach-der-trennung',
      it: 'dipendenza-affettiva-dopo-una-rottura',
      nl: 'emotionele-afhankelijkheid-na-een-breuk',
      ja: 'shitsuren-tachinaorenai',
    },
    publishedAt: '2026-11-17T14:15:00+01:00',
  },
  {
    internalSlug: 'gaslighting',
    category: 'psychologie',
    featuredImage: '/blog/gaslighting.webp',
    slugs: {
      fr: 'gaslighting',
      en: 'gaslighting-signs',
      es: 'gaslighting-senales',
      de: 'gaslighting-anzeichen',
      it: 'gaslighting-segnali',
      nl: 'gaslighting-signalen',
      ja: 'gaslighting',
    },
    publishedAt: '2026-11-21T12:28:00+01:00',
  },
  {
    internalSlug: 'questions-couple-telephone-message',
    category: 'vie-de-couple',
    featuredImage: '/blog/questions-couple-telephone-message.webp',
    slugs: {
      fr: 'questions-couple-telephone-message',
      en: 'questions-for-couples-over-text',
      es: 'preguntas-de-pareja-por-mensaje',
      de: 'fragen-fuer-paare-per-nachricht',
      it: 'domande-di-coppia-per-messaggio',
      nl: 'vragen-voor-koppels-via-berichtjes',
      ja: 'couple-denwa-wadai',
    },
    publishedAt: '2026-11-24T10:38:00+01:00',
  },
  {
    internalSlug: 'styles-attachement-couple',
    category: 'psychologie',
    featuredImage: '/blog/styles-attachement-couple.webp',
    slugs: {
      fr: 'styles-attachement-couple',
      en: 'attachment-styles-in-love',
      es: 'estilos-de-apego-en-la-pareja',
      de: 'bindungsstile-in-der-liebe',
      it: 'stili-di-attaccamento-in-amore',
      nl: 'hechtingsstijlen-in-een-relatie',
      ja: 'aichaku-style',
    },
    publishedAt: '2026-11-28T08:25:00+01:00',
  },
  {
    internalSlug: 'attachement-anxieux',
    category: 'psychologie',
    featuredImage: '/blog/attachement-anxieux.webp',
    slugs: {
      fr: 'attachement-anxieux',
      en: 'anxious-attachment-in-love',
      es: 'apego-ansioso-en-el-amor',
      de: 'aengstliche-bindung-in-der-liebe',
      it: 'attaccamento-ansioso-in-amore',
      nl: 'angstige-hechting-in-een-relatie',
      ja: 'fuangata-aichaku',
    },
    publishedAt: '2026-12-01T12:20:00+01:00',
  },
  {
    internalSlug: 'attachement-evitant',
    category: 'psychologie',
    featuredImage: '/blog/attachement-evitant.webp',
    slugs: {
      fr: 'attachement-evitant',
      en: 'avoidant-attachment-in-love',
      es: 'apego-evitativo-en-el-amor',
      de: 'vermeidende-bindung-in-der-liebe',
      it: 'attaccamento-evitante-in-amore',
      nl: 'vermijdende-hechting-in-een-relatie',
      ja: 'kaihigata-aichaku',
    },
    publishedAt: '2026-12-05T16:21:00+01:00',
  },
  {
    internalSlug: 'peur-de-l-engagement',
    category: 'psychologie',
    featuredImage: '/blog/peur-de-l-engagement.webp',
    slugs: {
      fr: 'peur-de-l-engagement',
      en: 'fear-of-commitment',
      es: 'miedo-al-compromiso',
      de: 'bindungsangst',
      it: 'paura-dell-impegno',
      nl: 'bindingsangst',
      ja: 'commitment-kyofusho',
    },
    publishedAt: '2026-12-08T08:31:00+01:00',
  },
  {
    internalSlug: '5-langages-de-l-amour',
    category: 'vie-de-couple',
    featuredImage: '/blog/5-langages-de-l-amour.webp',
    slugs: {
      fr: '5-langages-de-l-amour',
      en: '5-love-languages',
      es: '5-lenguajes-del-amor',
      de: '5-sprachen-der-liebe',
      it: '5-linguaggi-dell-amore',
      nl: 'de-5-liefdestalen',
      ja: 'ai-no-gengo',
    },
    publishedAt: '2026-12-12T16:37:00+01:00',
  },
  {
    internalSlug: 'jalousie-maladive',
    category: 'psychologie',
    featuredImage: '/blog/jalousie-maladive.webp',
    slugs: {
      fr: 'jalousie-maladive',
      en: 'pathological-jealousy',
      es: 'celos-patologicos',
      de: 'krankhafte-eifersucht',
      it: 'gelosia-patologica',
      nl: 'ziekelijke-jaloezie',
      ja: 'shitto-ijo',
    },
    publishedAt: '2026-12-15T14:15:00+01:00',
  },
  {
    internalSlug: 'signes-infidelite',
    category: 'psychologie',
    featuredImage: '/blog/signes-infidelite.webp',
    slugs: {
      fr: 'signes-infidelite',
      en: 'signs-of-infidelity',
      es: 'senales-de-infidelidad',
      de: 'anzeichen-fuer-untreue',
      it: 'segnali-di-infedelta',
      nl: 'tekenen-van-vreemdgaan',
      ja: 'uwaki-sign',
    },
    publishedAt: '2026-12-19T12:18:00+01:00',
  },
  {
    internalSlug: 'micro-tromperie',
    category: 'psychologie',
    featuredImage: '/blog/micro-tromperie.webp',
    slugs: {
      fr: 'micro-tromperie',
      en: 'micro-cheating',
      es: 'micro-infidelidad',
      de: 'micro-cheating',
      it: 'micro-tradimento',
      nl: 'micro-cheating',
      ja: 'uwaki-no-kyokaisen',
    },
    publishedAt: '2026-12-22T10:24:00+01:00',
  },
  {
    internalSlug: 'pardonner-une-infidelite',
    category: 'psychologie',
    featuredImage: '/blog/pardonner-une-infidelite.webp',
    slugs: {
      fr: 'pardonner-une-infidelite',
      en: 'forgiving-infidelity',
      es: 'perdonar-una-infidelidad',
      de: 'untreue-verzeihen',
      it: 'perdonare-un-infedelta',
      nl: 'vreemdgaan-vergeven',
      ja: 'uwaki-yurusu',
    },
    publishedAt: '2026-12-26T08:35:00+01:00',
  },
  {
    internalSlug: 'rester-ami-avec-son-ex',
    category: 'ex',
    featuredImage: '/blog/rester-ami-avec-son-ex.webp',
    slugs: {
      fr: 'rester-ami-avec-son-ex',
      en: 'can-you-be-friends-with-your-ex',
      es: 'se-puede-ser-amigo-de-tu-ex',
      de: 'mit-dem-ex-befreundet-bleiben',
      it: 'restare-amici-con-l-ex',
      nl: 'vrienden-blijven-met-je-ex',
      ja: 'motokare-tomodachi',
    },
    publishedAt: '2026-10-28T21:30:00+01:00',
  },
  {
    internalSlug: 'quitter-quelqu-un-pour-quelqu-un-d-autre',
    category: 'ex',
    featuredImage: '/blog/quitter-quelqu-un-pour-quelqu-un-d-autre.webp',
    slugs: {
      fr: 'on-ne-quitte-pas-quelqu-un-pour-quelqu-un-d-autre',
      en: 'leaving-someone-for-someone-else',
      es: 'dejar-a-alguien-por-otra-persona',
      de: 'jemanden-fuer-jemand-anderen-verlassen',
      it: 'lasciare-qualcuno-per-un-altro',
      nl: 'iemand-verlaten-voor-een-ander',
      ja: 'hoka-ni-suki-na-hito-ga-dekita',
    },
    publishedAt: '2026-10-28T21:45:00+01:00',
  },
  {
    internalSlug: 'mon-ex-etait-il-le-bon',
    category: 'ex',
    featuredImage: '/blog/mon-ex-etait-il-le-bon.webp',
    slugs: {
      fr: 'mon-ex-etait-il-le-bon',
      en: 'was-my-ex-the-one',
      es: 'mi-ex-era-el-amor-de-mi-vida',
      de: 'war-mein-ex-der-richtige',
      it: 'il-mio-ex-era-quello-giusto',
      nl: 'was-mijn-ex-de-ware',
      ja: 'motokare-unmei-no-hito',
    },
    publishedAt: '2026-10-28T22:20:00+01:00',
  },
  {
    internalSlug: 'se-remettre-ensemble-apres-plusieurs-ruptures',
    category: 'ex',
    featuredImage: '/blog/se-remettre-ensemble-apres-plusieurs-ruptures.webp',
    slugs: {
      fr: 'se-remettre-ensemble-apres-plusieurs-ruptures',
      en: 'on-again-off-again-relationship',
      es: 'relacion-intermitente',
      de: 'on-off-beziehung',
      it: 'relazione-tira-e-molla',
      nl: 'aan-uit-relatie',
      ja: 'wakaretari-kuttsuitari',
    },
    publishedAt: '2026-10-28T22:25:00+01:00',
  },
  // ── Cocon 1 : thérapie de couple et crise de couple (docs/blog/COCONS.md) ──
  // Le pilier, puis un article à peu près tous les deux jours, du 29 novembre au
  // 11 décembre 2026 (avancé le 28 novembre 2026 : il était du 28 décembre 2026
  // au 12 janvier 2027), les jours où aucun autre article ne sort.
  {
    internalSlug: 'therapie-de-couple',
    category: 'vie-de-couple',
    featuredImage: '/blog/therapie-de-couple.webp',
    slugs: { fr: 'therapie-de-couple', en: 'couples-therapy', es: 'terapia-de-pareja', de: 'paartherapie', it: 'terapia-di-coppia', nl: 'relatietherapie', ja: 'fufu-counseling-towa' },
    publishedAt: '2026-11-29T08:30:00+01:00',
  },
  {
    internalSlug: 'therapie-de-couple-comment-ca-se-passe',
    category: 'vie-de-couple',
    featuredImage: '/blog/therapie-de-couple-comment-ca-se-passe.webp',
    slugs: { fr: 'therapie-de-couple-comment-ca-se-passe', en: 'what-happens-in-couples-therapy', es: 'como-es-una-terapia-de-pareja', de: 'paartherapie-ablauf', it: 'come-funziona-la-terapia-di-coppia', nl: 'hoe-gaat-relatietherapie', ja: 'fufu-counseling-nagare' },
    publishedAt: '2026-11-30T08:30:00+01:00',
  },
  {
    internalSlug: 'therapie-de-couple-prix',
    category: 'vie-de-couple',
    featuredImage: '/blog/therapie-de-couple-prix.webp',
    slugs: { fr: 'therapie-de-couple-prix', en: 'couples-therapy-cost', es: 'terapia-de-pareja-precio', de: 'paartherapie-kosten', it: 'terapia-di-coppia-costo', nl: 'relatietherapie-kosten', ja: 'fufu-counseling-ryokin' },
    publishedAt: '2026-12-02T08:30:00+01:00',
  },
  {
    internalSlug: 'quand-faire-une-therapie-de-couple',
    category: 'vie-de-couple',
    featuredImage: '/blog/quand-faire-une-therapie-de-couple.webp',
    slugs: { fr: 'quand-faire-une-therapie-de-couple', en: 'when-to-go-to-couples-therapy', es: 'cuando-ir-a-terapia-de-pareja', de: 'wann-paartherapie', it: 'quando-fare-terapia-di-coppia', nl: 'wanneer-relatietherapie', ja: 'fufu-counseling-timing' },
    publishedAt: '2026-12-03T08:30:00+01:00',
  },
  {
    internalSlug: 'conjoint-refuse-therapie-de-couple',
    category: 'vie-de-couple',
    featuredImage: '/blog/conjoint-refuse-therapie-de-couple.webp',
    slugs: { fr: 'mon-conjoint-refuse-la-therapie-de-couple', en: 'partner-refuses-couples-therapy', es: 'mi-pareja-no-quiere-ir-a-terapia', de: 'partner-will-keine-paartherapie', it: 'partner-rifiuta-terapia-di-coppia', nl: 'partner-wil-geen-relatietherapie', ja: 'fufu-counseling-kyohi' },
    publishedAt: '2026-12-06T08:30:00+01:00',
  },
  {
    internalSlug: 'therapie-de-couple-seul',
    category: 'vie-de-couple',
    featuredImage: '/blog/therapie-de-couple-seul.webp',
    slugs: { fr: 'therapie-de-couple-seul', en: 'couples-therapy-alone', es: 'terapia-de-pareja-solo', de: 'paartherapie-alleine', it: 'terapia-di-coppia-da-soli', nl: 'relatietherapie-alleen', ja: 'fufu-counseling-hitori' },
    publishedAt: '2026-12-07T08:30:00+01:00',
  },
  {
    internalSlug: 'therapie-de-couple-en-ligne',
    category: 'vie-de-couple',
    featuredImage: '/blog/therapie-de-couple-en-ligne.webp',
    slugs: { fr: 'therapie-de-couple-en-ligne', en: 'online-couples-therapy', es: 'terapia-de-pareja-online', de: 'paartherapie-online', it: 'terapia-di-coppia-online', nl: 'online-relatietherapie', ja: 'fufu-counseling-online' },
    publishedAt: '2026-12-09T08:30:00+01:00',
  },
  {
    internalSlug: 'exercices-therapie-de-couple',
    category: 'vie-de-couple',
    featuredImage: '/blog/exercices-therapie-de-couple.webp',
    slugs: { fr: 'exercices-therapie-de-couple', en: 'couples-therapy-exercises', es: 'ejercicios-terapia-de-pareja', de: 'paartherapie-uebungen', it: 'esercizi-terapia-di-coppia', nl: 'relatietherapie-oefeningen', ja: 'fufu-kankei-kaizen' },
    publishedAt: '2026-12-10T08:30:00+01:00',
  },
  {
    internalSlug: 'crise-de-couple-que-faire',
    category: 'vie-de-couple',
    featuredImage: '/blog/crise-de-couple-que-faire.webp',
    slugs: { fr: 'crise-de-couple-que-faire', en: 'relationship-crisis-what-to-do', es: 'crisis-de-pareja-que-hacer', de: 'beziehungskrise-was-tun', it: 'crisi-di-coppia-cosa-fare', nl: 'relatiecrisis-wat-te-doen', ja: 'fufu-no-kiki' },
    publishedAt: '2026-12-11T08:30:00+01:00',
  },
  // ── Cocon 2 : demande en mariage et fiançailles (docs/blog/COCONS.md) ──
  {
    internalSlug: 'demande-en-mariage',
    category: 'vie-de-couple',
    featuredImage: '/blog/demande-en-mariage.webp',
    slugs: { fr: 'demande-en-mariage', en: 'marriage-proposal', es: 'pedida-de-mano', de: 'heiratsantrag', it: 'proposta-di-matrimonio', nl: 'huwelijksaanzoek', ja: 'propose' },
    publishedAt: '2027-01-13T08:30:00+01:00',
  },
  {
    internalSlug: 'comment-faire-sa-demande-en-mariage',
    category: 'vie-de-couple',
    featuredImage: '/blog/comment-faire-sa-demande-en-mariage.webp',
    slugs: { fr: 'comment-faire-sa-demande-en-mariage', en: 'how-to-propose', es: 'como-pedir-matrimonio', de: 'heiratsantrag-machen', it: 'come-fare-la-proposta-di-matrimonio', nl: 'hoe-doe-je-een-huwelijksaanzoek', ja: 'propose-hoho' },
    publishedAt: '2027-01-14T08:30:00+01:00',
  },
  {
    internalSlug: 'idees-demande-en-mariage',
    category: 'vie-de-couple',
    featuredImage: '/blog/idees-demande-en-mariage.webp',
    slugs: { fr: 'idees-demande-en-mariage', en: 'proposal-ideas', es: 'ideas-pedida-de-mano', de: 'heiratsantrag-ideen', it: 'idee-proposta-di-matrimonio', nl: 'huwelijksaanzoek-ideeen', ja: 'propose-idea' },
    publishedAt: '2027-01-16T08:30:00+01:00',
  },
  {
    internalSlug: 'au-bout-de-combien-de-temps-demande-en-mariage',
    category: 'vie-de-couple',
    featuredImage: '/blog/au-bout-de-combien-de-temps-demande-en-mariage.webp',
    slugs: { fr: 'au-bout-de-combien-de-temps-demande-en-mariage', en: 'how-long-to-date-before-proposing', es: 'cuanto-tiempo-antes-de-pedir-matrimonio', de: 'wann-heiratsantrag-machen', it: 'dopo-quanto-tempo-proposta-di-matrimonio', nl: 'na-hoe-lang-huwelijksaanzoek', ja: 'kosai-kikan-kekkon' },
    publishedAt: '2027-01-18T08:30:00+01:00',
  },
  {
    internalSlug: 'signes-qu-il-va-faire-sa-demande',
    category: 'vie-de-couple',
    featuredImage: '/blog/signes-qu-il-va-faire-sa-demande.webp',
    slugs: { fr: 'signes-qu-il-va-faire-sa-demande', en: 'signs-he-is-going-to-propose', es: 'senales-de-que-va-a-pedir-matrimonio', de: 'anzeichen-heiratsantrag', it: 'segnali-che-sta-per-fare-la-proposta', nl: 'signalen-dat-hij-gaat-vragen', ja: 'propose-zencho' },
    publishedAt: '2027-01-20T08:30:00+01:00',
  },
  {
    internalSlug: 'bague-de-fiancailles-prix',
    category: 'vie-de-couple',
    featuredImage: '/blog/bague-de-fiancailles-prix.webp',
    slugs: { fr: 'bague-de-fiancailles-prix', en: 'engagement-ring-cost', es: 'precio-anillo-de-compromiso', de: 'verlobungsring-kosten', it: 'anello-di-fidanzamento-prezzo', nl: 'verlovingsring-prijs', ja: 'konyaku-yubiwa-soba' },
    publishedAt: '2027-01-22T08:30:00+01:00',
  },
  {
    internalSlug: 'combien-de-temps-durent-les-fiancailles',
    category: 'vie-de-couple',
    featuredImage: '/blog/combien-de-temps-durent-les-fiancailles.webp',
    slugs: { fr: 'combien-de-temps-durent-les-fiancailles', en: 'how-long-should-an-engagement-be', es: 'cuanto-dura-el-compromiso', de: 'wie-lange-verlobt-sein', it: 'quanto-dura-il-fidanzamento', nl: 'hoe-lang-verloofd', ja: 'konyaku-kikan' },
    publishedAt: '2027-01-24T08:30:00+01:00',
  },
  {
    internalSlug: 'demande-en-mariage-femme',
    category: 'vie-de-couple',
    featuredImage: '/blog/demande-en-mariage-femme.webp',
    slugs: { fr: 'demande-en-mariage-femme-a-homme', en: 'woman-proposing-to-a-man', es: 'mujer-pide-matrimonio', de: 'frau-macht-heiratsantrag', it: 'donna-che-fa-la-proposta-di-matrimonio', nl: 'vrouw-doet-huwelijksaanzoek', ja: 'gyaku-propose' },
    publishedAt: '2027-01-26T08:30:00+01:00',
  },
  {
    internalSlug: 'il-ne-veut-pas-se-marier',
    category: 'vie-de-couple',
    featuredImage: '/blog/il-ne-veut-pas-se-marier.webp',
    slugs: { fr: 'il-ne-veut-pas-se-marier', en: 'he-doesnt-want-to-get-married', es: 'no-quiere-casarse', de: 'er-will-nicht-heiraten', it: 'non-vuole-sposarsi', nl: 'hij-wil-niet-trouwen', ja: 'kareshi-kekkon-suru-ki-ga-nai' },
    publishedAt: '2027-01-28T08:30:00+01:00',
  },
  // ── Cocon 3 : raviver la flamme, la routine, les rendez-vous, les surprises (docs/blog/COCONS.md) ──
  {
    internalSlug: 'raviver-la-flamme-dans-son-couple',
    category: 'vie-de-couple',
    featuredImage: '/blog/raviver-la-flamme-dans-son-couple.webp',
    slugs: { fr: 'raviver-la-flamme-dans-son-couple', en: 'rekindle-the-spark-in-your-relationship', es: 'reavivar-la-llama-en-pareja', de: 'liebe-neu-entfachen', it: 'ravvivare-la-fiamma-nella-coppia', nl: 'de-vonk-terug-in-je-relatie', ja: 'manneri-kaisho' },
    publishedAt: '2027-01-29T08:30:00+01:00',
  },
  {
    internalSlug: 'routine-dans-le-couple',
    category: 'vie-de-couple',
    featuredImage: '/blog/routine-dans-le-couple.webp',
    slugs: { fr: 'routine-dans-le-couple', en: 'how-to-get-out-of-a-relationship-rut', es: 'rutina-en-la-pareja', de: 'routine-in-der-beziehung', it: 'routine-di-coppia', nl: 'sleur-in-je-relatie', ja: 'kentaiki-couple' },
    publishedAt: '2027-01-30T08:30:00+01:00',
  },
  {
    internalSlug: 'idees-de-rendez-vous-amoureux',
    category: 'vie-de-couple',
    featuredImage: '/blog/idees-de-rendez-vous-amoureux.webp',
    slugs: { fr: 'idees-de-rendez-vous-amoureux', en: 'date-ideas-for-couples', es: 'ideas-de-citas-para-parejas', de: 'date-ideen-fuer-paare', it: 'idee-per-appuntamenti-di-coppia', nl: 'date-ideeen-voor-koppels', ja: 'date-idea' },
    publishedAt: '2027-02-01T08:30:00+01:00',
  },
  {
    internalSlug: 'soiree-en-amoureux-a-la-maison',
    category: 'vie-de-couple',
    featuredImage: '/blog/soiree-en-amoureux-a-la-maison.webp',
    slugs: { fr: 'soiree-en-amoureux-a-la-maison', en: 'date-night-at-home-ideas', es: 'noche-romantica-en-casa', de: 'romantischer-abend-zu-hause', it: 'serata-romantica-a-casa', nl: 'romantische-avond-thuis', ja: 'ouchi-date' },
    publishedAt: '2027-02-03T08:30:00+01:00',
  },
  {
    internalSlug: 'week-end-en-amoureux-pas-cher',
    category: 'vie-de-couple',
    featuredImage: '/blog/week-end-en-amoureux-pas-cher.webp',
    slugs: { fr: 'week-end-en-amoureux-pas-cher', en: 'cheap-romantic-weekend-getaway', es: 'escapada-romantica-barata', de: 'romantisches-wochenende-guenstig', it: 'weekend-romantico-economico', nl: 'romantisch-weekendje-weg-goedkoop', ja: 'couple-ryoko-yasui' },
    publishedAt: '2027-02-05T08:30:00+01:00',
  },
  {
    internalSlug: 'activites-couple-hiver',
    category: 'vie-de-couple',
    featuredImage: '/blog/activites-couple-hiver.webp',
    slugs: { fr: 'activites-couple-hiver', en: 'winter-activities-for-couples', es: 'planes-de-invierno-en-pareja', de: 'winter-aktivitaeten-fuer-paare', it: 'attivita-di-coppia-in-inverno', nl: 'winteractiviteiten-voor-koppels', ja: 'fuyu-date' },
    publishedAt: '2027-02-07T08:30:00+01:00',
  },
  {
    internalSlug: 'surprise-pour-son-copain-ou-sa-copine',
    category: 'vie-de-couple',
    featuredImage: '/blog/surprise-pour-son-copain-ou-sa-copine.webp',
    slugs: { fr: 'surprise-pour-son-copain-ou-sa-copine', en: 'surprise-ideas-for-your-boyfriend-or-girlfriend', es: 'sorpresas-para-tu-novio-o-novia', de: 'ueberraschung-fuer-freund-oder-freundin', it: 'sorprese-per-il-fidanzato-o-la-fidanzata', nl: 'verrassing-voor-je-vriend-of-vriendin', ja: 'surprise-koibito' },
    publishedAt: '2027-02-09T08:30:00+01:00',
  },
  {
    internalSlug: 'rituels-de-couple',
    category: 'vie-de-couple',
    featuredImage: '/blog/rituels-de-couple.webp',
    slugs: { fr: 'rituels-de-couple', en: 'couple-rituals', es: 'rituales-de-pareja', de: 'paar-rituale', it: 'rituali-di-coppia', nl: 'rituelen-voor-koppels', ja: 'couple-shukan' },
    publishedAt: '2027-02-11T08:30:00+01:00',
  },
  {
    internalSlug: 'pimenter-son-couple',
    category: 'vie-de-couple',
    featuredImage: '/blog/pimenter-son-couple.webp',
    slugs: { fr: 'pimenter-son-couple', en: 'spice-up-your-relationship', es: 'avivar-la-pasion-en-pareja', de: 'mehr-leidenschaft-in-der-beziehung', it: 'ravvivare-la-passione-nella-coppia', nl: 'passie-terug-in-je-relatie', ja: 'yoru-no-manneri' },
    publishedAt: '2027-02-13T08:30:00+01:00',
  },
  // ── Cocon 4 : l'argent dans le couple (docs/blog/COCONS.md) ──
  { internalSlug: 'argent-et-couple', category: 'vie-de-couple', featuredImage: '/blog/argent-et-couple.webp', slugs: { fr: 'argent-et-couple', en: 'money-and-relationships', es: 'dinero-y-pareja', de: 'geld-in-der-beziehung', it: 'soldi-e-coppia', nl: 'geld-in-je-relatie', ja: 'couple-okane' }, publishedAt: '2027-02-14T08:30:00+01:00' },
  { internalSlug: 'compte-commun-ou-compte-separe', category: 'vie-de-couple', featuredImage: '/blog/compte-commun-ou-compte-separe.webp', slugs: { fr: 'compte-commun-ou-compte-separe', en: 'joint-account-or-separate-accounts', es: 'cuenta-conjunta-o-cuentas-separadas', de: 'gemeinschaftskonto-oder-getrennte-konten', it: 'conto-cointestato-o-conti-separati', nl: 'gezamenlijke-rekening-of-gescheiden-rekeningen', ja: 'fufu-kyotsu-koza' }, publishedAt: '2027-02-15T08:30:00+01:00' },
  { internalSlug: 'partage-des-depenses-en-couple', category: 'vie-de-couple', featuredImage: '/blog/partage-des-depenses-en-couple.webp', slugs: { fr: 'partage-des-depenses-en-couple', en: 'how-to-split-expenses-as-a-couple', es: 'como-repartir-los-gastos-en-pareja', de: 'kosten-aufteilen-in-der-beziehung', it: 'come-dividere-le-spese-in-coppia', nl: 'kosten-verdelen-als-koppel', ja: 'dosei-seikatsuhi-wariai' }, publishedAt: '2027-02-17T08:30:00+01:00' },
  { internalSlug: 'parler-d-argent-en-couple', category: 'vie-de-couple', featuredImage: '/blog/parler-d-argent-en-couple.webp', slugs: { fr: 'parler-d-argent-en-couple', en: 'how-to-talk-about-money-with-your-partner', es: 'hablar-de-dinero-en-pareja', de: 'ueber-geld-reden-in-der-beziehung', it: 'parlare-di-soldi-in-coppia', nl: 'praten-over-geld-in-je-relatie', ja: 'okane-no-hanashi' }, publishedAt: '2027-02-19T08:30:00+01:00' },
  { internalSlug: 'mon-conjoint-gagne-plus-que-moi', category: 'vie-de-couple', featuredImage: '/blog/mon-conjoint-gagne-plus-que-moi.webp', slugs: { fr: 'mon-conjoint-gagne-plus-que-moi', en: 'my-partner-earns-more-than-me', es: 'mi-pareja-gana-mas-que-yo', de: 'mein-partner-verdient-mehr-als-ich', it: 'il-mio-partner-guadagna-piu-di-me', nl: 'mijn-partner-verdient-meer-dan-ik', ja: 'nenshu-sa-couple' }, publishedAt: '2027-02-21T08:30:00+01:00' },
  { internalSlug: 'mon-conjoint-depense-trop', category: 'vie-de-couple', featuredImage: '/blog/mon-conjoint-depense-trop.webp', slugs: { fr: 'mon-conjoint-depense-trop', en: 'my-partner-spends-too-much', es: 'mi-pareja-gasta-demasiado', de: 'mein-partner-gibt-zu-viel-geld-aus', it: 'il-mio-partner-spende-troppo', nl: 'mijn-partner-geeft-te-veel-geld-uit', ja: 'rohi-guse' }, publishedAt: '2027-02-23T08:30:00+01:00' },
  { internalSlug: 'disputes-d-argent-dans-le-couple', category: 'vie-de-couple', featuredImage: '/blog/disputes-d-argent-dans-le-couple.webp', slugs: { fr: 'disputes-d-argent-dans-le-couple', en: 'money-arguments-in-relationships', es: 'discusiones-por-dinero-en-pareja', de: 'streit-ums-geld-in-der-beziehung', it: 'litigi-per-soldi-in-coppia', nl: 'ruzie-over-geld-in-je-relatie', ja: 'okane-kenka' }, publishedAt: '2027-02-25T08:30:00+01:00' },
  { internalSlug: 'budget-couple', category: 'vie-de-couple', featuredImage: '/blog/budget-couple.webp', slugs: { fr: 'budget-couple', en: 'couple-budget', es: 'presupuesto-en-pareja', de: 'haushaltsbudget-fuer-paare', it: 'budget-di-coppia', nl: 'budget-voor-koppels', ja: 'fufu-kakei-kanri' }, publishedAt: '2027-02-27T08:30:00+01:00' },
  { internalSlug: 'infidelite-financiere', category: 'vie-de-couple', featuredImage: '/blog/infidelite-financiere.webp', slugs: { fr: 'infidelite-financiere', en: 'financial-infidelity', es: 'infidelidad-financiera', de: 'finanzielle-untreue', it: 'infedelta-finanziaria', nl: 'financiele-ontrouw', ja: 'okane-no-kakushigoto' }, publishedAt: '2027-03-01T08:30:00+01:00' },
  // ── Cocon 5 : la relation à distance (docs/blog/COCONS.md) ──
  { internalSlug: 'relation-a-distance', category: 'vie-de-couple', featuredImage: '/blog/relation-a-distance.webp', slugs: { fr: 'relation-a-distance', en: 'long-distance-relationship', es: 'relacion-a-distancia', de: 'fernbeziehung', it: 'relazione-a-distanza', nl: 'lange-afstandsrelatie', ja: 'enkyori-renai' }, publishedAt: '2027-03-02T08:30:00+01:00' },
  { internalSlug: 'relation-a-distance-conseils', category: 'vie-de-couple', featuredImage: '/blog/relation-a-distance-conseils.webp', slugs: { fr: 'relation-a-distance-conseils', en: 'long-distance-relationship-tips', es: 'consejos-relacion-a-distancia', de: 'fernbeziehung-tipps', it: 'consigli-relazione-a-distanza', nl: 'tips-lange-afstandsrelatie', ja: 'enkyori-renai-kotsu' }, publishedAt: '2027-03-03T08:30:00+01:00' },
  { internalSlug: 'relation-a-distance-combien-de-temps', category: 'vie-de-couple', featuredImage: '/blog/relation-a-distance-combien-de-temps.webp', slugs: { fr: 'relation-a-distance-combien-de-temps', en: 'how-long-can-a-long-distance-relationship-last', es: 'cuanto-dura-una-relacion-a-distancia', de: 'wie-lange-haelt-eine-fernbeziehung', it: 'quanto-dura-una-relazione-a-distanza', nl: 'hoe-lang-houdt-een-lange-afstandsrelatie-stand', ja: 'enkyori-renai-kikan' }, publishedAt: '2027-03-05T08:30:00+01:00' },
  { internalSlug: 'relation-a-distance-qui-s-essouffle', category: 'vie-de-couple', featuredImage: '/blog/relation-a-distance-qui-s-essouffle.webp', slugs: { fr: 'relation-a-distance-qui-s-essouffle', en: 'long-distance-relationship-fading', es: 'relacion-a-distancia-se-enfria', de: 'fernbeziehung-schlaeft-ein', it: 'relazione-a-distanza-si-spegne', nl: 'lange-afstandsrelatie-verwatert', ja: 'enkyori-renai-tsukareta' }, publishedAt: '2027-03-07T08:30:00+01:00' },
  { internalSlug: 'jalousie-et-confiance-a-distance', category: 'vie-de-couple', featuredImage: '/blog/jalousie-et-confiance-a-distance.webp', slugs: { fr: 'jalousie-et-confiance-relation-a-distance', en: 'trust-and-jealousy-long-distance-relationship', es: 'celos-y-confianza-relacion-a-distancia', de: 'eifersucht-und-vertrauen-fernbeziehung', it: 'gelosia-e-fiducia-relazione-a-distanza', nl: 'jaloezie-en-vertrouwen-lange-afstandsrelatie', ja: 'enkyori-renai-fuan' }, publishedAt: '2027-03-09T08:30:00+01:00' },
  { internalSlug: 'activites-couple-a-distance', category: 'vie-de-couple', featuredImage: '/blog/activites-couple-a-distance.webp', slugs: { fr: 'activites-couple-a-distance', en: 'long-distance-relationship-activities', es: 'actividades-pareja-a-distancia', de: 'aktivitaeten-fernbeziehung', it: 'attivita-di-coppia-a-distanza', nl: 'activiteiten-lange-afstandsrelatie', ja: 'enkyori-online-date' }, publishedAt: '2027-03-11T08:30:00+01:00' },
  { internalSlug: 'cadeau-relation-a-distance', category: 'vie-de-couple', featuredImage: '/blog/cadeau-relation-a-distance.webp', slugs: { fr: 'cadeau-relation-a-distance', en: 'long-distance-relationship-gifts', es: 'regalos-relacion-a-distancia', de: 'geschenke-fernbeziehung', it: 'regali-relazione-a-distanza', nl: 'cadeau-lange-afstandsrelatie', ja: 'enkyori-renai-present' }, publishedAt: '2027-03-13T08:30:00+01:00' },
  { internalSlug: 'retrouvailles-relation-a-distance', category: 'vie-de-couple', featuredImage: '/blog/retrouvailles-relation-a-distance.webp', slugs: { fr: 'retrouvailles-relation-a-distance', en: 'long-distance-relationship-reunion', es: 'reencuentro-relacion-a-distancia', de: 'wiedersehen-fernbeziehung', it: 'ritrovarsi-dopo-relazione-a-distanza', nl: 'weerzien-lange-afstandsrelatie', ja: 'enkyori-hisashiburi' }, publishedAt: '2027-03-15T08:30:00+01:00' },
  { internalSlug: 'mettre-fin-a-une-relation-a-distance', category: 'vie-de-couple', featuredImage: '/blog/mettre-fin-a-une-relation-a-distance.webp', slugs: { fr: 'mettre-fin-a-une-relation-a-distance', en: 'how-to-end-a-long-distance-relationship', es: 'terminar-una-relacion-a-distancia', de: 'fernbeziehung-beenden', it: 'chiudere-una-relazione-a-distanza', nl: 'lange-afstandsrelatie-beeindigen', ja: 'enkyori-renai-wakare' }, publishedAt: '2027-03-17T08:30:00+01:00' },
  // ── Cocon 6 : les signes astrologiques en amour (docs/blog/COCONS.md) ; l'heure d'été commence le 28 mars 2027, d'où +02:00 ensuite ──
  { internalSlug: 'signes-astrologiques-en-amour', category: 'astrologie', featuredImage: '/blog/signes-astrologiques-en-amour.webp', slugs: { fr: 'signes-astrologiques-en-amour', en: 'zodiac-signs-in-love', es: 'signos-del-zodiaco-en-el-amor', de: 'sternzeichen-in-der-liebe', it: 'segni-zodiacali-in-amore', nl: 'sterrenbeelden-in-de-liefde', ja: '12-seiza-renai' }, publishedAt: '2027-03-18T08:30:00+01:00' },
  { internalSlug: 'signe-astrologique-le-plus-fidele', category: 'astrologie', featuredImage: '/blog/signe-astrologique-le-plus-fidele.webp', slugs: { fr: 'signe-astrologique-le-plus-fidele', en: 'most-loyal-zodiac-sign', es: 'signo-del-zodiaco-mas-fiel', de: 'treuestes-sternzeichen', it: 'segno-zodiacale-piu-fedele', nl: 'trouwste-sterrenbeeld', ja: 'ichizu-na-seiza' }, publishedAt: '2027-03-19T08:30:00+01:00' },
  { internalSlug: 'signe-astrologique-le-plus-jaloux', category: 'astrologie', featuredImage: '/blog/signe-astrologique-le-plus-jaloux.webp', slugs: { fr: 'signe-astrologique-le-plus-jaloux', en: 'most-jealous-zodiac-sign', es: 'signo-del-zodiaco-mas-celoso', de: 'eifersuechtigstes-sternzeichen', it: 'segno-zodiacale-piu-geloso', nl: 'meest-jaloerse-sterrenbeeld', ja: 'shittobukai-seiza' }, publishedAt: '2027-03-21T08:30:00+01:00' },
  { internalSlug: 'signe-astrologique-le-plus-romantique', category: 'astrologie', featuredImage: '/blog/signe-astrologique-le-plus-romantique.webp', slugs: { fr: 'signe-astrologique-le-plus-romantique', en: 'most-romantic-zodiac-sign', es: 'signo-del-zodiaco-mas-romantico', de: 'romantischstes-sternzeichen', it: 'segno-zodiacale-piu-romantico', nl: 'meest-romantische-sterrenbeeld', ja: 'romanchisuto-seiza' }, publishedAt: '2027-03-23T08:30:00+01:00' },
  { internalSlug: 'signe-astrologique-le-plus-infidele', category: 'astrologie', featuredImage: '/blog/signe-astrologique-le-plus-infidele.webp', slugs: { fr: 'signe-astrologique-le-plus-infidele', en: 'most-unfaithful-zodiac-sign', es: 'signo-del-zodiaco-mas-infiel', de: 'untreuestes-sternzeichen', it: 'segno-zodiacale-piu-infedele', nl: 'meest-ontrouwe-sterrenbeeld', ja: 'uwakisho-seiza' }, publishedAt: '2027-03-25T08:30:00+01:00' },
  { internalSlug: 'signe-astrologique-le-plus-possessif', category: 'astrologie', featuredImage: '/blog/signe-astrologique-le-plus-possessif.webp', slugs: { fr: 'signe-astrologique-le-plus-possessif', en: 'most-possessive-zodiac-sign', es: 'signo-del-zodiaco-mas-posesivo', de: 'besitzergreifendstes-sternzeichen', it: 'segno-zodiacale-piu-possessivo', nl: 'meest-bezitterige-sterrenbeeld', ja: 'sokubaku-seiza' }, publishedAt: '2027-03-27T08:30:00+01:00' },
  { internalSlug: 'signe-astrologique-le-plus-passionne', category: 'astrologie', featuredImage: '/blog/signe-astrologique-le-plus-passionne.webp', slugs: { fr: 'signe-astrologique-le-plus-passionne', en: 'most-passionate-zodiac-sign', es: 'signo-del-zodiaco-mas-apasionado', de: 'leidenschaftlichstes-sternzeichen', it: 'segno-zodiacale-piu-passionale', nl: 'meest-gepassioneerde-sterrenbeeld', ja: 'jonetsuteki-na-seiza' }, publishedAt: '2027-03-29T08:30:00+02:00' },
  { internalSlug: 'signes-astrologiques-incompatibles-en-amour', category: 'astrologie', featuredImage: '/blog/signes-astrologiques-incompatibles-en-amour.webp', slugs: { fr: 'signes-astrologiques-incompatibles-en-amour', en: 'incompatible-zodiac-signs-in-love', es: 'signos-del-zodiaco-incompatibles-en-el-amor', de: 'welche-sternzeichen-passen-nicht-zusammen', it: 'segni-zodiacali-incompatibili-in-amore', nl: 'sterrenbeelden-die-niet-bij-elkaar-passen', ja: 'aisho-no-warui-seiza' }, publishedAt: '2027-03-31T08:30:00+02:00' },
  { internalSlug: 'ascendant-astrologique-en-amour', category: 'astrologie', featuredImage: '/blog/ascendant-astrologique-en-amour.webp', slugs: { fr: 'ascendant-astrologique-en-amour', en: 'rising-sign-in-love', es: 'ascendente-en-el-amor', de: 'aszendent-in-der-liebe', it: 'ascendente-in-amore', nl: 'ascendant-in-de-liefde', ja: 'ascendant-renai' }, publishedAt: '2027-04-02T08:30:00+02:00' },
];

// Author data. Les fichiers d'articles (data/blog/<langue>/*.ts) écrivent
// `author: AUTHORS['thomas']` et importent encore `@/data/blog/authors` : ce
// sont des restes de l'ancienne application React, que rien n'exécute.
// generate.js lit ces fichiers comme du texte et remplace AUTHORS['…'] par
// l'objet ci-dessous (auteurDuSite) ; data/blog/authors.ts, qui en gardait une
// copie à tenir à jour à part, est retiré depuis le 30 novembre 2026.
export const AUTHORS = {
  thomas: {
    id: 'thomas',
    name: 'Thomas',
    avatar: '/authors/thomas-carre.webp',
    bios: {
      fr: "Créateur de Quiz Couple, Thomas, en couple depuis 4 ans, imagine des quiz, tests et jeux pour aider les couples à mieux se connaître, rire ensemble et partager de nouveaux moments.",
      en: "Creator of Quiz Couple, Thomas has been in a relationship for 4 years. He designs quizzes, tests and games to help couples get to know each other better, laugh together and share new moments.",
      es: "Creador de Quiz Couple, Thomas lleva 4 años en pareja. Idea quizzes, tests y juegos para ayudar a las parejas a conocerse mejor, reír juntas y compartir nuevos momentos.",
      de: "Thomas, der Gründer von Quiz Couple, ist seit 4 Jahren in einer Beziehung. Er entwickelt Quiz, Tests und Spiele, die Paaren helfen, sich besser kennenzulernen, gemeinsam zu lachen und Neues zu erleben.",
      it: "Creatore di Quiz Couple, Thomas è in coppia da 4 anni. Crea quiz, test e giochi per aiutare le coppie a conoscersi meglio, ridere insieme e condividere nuovi momenti.",
      nl: "Thomas, de maker van Quiz Couple, heeft al 4 jaar een relatie. Hij bedenkt quizzen, tests en spelletjes die koppels helpen om elkaar beter te leren kennen, samen te lachen en nieuwe momenten te delen.",
      ja: "Quiz Couple の運営者。恋人と付き合って4年になります。カップルがおたがいをもっと知り、いっしょに笑い、新しい時間を分かち合えるように、診断やクイズ、ゲームを作っています。",
    },
  },
};

export function getArticlePath(articleSlug, lang) {
  if (lang === 'fr') return `/blog/${articleSlug}/`;
  return `/${lang}/blog/${articleSlug}/`;
}

export function getArticleUrl(articleSlug, lang) {
  return `${BASE_URL}${getArticlePath(articleSlug, lang)}`;
}

// Les langues où l'article a une adresse ; generate.js retire en plus celles
// où il n'est pas encore traduit (articleTraduit).
export function getArticleAlternates(articleMeta) {
  const alts = LANGUES_PUBLIQUES.filter((lang) => articleMeta.slugs && articleMeta.slugs[lang]).map(lang => ({
    hreflang: lang,
    href: getArticleUrl(articleMeta.slugs[lang], lang),
  }));
  alts.push({ hreflang: 'x-default', href: getArticleUrl(articleMeta.slugs.fr, 'fr') });
  return alts;
}

export function escapeHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/'/g, '&#39;');
}

// Les articles du blog qui sont des listes de questions, dans l'ordre du
// curseur de la page « Questions pour couple » (questions-couple.ejs). Un
// article programmé n'apparaît qu'à la reconstruction qui suit sa date, et un
// article absent d'une langue n'a pas de carte dans cette langue. Un nouvel
// article de questions se déclare ici, et reçoit son étiquette dans
// listes.tags de {lang}/quiz-questions-couple.json.
export const ARTICLES_QUESTIONS = [
  'questions-pour-mieux-se-connaitre-en-couple',
  'questions-debut-de-relation',
  'questions-intimes-couple',
  'questions-avenir-couple',
  'questions-couple-telephone-message',
  '36-questions-pour-tomber-amoureux',
  'questions-a-poser-a-son-copain',
  'questions-a-poser-a-sa-copine',
  'questions-a-poser-a-son-crush',
  'questions-a-poser-a-une-fille',
];

// Quiz/test route → relevant existing blog articles (by internalSlug).
// Resolved at build time per language; articles not published in a language are
// filtered out automatically, so non-FR pages only show their available ones.
export const QUIZ_RELATED_ARTICLES = {
  testCouple:       ['comment-savoir-si-cest-le-bon', 'sauver-son-couple', 'manque-communication-couple'],
  testCommonPoints: ['comment-savoir-si-cest-le-bon', 'manque-communication-couple'],
  testCompatibilite: ['comment-savoir-si-cest-le-bon', 'sauver-son-couple', 'manque-communication-couple'],
  testDistance:     ['manque-communication-couple', 'sauver-son-couple'],
  testToxic:        ['choses-pas-accepter-couple', 'red-flags-homme', 'red-flags-femme', 'femme-malheureuse-en-couple'],
  // Le test red flag : les deux listes, le love bombing et les signes d'une relation toxique.
  testRedFlag:      ['red-flags-homme', 'red-flags-femme', 'love-bombing', 'relation-toxique-signes'],
  testLoveBombing:  ['love-bombing', 'red-flags-homme', 'red-flags-femme', 'relation-toxique-signes'],
  testGaslighting:  ['gaslighting', 'phrases-preferees-des-manipulateurs', 'manipulateur-narcissique', 'relation-toxique-signes', 'pervers-narcissique-amour'],
  testSituationship: ['peur-de-l-engagement', 'attachement-evitant', 'styles-attachement-couple', 'attachement-anxieux', 'homme-qu-on-ignore'],
  testPervers:      ['red-flags-homme', 'red-flags-femme', 'dependance-affective', 'choses-pas-accepter-couple'],
  testAmourHabitude:['comment-savoir-si-cest-le-bon', 'copain-ne-fait-pas-effort', 'sauver-son-couple', 'femme-malheureuse-en-couple', 'dependance-affective', 'manque-communication-couple'],
  testAmourAttachement: ['dependance-affective', 'sauver-son-couple', 'arreter-ou-continuer-relation', 'attachement-anxieux'],
  testJeLaimeEncore: ['arreter-ou-continuer-relation', 'sauver-son-couple', 'comment-savoir-si-cest-le-bon', 'les-phases-de-la-rupture-chez-l-homme'],
  testCoupleSain:   ['sauver-son-couple', 'disputes-couple', 'manque-communication-couple'],
  testTherapieCouple: ['therapie-de-couple', 'quand-faire-une-therapie-de-couple', 'therapie-de-couple-prix', 'crise-de-couple-que-faire', 'sauver-son-couple'],
  testCavaliers:    ['exercices-therapie-de-couple', 'disputes-couple', 'crise-de-couple-que-faire', 'therapie-de-couple', 'manque-communication-couple'],
  testMariage:      ['comment-savoir-si-cest-le-bon', 'charge-mentale-couple'],
  testDivorce:      ['les-phases-de-la-rupture-chez-l-homme', 'choses-pas-accepter-couple', 'sauver-son-couple'],
  testParentalite:  ['charge-mentale-couple', 'manque-communication-couple'],
  testVeuxEnfant:   ['questions-avenir-couple', 'manque-communication-couple', 'charge-mentale-couple', 'budget-couple'],
  testEmmenager:    ['charge-mentale-couple', 'disputes-couple'],
  testJalousie:     ['dependance-affective', 'red-flags-homme', 'choses-pas-accepter-couple'],
  testLangageAmour: ['manque-communication-couple', 'sauver-son-couple'],
  testPersonnalite: ['5-langages-de-l-amour', 'styles-attachement-couple', 'comment-savoir-si-cest-le-bon'],
  testAttachement:  ['dependance-affective', 'comment-savoir-si-cest-le-bon', 'sauver-son-couple'],
  testDependance:   ['dependance-affective', 'dependance-affective-chez-l-homme', 'love-bombing', 'sauver-son-couple'],
  testConfiance:    ['sauver-son-couple', 'red-flags-homme', 'disputes-couple'],
  testInfidelite:   ['red-flags-homme', 'red-flags-femme', 'choses-pas-accepter-couple'],
  testAstroPrenoms: ['compatibilite-amoureuse-belier', 'compatibilite-amoureuse-lion', 'compatibilite-amoureuse-scorpion'],
  calculatriceAmour: ['questions-a-poser-a-son-crush', '36-questions-pour-tomber-amoureux', 'questions-debut-de-relation'],
  compteurCouple: ['questions-avenir-couple', 'questions-pour-mieux-se-connaitre-en-couple', '5-langages-de-l-amour', 'activites-couple-ete'],
  bonsAmour: ['5-langages-de-l-amour', 'surprise-pour-son-copain-ou-sa-copine', 'idees-de-rendez-vous-amoureux', 'soiree-en-amoureux-a-la-maison', 'questions-pour-mieux-se-connaitre-en-couple'],
  nocesMariage: ['cadeau-mariage-combien-donner', 'questions-avenir-couple', '5-langages-de-l-amour', 'rituels-de-couple', 'demande-en-mariage', 'combien-de-temps-durent-les-fiancailles'],
  differenceAge: ['questions-avenir-couple', 'comment-savoir-si-cest-le-bon', 'questions-debut-de-relation', 'il-ne-veut-pas-se-marier'],
  quizAmoureux:     ['comment-savoir-si-cest-le-bon', 'sauver-son-couple'],
  quizTypeCouple: ['disputes-couple', 'manque-communication-couple', 'charge-mentale-couple', 'activites-couple-ete'],
  // Qui porte la culotte : les disputes, se parler, qui pense à tout, et l'argent
  quizSaintValentin: ['idees-de-rendez-vous-amoureux', 'soiree-en-amoureux-a-la-maison', 'surprise-pour-son-copain-ou-sa-copine', '5-langages-de-l-amour', 'questions-pour-mieux-se-connaitre-en-couple', 'questions-a-poser-a-son-copain'],
  quizMeConnais: ['questions-pour-mieux-se-connaitre-en-couple', 'questions-a-poser-a-son-copain', 'questions-a-poser-a-une-fille', 'questions-couple-telephone-message'],
  quizPorteCulotte: ['disputes-couple', 'manque-communication-couple', 'charge-mentale-couple', 'choses-pas-accepter-couple', 'compte-commun-ou-compte-separe'],
  quizCoupleLegende: ['marie-antoinette-fersen-lettres', 'pierre-marie-curie-histoire-amour', 'juliette-drouet-victor-hugo-lettres', 'citation-ame-soeur', '36-questions-pour-tomber-amoureux'],
  quizEnfantsNous: ['questions-avenir-couple', 'questions-pour-mieux-se-connaitre-en-couple', 'budget-couple', 'argent-et-couple'],
  quizPartenairesNous: ['copain-ne-fait-pas-effort', 'questions-a-poser-a-son-copain', 'questions-a-poser-a-sa-copine', '5-langages-de-l-amour', 'surprise-pour-son-copain-ou-sa-copine', 'choses-pas-accepter-couple'],
  quizAnimauxNous: ['questions-pour-mieux-se-connaitre-en-couple', '36-questions-pour-tomber-amoureux', 'rituels-de-couple', 'styles-attachement-couple', 'activites-couple-hiver'],
  // Où vivre dans 10 ans : les questions sur l'avenir. Le mariage : le cocon de la demande en mariage
  // (du 13 au 28 janvier 2027) et, d'ici là, le cadeau de mariage et les questions sur l'avenir.
  quizOuVivre: ['questions-avenir-couple'],
  quizMariageNous: ['demande-en-mariage', 'idees-demande-en-mariage', 'combien-de-temps-durent-les-fiancailles', 'bague-de-fiancailles-prix', 'cadeau-mariage-combien-donner', 'questions-avenir-couple'],
  quizCoquin:       ['comment-savoir-si-cest-le-bon', 'manque-communication-couple'],
  quizGenant:       ['copain-ne-fait-pas-effort', 'red-flags-homme'],
  quizAdo:          ['red-flags-homme', 'red-flags-femme'],
  quizMarrant:      ['comment-savoir-si-cest-le-bon', 'manque-communication-couple'],
  quizKnowledge:    ['comment-savoir-si-cest-le-bon', 'manque-communication-couple'],
  quizTentation:    ['red-flags-homme', 'red-flags-femme', 'choses-pas-accepter-couple', 'les-phases-de-la-rupture-chez-l-homme', 'copain-ne-fait-pas-effort'],
  // Vingt pages jouables n'avaient aucun article rattaché, et onze articles
  // n'étaient donc remontés nulle part : ils ne recevaient de lien que du
  // listing du blog et de leurs voisins. Or ces pages de test sont les plus
  // fortes du site (menu, accueil, carrousels). Les rattachements ci-dessous
  // sont thématiques, jamais de remplissage : un test sans article vraiment
  // proche garde une liste vide.
  testPurete:       ['choses-pas-accepter-couple', 'lexique-relations-2026'],
  testSuisJeAmoureux: ['sentiments-chez-un-homme', 'comment-savoir-si-cest-le-bon', 'dependance-affective'],
  testSecret:       ['sentiments-chez-un-homme', 'comment-savoir-si-cest-le-bon', 'homme-qu-on-ignore', 'il-annule-au-dernier-moment', 'homme-nerveux-devant-une-femme'],
  testCouche:       ['red-flags-homme', 'red-flags-femme', 'choses-pas-accepter-couple'],
  testDistanceAime: ['manque-communication-couple', 'sentiments-chez-un-homme', 'arreter-ou-continuer-relation'],
  testEx:           ['les-phases-de-la-rupture-chez-l-homme', 'rester-ami-avec-son-ex', 'mon-ex-etait-il-le-bon', 'dependance-affective-rupture', 'arreter-ou-continuer-relation', 'homme-qu-on-ignore'],
  testEncoreAmoureuxEx: ['mon-ex-etait-il-le-bon', 'amour-ou-dependance-affective', 'rester-ami-avec-son-ex', 'les-phases-de-la-rupture-chez-l-homme', 'dependance-affective-rupture', 'sortir-de-la-dependance-affective', 'attachement-anxieux'],
  testOublierEx:    ['les-phases-de-la-rupture-chez-l-homme', 'mon-ex-etait-il-le-bon', 'rester-ami-avec-son-ex', 'sortir-de-la-dependance-affective', 'dependance-affective-rupture', 'amour-ou-dependance-affective', 'attachement-anxieux'],
  testExRevenir:    ['se-remettre-ensemble-apres-plusieurs-ruptures', 'les-phases-de-la-rupture-chez-l-homme', 'quitter-quelqu-un-pour-quelqu-un-d-autre', 'dependance-affective-rupture', 'amour-ou-dependance-affective', 'sortir-de-la-dependance-affective', 'attachement-anxieux'],
  testRemettreEx:   ['se-remettre-ensemble-apres-plusieurs-ruptures', 'mon-ex-etait-il-le-bon', 'amour-ou-dependance-affective', 'quitter-quelqu-un-pour-quelqu-un-d-autre', 'red-flags-homme', 'red-flags-femme', 'les-phases-de-la-rupture-chez-l-homme', 'dependance-affective-rupture'],
  testOublieSonEx:  ['rester-ami-avec-son-ex', 'jalousie-maladive', 'relation-toxique-signes', 'red-flags-homme', 'red-flags-femme', 'amour-ou-dependance-affective'],
  testPourquoiQuitte: ['quitter-quelqu-un-pour-quelqu-un-d-autre', 'mon-ex-etait-il-le-bon', 'les-phases-de-la-rupture-chez-l-homme', 'dependance-affective-rupture', 'disputes-couple', 'sortir-de-la-dependance-affective', 'attachement-anxieux'],
  testChargeMentale:['charge-mentale-couple', 'disputes-couple', 'manque-communication-couple'],
  // Les deux tests du doute et de l'emprise : les articles qui parlent des
  // sentiments qui s'effacent et de ce qu'on ne doit pas accepter.
  testAimeEncore:   ['sentiments-chez-un-homme', 'arreter-ou-continuer-relation', 'copain-ne-fait-pas-effort', 'femme-malheureuse-en-couple', 'manque-communication-couple'],
  testEmprise:      ['choses-pas-accepter-couple', 'red-flags-homme', 'red-flags-femme', 'dependance-affective', 'love-bombing'],
  // Le célibat qui dure : la peur de l'engagement, les façons de s'attacher,
  // la dépendance, et de quoi parler quand la rencontre arrive enfin.
  testTrouverAmour: ['peur-de-l-engagement', 'attachement-anxieux', 'attachement-evitant', 'dependance-affective', '36-questions-pour-tomber-amoureux'],
  // Le célibat qu'on ne s'explique pas : la peur de s'engager, les deux
  // façons de s'attacher qui font fuir ou qui fuient, et de quoi parler quand
  // la rencontre arrive.
  testCelibataire:  ['peur-de-l-engagement', 'attachement-evitant', 'attachement-anxieux', 'dependance-affective', '36-questions-pour-tomber-amoureux'],
  testCoupleOuCelibat: ['peur-de-l-engagement', 'dependance-affective', 'attachement-evitant', 'les-phases-de-la-rupture-chez-l-homme'],
  // Compatibilité sexuelle : se parler de ce qu'on aime, la tendresse comme
  // langage, et les questions intimes à se poser.
  testCompatSexuelle: ['questions-intimes-couple', '5-langages-de-l-amour', 'manque-communication-couple', 'questions-pour-mieux-se-connaitre-en-couple'],
  testQuiAime: ['copain-ne-fait-pas-effort', 'amour-ou-dependance-affective', 'questions-pour-mieux-se-connaitre-en-couple', '5-langages-de-l-amour'],
  testEstCeLeBon: ['comment-savoir-si-cest-le-bon', 'arreter-ou-continuer-relation', 'questions-avenir-couple', 'red-flags-homme'],
  testPretRelation: ['dependance-affective', 'les-phases-de-la-rupture-chez-l-homme', 'arreter-ou-continuer-relation', 'comment-savoir-si-cest-le-bon'],
  testDureeCelibat: ['homme-nerveux-devant-une-femme', 'questions-a-poser-a-son-crush', 'sentiments-chez-un-homme', 'lexique-relations-2026'],
  testAmourAmi:     ['questions-a-poser-a-son-crush', 'sentiments-chez-un-homme', 'homme-nerveux-devant-une-femme', 'dependance-affective'],
  quizRencontre:    ['36-questions-pour-tomber-amoureux', 'questions-debut-de-relation', 'questions-a-poser-a-son-crush', 'il-annule-au-dernier-moment', 'homme-nerveux-devant-une-femme'],
  testFinCouple:    ['arreter-ou-continuer-relation', 'les-phases-de-la-rupture-chez-l-homme', 'sauver-son-couple'],
  testAmourAmitie:  ['sentiments-chez-un-homme', 'comment-savoir-si-cest-le-bon'],
  testCrush:        ['questions-a-poser-a-son-crush', 'sentiments-chez-un-homme', 'homme-nerveux-devant-une-femme', '36-questions-pour-tomber-amoureux'],
  testKarmique:     ['dependance-affective', 'love-bombing', 'arreter-ou-continuer-relation'],
  testAmeSoeur:     ['dependance-affective', 'love-bombing', 'arreter-ou-continuer-relation', 'citation-ame-soeur'],
  testDateNaissance: ['compatibilite-amoureuse-lion', 'compatibilite-amoureuse-scorpion', 'compatibilite-amoureuse-taureau'],
  testSignesChinois: ['compatibilite-amoureuse-belier', 'compatibilite-amoureuse-lion', 'compatibilite-amoureuse-scorpion', 'compatibilite-amoureuse-poissons'],
  // « mer ou montagne » : les deux articles des vacances, qui étaient sous le test
  // « où partir en vacances ? », retiré le 9 novembre 2026.
  quizTuPreferes:   ['comment-savoir-si-cest-le-bon', 'activites-couple-ete', 'week-end-en-amoureux-pas-cher', 'disputes-couple-vacances'],
  quizVraiFaux:     ['comment-savoir-si-cest-le-bon', 'manque-communication-couple'],
  quizMost:         ['activites-couple-ete', 'disputes-couple'],
  jeuxCouple:       ['activites-couple-ete', 'disputes-couple', 'sauver-son-couple'],
  jeuPlateau:       ['activites-couple-ete', 'manque-communication-couple'],
  jeuQuiDeNous:     ['comment-savoir-si-cest-le-bon', 'manque-communication-couple'],
  jeuDilemmes:      ['choses-pas-accepter-couple', 'disputes-couple'],
  jeuJamais:        ['questions-intimes-couple', 'questions-pour-mieux-se-connaitre-en-couple'],
  jeuQuiPourrait:   ['questions-pour-mieux-se-connaitre-en-couple', 'questions-couple-telephone-message'],
  jeuQuestionsRapides: ['questions-pour-mieux-se-connaitre-en-couple', 'questions-a-poser-a-son-copain'],
  jeuxParMessage: ['questions-couple-telephone-message', 'activites-couple-a-distance', 'relation-a-distance', 'questions-pour-mieux-se-connaitre-en-couple'],
  jeuMarguerite:  ['homme-nerveux-devant-une-femme', 'questions-a-poser-a-son-crush', '36-questions-pour-tomber-amoureux', 'homme-qu-on-ignore'],
  jeuNouvelAn:    ['rituels-de-couple', 'soiree-en-amoureux-a-la-maison', 'questions-avenir-couple', 'questions-pour-mieux-se-connaitre-en-couple', 'questions-a-poser-a-son-copain'],
  jeuOuiNon:        ['choses-pas-accepter-couple', 'questions-pour-mieux-se-connaitre-en-couple'],
  pourContre:       ['choses-pas-accepter-couple', 'disputes-couple'],
  jeuGages:         ['activites-couple-ete', 'comment-savoir-si-cest-le-bon'],
  jeuPhrases:       ['questions-pour-mieux-se-connaitre-en-couple', 'questions-intimes-couple'],
  // C'est un 10 mais : les défauts qu'on pardonne et ceux qu'on ne pardonne
  // pas, donc les red flags et ce qu'on n'accepte pas.
  jeuDixMais:       ['red-flags-homme', 'red-flags-femme', 'choses-pas-accepter-couple', 'il-annule-au-dernier-moment'],
  // Le jeu de soirée pour couples : ce qu'on se demande entre couples, et
  // les questions qui font parler.
  jeuSoireeCouples: ['questions-pour-mieux-se-connaitre-en-couple', 'questions-couple-telephone-message', 'questions-intimes-couple', 'activites-couple-ete'],
};
// Ajouts sur des entrées déjà existantes : on complète sans réécrire la table,
// pour que la liste d'origine reste lisible telle qu'elle a été pensée. Le
// love bombing décrit exactement le mécanisme que traquent ces trois tests,
// et n'était pourtant rattaché à aucun.
QUIZ_RELATED_ARTICLES.testPervers.push('love-bombing');
QUIZ_RELATED_ARTICLES.testToxic.push('love-bombing');
QUIZ_RELATED_ARTICLES.testJalousie.push('love-bombing');
QUIZ_RELATED_ARTICLES.quizAdo.push('lexique-relations-2026');
QUIZ_RELATED_ARTICLES.testCoupleSain.push('femme-malheureuse-en-couple');
QUIZ_RELATED_ARTICLES.testCouple.push('femme-malheureuse-en-couple');
QUIZ_RELATED_ARTICLES.testDivorce.push('arreter-ou-continuer-relation');
// Le cocon « thérapie de couple » (docs/blog/COCONS.md, décembre 2026) : la
// page pilier en tête des cartes des tests qui parlent de la relation telle
// qu'elle va, et la marche à suivre en cas de crise là où la question de la
// fin se pose. En tête (unshift), parce que quatre cartes seulement
// s'affichent ; une carte vers un article encore programmé est retirée
// jusqu'à sa date, comme partout.
QUIZ_RELATED_ARTICLES.testCouple.unshift('therapie-de-couple');
QUIZ_RELATED_ARTICLES.testCoupleSain.unshift('therapie-de-couple', 'exercices-therapie-de-couple');
QUIZ_RELATED_ARTICLES.testAmourHabitude.unshift('therapie-de-couple');
QUIZ_RELATED_ARTICLES.testDistance.push('therapie-de-couple-en-ligne');
QUIZ_RELATED_ARTICLES.testJeLaimeEncore.unshift('crise-de-couple-que-faire');
QUIZ_RELATED_ARTICLES.testFinCouple = ['crise-de-couple-que-faire', 'therapie-de-couple', 'arreter-ou-continuer-relation', 'sauver-son-couple'];
// Cocon 2 (demande en mariage) : le pilier et le délai avant la demande en tête du test « prêts à se marier »,
// le pilier sur les tests qui précèdent un oui (emménager, est-ce le bon), « il ne veut pas se marier » sur est-ce le bon.
QUIZ_RELATED_ARTICLES.testMariage.unshift('demande-en-mariage', 'au-bout-de-combien-de-temps-demande-en-mariage', 'combien-de-temps-durent-les-fiancailles');
QUIZ_RELATED_ARTICLES.testEmmenager.push('demande-en-mariage');
QUIZ_RELATED_ARTICLES.testEstCeLeBon.splice(1, 0, 'demande-en-mariage', 'il-ne-veut-pas-se-marier');
QUIZ_RELATED_ARTICLES.compteurCouple.splice(1, 0, 'combien-de-temps-durent-les-fiancailles');
// Cocon 3 (raviver la flamme) : le pilier et la routine en tête d'« amour ou habitude », le pilier sur le test de couple et le couple sain,
// les rendez-vous et la soirée à la maison sur les jeux (tu préfères, dilemmes, je n'ai jamais, le hub), les surprises sur les langages de l'amour,
// les rituels sur le compteur, le désir sur la compatibilité sexuelle et le quiz coquin.
QUIZ_RELATED_ARTICLES.testAmourHabitude.unshift('raviver-la-flamme-dans-son-couple', 'routine-dans-le-couple');
QUIZ_RELATED_ARTICLES.testCouple.splice(1, 0, 'raviver-la-flamme-dans-son-couple');
QUIZ_RELATED_ARTICLES.testCoupleSain.splice(2, 0, 'raviver-la-flamme-dans-son-couple');
QUIZ_RELATED_ARTICLES.quizTuPreferes.push('idees-de-rendez-vous-amoureux', 'soiree-en-amoureux-a-la-maison');
QUIZ_RELATED_ARTICLES.jeuDilemmes.push('soiree-en-amoureux-a-la-maison', 'routine-dans-le-couple');
QUIZ_RELATED_ARTICLES.jeuJamais.push('soiree-en-amoureux-a-la-maison');
QUIZ_RELATED_ARTICLES.jeuxCouple.unshift('soiree-en-amoureux-a-la-maison', 'idees-de-rendez-vous-amoureux');
QUIZ_RELATED_ARTICLES.jeuQuiDeNous.push('activites-couple-hiver');
QUIZ_RELATED_ARTICLES.testLangageAmour.unshift('surprise-pour-son-copain-ou-sa-copine', 'rituels-de-couple');
QUIZ_RELATED_ARTICLES.compteurCouple.splice(2, 0, 'rituels-de-couple');
QUIZ_RELATED_ARTICLES.testCompatSexuelle.unshift('pimenter-son-couple');
QUIZ_RELATED_ARTICLES.quizCoquin.unshift('pimenter-son-couple');
// Cocon 4 (l'argent dans le couple) : le pilier en tête du test de couple, du couple sain et d'emménager (où l'argent est
// la première question), le compte commun sur emménager et le mariage, le budget et le partage sur le compteur et la charge
// mentale, les disputes d'argent sur le couple sain et le test de confiance, l'infidélité financière sur la confiance et
// l'infidélité, l'écart de salaire sur l'emprise (le contrôle de l'argent), les disputes sur « quel type de couple ».
QUIZ_RELATED_ARTICLES.testCouple.splice(2, 0, 'argent-et-couple');
QUIZ_RELATED_ARTICLES.testCoupleSain.splice(3, 0, 'argent-et-couple', 'disputes-d-argent-dans-le-couple');
QUIZ_RELATED_ARTICLES.testEmmenager.unshift('argent-et-couple', 'compte-commun-ou-compte-separe', 'partage-des-depenses-en-couple');
QUIZ_RELATED_ARTICLES.testMariage.push('compte-commun-ou-compte-separe');
QUIZ_RELATED_ARTICLES.compteurCouple.push('budget-couple');
QUIZ_RELATED_ARTICLES.testChargeMentale.push('partage-des-depenses-en-couple', 'budget-couple');
QUIZ_RELATED_ARTICLES.testConfiance.unshift('infidelite-financiere', 'disputes-d-argent-dans-le-couple');
QUIZ_RELATED_ARTICLES.testInfidelite.push('infidelite-financiere');
QUIZ_RELATED_ARTICLES.testEmprise.push('mon-conjoint-gagne-plus-que-moi');
QUIZ_RELATED_ARTICLES.quizTypeCouple.push('disputes-d-argent-dans-le-couple', 'compte-commun-ou-compte-separe');
QUIZ_RELATED_ARTICLES.testParentalite.push('budget-couple');
// Cocon 5 (la relation à distance) : le pilier et les conseils en tête des deux tests à distance, les activités et les
// cadeaux sur le test à distance et les jeux (le hub, qui de nous deux, je n'ai jamais), la jalousie sur les tests de
// jalousie et de confiance, les retrouvailles sur emménager, la fin sur « est-ce la fin », le temps sur le compteur.
QUIZ_RELATED_ARTICLES.testDistance.unshift('relation-a-distance', 'relation-a-distance-conseils', 'activites-couple-a-distance', 'cadeau-relation-a-distance');
QUIZ_RELATED_ARTICLES.testDistanceAime.unshift('relation-a-distance-qui-s-essouffle', 'relation-a-distance', 'jalousie-et-confiance-a-distance', 'mettre-fin-a-une-relation-a-distance');
QUIZ_RELATED_ARTICLES.testJalousie.push('jalousie-et-confiance-a-distance');
QUIZ_RELATED_ARTICLES.testConfiance.push('jalousie-et-confiance-a-distance');
QUIZ_RELATED_ARTICLES.testEmmenager.push('retrouvailles-relation-a-distance');
QUIZ_RELATED_ARTICLES.testFinCouple.push('mettre-fin-a-une-relation-a-distance');
QUIZ_RELATED_ARTICLES.jeuxCouple.push('activites-couple-a-distance');
QUIZ_RELATED_ARTICLES.jeuQuiDeNous.push('activites-couple-a-distance');
QUIZ_RELATED_ARTICLES.jeuJamais.push('activites-couple-a-distance');
QUIZ_RELATED_ARTICLES.compteurCouple.push('relation-a-distance-combien-de-temps');
// Cocon 6 : les signes astrologiques en amour (le pilier en tête des trois outils astrologiques, chaque classement sur son test).
QUIZ_RELATED_ARTICLES.testAstroPrenoms.unshift('signes-astrologiques-en-amour', 'signes-astrologiques-incompatibles-en-amour');
QUIZ_RELATED_ARTICLES.testDateNaissance.unshift('signes-astrologiques-en-amour', 'ascendant-astrologique-en-amour');
QUIZ_RELATED_ARTICLES.testSignesChinois.unshift('signes-astrologiques-en-amour');
QUIZ_RELATED_ARTICLES.calculatriceAmour.push('signes-astrologiques-en-amour');
QUIZ_RELATED_ARTICLES.testCompatibilite.push('signes-astrologiques-incompatibles-en-amour');
QUIZ_RELATED_ARTICLES.testJalousie.push('signe-astrologique-le-plus-jaloux');
QUIZ_RELATED_ARTICLES.testConfiance.push('signe-astrologique-le-plus-fidele');
QUIZ_RELATED_ARTICLES.testInfidelite.push('signe-astrologique-le-plus-infidele');
QUIZ_RELATED_ARTICLES.testEmprise.push('signe-astrologique-le-plus-possessif');
QUIZ_RELATED_ARTICLES.testLangageAmour.push('signe-astrologique-le-plus-romantique');
QUIZ_RELATED_ARTICLES.testCompatSexuelle.push('signe-astrologique-le-plus-passionne');
QUIZ_RELATED_ARTICLES.quizCoquin.push('signe-astrologique-le-plus-passionne');
// La série « En chiffres » (13 novembre 2026) : chaque article en tête des cartes des jeux dont il lit les votes
// et des pages dont il parle. Un article programmé n'a sa carte qu'à la reconstruction qui suit sa date.
const enTete = (cle, ...articles) => { (QUIZ_RELATED_ARTICLES[cle] = QUIZ_RELATED_ARTICLES[cle] || []).unshift(...articles); };
enTete('jeuOuiNon', 'lire-les-messages-de-son-partenaire', 'supprimer-les-photos-de-son-ex', 'chien-dans-le-lit-couple', 'se-coucher-faches');
enTete('pourContre', 'lire-les-messages-de-son-partenaire', 'meilleur-ami-du-sexe-oppose-en-couple', 'faire-chambre-a-part-en-couple', 'compte-commun-couple-votes', 'noel-a-deux-ou-en-famille');
// Les articles espagnols (5 décembre 2026) : une carte n'existe que dans la langue de l'article
// (carteArticle), ils passent donc en tête des cartes espagnoles sans rien changer aux autres langues.
enTete('jeuOuiNon', 'pasar-la-navidad-en-pareja', 'borrar-las-fotos-de-tu-ex', 'leer-los-mensajes-de-tu-pareja');
enTete('pourContre', 'pasar-la-navidad-en-pareja', 'leer-los-mensajes-de-tu-pareja', 'borrar-las-fotos-de-tu-ex');
enTete('testJalousie', 'leer-los-mensajes-de-tu-pareja');
enTete('testConfiance', 'leer-los-mensajes-de-tu-pareja');
enTete('testOublieSonEx', 'borrar-las-fotos-de-tu-ex');
enTete('quizDuoNoel', 'pasar-la-navidad-en-pareja');
enTete('quizListeNoel', 'pasar-la-navidad-en-pareja');
enTete('jeuNouvelAn', 'pasar-la-navidad-en-pareja');
enTete('jeuDilemmes', 'chien-dans-le-lit-couple');
enTete('testJalousie', 'lire-les-messages-de-son-partenaire', 'meilleur-ami-du-sexe-oppose-en-couple');
enTete('testConfiance', 'lire-les-messages-de-son-partenaire', 'meilleur-ami-du-sexe-oppose-en-couple');
enTete('testOublieSonEx', 'supprimer-les-photos-de-son-ex');
enTete('testAmourAmitie', 'meilleur-ami-du-sexe-oppose-en-couple');
enTete('testEmmenager', 'faire-chambre-a-part-en-couple', 'compte-commun-couple-votes');
enTete('quizTypeCouple', 'faire-chambre-a-part-en-couple');
enTete('quizPorteCulotte', 'compte-commun-couple-votes');
enTete('quizChienNous', 'chien-dans-le-lit-couple');
enTete('quizListeNoel', 'noel-a-deux-ou-en-famille');
enTete('quizDuoNoel', 'noel-a-deux-ou-en-famille');
enTete('jeuNouvelAn', 'noel-a-deux-ou-en-famille');
enTete('testCoupleSain', 'se-coucher-faches');

