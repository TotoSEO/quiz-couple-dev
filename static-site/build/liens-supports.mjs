// Les phrases qui n'existent que pour porter un lien interne (29 novembre
// 2026, Thomas, pour la 18e fois : « Si vous vous demandez s'il est temps de
// vous faire aider à deux, un autre test pose la question franchement. On
// avait dit que ces liens là étaient INTERDITS !!! »).
//
// Un lien interne se pose sur des mots qui sont déjà dans le texte et qui
// disent le sujet de la page visée. Une phrase écrite pour annoncer une autre
// page (« un autre test pose la question », « il existe un test qui... », « le
// site propose... », « pour aller plus loin... », « l'article sur... ») est
// interdite, comme une ancre qui nomme la page (« le test pour savoir si... »,
// « l'évaluation de couple, chacun sur son téléphone »). Règles : CLAUDE.md,
// « Maillage interne : les règles », et docs/consignes-redaction-contenus.txt.
//
//   node build/liens-supports.mjs                  tout le site (pages et articles, six langues)
//   node build/liens-supports.mjs <fichier> [...]  ces fichiers seulement ({lang}/*.json, data/blog/{lang}/*.ts)
// Sort en erreur (code 1) dès qu'une phrase est trouvée. Les cartes « Lire
// aussi » (blog-read-also) et les boutons d'appel (blog-cta-btn) ne sont pas
// du texte : ils ne sont pas lus.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const RACINE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const LANGUES = ['fr', 'en', 'es', 'de', 'it', 'nl', 'ja'];

// Les tournures qui annoncent une autre page : il suffit qu'elles soient dans
// la phrase du lien.
export const PHRASE = [
  // français
  /\bun autre (test|quiz|jeu|article)\b/i, /\bune autre question\b/i, /\bil y en a un autre\b/i,
  /\bon a (un|une) (test|quiz|jeu|liste|article)\b/i, /\ble site (a|propose)\b/i, /\bl'article sur\b/i, /\ble dossier sur\b/i,
  /\bnotre (test|quiz|article|jeu|guide)\b/i, /\bce test-là(?![A-Za-z0-9_À-ÿ])/i, /\bmieux vaut un test\b/i,
  // « [la demande faite par une femme] a son article », « la question du cadeau
  // [...] a son article » (la demande en mariage, 30 novembre 2026), dans les six langues
  /\b(a|ont) (aussi )?(son|sa|leur) (propre )?(article|page|test)\b/i, /\bhas (its|their) own (article|page)\b/i,
  /\btienen? (también )?su (propio )?(artículo|página)\b/i, /\b(hat|haben) (auch )?(seinen|ihren) eigenen (Artikel|Test)\b/i, /\bhat (auch )?(seine|ihre) eigene Seite\b/i,
  /\b(ha|hanno) (anche )?(il suo|la sua|il loro) (articolo|pagina)\b/i, /\bheeft (ook )?(zijn|haar) eigen (artikel|pagina)\b/i,
  /\b(un|le|ce) (test|quiz|jeu) (fait pour|pour savoir|sur |qui (vous |te )?(pose|regarde|mesure|trouve|aide|dit|note))/i,
  /\bpour aller plus loin\b/i, /\bpour en savoir plus\b/i, /\bpour en trouver d'autres\b/i,
  /\b(un bon|un autre|un premier|le meilleur) point de départ\b/i, /\baident? à y voir (plus )?clair\b/i, /\bpose (la|cette) question\b/i,
  /\bil (existe|y a) (aussi |même |également |encore )?(un|une) (test|quiz|jeu|liste|version)\b/i, /\bun test (à part|dédié)(?![A-Za-z0-9_À-ÿ])/i,
  /\b(sont|est) (tous )?réunis (au même endroit|sur une (seule )?page|ici)\b/i,
  /\b(deux|trois|d'autres|plusieurs) (tests|quiz|jeux|articles) (s'en occupent|regardent|répondent|mesurent|vont)\b/i,
  /\bil (existe|y a) (aussi |même |également |encore )?(un|une) (article|page|dossier|guide)\b/i,
  /\b(celui|celle) sur (?!lequel|laquelle)/i,
  /\bles autres (quiz|tests|jeux)\b/i, /\bdans la même (veine|ambiance)\b/i, /\b(marche|fonctionne) sur le même principe\b/i,
  /\b(font|fait|prennent|prend) (très )?bien le relais\b/i, /\bprennent le relais\b/i, /\bnos (dilemmes|quiz|tests|jeux|articles)\b/i,
  /\bpour continuer (la soirée|dans l'ambiance)\b/i, /\bsi vous aimez le format\b/i, /\bs'enchaînent bien\b/i,
  /\bvous (aimiez|aimerez|aimeriez) aussi\b/i, /\bvous plaira aussi\b/i, /\bse lisent ailleurs\b/i, /\bc'est encore autre chose\b/i,
  // japonais (8 décembre 2026, docs/langues/ja/STYLE.md, § 8) : sans \b, le
  // japonais ne sépare pas ses mots.
  /(別の|ほかの|他の|もうひとつの|もう一つの)(診断|クイズ|ゲーム|記事|テスト)/, /という(診断|クイズ|ゲーム|記事|テスト)(も|が)/,
  /(診断|クイズ|ゲーム|記事|テスト)も(あります|用意して)/, /詳しくは(こちら|この|下の|上の|別の)/, /こちらの(記事|診断|クイズ|ゲーム|ページ)/,
  /(記事|ページ)で(詳しく|くわしく)/, /当サイトの/, /このサイトには/, /あわせて読みたい/, /関連記事/, /もおすすめです/,
  /をチェックしてみて/, /にまとめています/, /をやってみて(ください|ね)/, /を試してみて(ください|ね)/,
  // anglais
  /\banother (test|quiz|game|article)\b/i, /\bthat's another (question|test|quiz)\b/i, /\bthere's another one\b/i,
  /\bwe have (a|an) (test|quiz|game|list|article)\b/i, /\bthe site (has|offers)\b/i, /\bthe (article|guide) (on|about)\b/i,
  /\bour (test|quiz|article|game|guide)\b/i, /\b(a|the) (test|quiz|game) (made for|to find out|on |that (asks|looks|measures|finds|helps|rates))/i,
  /\bto go further\b/i, /\bto find out more\b/i, /\b(a good|another|the best) (starting point|place to start)\b/i,
  /\bhelps? (you )?see (more )?clearly\b/i, /\basks (the|that|this) question\b/i, /\bthere('s| is| are) (also )?(a|an|another) (test|quiz|game|list)\b/i, /\b(are|is) (all )?(gathered|collected) (in one place|on (a|one) (single )?page)\b/i,
  /\b(two|three|other|several) (tests|quizzes|games|articles) (handle|look|answer|measure|go)\b/i, /\bthe one (on|about) (?!which)/i,
  /\bthe other (quizzes|tests|games)\b/i, /\bin the same vein\b/i, /\bworks on the same principle\b/i, /\bour (dilemmas|quizzes|tests|games|articles)\b/i,
  /\bif you like the format\b/i, /\bchain nicely\b/i, /\byou('ll| will) (also )?(enjoy|like|love)\b/i, /\bare read elsewhere\b/i,
  // espagnol
  /\botro (test|cuestionario|juego|artículo)\b/i, /\b(hay|existe) (también )?(un|una) (test|cuestionario|juego|lista)\b/i, /\botra pregunta\b/i, /\bhay otro\b/i,
  /\btenemos (un|una) (test|cuestionario|juego|lista)\b/i, /\bla web (tiene|propone)\b/i, /\bel artículo sobre\b/i,
  /\bnuestro (test|cuestionario|artículo|juego)\b/i, /\bpara ir más (lejos|allá)(?![A-Za-z0-9_À-ÿ])/i, /\bpara saber más\b/i,
  /\b(un buen|otro|el mejor) punto de partida\b/i, /\bayudan? a ver (más )?claro\b/i, /\b(hace|plantea) (la|esa|esta) pregunta\b/i, /\breunidos en (una (sola )?página|un (mismo|solo) (sitio|lugar))\b/i,
  /\b(dos|tres|otros|varios) (tests|cuestionarios|juegos|artículos) (se ocupan|miran|responden|miden|van)\b/i,
  /\blos otros (quiz|tests|juegos)\b/i, /\ben la misma línea\b/i, /\bnuestros (dilemas|quiz|tests|juegos|artículos)\b/i, /\bsi os gusta el formato\b/i, /\bencajan bien después\b/i, /\bos (guste|gustará) también\b/i, /\bse leen en otro sitio\b/i,
  // allemand
  /\bein (anderer|weiterer|eigener) (Test|Quiz|Artikel)\b/i, /\beine andere Frage\b/i, /\bes gibt (auch )?(einen Test|ein Quiz|ein Spiel|eine Liste)\b/i, /\bwir haben (einen|ein|eine) (Test|Quiz|Spiel|Liste)\b/i,
  /\bdie Seite (hat|bietet)\b/i, /\bder Artikel über\b/i, /\bunser(en|em|er)? (Test|Quiz|Artikel)\b/i,
  /\bum weiterzugehen\b/i, /\bwer weitergehen will\b/i, /\bein (guter|anderer|weiterer) Ausgangspunkt\b/i,
  /\bhilft, klarer zu sehen\b/i, /\bstellt (die|diese) Frage\b/i, /\b(alle )?(an einem Ort|auf einer (einzigen )?Seite) (gesammelt|versammelt)\b/i,
  /\b(zwei|drei|andere|mehrere) (Tests|Quiz|Spiele|Artikel) (kümmern|schauen|antworten|messen|gehen)\b/i,
  /\bdie anderen (Quiz|Tests|Spiele)\b/i, /\bunsere (Dilemmas|Quiz|Tests|Spiele|Artikel)\b/i, /\bwenn euch das Format gefällt\b/i, /\bgefällt euch (wahrscheinlich )?auch\b/i,
  // italien
  /\bun altro (test|quiz|gioco|articolo)\b/i, /\bun'altra domanda\b/i, /\b(c'è|esiste) (anche )?(un|una) (test|quiz|gioco|lista)\b/i, /\bce n'è un altro\b/i,
  /\babbiamo (un|una) (test|quiz|gioco|lista)\b/i, /\bil sito (ha|propone)\b/i, /\bl'articolo (su|sul|sulla|sui|sugli|sulle)(?![A-Za-z0-9_À-ÿ])/i, /\bl'articolo sull'/i, /\bil nostro (test|quiz|articolo|gioco)\b/i,
  /\bper (approfondire|andare oltre)\b/i, /\bun (buon|altro) punto di partenza\b/i,
  /\baiutano? a vederci (più )?chiaro\b/i, /\bfa (la|questa) domanda\b/i, /\b(sono )?riuniti in (un'unica pagina|un solo posto|una sola pagina)\b/i,
  /\b(due|tre|altri) (test|quiz|giochi|articoli) (se ne occupano|guardano|rispondono|misurano|vanno)\b/i,
  /\bgli altri (quiz|test|giochi)\b/i, /\bi nostri (dilemmi|quiz|test|giochi|articoli)\b/i, /\bse vi piace il formato\b/i, /\bvi piacerà anche\b/i, /\bsi leggono altrove\b/i,
  // néerlandais
  /\been (andere|aparte) (test|quiz)\b/i, /\been andere vraag\b/i, /\ber (is|bestaat) (ook )?een (test|quiz|spel|lijst)\b/i, /\bwe hebben (een) (test|quiz|spel|lijst)\b/i,
  /\bde site (heeft|biedt)\b/i, /\bhet artikel over\b/i, /\bonze (test|quiz|artikel)\b/i,
  /\bom verder te gaan\b/i, /\b(een goed|een ander|nog een) (beginpunt|vertrekpunt)\b/i, /\bstelt (de|die|deze) vraag\b(?! zich)/i, /\bbij elkaar op (één pagina|één plek)\b/i,
  /\b(twee|drie|andere) (tests|quizzen|spellen|artikelen) (kunnen|kijken|meten|gaan)\b/i,
  /\bde andere (quizzen|tests|spellen)\b/i, /\bonze (dilemma's|quizzen|tests|spellen|artikelen)\b/i, /\bhet ook leuk vindt\b/i,
  // une autre page qui « en dira plus » que celle-ci, dans les six langues
  /\bvous (en )?(apprendr|dir)(a|ont) (beaucoup |bien |un peu )?plus\b/i, /\ben (dira|diront|dit|disent) (beaucoup |bien )?plus( long)?\b/i,
  /\bwill (teach|tell) you (a lot |much |far )?more\b/i, /\btells? you (a lot |much |far )?more than\b/i,
  /\bos (enseñar|dir)án? (mucho |bastante )?más\b/i, /\bdicen? (mucho |bastante )?más que\b/i,
  /\b(bringt|bringen|sagt|sagen|verrät|verraten) euch (viel |deutlich )?mehr\b/i,
  /\bvi (insegner|dir)(à|anno) (molto |ben )?(di )?più(?![A-Za-z0-9_À-ÿ])/i, /\bdicono? (molto )?(di )?più di\b/i,
  /\bleer je\b.{0,80}\b(veel )?meer dan\b/i, /\b(zegt|vertelt|vertellen|zeggen) (je|jullie) (veel )?meer\b/i,
  // « [ce qui vous retient au moment de la rencontre] est l'étape suivante »
  /\b(est|sera|c'est) (la prochaine étape|l'étape suivante)\b/i, /\b(is|would be) the next step\b/i, /\bes el (siguiente|próximo) paso\b/i,
  /\bder nächste Schritt\b/i, /(?<![A-Za-z0-9_À-ÿ])è il passo successivo\b/i, /\bil prossimo passo\b/i, /\bde volgende stap\b/i,
  // « Notre deuxième jeu propose [...] » (Noël à deux, 30 novembre 2026)
  /\bnotre (deuxième|second|autre|premier|troisième) (jeu|test|quiz|article)\b/i, /\bour (second|other|first|third) (game|test|quiz|article)\b/i,
  /\bnuestro (segundo|otro|primer|tercer) (juego|test|cuestionario|artículo)\b/i, /\bunser (zweites|anderes|erstes) (Spiel|Quiz)\b/i, /\bunser (zweiter|anderer|erster) (Test|Artikel)\b/i,
  /\bil nostro (secondo|altro|primo) (gioco|test|quiz|articolo)\b/i, /\bons (tweede|andere|eerste) (spel|artikel)\b/i, /\bonze (tweede|andere|eerste) (test|quiz)\b/i,
];
// « Il existe », « il y a aussi », « there are »... : une phrase-support quand
// le lien vient juste derrière (« il existe des [exercices] »), ou quand ce qui
// les sépare nomme un genre de page (« il existe un test fait pour ça, qui
// regarde [...] »). « Il y a aussi un troisième facteur dont on parle moins :
// [le style d'attachement] » reste du contenu.
const EXISTE = [
  /\bil (existe|y a) (aussi |même |également |d'ailleurs |encore )?/i,
  /\bthere (are|is) (also |even )?/i,
  /\b(existen|existe|hay(?! que\b)) (también |incluso )?/i,
  /\bes gibt (auch |sogar )?/i,
  /\b(esistono|esiste|ci sono|c'è) (anche )?/i,
  /\ber (zijn|bestaan|is) (ook )?/i,
];
const GENRES = /\b(tests?|quiz|articles?|pages?|jeux?|listes?|questions|situations|affirmations|exercices|façons|manières|ways|signs|exercises|games?|lists?|formas|maneras|señales|ejercicios|juegos?|Wege|Möglichkeiten|Anzeichen|Übungen|Spiele?|Listen?|modi|segnali|esercizi|giochi|gioco|lista|manieren|signalen|oefeningen|spel(len)?|lijst)\b/i;
// Une ancre qui nomme la page au lieu de dire son sujet.
const ANCRE = /(?<![\p{L}\p{N}_])(tests?|quiz|quizz|article|articles|artículo|artikel|articolo|cuestionario|évaluation de couple|relationship assessment|evaluación de pareja|beziehungscheck|beziehungsanalyse|valutazione di coppia|relatiecheck)(?![\p{L}\p{N}_])/iu;

function existeAvant(nette) {
  // nette : la phrase, les ancres entre ⟦ ⟧
  for (const rx of EXISTE) {
    const g = new RegExp(rx.source, 'gi');
    let m;
    while ((m = g.exec(nette))) {
      // « quand il y a », « lorsqu'il y a », « qu'il existe » : une subordonnée, pas une annonce
      const avant = nette.slice(Math.max(0, m.index - 14), m.index);
      if (/\b(quand|lorsqu'|lorsque|qu'|s'|si|où|when|if|where|cuando|donde|si|wenn|wo|quando|dove|se|als|waar)\s*$/i.test(avant)) continue;
      // en anglais, « there is » n'annonce rien quand il ne commence pas une proposition (« keeping you there is »)
      if (/^there/i.test(m[0]) && !/(^|[,;:(—–]\s*|\b(and|but|so|then|now|also|still|often|sometimes|usually|yet)\s+)$/i.test(nette.slice(0, m.index))) continue;
      const suite = nette.slice(m.index + m[0].length);
      const i = suite.indexOf('⟦');
      if (i < 0) continue;
      const entre = suite.slice(0, i).trim();
      const mots = entre ? entre.split(/\s+/).length : 0;
      if (mots <= 1 || (mots <= 5 && GENRES.test(entre))) return rx;
    }
  }
  return null;
}

// « Ce test parle du moment. Il ne dit pas [pourquoi vos rencontres
// n'aboutissent pas], ni [si la vie à deux est faite pour vous]. » : la même
// annonce, déguisée en ce que la page ne fait pas. Le lien vient juste après
// la négation (« ne dit pas », « doesn't tell you », « sagt nicht, ob »...).
const NEGATION = [
  /\b(ne|n')\s?(vous |te |le |la |les )?(dit|dira|mesure|règle|regarde|tranche|cherche|parle|répond|montre|explique)\s(pas|rien|plus)\b(\s(de|si|non plus|sur|pourquoi|comment|où|qui|quel|quelle|lequel|laquelle|à))?[\s,]*⟦/i,
  /\b(doesn't|does not|won't|will not|can't|cannot)\s(tell you|tell|say|measure|look at|settle|answer|show|explain)\b(\s(whether|if|why|how|who|which|what|about))?[\s,]*⟦/i,
  /\bno\s(os |te |le |les )?(dice|dirá|mide|resuelve|mira|responde|muestra|explica)\b(\s(si|por qué|cómo|quién|qué|cuál|nada de))?[\s,]*⟦/i,
  /\b(sagt|misst|beantwortet|zeigt|erklärt)\s(euch |dir |ihnen )?(nicht|nichts)\b(\s(darüber|über))?[\s,]*((ob|warum|wie|wer|was|welche[rs]?)\s)?⟦/i,
  /\bnon\s(vi |ti |le |gli )?(dice|dirà|misura|risolve|guarda|risponde|mostra|spiega)\b(\s(se|perché|come|chi|quale|quali|niente di|nulla di))?[\s,]*⟦/i,
  /\b(zegt|meet|vertelt|laat|beantwoordt)\s(je |jullie )?(niet|niets)\b(\s(zien|over))?[\s,]*((of|waarom|hoe|wie|wat|welke)\s)?⟦/i,
  /\b(ni|nor|ni tampoco|noch|né|en ook niet|of)\s(si |whether |if |ob |se |of )?⟦[^⟧]*⟧[^⟦]{0,40}$/i,
];
function negationAvant(nette) {
  if (!NEGATION.slice(0, 6).some((rx) => rx.test(nette))) return null;
  return NEGATION.find((rx) => rx.test(nette));
}

// Une consigne qui envoie lire ou faire l'autre page, juste avant le lien :
// « regardez [où en est la relation] », « demandez-vous si [...] », « le plus
// simple est de regarder [...] », « vous pouvez la calculer [...] ».
const CONSIGNE = [
  // « Ce qui compte, c'est de voir si [le test] » : la consigne habillée en constat.
  /\b(ce qui compte|l'essentiel|le plus important|tout l'enjeu),? (c'est|est) (de )?(voir|savoir|vérifier|regarder|comprendre|mesurer) (si|où|comment|à quel point)\s*⟦/i,
  // « Compare avec le classement du [signe le plus romantique] » (le plus passionné, 30 novembre 2026).
  /\bcompare(z)?(-le|-la)? (avec|à)\b[^⟦.]{0,40}⟦/i, /\bcompare (it|this|that) (with|to)\b[^⟦.]{0,40}⟦/i, /\bcompára(lo|la)? con\b[^⟦.]{0,40}⟦/i,
  /\bvergleiche? (es |das )?mit\b[^⟦.]{0,40}⟦/i, /\bconfronta(lo|la)? con\b[^⟦.]{0,40}⟦/i, /\bvergelijk (het )?met\b[^⟦.]{0,40}⟦/i,
  /\bwhat (really )?matters (most )?is (seeing|knowing|checking|finding out|working out|to see|to know|to check|to find out) (whether|if|where|how)\s*⟦/i,
  /\blo (que|más) (importa|cuenta|importante) es (ver|saber|comprobar|mirar|entender) (si|dónde|cómo)\s*⟦/i,
  /\b(entscheidend|wichtig) ist,? (zu (sehen|wissen|prüfen|erkennen),? )?(ob|wo|wie)\s*⟦/i,
  /\b(quello che|ciò che) conta è (capire|vedere|sapere|verificare|guardare) (se|dove|come)\s*⟦/i,
  /\bwaar het (om|op) (gaat|aankomt),? is (te (zien|weten|kijken) )?(of|waar|hoe)\s*⟦/i,
  /\b(commencez|commence|commençons) par (vérifier|regarder|faire|lire|voir|mesurer|tester)\b(\s(si|où|comment|à quel point|ce que|ce qui))?\s*⟦/i,
  /\b(essayez|essaie|essayons) de (voir|savoir|comprendre|mesurer|vérifier)\b(\s(si|où|comment|ce que|ce qui))?\s*⟦/i,
  /⟧\s*(aide|aident|aidera|aideront) (souvent |parfois |beaucoup )?(plus|mieux) qu/i, /\bpour mettre des mots sur\b/i, /\bpour y voir (plus )?clair\b/i,
  /\b(start by|try to) (checking|looking at|seeing|finding out|check|look at|see|find out)\b(\s(whether|if|where|how|what))?\s*⟦/i, /\bto see (things )?more clearly\b/i,
  /\bpara ver (las cosas )?(más claro|con más claridad)\b/i, /\b(empieza|empezad) por (comprobar|mirar|ver)\b/i, /\b(intenta|intentad) (ver|saber|entender)\b(\s(si|dónde|cómo|qué))?\s*⟦/i,
  /\bum klarer zu sehen\b/i, /\b(versuch|versucht),? (zu sehen|herauszufinden)\b/i,
  /\bper vederci (più )?chiaro\b/i, /\b(comincia|cominciate) (col|a) (verificare|guardare)\b/i, /\b(prova|provate) a (capire|vedere)\b(\s(se|dove|come|cosa))?\s*⟦/i,
  /\bom het (duidelijker|helder) te zien\b/i, /\b(probeer|probeert) (te zien|uit te vinden|te begrijpen)\b/i,
  // l'ancre elle-même est la consigne : « [regardez où en est la relation] »
  /⟦\s*(regardez|regarde|vérifiez|vérifie|découvrez|découvre|faites|fais|testez|teste|lisez|lis|mesurez|évaluez|look at|check|find out|read|mira|mirad|comprueba|descubre|lee|leed|schau|schaut|prüf|prüft|(?:lies|lest)(?=\s+(?:den|die|das|dazu|mehr|nach|hier)\b)|guarda|guardate|verifica|scopri|leggi|kijk|ontdek|lees)\b/i,
  /\b(regardez|regarde|vérifiez|vérifie|demandez-vous|demande-toi|testez|teste|découvrez|découvre|essayez|essaie|lisez|lis|mesurez|mesure|évaluez|évalue|commencez par|commence par|n'hésitez pas à|n'hésite pas à)(?![A-Za-z0-9_À-ÿ])(\s(aussi|plutôt|d'abord|donc|bien|déjà|ensuite|alors))?(\s(si|où|comment|ce que|ce qui|quel|quelle|à quel point|de quel côté|les|le|la|l'|des|vos|votre|tes|ta|ton))?\s*⟦/i,
  /\b(le plus simple|le mieux|le plus utile|la meilleure façon) (est|reste|c'est) (de|d')\s?(\S+\s*)?(si |où |comment |ce que |ce qui |à quel point )?⟦/i,
  /\bvous pouvez (aussi |même )?(la |le |les |l')?(calculer|mesurer|tester|vérifier)\b[^⟦]{0,20}⟦/i,
  /\b(décrit|expliqué|raconté|détaillé) (précisément |en détail )?(ici|là|dans)(?![A-Za-z0-9_À-ÿ])/i, /\b(le guide sur|le dossier sur|la page (sur|consacrée à))(?![A-Za-z0-9_À-ÿ])/i,
  /\b(look at|check|ask yourself|find out|discover|try|read|measure|start by|don't hesitate to)\b(\s(also|first|instead))?(\s(whether|if|where|how|what|which|your|the))?\s*⟦/i,
  /\bthe (simplest|best|most useful) (thing|way) (is|would be) to (\S+\s){0,2}⟦/i, /\byou can (also |even )?(work it out|calculate it|measure it|check it|find it)\b/i, /\b(is|are) (described|explained|covered) (in detail )?(here|in)\b/i,
  /\b(mira|mirad|comprueba|comprobad|pregúntate|preguntaos|descubre|descubrid|prueba|probad|lee|leed|mide|medid|empieza por|empezad por|no dudes en)\b(\s(también|primero|mejor))?(\s(si|dónde|cómo|qué|cuál|tu|vuestra|vuestro|la|el|los|las))?\s*⟦/i,
  /\blo (más sencillo|mejor|más útil) es (\S+\s){0,2}⟦/i, /\bpodéis (también )?calcularla\b/i, /\bse (describe|explica|cuenta) (aquí|en)\b/i, /\bla guía (sobre|de)\b/i,
  /\b(schau|schaut|prüf|prüft|frag dich|fragt euch|probier|probiert|messt|fang mit|fangt mit)\b[^⟦]{0,25}\b(ob|wo|wie|was|welche[rs]?)?\s*⟦/i,
  // « lies », « lest » et « miss » sont aussi des mots anglais (« built on lies
  // and control, that of the [narcissist] », 30 novembre 2026) : ils ne comptent
  // que suivis d'un mot allemand.
  /\b(lies|lest|miss)\b[^⟦]{0,25}\b(ob|wo|wie|welche[rs]?|nach)\s*⟦/i,
  /\bam (einfachsten|besten) ist es,? (\S+\s){0,3}⟦/i, /\bihr könnt (sie |es |ihn )?(auch )?(berechnen|messen|testen|ausrechnen)\b/i, /\bder Ratgeber (zu|über)\b/i,
  /\b(guarda|guardate|verifica|verificate|chiediti|chiedetevi|scopri|scoprite|prova|provate|leggi|leggete|misura|misurate|comincia da|cominciate da|non esitare a)\b(\s(anche|prima|piuttosto))?(\s(se|dove|come|cosa|quale|il|la|lo|i|gli|le|la vostra|il vostro))?\s*⟦/i,
  /\bla cosa (più semplice|migliore|più utile) è (\S+\s){0,2}⟦/i, /\bpotete (anche )?calcolarla\b/i, /\bla guida (su|sulla|sul)\b/i,
  /\b(kijk|kijken|check|vraag je af|vraag jezelf af|ontdek|probeer|lees|meet|begin met|aarzel niet om)\b(\s(ook|eerst|liever|dan))?(\s(of|waar|hoe|wat|welke|je|jullie|de|het))?\s*⟦/i,
  /\bhet (simpelst|makkelijkst|best|handigst) is (om )?(\S+\s){0,2}⟦/i, /\bje kunt (het |hem |die )?(ook )?(berekenen|uitrekenen|meten|testen)\b/i, /\bde gids over\b/i,
  // « En attendant, vous pouvez toujours vérifier [lequel a été le plus sage] »
  // (Noël à deux, 30 novembre 2026).
  /\b(vous pouvez|tu peux|on peut) (toujours |aussi |encore |même |d'ailleurs |déjà )?(vérifier|regarder|tester|découvrir|mesurer|calculer|essayer|comparer|voir|savoir)\b[^⟦.]{0,40}⟦/i,
  /\byou can (always |also |even |still )?(check|see|find out|test|try|work out|look at|measure|compare)\b[^⟦.]{0,40}⟦/i,
  /\b(puedes|podéis|se puede) (siempre |también |incluso )?(comprobar|ver|mirar|descubrir|probar|medir|calcular|comparar)\b[^⟦.]{0,40}⟦/i,
  /\b(du kannst|ihr könnt|man kann) (auch |immer |jederzeit |schon )?(prüfen|nachsehen|herausfinden|testen|vergleichen|nachlesen|ausprobieren)\b[^⟦.]{0,40}⟦/i,
  /\b(puoi|potete|si può) (sempre |anche |persino )?(verificare|controllare|vedere|scoprire|provare|misurare|calcolare|confrontare)\b[^⟦.]{0,40}⟦/i,
  /\b(je kunt|jullie kunnen|kun je) (altijd |ook |nog )?(nagaan|kijken|ontdekken|testen|meten|berekenen|vergelijken|checken)\b[^⟦.]{0,40}⟦/i,
];
// « on peut aussi aborder [X] », « mieux vaut regarder [X] », « [X] se vérifie
// avant », « [les questions à se poser] en ont une série » : l'autre page
// présentée comme ce qu'il faut aller voir.
const RENVOI = [
  /\bon peut (aussi|également|même)\s(\S+\s){0,2}⟦/i, /\bon peut (aborder|partir de|calculer|mesurer|lire)\b[^⟦]{0,15}⟦/i, /\bon peut (aussi |également |même )?⟦(partir de|aborder|calculer|mesurer|compter|lire)\b/i, /\bmieux vaut (\S+\s){0,2}⟦/i, /⟧\s*(se vérifient?|se mesurent?|se calculent?)\b/i, /⟧[^.]{0,30}\baider à y voir (plus )?clair\b/i, /⟧\s*(ont|a) (une|leur) (section|partie|rubrique)\b/i,
  /⟧\s*en (ont|a|propose|proposent|donne|donnent|rassemble|rassemblent) (une série|une liste|\d+|deux|trois|vingt|trente|quarante|cinquante|soixante|cent|des dizaines)\b/i,
  /\byou can (also )?(look at|start from|go by|work it out|calculate it)\b/i, /\bbetter to (look at|start with|read)\b/i,
  /⟧\s*(can be|is|are) (checked|measured|calculated)\b/i, /⟧\s*(have|has) (a|their own) (special )?(section|part)\b/i, /⟧[^.]{0,30}\bhelp you see (things )?more clearly\b/i, /⟧\s*(has|have|offers?|gives?|collects?) (a series|a list|\d+|sixty|a hundred|dozens)\b/i,
  /\bse puede (también )?(abordar|mirar|partir de|calcular)\b/i, /\bmejor (mirar|empezar por|leer)\b/i, /⟧\s*se (comprueban?|miden?|calculan?)\b/i, /⟧\s*tienen? una sección\b/i, /⟧[^.]{0,30}\bayudarte a ver (las cosas )?(más claro|con más claridad)\b/i,
  /⟧\s*(tiene|tienen|reúne|reúnen|propone|proponen) (una serie|una lista|\d+|sesenta|cien|decenas)\b/i,
  /\bbesser (ist es|schaut man)\b/i, /⟧\s*(lässt sich|lassen sich|kann man) (prüfen|messen|berechnen)\b/i, /⟧\s*(hat|haben) (einen eigenen|einen) (Abschnitt|Teil|Nachrichtenabschnitt)\b/i, /⟧,?\s*helfen, klarer zu sehen\b/i, /⟧\s*(hat|haben|bietet|bieten|sammelt) (eine Reihe|eine Liste|\d+|sechzig|hundert|Dutzende)\b/i,
  /\bsi può (anche )?(affrontare|guardare|partire da|calcolare)\b/i, /\bmeglio (guardare|cominciare da|leggere)\b/i, /⟧\s*si (verificano?|misurano?|calcolano?)\b/i, /⟧\s*(ha|hanno) una sezione\b/i, /⟧[^.]{0,30}\baiutarti a vederci (più )?chiaro\b/i,
  /⟧\s*(ne )?(ha|hanno|propone|propongono|raccoglie) (una serie|una lista|\d+|sessanta|cento|decine)\b/i,
  /\bkönnt ihr (sie |es )?(auch )?⟦[^⟧]*⟧( oder ⟦[^⟧]*⟧)? (berechnen|ausrechnen)\b/i, /\bist das Einfachste\b/i, /\bkun je het (ook )?(berekenen|uitrekenen)\b/i,
  /\bje kunt beter (kijken|beginnen)\b/i, /⟧\s*(kun je|valt te) (meten|berekenen|controleren|nagaan)\b/i, /⟧\s*(heeft|hebben) een (apart|eigen) (deel|onderdeel|stuk)\b/i, /⟧\s*punt voor punt nagaan\b/i, /⟧\s*(heeft|hebben|biedt|bieden) (een reeks|een lijst|\d+|zestig|honderd|tientallen)\b/i,
  // « Les signes sont dans l'article [X] », « c'est [X] qui le raconte »,
  // « il y a une dizaine d'exercices de ce genre... dans [X] » (le pilier de la
  // thérapie de couple, 30 novembre 2026).
  // « The article [my partner earns more than me] looks at that slide » : « l'article [X] »
  // sans « sur » dans les cinq autres langues, et la phrase qui commence par le
  // lien suivi d'un verbe qui présente (« [Le partage des dépenses] met les deux
  // colonnes sur la table », l'argent, 30 novembre 2026).
  /\bthe article ⟦/i, /\bel artículo ⟦/i, /\b(der|den|im) Artikel ⟦/i, /\bl'articolo ⟦/i, /\bhet artikel ⟦/i,
  /^\s*(le |la |les |l'|un |une |des )?⟦[^⟧]*⟧,?\s+(donne|donnent|explique|expliquent|détaille|détaillent|raconte|racontent|décrit|décrivent|présente|présentent|liste|listent|répond|répondent)(?![A-Za-z0-9_À-ÿ])/i,
  /^\s*(the |a |an )?⟦[^⟧]*⟧,?\s+(gives|explains|details|describes|lists|covers|walks you|answers|lays out)\b/i,
  /^\s*(el |la |los |las |un |una )?⟦[^⟧]*⟧,?\s+(explica|explican|detalla|detallan|describe|describen|presenta|presentan|responde|responden)(?![A-Za-z0-9_À-ÿ])/i,
  /^\s*(der |die |das |ein |eine )?⟦[^⟧]*⟧,?\s+(gibt|geben|erklärt|erklären|beschreibt|beschreiben|erzählt|erzählen|listet|beantwortet)(?![A-Za-z0-9_À-ÿ])/i,
  /^\s*(il |lo |la |i |gli |le |l'|un |una )?⟦[^⟧]*⟧,?\s+(dà|danno|spiega|spiegano|descrive|descrivono|racconta|raccontano|elenca|elencano|risponde|rispondono)(?![A-Za-z0-9_À-ÿ])/i,
  /^\s*(de |het |een )?⟦[^⟧]*⟧,?\s+(geeft|geven|beschrijft|beschrijven|vertelt|vertellen|somt|beantwoordt)(?![A-Za-z0-9_À-ÿ])/i,
  // « [amour ou habitude], et celle-là a sa propre réponse », « [sortir de la
  // dépendance] est un chemin balisé, exercice par exercice » (amour ou
  // dépendance, en ligne, 30 novembre 2026).
  /\ba sa propre réponse\b/i, /\bhas its own answer\b/i, /\btiene su propia respuesta\b/i, /\bhat (ihre|seine) eigene Antwort\b/i,
  /\bha una risposta tutta sua\b/i, /\bheeft (haar|zijn) eigen antwoord\b/i,
  /⟧,?\s+(est|is|es|ist|è) (un|a|una|ein) (chemin|path|camino|Weg|percorso) (balisé|tracé|marked|balizado|markierter|segnalato)/i, /⟧,?\s+is een uitgestippelde weg\b/i,
  // « le [compte commun ou séparé] dit lequel va avec quel budget » (le budget, 30 novembre 2026).
  /⟧\s*(dit|disent) (lequel|laquelle|lesquels|lesquelles)\b/i, /⟧\s*(says|tells you) which\b/i, /⟧\s*dice (cuál|cuáles)(?![A-Za-z0-9_À-ÿ])/i,
  /⟧,?\s*sagt,? (welches|welcher|welche)\b/i, /⟧\s*dice (quale|quali)\b/i, /\bzegt ⟦[^⟧]*⟧ (welk|welke)\b/i,
  /⟧,?\s+(met|mettent) (les deux colonnes|tout|les chiffres) sur la table/i, /⟧,?\s+puts? (both|the two) columns on the table/i, /⟧,?\s+ponen? las dos columnas sobre la mesa/i,
  /⟧,?\s+(legt|legen) beide Spalten auf den Tisch/i, /⟧,?\s+mettono? le due colonne sul tavolo/i, /⟧,?\s+(legt|leggen) de twee kolommen op tafel/i,
  /\bdans l'article\b/i, /\bl'article ⟦/i, /\bc'est ⟦[^⟧]*⟧ qui (le |la |les )?(raconte|racontent|explique|expliquent|détaille|détaillent|montre|montrent)\b/i,
  /\bil y a (une dizaine|une vingtaine|un certain nombre|plusieurs|beaucoup|des dizaines|toute une série) [^⟦]{0,90}\bdans ⟦/i,
  /\bin the article\b/i, /⟧ (tells|explains|describes|covers|walks you through) (it|this|that|them|all this)\b/i, /\b(are|is) in the (article|guide)\b/i,
  /\bthere (are|is) (about |some |a few |dozens of |several |plenty of |a dozen )[^⟦]{0,90}\bin ⟦/i,
  /\ben el artículo\b/i, /\blo cuenta\b[^⟦]{0,30}\bel artículo\b/i, /\b(hay|existen) (una decena|unos? (diez|veinte|cuantos)|varios|varias|muchos|muchas|decenas) [^⟦]{0,90}\ben ⟦/i,
  /\bim Artikel\b/i, /\berzählt (das|es) (der|ein) Artikel\b/i, /\b(stehen|steht) in ⟦/i,
  /\bnell'articolo\b/i, /\blo racconta l'articolo\b/i, /\bci sono (una decina|una ventina|alcuni|alcune|diversi|diverse|molti|molte|decine) [^⟦]{0,90}\b(negli|nei|nelle|nel|nella|in) ⟦/i,
  /\bin het artikel\b/i, /\bvertelt het artikel\b/i, /\ber staan (een stuk of|zo'n|tientallen|een paar|meerdere) [^⟦]{0,90}\bin ⟦/i,
  // « c'est ce que raconte [le déroulé d'une thérapie] », « si tu as besoin
  // d'y voir plus clair, [les signes...] aident à faire la part des choses »
  // (quand faire une thérapie de couple, 30 novembre 2026).
  /\bc'est (exactement |précisément )?ce que (raconte|racontent|décrit|décrivent|explique|expliquent|détaille|détaillent|montre|montrent)\s*⟦/i,
  /\bbesoin d'y voir (plus )?clair\b/i, /⟧\s*(t'|vous |te |nous )?(aide|aident|aidera|aideront) à (faire la part des choses|faire le tri|y voir (plus )?clair|trancher)\b/i,
  // « [les marqueurs d'une relation toxique] t'aideront à faire la part des choses », « [les questions d'avenir] sont exactement
  // faites pour ça » (la peur de l'engagement, 30 novembre 2026).
  /⟧\s*(sont|est) (exactement |justement |précisément )?(faites?|fait|conçus?|conçues?) pour (ça|cela)(?![A-Za-z0-9_À-ÿ])/i, /⟧\s*(are|is) made for exactly (that|this)\b/i,
  /⟧\s*(will )?help(s)? you sort (things|it|this) out\b/i, /⟧\s*(te |os )?ayudar(á|án)? a (distinguir|ordenar|aclarar|poner orden)/i, /⟧\s*están hechas? exactamente para eso\b/i,
  /⟧\s*helfen (dir |euch )?beim (Sortieren|Einordnen)\b/i, /⟧\s*sind genau dafür gemacht\b/i,
  /⟧\s*(ti |vi )?aiuter(à|anno) a (fare chiarezza|fare ordine|vederci)/i, /⟧\s*sono fatt[ei] esattamente per questo\b/i, /\bhelpt een lijst met\s*⟦/i,
  /\bit's what\s*⟦[^⟧]*⟧\s*(describes|explains|tells you|covers|shows)\b/i, /⟧\s*helps? you sort (things|it|this) out\b/i, /\bif you need to see (things )?more clearly\b/i,
  /\b(es )?lo que (cuenta|describe|explica|detalla) el artículo\b/i, /⟧\s*(te )?ayudan? a (distinguir|ordenar|aclararte|poner orden)\b/i, /\bsi necesitas verlo (más )?claro\b/i,
  /\b(beschreibt|erklärt|erzählt|zeigt) der Artikel\b/i, /\bhelfen\s*⟦[^⟧]*⟧,?\s*beim (Sortieren|Einordnen)\b/i, /\bwenn du (vor dem Gespräch )?klarer sehen (musst|willst)\b/i,
  /\b(è )?quello che (descrive|racconta|spiega) l'articolo\b/i, /⟧\s*(ti )?aiutano a (fare ordine|vederci (più )?chiaro|capire)\b/i, /\bse hai bisogno di vederci (più )?chiaro\b/i,
  /\b(dat )?beschrijft het artikel\b/i, /\bhelpen\s*⟦[^⟧]*⟧\s*om (orde te scheppen|het helder te krijgen)\b/i, /\bals je (vóór|voor) het gesprek helderheid nodig hebt\b/i,
  // « Si les [4 styles d'attachement] sont une carte, voici la région anxieuse »,
  // « les outils de la phase 1 des [exercices...] », « tu auras remarqué le
  // cousinage avec [...] » (l'attachement anxieux, 30 novembre 2026).
  /⟧[^.]{0,60}\b(voici|here's|here is|ecco|ist das hier|is dit (het|de))\b/i, /⟧[^.]{0,60}\baquí (está|tienes)/i,
  /\b(phase|étape|partie) \d+ (des|du|de la|de l')\s*⟦/i, /\bphase \d+ (tools )?of the\s*⟦/i, /\bfase \d+ (de los|de las|del|de la|degli|dei|delle|della|van)\s*⟦/i, /\bPhase \d+ (der|des)\s*⟦/i,
  /\btu (auras|as) (sans doute |peut-être |sûrement )?remarqué(?![A-Za-z0-9_À-ÿ])[^⟦.]{0,40}⟦/i, /\byou('ll| will)? have noticed\b[^⟦.]{0,80}⟦/i, /\bhabrás notado\b[^⟦.]{0,80}⟦/i,
  // « Tu remarqueras que le classement [...] ressemble à celui de la [fidélité] », « Tu l'auras
  // remarqué : ce classement est l'inverse de celui du [...] » (les signes, 30 novembre 2026).
  /\btu remarqueras (que|qu')[^⟦.]{0,80}⟦/i, /\btu l'(auras|as) (sans doute |peut-être |sûrement )?remarqué(?![A-Za-z0-9_À-ÿ])[^⟦.]{0,80}⟦/i,
  /\byou('ll| will) notice\b[^⟦.]{0,80}⟦/i, /\bte (darás|habrás dado) cuenta\b[^⟦.]{0,80}⟦/i, /\bdir fällt (sicher |bestimmt )?auf\b[^⟦.]{0,80}⟦/i,
  /\bdu hast es (sicher |bestimmt )?bemerkt\b[^⟦.]{0,80}⟦/i, /\bnoterai (che|come)\b[^⟦.]{0,80}⟦/i, /\bje merkt (dat|het)\b[^⟦.]{0,80}⟦/i, /\bhet is je (vast |wel )?opgevallen\b[^⟦.]{0,80}⟦/i,
  /\bnotarás (que|cómo)\b[^⟦.]{0,80}⟦/i, /\bdir wird (sicher |bestimmt )?auffallen\b[^⟦.]{0,80}⟦/i, /\bhet valt je (misschien |vast |wel )?op (dat|hoe)\b[^⟦.]{0,80}⟦/i,
  /\bdu hast (sicher |bestimmt |wahrscheinlich )?[^⟦.]{0,30}\bbemerkt\b[^⟦.]{0,10}⟦/i, /\bavrai notato\b[^⟦.]{0,80}⟦/i, /\bje zag vast\b[^⟦.]{0,40}⟦/i,
  // « si vous ne savez plus depuis combien de temps vous êtes ensemble, [le
  // compteur de votre vie à deux] le calcule au jour près » (la demande en
  // mariage, 30 novembre 2026) : un outil présenté pour ce qu'il calcule.
  // « [les signaux qui disent s'il faut arrêter ou continuer] t'aideront à
  // décider » (il ne veut pas se marier, 30 novembre 2026)
  /⟧\s*(t'|vous |te )?(aide|aident|aidera|aideront) (à|a) (décider|choisir|trancher|comprendre|y voir)(?![A-Za-z0-9_À-ÿ])/i, /⟧\s*(will |can )?help (you )?(to )?(decide|choose|understand)\b/i,
  /⟧\s*(te |os )?(ayuda|ayudan|ayudará|ayudarán) a (decidir|elegir|entender|ver)\b/i, /\bhelfen (dir |euch )?⟦[^⟧]*⟧,?\s*(zu entscheiden|zu verstehen|klar zu sehen)\b/i,
  /⟧\s*(ti |vi )?(aiuta|aiutano|aiuterà|aiuteranno) a (decidere|scegliere|capire|vedere)\b/i, /\bhelpen\s*⟦[^⟧]*⟧\s*(je |jullie )?(om )?(te beslissen|te kiezen|te begrijpen|helder te zien)\b/i,
  /⟧\s*(te |vous |nous )?(le |la |les |l')?(calcule|calculent|calculera)(?![A-Za-z0-9_À-ÿ])/i, /⟧\s*(works|work) (it|that|them) out\b/i, /⟧\s*(calculates|calculate) (it|that|them)\b/i,
  /⟧\s*(te |os )?(lo |la |los |las )?(calcula|calculan|calculará)(?![A-Za-z0-9_À-ÿ])/i, /\b(rechnet|berechnet)\s*⟦/i, /⟧\s*(ti |vi )?(lo |la |li |le )?(calcola|calcolano)\b/i, /\b(rekent|berekent)\s*⟦/i,
  // « le calcul se fait [à partir de vos deux dates de naissance] », « rechnet man es [...] »,
  // « dan bereken je het [...] » (les signes incompatibles, 30 novembre 2026).
  /\b(le calcul|ça) se fait\s*⟦/i, /\bthe calculation is done\s*⟦/i, /\bel cálculo se hace\s*⟦/i, /\brechnet man (es|das)\s*⟦/i,
  /\bil calcolo si fa\s*⟦/i, /\bbereken je (het|dat)\s*⟦/i,
  // « Les [idées de rendez-vous amoureux] sont là pour quand vous séchez », « tout le
  // guide sur [...] » dit avec « whole », « des ganzen », « de hele », et « [X] en
  // parle en détail » sans « l'article sur » devant (la routine, 30 novembre 2026).
  /⟧\s*(sont|est) là pour(?![A-Za-z0-9_À-ÿ])/i, /⟧\s*(are|is) there for\b/i, /⟧\s*(están|está) ahí para\b/i,
  /⟧\s*(sind|ist) (für die (Wochen|Tage|Abende|Momente)|da,? (für|wenn))\b/i, /⟧\s*(sono|è) lì per(?![A-Za-z0-9_À-ÿ])/i, /⟧\s*(zijn|is) er voor (als|wanneer)\b/i,
  // « Les [questions à se poser en couple] en donnent plus de cent », « Le [jeu d'action ou
  // vérité à deux] tire les cartes pour vous », « Les jeux du site sont faits pour ça, et le
  // hub des [jeux pour couples] les rassemble », « Le dossier sur [...] commence par là » (la
  // soirée à la maison, 30 novembre 2026) : l'autre page présentée pour ce qu'elle contient ou fait.
  /⟧\s*(en )?(donnent|donne|proposent|propose|comptent|compte|rassemblent|rassemble) (plus de |près de |une |des )?(cent|centaines?|dizaines?|vingtaine|trentaine|cinquantaine|série|liste|\d+)(?![A-Za-z0-9_À-ÿ])/i,
  /⟧\s*(give|gives|offer|offers|have|has|list|lists) (more than|over|nearly|about) (a hundred|hundreds|dozens|fifty|\d+)\b/i,
  /⟧\s*(dan|da|tienen|tiene|ofrecen|ofrece|reúnen|reúne) (más de |casi |unas? )?(cien|cientos|docenas|cincuenta|\d+)\b/i,
  /⟧\s*(geben|gibt|bieten|bietet|haben|hat|sammeln|sammelt) (mehr als |über |fast )?(hundert|Hunderte|Dutzende|fünfzig|\d+)\b/i,
  /⟧\s*(ne )?(danno|dà|offrono|offre|hanno|ha|raccolgono|raccoglie) (più di |quasi |una )?(cento|centinaia|decine|cinquanta|\d+)\b/i,
  /⟧\s*(geven|geeft|bieden|biedt|hebben|heeft|verzamelen|verzamelt) (er )?(meer dan |ruim |bijna )?(honderd|honderden|tientallen|vijftig|\d+)\b/i,
  /⟧\s*(tire|tirent|choisit|choisissent) les (cartes|questions)(?![A-Za-z0-9_À-ÿ])/i, /⟧\s*(draws|draw|picks|pick|deals|deal) the (cards|questions)\b/i, /⟧\s*(saca|sacan|elige|eligen) las (cartas|preguntas)\b/i,
  /⟧\s*(zieht|ziehen|wählt|wählen) die (Karten|Fragen)\b/i, /⟧\s*(pesca|pescano|sceglie|scelgono) le (carte|domande)\b/i, /⟧\s*(trekt|trekken|kiest|kiezen) de (kaarten|vragen)\b/i,
  /\bles (jeux|tests|quiz|articles) du site\b/i, /\bthe site's (games|tests|quizzes|articles)\b/i, /\blos (juegos|tests|artículos) de la web\b/i,
  /\bdie (Spiele|Tests|Artikel) der Seite\b/i, /\bi (giochi|test|quiz|articoli) del sito\b/i, /\bde (spellen|spelletjes|tests|artikelen) van de site\b/i,
  /⟧\s*les (rassemble|rassemblent|réunit|réunissent|regroupe|regroupent)(?![A-Za-z0-9_À-ÿ])/i, /⟧\s*(gathers|gather|brings|bring|collects|collect) them\b/i, /⟧\s*(los|las) (reúne|reúnen|recoge|recogen|agrupa|agrupan)\b/i,
  /⟧\s*(versammelt|versammeln|sammelt|sammeln|bündelt|bündeln) sie\b/i, /⟧\s*(li|le) (raccoglie|raccolgono|riunisce|riuniscono)\b/i, /⟧\s*(verzamelt|verzamelen|bundelt|bundelen) ze\b/i,
  /⟧\s*(commence|commencent) par (là|ça)(?![A-Za-z0-9_À-ÿ])/i, /⟧\s*(starts|start|begins|begin) (there|with that)\b/i, /⟧\s*(empieza|empiezan|comienza|comienzan) por ahí(?![A-Za-z0-9_À-ÿ])/i,
  /⟧\s*(fängt|fangen|beginnt|beginnen) (damit|da) an\b/i, /⟧\s*(comincia|cominciano|inizia|iniziano) da lì(?![A-Za-z0-9_À-ÿ])/i, /⟧\s*(begint|beginnen) (daar|daarmee)\b/i,
  // « [la soirée en amoureux à la maison] a ses règles et ses vingt-cinq idées », « L'article
  // sur [...] en donne trente autres », « les [activités de couple en été] prennent le relais »,
  // « ont aussi leur liste » (le week-end pas cher et l'hiver, 30 novembre 2026).
  /⟧\s*(a|ont) (aussi )?(ses|leurs|sa|leur) (règles|idées|liste|propres)(?![A-Za-z0-9_À-ÿ])/i, /⟧\s*(has|have) (its|their) (own )?(rules|ideas|list)\b/i,
  /⟧\s*(tiene|tienen) (también )?sus? (reglas|ideas|lista|propias)\b/i, /⟧\s*(hat|haben) (auch )?(seine|ihre) (Regeln|Ideen|Liste|eigenen)\b/i,
  /⟧\s*(ha|hanno) (anche )?(loro )?(le sue|le loro|la sua|la loro) (regole|idee|lista)\b/i, /⟧\s*(heeft|hebben) (ook )?(zijn|haar|hun) (regels|ideeën|lijst|eigen)\b/i,
  /⟧\s*(en )?(donne|donnent|propose|proposent) (dix|douze|quinze|vingt|trente|quarante|cinquante|soixante) autres(?![A-Za-z0-9_À-ÿ])/i, /⟧\s*(gives|give|has|have|offers|offer) (ten|twenty|thirty|forty|fifty|a dozen|\d+) (more|others)\b/i,
  /⟧\s*(da|dan|tiene|tienen|propone|proponen) otr[oa]s (diez|veinte|treinta|cuarenta|cincuenta|\d+)\b/i, /⟧\s*(gibt|geben|hat|haben|bietet|bieten) (zehn|zwanzig|dreißig|vierzig|fünfzig|\d+) weitere\b/i,
  /⟧\s*ne (dà|danno|ha|hanno|propone|propongono) altr[ei] (dieci|venti|trenta|quaranta|cinquanta|\d+)\b/i, /⟧\s*(geeft|geven|heeft|hebben|biedt|bieden) er nog (tien|twintig|dertig|veertig|vijftig|\d+)\b/i,
  /⟧\s*(take|takes) over\b/i, /⟧\s*(toman|toma) el relevo\b/i, /(?<![A-Za-z0-9_À-ÿ])übernehmen (die |das |der )?⟦/i, /\bprendono il posto (le |i |gli )?⟦/i, /\bnemen (de |het )?⟦[^⟧]*⟧ het over\b/i,
  // « [Le compteur de votre vie à deux] donne les prochaines dates à fêter » (les rituels,
  // 30 novembre 2026) : un outil présenté pour ce qu'il donne.
  /⟧\s*(donne|donnent|affiche|affichent|indique|indiquent) (les |la |le )?(prochaines?|dates?|jours?)(?![A-Za-z0-9_À-ÿ])/i, /⟧\s*(gives|give|shows|show|lists|list) (you )?the (next|dates|days)\b/i,
  /⟧\s*(da|dan|muestra|muestran) las (próximas|fechas)\b/i, /⟧\s*(gibt|geben|zeigt|zeigen|nennt|nennen) (euch |dir )?die (nächsten|Daten)\b/i,
  /⟧\s*(dà|danno|mostra|mostrano) le (prossime|date)\b/i, /⟧\s*(geeft|geven|toont|tonen) (je |jullie )?de (volgende|data)\b/i,
  // « c'est toute l'idée du dossier sur [...] », « des Leitfadens über », « della guida su »
  // (les idées de rendez-vous, 30 novembre 2026).
  /\b(du|au) (dossier|guide) sur(?![A-Za-z0-9_À-ÿ])/i, /\b(des|im|dem) Leitfadens? (über|zu|zur|zum)\b/i, /\b(della|alla|nella|sulla) guida (su|sulla|sul|alla)\b/i,
  /\b(der|den) Leitfaden (über|zu|zur|zum)\b/i, /\b(la|della|alla|nella|sulla) guida (sui|sugli|sulle|sull')/i,
  /\bthe (whole|entire) (guide|article|piece|series) (on|about|to)\b/i, /\b(des ganzen|den ganzen|der ganze) (Leitfadens?|Artikels?|Dossiers?)\b/i, /\bde hele (gids|reeks) over\b/i,
  /⟧\s*(en )?(parle|parlent|parlera) (en détail|plus longuement)(?![A-Za-z0-9_À-ÿ])/i, /⟧\s*(goes|go) into (more |much more )?detail\b/i, /⟧\s*lo (cuenta|cuentan|explica|explican) (en|con) detalle\b/i,
  /⟧\s*(erzählt|erzählen|erklärt|erklären) (es|das) (im Detail|ausführlich)\b/i, /⟧\s*ne (parla|parlano) (in dettaglio|più a lungo)\b/i, /⟧\s*(gaat|gaan) er (uitgebreid|dieper) op in\b/i,
  // « le [classement des signes les plus passionnés] est juste à côté : », « is right next
  // door: », « steht das [...] gleich nebenan: », « staat de [...] hiernaast: » (le signe le
  // plus romantique, 30 novembre 2026) : l'autre page présentée comme voisine.
  /⟧\s*(est|sont) (juste |tout )?à côté\s*[:.;,]/i, /⟧\s*(is|are) (right )?next door\s*[:.;,]/i, /⟧\s*(está|están) (justo )?al lado\s*[:.;,]/i,
  /⟧\s*gleich nebenan\s*[:.;,]/i, /⟧\s*(è|sono) (proprio )?(qui )?accanto\s*[:.;,]/i, /⟧\s*hiernaast\s*[:.;,]/i,
];

const LIEN = /<a\b([^>]*)href="(\/[^"]*)"([^>]*)>([\s\S]*?)<\/a>/g;
const sansBalises = (s) => s.replace(/<[^>]+>/g, '');
const decode = (s) => s.replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&middot;/g, '·').replace(/&[lr]squo;|&#39;/g, "'");

// Un texte coupé en blocs (paragraphes, éléments de liste, encadrés), puis en
// phrases, pour ne jamais lire une phrase à cheval sur deux blocs.
// La phrase qui annonce une autre page n'est pas toujours celle du lien : « Il
// ne vous dit pas [lequel a été le plus sage]. Pour ça, il y a un autre test. »
// Ces tournures-là sont cherchées aussi dans la phrase d'avant et dans celle
// d'après, dans le même paragraphe.
const VOISINE = [
  /\bun autre (test|quiz|jeu|article)\b/i, /\bil y en a un autre\b/i, /\bdeux (tests|quiz) différents\b/i, /\ble second prend le relais\b/i,
  /\bl'autre test\b/i, /\bpour (ça|cela),? il y a\b/i, /\bnos (tests|quiz|jeux|articles)\b/i,
  /\banother (test|quiz|game|article)\b/i, /\bthere's another one\b/i, /\btwo different (tests|quizzes)\b/i, /\bthe second one takes over\b/i,
  /\bthe other (test|quiz)\b/i, /\bour (tests|quizzes|games|articles)\b/i,
  /\botro (test|cuestionario|juego|artículo)\b/i, /\bdos tests distintos\b/i, /\bel segundo toma el relevo\b/i, /\bel otro test\b/i, /\bnuestros (tests|juegos|artículos)\b/i,
  /\bein(en)? (anderen|anderer|weiteren|weiterer) (Test|Quiz|Artikel)\b/i, /\bzwei verschiedene Tests\b/i, /\bder zweite übernimmt\b/i, /\bder andere Test\b/i, /\bunsere (Tests|Spiele|Artikel)\b/i,
  /\bun altro (test|quiz|gioco|articolo)\b/i, /\bdue test diversi\b/i, /\bil secondo prende il posto\b/i, /\bl'altro test\b/i, /\bi nostri (test|giochi|articoli)\b/i,
  /\been (andere|aparte) (test|quiz)\b/i, /\btwee verschillende tests\b/i, /\bde tweede neemt het over\b/i, /\bde andere test\b/i, /\bonze (tests|spellen|artikelen)\b/i,
];

// Une phrase qui n'est qu'un lien, posée en fin de paragraphe ou d'élément de
// liste après ce qu'il dit (« Il a besoin qu'on lui résiste un peu. [Le Bélier
// avec chacun des 12 signes]. », « [Le classement complet de la fidélité]. ») :
// un renvoi, même sans verbe (le cocon des signes, 30 novembre 2026). En tête
// ou au milieu d'un paragraphe, une phrase entièrement liée est une phrase du
// texte (« [Le contrôle n'a pas toujours l'air d'un ordre]. »), et une liste de
// liens sans ponctuation (le sommaire d'un pilier) n'en est pas une.
export const SEUL_EN_FIN = /^\s*[«“"„]?\s*⟦[^⟧]+⟧\s*[»”"“]?\s*[.!…]\s*$/;

// Une phrase sans lien qui annonce quand même d'autres pages (« Chaque point a son
// article à part », « et renvoie vers huit articles », « le site a tout un dossier
// dessus », 30 novembre 2026) : elle se lit sans lien, mais elle fait le même travail.
const ANNONCE = [
  /\b(chaque|chacun de ces) (point|question|sujet|moment|signe)\b[^.]{0,60}\ba (aussi |également )?(son|sa) (propre )?(article|page)\b/i, /\bet un article pour (chacun|chacune)\b/i, /\brenvoie (vers|à) (huit|\d+|plusieurs|d'autres) articles\b/i,
  /\b(huit|\d+) articles pour aller plus loin\b/i, /\ble site (a|propose) (tout un|un) (dossier|guide)\b/i, /\btout un dossier (dessus|là-dessus|sur ce sujet)\b/i,
  /\b(each|every) (point|question|topic|subject|stage|moment|sign)\b[^.]{0,60}\bhas (also )?(its own|an)\b[^.]{0,25}\b(article|page)\b/i, /\band an article for each\b/i, /\b(links|points) (to|towards) (eight|\d+|several|other) articles\b/i,
  /\b(eight|\d+) articles to go further\b/i, /\bthe site has (a whole|an entire) (guide|series)\b/i,
  /\bcada (punto|pregunta|tema|asunto|cuestión|momento|signo)\b[^.]{0,60}\btiene (también |además )?su (propio |propia )?(artículo|página)(?![A-Za-z0-9_À-ÿ])/i, /\by un artículo para cada un[oa](?![A-Za-z0-9_À-ÿ])/i, /\b(remite|lleva) a (ocho|\d+|varios|otros) artículos\b/i,
  /\b(ocho|\d+) artículos para ir más (lejos|allá)(?![A-Za-z0-9_À-ÿ])/i, /\bla web tiene toda una guía\b/i,
  /\bjede[rs]? (Punkt|Frage|Thema|Moment|Zeichen)\b[^.]{0,60}\bhat (auch |außerdem )?((seinen|ihren) eigenen\b[^.]{0,25}\bArtikel|(seine|ihre) eigene Seite)\b/i, /\bund zu jede[rm]? (davon )?ein(en)? Artikel\b/i, /\bverweist auf (acht|\d+|mehrere|weitere) Artikel\b/i,
  /\b(acht|\d+) Artikel zum Weiterlesen\b/i, /\bdie Seite hat einen ganzen Leitfaden\b/i,
  /\bogni (punto|domanda|tema|argomento|questione|momento|segno)\b[^.]{0,60}\bha (anche )?(il suo (proprio )?articolo|la sua (propria )?pagina)\b/i, /\be un articolo per ciascun[oa]\b/i, /\brimanda a (otto|\d+|diversi|altri) articoli\b/i,
  /\b(otto|\d+) articoli per andare (oltre|più a fondo)\b/i, /\bil sito ha una guida intera\b/i,
  /\belke? (punt|vraag|onderwerp|moment|teken)\b[^.]{0,60}\bheeft (ook |daarnaast )?(een |zijn |haar )?eigen\b[^.]{0,25}\b(artikel|pagina)\b/i, /\ben voor elk(e)? (ervan )?een artikel\b/i, /\bverwijst naar (acht|\d+|meerdere|andere) artikelen\b/i,
  /\b(acht|\d+) artikelen om verder te lezen\b/i, /\bde site heeft er een hele gids over\b/i,
];

// Un texte coupé en blocs (paragraphes, éléments de liste, encadrés), puis
// chaque bloc en phrases : une phrase n'est jamais lue à cheval sur deux blocs.
function blocsDePhrases(texte) {
  const blocs = texte.split(/<\/?(?:p|li|ul|ol|aside|blockquote|h[1-6]|div|figure|figcaption|table|tr|td|th)\b[^>]*>|`/i);
  const out = [];
  for (const b of blocs) {
    const t = b.replace(/\s+/g, ' ').trim();
    if (t) out.push(t.split(/(?<=[.!?…])\s+(?=[«“"„¿¡A-ZÀ-Ý<\[])/));
  }
  return out;
}

export function supportsDe(texte) {
  const trouves = [];
  for (const bloc of blocsDePhrases(texte)) {
    bloc.forEach((p, i) => {
      const liens = [...p.matchAll(LIEN)].filter((m) => !/blog-read-also|blog-cta-btn/.test(m[1] + m[3]));
      if (!liens.length) {
        const seule = decode(sansBalises(p));
        const rx = ANNONCE.find((r) => r.test(seule));
        if (rx) trouves.push({ cible: '(sans lien)', ancre: '', phrase: seule.slice(0, 400), raison: `annonce sans lien ${rx}` });
        return;
      }
      const phrase = decode(sansBalises(p));
      const nette = decode(p.replace(/<a\b[^>]*>/g, '⟦').replace(/<\/a>/g, '⟧').replace(/<[^>]+>/g, ''));
      let motif = PHRASE.find((rx) => rx.test(phrase)) || existeAvant(nette) || negationAvant(nette)
        || CONSIGNE.find((rx) => rx.test(nette)) || RENVOI.find((rx) => rx.test(nette))
        || (i > 0 && i === bloc.length - 1 && SEUL_EN_FIN.test(nette) ? SEUL_EN_FIN : null);
      let raison = motif ? `tournure ${motif}` : '';
      if (!motif) {
        for (const j of [i - 1, i + 1]) {
          if (j < 0 || j >= bloc.length) continue;
          const voisine = decode(sansBalises(bloc[j]));
          const rx = VOISINE.find((r) => r.test(voisine));
          if (rx) { motif = rx; raison = `phrase voisine ${rx} : « ${voisine.slice(0, 120)} »`; break; }
        }
      }
      for (const m of liens) {
        const ancre = decode(sansBalises(m[4])).trim();
        const nomme = ANCRE.test(ancre);
        if (motif || nomme) {
          trouves.push({ cible: m[2], ancre, phrase: nette.replace(/⟦/g, '[').replace(/⟧/g, ']').slice(0, 400), raison: motif ? raison : 'ancre qui nomme la page' });
        }
      }
    });
  }
  return trouves;
}

function* chaines(o, chemin) {
  if (typeof o === 'string') { yield [chemin, o]; return; }
  if (Array.isArray(o)) { for (let i = 0; i < o.length; i++) yield* chaines(o[i], `${chemin}[${i}]`); return; }
  if (o && typeof o === 'object') for (const [k, v] of Object.entries(o)) yield* chaines(v, chemin ? `${chemin}.${k}` : k);
}

export function supportsDuFichier(f) {
  const brut = fs.readFileSync(f, 'utf8');
  const res = [];
  if (f.endsWith('.json')) {
    let page;
    try { page = JSON.parse(brut); } catch { return res; }
    for (const [chemin, s] of chaines(page, '')) if (s.includes('<a ') || ANNONCE.some((rx) => rx.test(s))) for (const t of supportsDe(s)) res.push({ chemin, ...t });
  } else {
    for (const t of supportsDe(brut)) res.push({ chemin: 'article', ...t });
  }
  return res;
}

function tousLesFichiers() {
  const out = [];
  for (const l of LANGUES) {
    const d = path.join(RACINE, l);
    if (fs.existsSync(d)) for (const f of fs.readdirSync(d)) if (f.endsWith('.json')) out.push(path.join(d, f));
    const b = path.join(RACINE, 'data', 'blog', l);
    if (fs.existsSync(b)) for (const f of fs.readdirSync(b)) if (f.endsWith('.ts')) out.push(path.join(b, f));
  }
  return out;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const fichiers = process.argv.length > 2 ? process.argv.slice(2) : tousLesFichiers();
  // Un chemin introuvable fait échouer le contrôle : ignoré sans rien dire, un
  // chemin écrit depuis le mauvais dossier laissait tout passer au vert.
  const absents = fichiers.filter((f) => !fs.existsSync(f));
  if (absents.length) {
    for (const f of absents) console.log(`introuvable : ${f}`);
    console.log(`\n${absents.length} fichier(s) introuvable(s), rien n'a été contrôlé (les chemins se lisent depuis ${process.cwd()}).`);
    process.exit(2);
  }
  let n = 0;
  for (const f of fichiers) {
    for (const t of supportsDuFichier(f)) {
      n++;
      console.log(`${path.relative(process.cwd(), f)} | ${t.chemin} | ${t.cible} | ${t.raison}\n    ${t.phrase}`);
    }
  }
  if (n) {
    console.log(`\n${n} lien(s) posé(s) sur une phrase qui annonce une autre page, ou sur une ancre qui la nomme.`);
    console.log('Le lien va sur des mots déjà écrits plus haut, qui disent le sujet de la page visée ; la phrase qui ne servait qu\'à le porter disparaît.');
    process.exit(1);
  }
  console.log(`${fichiers.length} fichier(s) lu(s) : aucune phrase-support.`);
}
