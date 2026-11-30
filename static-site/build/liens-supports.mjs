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
const LANGUES = ['fr', 'en', 'es', 'de', 'it', 'nl'];

// Les tournures qui annoncent une autre page : il suffit qu'elles soient dans
// la phrase du lien.
export const PHRASE = [
  // français
  /\bun autre (test|quiz|jeu|article)\b/i, /\bune autre question\b/i, /\bil y en a un autre\b/i,
  /\bon a (un|une) (test|quiz|jeu|liste|article)\b/i, /\ble site (a|propose)\b/i, /\bl'article sur\b/i, /\ble dossier sur\b/i,
  /\bnotre (test|quiz|article|jeu|guide)\b/i, /\bce test-là\b/i, /\bmieux vaut un test\b/i,
  /\b(un|le|ce) (test|quiz|jeu) (fait pour|pour savoir|sur |qui (vous |te )?(pose|regarde|mesure|trouve|aide|dit|note))/i,
  /\bpour aller plus loin\b/i, /\bpour en savoir plus\b/i, /\bpour en trouver d'autres\b/i,
  /\bun bon point de départ\b/i, /\baident? à y voir (plus )?clair\b/i, /\bpose (la|cette) question\b/i,
  /\bil (existe|y a) (aussi |même |également |encore )?(un|une) (test|quiz|jeu|liste|version)\b/i, /\bun test (à part|dédié)\b/i,
  /\b(sont|est) (tous )?réunis (au même endroit|sur une (seule )?page|ici)\b/i,
  /\b(deux|trois|d'autres|plusieurs) (tests|quiz|jeux|articles) (s'en occupent|regardent|répondent|mesurent|vont)\b/i,
  /\bil (existe|y a) (aussi |même |également |encore )?(un|une) (article|page|dossier|guide)\b/i,
  /\b(celui|celle) sur (?!lequel|laquelle)/i,
  /\bles autres (quiz|tests|jeux)\b/i, /\bdans la même (veine|ambiance)\b/i, /\b(marche|fonctionne) sur le même principe\b/i,
  /\b(font|fait|prennent|prend) (très )?bien le relais\b/i, /\bprennent le relais\b/i, /\bnos (dilemmes|quiz|tests|jeux|articles)\b/i,
  /\bpour continuer (la soirée|dans l'ambiance)\b/i, /\bsi vous aimez le format\b/i, /\bs'enchaînent bien\b/i,
  /\bvous (aimiez|aimerez|aimeriez) aussi\b/i, /\bvous plaira aussi\b/i, /\bse lisent ailleurs\b/i, /\bc'est encore autre chose\b/i,
  // anglais
  /\banother (test|quiz|game|article)\b/i, /\bthat's another (question|test|quiz)\b/i, /\bthere's another one\b/i,
  /\bwe have (a|an) (test|quiz|game|list|article)\b/i, /\bthe site (has|offers)\b/i, /\bthe (article|guide) (on|about)\b/i,
  /\bour (test|quiz|article|game|guide)\b/i, /\b(a|the) (test|quiz|game) (made for|to find out|on |that (asks|looks|measures|finds|helps|rates))/i,
  /\bto go further\b/i, /\bto find out more\b/i, /\ba good (starting point|place to start)\b/i,
  /\bhelps? (you )?see (more )?clearly\b/i, /\basks (the|that|this) question\b/i, /\bthere('s| is| are) (also )?(a|an|another) (test|quiz|game|list)\b/i, /\b(are|is) (all )?(gathered|collected) (in one place|on (a|one) (single )?page)\b/i,
  /\b(two|three|other|several) (tests|quizzes|games|articles) (handle|look|answer|measure|go)\b/i, /\bthe one (on|about) (?!which)/i,
  /\bthe other (quizzes|tests|games)\b/i, /\bin the same vein\b/i, /\bworks on the same principle\b/i, /\bour (dilemmas|quizzes|tests|games|articles)\b/i,
  /\bif you like the format\b/i, /\bchain nicely\b/i, /\byou('ll| will) (also )?(enjoy|like|love)\b/i, /\bare read elsewhere\b/i,
  // espagnol
  /\botro (test|cuestionario|juego|artículo)\b/i, /\b(hay|existe) (también )?(un|una) (test|cuestionario|juego|lista)\b/i, /\botra pregunta\b/i, /\bhay otro\b/i,
  /\btenemos (un|una) (test|cuestionario|juego|lista)\b/i, /\bla web (tiene|propone)\b/i, /\bel artículo sobre\b/i,
  /\bnuestro (test|cuestionario|artículo|juego)\b/i, /\bpara ir más (lejos|allá)\b/i, /\bpara saber más\b/i,
  /\bun buen punto de partida\b/i, /\bayudan? a ver (más )?claro\b/i, /\b(hace|plantea) (la|esa|esta) pregunta\b/i, /\breunidos en (una (sola )?página|un (mismo|solo) (sitio|lugar))\b/i,
  /\b(dos|tres|otros|varios) (tests|cuestionarios|juegos|artículos) (se ocupan|miran|responden|miden|van)\b/i,
  /\blos otros (quiz|tests|juegos)\b/i, /\ben la misma línea\b/i, /\bnuestros (dilemas|quiz|tests|juegos|artículos)\b/i, /\bsi os gusta el formato\b/i, /\bencajan bien después\b/i, /\bos (guste|gustará) también\b/i, /\bse leen en otro sitio\b/i,
  // allemand
  /\bein (anderer|weiterer|eigener) (Test|Quiz|Artikel)\b/i, /\beine andere Frage\b/i, /\bes gibt (auch )?(einen Test|ein Quiz|ein Spiel|eine Liste)\b/i, /\bwir haben (einen|ein|eine) (Test|Quiz|Spiel|Liste)\b/i,
  /\bdie Seite (hat|bietet)\b/i, /\bder Artikel über\b/i, /\bunser(en|em|er)? (Test|Quiz|Artikel)\b/i,
  /\bum weiterzugehen\b/i, /\bwer weitergehen will\b/i, /\bein guter Ausgangspunkt\b/i,
  /\bhilft, klarer zu sehen\b/i, /\bstellt (die|diese) Frage\b/i, /\b(alle )?(an einem Ort|auf einer (einzigen )?Seite) (gesammelt|versammelt)\b/i,
  /\b(zwei|drei|andere|mehrere) (Tests|Quiz|Spiele|Artikel) (kümmern|schauen|antworten|messen|gehen)\b/i,
  /\bdie anderen (Quiz|Tests|Spiele)\b/i, /\bunsere (Dilemmas|Quiz|Tests|Spiele|Artikel)\b/i, /\bwenn euch das Format gefällt\b/i, /\bgefällt euch (wahrscheinlich )?auch\b/i,
  // italien
  /\bun altro (test|quiz|gioco|articolo)\b/i, /\bun'altra domanda\b/i, /\b(c'è|esiste) (anche )?(un|una) (test|quiz|gioco|lista)\b/i, /\bce n'è un altro\b/i,
  /\babbiamo (un|una) (test|quiz|gioco|lista)\b/i, /\bil sito (ha|propone)\b/i, /\bl'articolo su\b/i, /\bil nostro (test|quiz|articolo|gioco)\b/i,
  /\bper (approfondire|andare oltre)\b/i, /\bun buon punto di partenza\b/i,
  /\baiutano? a vederci (più )?chiaro\b/i, /\bfa (la|questa) domanda\b/i, /\b(sono )?riuniti in (un'unica pagina|un solo posto|una sola pagina)\b/i,
  /\b(due|tre|altri) (test|quiz|giochi|articoli) (se ne occupano|guardano|rispondono|misurano|vanno)\b/i,
  /\bgli altri (quiz|test|giochi)\b/i, /\bi nostri (dilemmi|quiz|test|giochi|articoli)\b/i, /\bse vi piace il formato\b/i, /\bvi piacerà anche\b/i, /\bsi leggono altrove\b/i,
  // néerlandais
  /\been (andere|aparte) (test|quiz)\b/i, /\been andere vraag\b/i, /\ber (is|bestaat) (ook )?een (test|quiz|spel|lijst)\b/i, /\bwe hebben (een) (test|quiz|spel|lijst)\b/i,
  /\bde site (heeft|biedt)\b/i, /\bhet artikel over\b/i, /\bonze (test|quiz|artikel)\b/i,
  /\bom verder te gaan\b/i, /\been goed (beginpunt|vertrekpunt)\b/i, /\bstelt (de|die|deze) vraag\b/i, /\bbij elkaar op (één pagina|één plek)\b/i,
  /\b(twee|drie|andere) (tests|quizzen|spellen|artikelen) (kunnen|kijken|meten|gaan)\b/i,
  /\bde andere (quizzen|tests|spellen)\b/i, /\bonze (dilemma's|quizzen|tests|spellen|artikelen)\b/i, /\bhet ook leuk vindt\b/i,
  // une autre page qui « en dira plus » que celle-ci, dans les six langues
  /\bvous (en )?(apprendr|dir)(a|ont) (beaucoup |bien |un peu )?plus\b/i, /\ben (dira|diront|dit|disent) (beaucoup |bien )?plus( long)?\b/i,
  /\bwill (teach|tell) you (a lot |much |far )?more\b/i, /\btells? you (a lot |much |far )?more than\b/i,
  /\bos (enseñar|dir)án? (mucho |bastante )?más\b/i, /\bdicen? (mucho |bastante )?más que\b/i,
  /\b(bringt|bringen|sagt|sagen|verrät|verraten) euch (viel |deutlich )?mehr\b/i,
  /\bvi (insegner|dir)(à|anno) (molto |ben )?(di )?più\b/i, /\bdicono? (molto )?(di )?più di\b/i,
  /\bleer je\b.{0,80}\b(veel )?meer dan\b/i, /\b(zegt|vertelt|vertellen|zeggen) (je|jullie) (veel )?meer\b/i,
  // « [ce qui vous retient au moment de la rencontre] est l'étape suivante »
  /\b(est|sera|c'est) (la prochaine étape|l'étape suivante)\b/i, /\b(is|would be) the next step\b/i, /\bes el (siguiente|próximo) paso\b/i,
  /\bder nächste Schritt\b/i, /\bè il passo successivo\b/i, /\bil prossimo passo\b/i, /\bde volgende stap\b/i,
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
const ANCRE = /(?<![\p{L}\p{N}_])(tests?|quiz|quizz|article|articles|artículo|artikel|articolo|cuestionario|évaluation de couple|relationship assessment|evaluación de pareja|beziehungscheck|valutazione di coppia|relatiecheck)(?![\p{L}\p{N}_])/iu;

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
      if (!liens.length) return;
      const phrase = decode(sansBalises(p));
      const nette = decode(p.replace(/<a\b[^>]*>/g, '⟦').replace(/<\/a>/g, '⟧').replace(/<[^>]+>/g, ''));
      let motif = PHRASE.find((rx) => rx.test(phrase)) || existeAvant(nette) || negationAvant(nette);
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
    for (const [chemin, s] of chaines(page, '')) if (s.includes('<a ')) for (const t of supportsDe(s)) res.push({ chemin, ...t });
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
  let n = 0;
  for (const f of fichiers) {
    if (!fs.existsSync(f)) continue;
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
