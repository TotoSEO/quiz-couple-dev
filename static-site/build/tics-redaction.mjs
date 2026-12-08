// Compte les tics d'écriture d'une page, des textes d'un moteur ou d'un article.
//
// D'abord (11 novembre 2026, Thomas : « Tu nous fous des virgules partout,
// les ", tous les deux" partout ça dégage ») : virgules à la chaîne, « tous les
// deux » et ses équivalents, deux-points de style, points d'exclamation. Puis,
// depuis le 4 décembre 2026, les règles que Thomas a écrites pour son autre site
// (Le Guide Masculin) et l'étude de style journalistique faite pour lui :
// connecteurs robots, emphase vide et mots de publicité, participes collés en fin
// de phrase, tirets longs (signaux durs), et, à relire, les phrases d'annonce en
// tête de paragraphe, trois phrases de suite qui commencent par le même mot,
// quatre paragraphes de longueur voisine, les adjectifs de jugement, les « car »
// et l'absence de phrase courte. Règles : sections 5, 10 et 13 à 23 de
// docs/consignes-redaction-contenus.txt.
//
//   cd static-site
//   node build/tics-redaction.mjs ../fr/quiz-chien-nous.json            la page
//   node build/tics-redaction.mjs ../fr/gd.json:chienNous               les textes du moteur
//   node build/tics-redaction.mjs ../data/blog/fr/red-flags-homme.ts    un article
//   node build/tics-redaction.mjs ../fr/quiz-chien-nous.json --detail   chaque phrase signalée
//
// La langue est lue dans le chemin. Sort avec le code 1 si un fichier est signalé
// « À REVOIR » (virgules, tics, « ! » ou un signal dur).
import fs from 'fs';

const TICS = {
  fr: ['tous les deux', 'toutes les deux', 'vous deux', 'nous deux'],
  en: ['the two of you', 'both of you', 'you both', 'you two', 'the two of us'],
  es: ['los dos', 'las dos', 'vosotros dos', 'ustedes dos', 'nosotros dos'],
  // « zu zweit » et « met z'n tweeën » n'y sont pas : c'est « à deux », le nom du mode
  de: ['euch beiden', 'euch beide', 'ihr beiden', 'ihr beide', 'uns beiden', 'uns beide', 'wir beiden', 'wir beide', 'alle beide'],
  it: ['tutti e due', 'tutte e due', 'voi due', 'noi due', 'entrambi'],
  nl: ['jullie allebei', 'jullie beiden', 'jullie twee', 'ons allebei', 'ons beiden', 'wij allebei', 'we allebei'],
  // « ふたりで » n'y est pas : c'est « à deux », le nom du mode
  ja: ['ふたりとも', '二人とも', 'お二人とも', 'おふたりとも', 'あなたたちふたり', 'あなたたち二人'],
};
// Le japonais n'écrit pas d'espace entre les mots : un « mot » y vaut deux
// caractères (la longueur moyenne d'un mot japonais écrit), les tournures se
// cherchent sans bornes de mot, et les phrases finissent par 「。」「！」「？」.
const SANS_ESPACES = ['ja'];
// Un mot par virgule en dessous de ce seuil : le texte enchaîne les incises.
// L'allemand met une virgule devant chaque subordonnée et chaque groupe infinitif :
// ses pages de référence (« Würdest du eher », le Partnertest) sont à une pour 10 mots.
// Le japonais place un 「、」 tous les quinze à vingt-cinq caractères : sous un
// pour douze (six « mots »), la phrase est hachée.
const MOTS_PAR_VIRGULE = { fr: 18, en: 18, es: 18, it: 18, nl: 18, de: 11, ja: 6 };
// Au plus tant de tics par fichier (un nom de jeu comme « Qui de nous deux » en est un).
const TICS_MAX = 2;
const EXCLAMATIONS_MAX = 4;

// Les connecteurs robots (section 16) : on enchaîne sans eux, ou avec « et »,
// « mais », « sauf que ». Une entrée qui commence par « ^ » ne compte qu'en tête
// de phrase.
const ROBOTS = {
  fr: ['en outre', 'par ailleurs', 'de surcroît', 'il convient de', 'il est important de noter', 'il est important de souligner',
    'il est essentiel de noter', 'il est à noter', 'notons que', 'force est de constater', 'dans cette optique', 'à cet égard',
    'en définitive', 'il va sans dire', 'cela étant dit', 'dans un monde où', "à l'heure où", 'de nos jours', '^de plus,', '^ainsi,', 'en somme'],
  en: ['moreover', 'furthermore', 'additionally', 'it is important to note', "it's important to note", 'it is worth noting',
    "it's worth noting", 'it is essential to', 'needless to say', 'that being said', "in today's world", "in today's fast",
    'in a world where', 'in conclusion', '^ultimately,', '^notably,', '^in addition,'],
  es: ['asimismo', 'cabe destacar', 'cabe señalar', 'cabe mencionar', 'es importante destacar', 'es importante señalar',
    'es importante tener en cuenta', 'es fundamental tener en cuenta', 'en este sentido', 'en definitiva', 'sin lugar a dudas',
    'en un mundo donde', 'en un mundo en el que', 'hoy en día', 'en la actualidad', 'en conclusión'],
  de: ['darüber hinaus', 'des weiteren', 'es ist wichtig zu beachten', 'es ist wichtig zu betonen', 'es sei darauf hingewiesen',
    'nicht zuletzt', 'letztendlich', 'in der heutigen zeit', 'in einer welt, in der', 'zusammenfassend lässt sich', 'abschließend lässt sich',
    'im folgenden'],
  it: ['^inoltre,', 'pertanto', 'è importante notare', 'è importante sottolineare', 'è importante ricordare', 'va sottolineato',
    'va notato', 'in questo contesto', 'in definitiva', "al giorno d'oggi", 'in un mondo in cui', 'in conclusione', 'in sintesi',
    "non c'è dubbio"],
  nl: ['het is belangrijk om op te merken', 'het is belangrijk te benadrukken', 'het is vermeldenswaard', 'in de huidige tijd',
    'in een wereld waarin', 'al met al', 'concluderend', 'tevens', 'derhalve'],
  // Les tournures des textes japonais écrits à la chaîne : la question finale
  // des blogs (« いかがでしたか »), l'annonce de l'article, la conclusion
  // obligée, et « 〜ことが大切です » à chaque paragraphe.
  ja: ['いかがでしたか', 'と言えるでしょう', 'ではないでしょうか', '本記事では', 'この記事では', '結論から言うと', '結論から言えば',
    'について解説します', 'を解説します', '重要なのは', '注目すべきは', 'ことが重要です', 'ことが大切です', 'ことが不可欠です',
    '言うまでもなく', '現代社会において', '今日の社会において', 'まとめると', '総じて'],
};
// L'emphase vide et les mots de publicité de nos pages de février (section 16).
const CREUX = {
  fr: ['élément clé', 'éléments clés', 'rôle crucial', 'rôle essentiel', 'rôle clé', 'joue un rôle', "s'inscrit dans", "s'inscrivent dans",
    'témoigne de', 'témoignent de', 'au cœur de', 'incontournable', 'indispensable', "n'hésitez pas", "n'hésite pas", 'plongez dans',
    'plonge dans', 'optimiser', 'sublimer', 'écosystème', 'véritable', 'véritables', 'renforcer votre complicité', 'renforcer la complicité',
    'renforcez votre complicité', 'complicité unique', 'expérience ludique', 'de manière ludique', 'de façon ludique', 'enrichissant',
    'enrichissante', 'enrichissantes', 'enrichissants', 'souvenirs inoubliables', 'sous un nouveau jour', '100 % gratuit', '100% gratuit',
    'aucune publicité', 'unique en son genre', 'à la croisée', 'un savant mélange', 'idéal pour', 'idéale pour', 'parfait pour', 'parfaite pour'],
  en: ['crucial role', 'key element', 'vital role', 'plays a key role', 'testament to', 'delve', 'dive into', 'unlock', 'unleash',
    'elevate', 'game-changer', 'game changer', 'seamless', 'tapestry', 'foster', 'strengthen your bond', 'deepen your connection',
    'meaningful conversations', 'unforgettable memories', 'fun and engaging', "don't hesitate", 'the perfect way', 'ideal for',
    'perfect for', '100% free', 'no ads'],
  es: ['papel crucial', 'papel fundamental', 'elemento clave', 'fortalecer el vínculo', 'fortalecer vuestro vínculo',
    'fortalecer la complicidad', 'una experiencia única', 'experiencia enriquecedora', 'enriquecedor', 'enriquecedora',
    'de manera divertida', 'de forma divertida', 'momentos inolvidables', 'recuerdos inolvidables', 'sumérgete', 'no dudes en',
    'ideal para', 'perfecto para', 'perfecta para', '100 % gratis', '100% gratis', 'sin publicidad'],
  de: ['entscheidende rolle', 'schlüsselelement', 'bereichernd', 'bereichernde', 'bindung stärken', 'bindung zu stärken',
    'unvergessliche erinnerungen', 'unvergessliche momente', 'tauche ein', 'taucht ein', 'zögere nicht', 'zögert nicht',
    'ideal für', 'perfekt für', '100 % kostenlos', '100% kostenlos', 'ohne werbung'],
  it: ['ruolo cruciale', 'ruolo fondamentale', 'elemento chiave', 'rafforzare il legame', 'rafforzare la complicità',
    'rafforzare il vostro legame', 'arricchente', "un'esperienza unica", 'in modo divertente', 'ricordi indimenticabili',
    'momenti indimenticabili', 'immergiti', 'non esitare', 'non esitate', 'ideale per', 'perfetto per', 'perfetta per',
    '100% gratuito', '100 % gratuito', 'senza pubblicità'],
  nl: ['cruciale rol', 'sleutelrol', 'sleutelelement', 'de band versterken', 'jullie band versterken', 'band te versterken',
    'verrijkend', 'verrijkende', 'onvergetelijke herinneringen', 'onvergetelijke momenten', 'duik in', 'aarzel niet',
    'ideaal voor', 'perfect voor', '100% gratis', '100 % gratis', 'zonder reclame'],
  ja: ['重要な役割', '鍵となる', '絆を深める', '絆が深まる', '絆を強める', '忘れられない思い出', 'かけがえのない時間', '素敵な時間を',
    '最高の時間', '徹底解説', '完全ガイド', '必見', '圧倒的', '唯一無二', 'ぜひ試して', 'お気軽に', '完全無料', '広告なし',
    'にぴったり', 'に最適'],
};
// L'analyse collée en participe présent, après une virgule (section 16).
const PARTICIPES = {
  fr: /,\s+(?:permettant|offrant|soulignant|garantissant|favorisant|renforçant|créant|apportant|témoignant|reflétant|mettant en lumière|mettant en avant|contribuant)(?![\p{L}])/giu,
  en: /,\s+(?:allowing|offering|highlighting|ensuring|fostering|creating|underscoring|reflecting|making it|helping you)(?![\p{L}])/giu,
  es: /,\s+(?:permitiendo|ofreciendo|destacando|garantizando|fomentando|creando|reforzando|aportando|reflejando)(?![\p{L}])/giu,
  it: /,\s+(?:permettendo|offrendo|sottolineando|garantendo|favorendo|creando|rafforzando|aggiungendo|rendendo)(?![\p{L}])/giu,
  de: null,
  nl: null,
  ja: null,
};
// Les adjectifs de jugement : une fois par page au plus, et la phrase dit pourquoi.
const JUGEMENTS = {
  fr: /(?<![\p{L}])(?:incroyables?|géniale?s?|géniaux|parfaite?s?|idéale?s?|idéaux|inoubliables?|exceptionnelle?s?|extraordinaires?|magiques?|fascinante?s?|ultimes?)(?![\p{L}])/giu,
  en: /(?<![\p{L}])(?:amazing|incredible|perfect|ideal|unforgettable|exceptional|extraordinary|magical|fascinating|ultimate|awesome)(?![\p{L}])/giu,
  es: /(?<![\p{L}])(?:increíbles?|perfect[oa]s?|ideal(?:es)?|inolvidables?|excepcional(?:es)?|extraordinari[oa]s?|mágic[oa]s?|fascinantes?|genial(?:es)?)(?![\p{L}])/giu,
  de: /(?<![\p{L}])(?:unglaublich\p{L}*|perfekt\p{L}*|ideal\p{L}*|unvergesslich\p{L}*|außergewöhnlich\p{L}*|magisch\p{L}*|faszinierend\p{L}*|genial\p{L}*|großartig\p{L}*)(?![\p{L}])/giu,
  it: /(?<![\p{L}])(?:incredibil[ei]|perfett[oaie]|ideal[ei]|indimenticabil[ei]|eccezional[ei]|straordinari[oaie]|magic[oa]|magich[ei]|affascinant[ei]|fantastic[oa]|fantastich[ei])(?![\p{L}])/giu,
  nl: /(?<![\p{L}])(?:ongelooflijk\p{L}*|perfect\p{L}*|ideaal|ideale|onvergetelijk\p{L}*|uitzonderlijk\p{L}*|magisch\p{L}*|fascinerend\p{L}*|geweldig\p{L}*|fantastisch\p{L}*)(?![\p{L}])/giu,
  // « 究極の選択 » est le nom du jeu « tu préfères », « 理想の相手 » une requête : ni l'un ni l'autre n'y sont.
  ja: /(?:最高の|最高に|完璧な|完璧に|理想的な|素晴らしい|すばらしい|魅力的な|驚くべき|最強の|奇跡の|感動的な)/gu,
};
// « Car » s'écrit, « parce que » se dit ; ailleurs, les connecteurs de dissertation.
const CAR = {
  fr: /(?<![\p{L}])car(?![\p{L}])/giu,
  en: /(?<![\p{L}])(?:therefore|thus|hence)(?![\p{L}])/giu,
  es: /(?<![\p{L}])(?:por lo tanto|por ende|por consiguiente)(?![\p{L}])/giu,
  de: /(?<![\p{L}])(?:somit|folglich|demnach)(?![\p{L}])/giu,
  it: /(?<![\p{L}])(?:perciò|di conseguenza)(?![\p{L}])/giu,
  nl: /(?<![\p{L}])(?:dientengevolge|aldus|bijgevolg)(?![\p{L}])/giu,
  // en tête de phrase seulement : « 〜にしたがって » (« selon ») n'est pas un connecteur
  ja: /(?:^|[。！？]\s*)(?:したがって|ゆえに|よって)、/gu,
};
const CAR_MAX = 2;
const JUGEMENTS_MAX = 2;

const echappe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
function motifListe(liste, sansEspaces) {
  const debut = liste.filter((x) => x.startsWith('^')).map((x) => echappe(x.slice(1)));
  const partout = liste.filter((x) => !x.startsWith('^')).map(echappe);
  const morceaux = [];
  if (partout.length) morceaux.push(sansEspaces ? `(?:${partout.join('|')})` : `(?<![\\p{L}])(?:${partout.join('|')})(?![\\p{L}])`);
  if (debut.length) morceaux.push(sansEspaces ? `(?:^|[。！？]\\s*)(?:${debut.join('|')})` : `(?:^|[.!?…]\\s+)(?:${debut.join('|')})`);
  return new RegExp(morceaux.join('|'), 'giu');
}

function* textes(d, chemin = '') {
  if (typeof d === 'string') yield [chemin, d];
  else if (Array.isArray(d)) for (let i = 0; i < d.length; i++) yield* textes(d[i], `${chemin}[${i}]`);
  else if (d && typeof d === 'object') for (const k of Object.keys(d)) yield* textes(d[k], chemin ? `${chemin}.${k}` : k);
}
const nu = (s) => s.replace(/<[^>]+>/g, ' ').replace(/&nbsp;|&#160;/g, ' ').replace(/&amp;/g, '&').replace(/[  ]/g, ' ').replace(/[ \t]+/g, ' ').trim();
// Réglées pour la langue du fichier (lue plus bas, une fois par fichier).
let japonais = false;
const JA_CAR = /[\u3040-\u30ff\u3400-\u9fff\uf900-\ufaff\uff10-\uff19\uff21-\uff5a]/gu;
const compteMots = (t) => (japonais
  ? Math.round(((t.match(JA_CAR) || []).length + ((t.replace(JA_CAR, ' ').match(/[\p{L}\p{N}]+/gu) || []).length) * 2) / 2)
  : (t.match(/[\p{L}\p{N}]+/gu) || []).length);
const phrasesDe = (t) => (japonais
  ? (t.match(/[^。！？!?]+(?:[。！？!?]+[」』]?|$)/g) || [])
  : (t.match(/[^.!?…]+(?:[.!?…]+["»”]?|$)/g) || [])).map((x) => x.trim()).filter((x) => compteMots(x) > 0);
// En japonais, les deux premiers caractères tiennent lieu de premier mot (« この », « また »).
const premierMot = (p) => (japonais
  ? p.replace(/^[\s「『（(]+/u, '').slice(0, 2)
  : ((p.replace(/^[\s«"“„'(¿¡-]+/u, '').match(/^[\p{L}\p{N}']+/u) || [''])[0]).toLowerCase());

// Les paragraphes d'un texte : les <p>, <li> ou <blockquote> d'un HTML, sinon le texte entier.
function paragraphesDe(brut) {
  if (/<(p|li|blockquote|h[1-6])[\s>]/i.test(brut)) {
    const out = [];
    for (const m of brut.matchAll(/<(p|li|blockquote)(?:\s[^>]*)?>([\s\S]*?)<\/\1>/gi)) out.push(nu(m[2]));
    return out.filter(Boolean);
  }
  return [nu(brut)];
}

// Un article .ts : l'objet littéral de « const article = {...}; », comme parseArticleTs (generate.js).
function lireArticle(fichier) {
  const content = fs.readFileSync(fichier, 'utf8');
  const m = content.match(/const article[^=]*=\s*(\{[\s\S]*\});\s*$/m);
  if (!m) throw new Error(`article illisible : ${fichier}`);
  const objStr = m[1].replace(/AUTHORS\['[a-z-]+'\]/g, '{}').replace(/as const/g, '');
  return new Function('return (' + objStr + ')')();
}

const IGNORER = /(_axes|_pts|_poids|\.alt|\.id|icone|emoji|\.href|\.url|image|Image|jsonLd|slug|publishedAt|modifiedAt|author|featured)/;
const TITRES = /(title|Title|titre|Titre|\.q$|Q$|label|Label|badge|button|Button|cta|jumpBtn|metaTitle|nav\.|kicker)/;

const args = process.argv.slice(2);
const detail = args.includes('--detail');
const cibles = args.filter((a) => !a.startsWith('--'));
if (!cibles.length) {
  console.error('usage : node build/tics-redaction.mjs <fichier.json[:bloc] | article.ts> ... [--detail]');
  process.exit(2);
}
let signales = 0;
for (const cible of cibles) {
  const [fichier, bloc] = cible.split(':');
  const lang = (fichier.match(/(?:^|\/)(fr|en|es|de|it|nl|ja)\//) || [])[1] || 'fr';
  japonais = SANS_ESPACES.includes(lang);
  let d = fichier.endsWith('.ts') ? lireArticle(fichier) : JSON.parse(fs.readFileSync(fichier, 'utf8'));
  if (bloc) d = d[bloc];
  if (!d) { console.error(`bloc absent : ${cible}`); process.exit(2); }
  const reRobot = motifListe(ROBOTS[lang], japonais);
  const reCreux = motifListe(CREUX[lang], japonais);
  const reTic = japonais ? new RegExp(`(${TICS[lang].join('|')})`, 'u') : new RegExp(`(?<![\\p{L}])(${TICS[lang].join('|')})(?![\\p{L}])`, 'iu');
  let mots = 0, virgules = 0, exclamations = 0, style = 0, tics = 0;
  const n = { ROBOT: 0, CREUX: 0, PARTICIPE: 0, TIRET: 0, ANNONCE: 0, REPRISE: 0, LONGUEURS: 0, JUGEMENT: 0, CAR: 0 };
  let phraseCourte = false, motsLongs = 0;
  const longueurs = [];
  const lignes = [];
  for (const [chemin, brut] of textes(d)) {
    // ni les barèmes, ni les textes alternatifs, ni les réponses courtes d'un quiz
    if (IGNORER.test(chemin)) continue;
    const t = nu(brut);
    mots += compteMots(t);
    virgules += (t.match(japonais ? /[,、]/g : /,/g) || []).length;
    exclamations += (t.match(japonais ? /[!！]/g : /!/g) || []).length;
    for (const m of t.matchAll(/[^.!?]*: \p{Ll}[^.!?]*/gu)) {
      // une énumération après « : » est une vraie liste, pas un effet
      if ((m[0].split(':')[1].match(/,/g) || []).length >= 2) continue;
      style++;
      lignes.push(`   DEUX-POINTS ${chemin} → ${m[0].trim().slice(0, 150)}`);
    }
    // chaque phrase qui porte un tic compte une fois, quel que soit le nombre de formes qui s'y trouvent
    for (const m of t.matchAll(japonais ? /[^。！？!?]+[。！？!?]*/g : /[^.!?]+[.!?]*/g)) {
      if (!reTic.test(m[0])) continue;
      // « Qui de nous deux », « qui de vous deux » : le nom d'un jeu et une vraie question, dans chaque langue
      if (/qui de (nous|vous) deux|wer von (uns|euch) beiden|chi di (noi|voi) due|qui[eé]n de (los|las|nosotros|vosotros) dos|wie van (ons|jullie) (twee|beiden)|which of (you|us) two/i.test(m[0])) continue;
      // le libellé d'une réponse (« autant l'un que l'autre ») dans chaque langue
      if (/los dos por igual|tutti e due allo stesso modo|beide gleich oft|allebei even vaak/i.test(m[0])) continue;
      tics++;
      lignes.push(`   TIC ${chemin} → ${m[0].trim().slice(0, 150)}`);
    }
    for (const m of t.matchAll(japonais ? /[^。！？「」]*、[^。！？「」]*、[^。！？「」]*、[^。！？「」]*/g : /[^.!?«»“”„"]*,[^.!?«»“”„"]*,[^.!?«»“”„"]*,[^.!?«»“”„"]*/g)) {
      lignes.push(`   3 VIRGULES ${chemin} → ${m[0].trim().slice(0, 150)}`);
    }
    // Les signaux du 4 décembre 2026
    for (const [cle, re] of [['ROBOT', reRobot], ['CREUX', reCreux], ['PARTICIPE', PARTICIPES[lang]]]) {
      if (!re) continue;
      for (const m of t.matchAll(re)) {
        n[cle]++;
        const i = m.index;
        lignes.push(`   ${cle} ${chemin} → …${t.slice(Math.max(0, i - 60), i + m[0].length + 60).trim()}…`);
      }
    }
    for (const m of t.matchAll(/—|\s–\s/g)) {
      n.TIRET++;
      lignes.push(`   TIRET ${chemin} → …${t.slice(Math.max(0, m.index - 60), m.index + 60).trim()}…`);
    }
    for (const m of t.matchAll(JUGEMENTS[lang])) {
      n.JUGEMENT++;
      lignes.push(`   JUGEMENT ${chemin} → ${m[0]}`);
    }
    for (const m of t.matchAll(CAR[lang])) {
      n.CAR++;
      lignes.push(`   CAR ${chemin} → …${t.slice(Math.max(0, m.index - 50), m.index + 50).trim()}…`);
    }
    if (TITRES.test(chemin)) continue;
    // paragraphe par paragraphe : annonce, reprise, longueurs, phrase courte
    for (const p of paragraphesDe(brut)) {
      const nb = compteMots(p);
      if (nb < 8) continue;
      const ph = phrasesDe(p);
      if (nb >= 25) {
        longueurs.push([chemin, nb]);
        motsLongs += nb;
        if (ph.some((x) => compteMots(x) <= 6 && (japonais ? /[。！？!?][」』]?$/ : /[.!?…]["»”]?$/).test(x))) phraseCourte = true;
      }
      // une réponse de FAQ qui commence par « Oui. » ou par le chiffre répond d'abord : c'est voulu
      const reponse = /faq|\.a$|\dA$|quickSummary/i.test(chemin);
      if (!reponse && ph.length >= 2 && compteMots(ph[0]) <= 7 && (japonais ? /[^。]。$/ : /[^.…]\.$/).test(ph[0]) && !/[:\d：０-９]|\bvs\.$/.test(ph[0])) {
        n.ANNONCE++;
        lignes.push(`   ANNONCE ? ${chemin} → ${ph[0]}`);
      }
      for (let i = 2; i < ph.length; i++) {
        const a = premierMot(ph[i - 2]), b = premierMot(ph[i - 1]), c = premierMot(ph[i]);
        if (a && a === b && b === c) {
          n.REPRISE++;
          lignes.push(`   REPRISE ${chemin} → « ${a} » x3 : ${ph[i].slice(0, 90)}`);
        }
      }
    }
  }
  for (let i = 3; i < longueurs.length; i++) {
    const w = longueurs.slice(i - 3, i + 1).map((x) => x[1]);
    if (Math.max(...w) / Math.min(...w) <= 1.2) {
      n.LONGUEURS++;
      lignes.push(`   LONGUEURS ${longueurs[i - 3][0]} → ${longueurs[i][0]} : ${w.join(', ')} mots`);
      i += 3;
    }
  }
  const ratio = mots / Math.max(virgules, 1);
  const defauts = [];
  if (ratio < MOTS_PAR_VIRGULE[lang]) defauts.push('VIRGULES');
  if (tics > TICS_MAX) defauts.push('TICS');
  if (!bloc && exclamations > EXCLAMATIONS_MAX) defauts.push('EXCLAMATIONS');
  for (const cle of ['ROBOT', 'CREUX', 'PARTICIPE', 'TIRET']) if (n[cle]) defauts.push(cle);
  const relire = [];
  for (const cle of ['ANNONCE', 'REPRISE', 'LONGUEURS']) if (n[cle]) relire.push(`${cle} ${n[cle]}`);
  if (n.JUGEMENT > JUGEMENTS_MAX) relire.push(`JUGEMENT ${n.JUGEMENT}`);
  if (n.CAR > CAR_MAX) relire.push(`CAR ${n.CAR}`);
  if (motsLongs >= 400 && !phraseCourte) relire.push('PAS DE PHRASE COURTE');
  if (defauts.length) signales++;
  console.log(`${defauts.length ? 'À REVOIR' : 'ok      '} ${cible} : ${mots} mots, une virgule pour ${ratio.toFixed(1)} mots, ${tics} tic(s), ${style} deux-points de style, ${exclamations} « ! »${defauts.length ? ' [' + defauts.join(', ') + ']' : ''}${relire.length ? ' ; à relire : ' + relire.join(', ') : ''}`);
  if (detail) for (const l of lignes) console.log(l);
}
process.exit(signales ? 1 : 0);
