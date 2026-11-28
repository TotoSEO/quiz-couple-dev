import type { BlogArticleData } from '@/types/blog';
import { AUTHORS } from '@/data/blog/authors';

const article: BlogArticleData = {
  slug: "paartherapie-uebungen",
  title: "10 Paartherapie-Übungen, die ihr zu Hause machen könnt",
  metaTitle: "Paartherapie-Übungen: 10 Übungen für zu Hause",
  metaDescription: "Zehn Paartherapie-Übungen für zu Hause: reden ohne zu unterbrechen, die Zwanzig-Minuten-Pause, der sanfte Einstieg, das Wochengespräch, und wie ihr sie macht.",
  featuredImage: "/blog/exercices-therapie-de-couple.webp",
  featuredImageAlt: "Die beiden Quiz-Couple-Figuren zu beiden Seiten eines Küchentischs, zwischen ihnen eine Sanduhr und zwei Tassen",
  publishedAt: "2026-12-10T08:30:00+01:00",
  author: AUTHORS['thomas'],
  excerpt: "Zehn Übungen, die Paartherapeuten zwischen zwei Sitzungen mitgeben, Schritt für Schritt erklärt, damit ihr sie zu Hause macht, mit oder ohne Therapie.",
  introduction: `<p>Paartherapie-Übungen sind Dinge, die ihr zu zweit, bei euch zu Hause, macht, um zu lernen, anders miteinander zu reden. Therapeuten geben sie zwischen zwei Sitzungen mit, weil sich das Paar zu Hause verändert, nicht in der Praxis. Und <strong>die meisten lassen sich ohne Therapie machen</strong>, vorausgesetzt, ihr seid zu zweit, die es versuchen wollen.</p>
<p>Hier sind zehn davon, unter den meistgenutzten, mit der Art, sie anzugehen. Fangt mit einer einzigen an. Die, die euch am meisten anspricht, oder die, die euch am meisten Angst macht, ist oft dieselbe.</p>`,
  quickSummary: [
    "Die wirksamsten Übungen sind sehr einfach: abwechselnd reden, wiederholen, sich einmal am Tag etwas Positives sagen.",
    "Die Zwanzig-Minuten-Pause bei einem Streit kommt aus der Gottman-Methode: Ab einem gewissen Stress hört man nichts mehr.",
    "Die Art, ein schwieriges Gespräch zu beginnen, entscheidet oft über sein Ende: Man übt sie wie eine Bewegung im Sport.",
    "Ein fester Termin jede Woche, nur um über die Beziehung zu reden, verhindert, dass sich die Themen bis zur Explosion anhäufen.",
    "Eine Übung, zweimal gemacht, bringt nichts. Such dir eine aus, halte sie drei Wochen durch, und erst dann kommt die nächste dazu.",
  ],
  sections: [
    {
      id: "die-10-uebungen",
      title: "Die 10 Übungen",
      content: `<ol class="blog-liste-reperes">
<li><a href="#abwechselnd-reden">Abwechselnd reden, und wiederholen</a></li>
<li><a href="#die-zwanzig-minuten-pause">Die Zwanzig-Minuten-Pause</a></li>
<li><a href="#der-sanfte-einstieg">Der sanfte Einstieg</a></li>
<li><a href="#eine-sache-pro-tag">Eine geschätzte Sache pro Tag</a></li>
<li><a href="#das-stressgespraech">Das Gespräch zum Stressabbau</a></li>
<li><a href="#das-wiedersehen">Das Ritual des Wiedersehens</a></li>
<li><a href="#die-fragen">Die Fragen, die man sich nicht mehr stellt</a></li>
<li><a href="#das-wochengespraech">Das Wochengespräch</a></li>
<li><a href="#die-saetze-die-entschaerfen">Die Sätze, die entschärfen</a></li>
<li><a href="#die-bitte-der-woche">Die Bitte der Woche</a></li>
</ol>`,
    },
    {
      id: "abwechselnd-reden",
      title: "1. Abwechselnd reden, und wiederholen",
      content: `<p>Das ist die Grundübung, die fast alle Therapeuten schon in der ersten Sitzung machen lassen. Sucht euch ein Thema, das ärgert, nicht das schlimmste, ein mittleres. Einer redet drei bis fünf Minuten, ohne unterbrochen zu werden. Kein Wort, kein Seufzer, kein „Ja, aber“. Dann <strong>wiederholt der andere, was er verstanden hat</strong>, in eigenen Worten: „Wenn ich dich richtig verstehe, hat dich verletzt, dass ich nicht Bescheid gesagt habe.“ Der Erste bestätigt oder korrigiert. Und erst danach werden die Rollen getauscht.</p>
<p>Das klingt albern, und es ist unglaublich schwer. Beim ersten Mal werdet ihr euch nach vierzig Sekunden ins Wort fallen. Und ihr werdet entdecken, dass ihr oft auf einen Satz geantwortet habt, den der andere gar nicht gesagt hatte. Therapeuten, die mit dieser Sprecher-Zuhörer-Technik arbeiten, nutzen sie seit den 1990er-Jahren, gerade weil sie diesen Reflex bricht.</p>`,
    },
    {
      id: "die-zwanzig-minuten-pause",
      title: "2. Die Zwanzig-Minuten-Pause",
      content: `<p>Wenn ein Streit hochkocht, zieht der Körper mit: Das Herz schlägt schneller, die Hände verkrampfen, und ab einem bestimmten Punkt hört man nicht mehr, was der andere sagt, man verteidigt sich nur noch. John Gottman hat das in seinem Labor gemessen, indem er <a href="/de/vier-apokalyptische-reiter-test/">Paaren beim Streiten</a> Sensoren angelegt hat. <strong>Ab einem bestimmten Puls bringt Diskutieren nichts mehr.</strong></p>
<p>Die Übung: Vereinbart in Ruhe ein Wort oder eine Geste, die „Pause“ bedeutet. Wenn einer von beiden sie macht, hört das Gespräch auf, ohne Diskussion. Jeder geht für mindestens zwanzig Minuten seiner Wege und macht etwas anderes als grübeln: laufen, lesen, aufräumen. Dann macht ihr weiter, und meistens ist das Gespräch möglich geworden. Was nicht funktioniert, ist türenknallend zu gehen, ohne zu sagen, wann man wiederkommt: Für den anderen ist das keine Pause, sondern ein Verlassenwerden.</p>`,
      tip: "Die Pause funktioniert nur, wenn der, der sie verlangt, wiederkommt. Sagt gleich „Wir reden in einer halben Stunde weiter“ oder „heute Abend nach dem Essen“. Eine Pause ohne Rückkehrzeit ist eine Flucht.",
    },
    {
      id: "der-sanfte-einstieg",
      title: "3. Der sanfte Einstieg",
      content: `<p>In seinen Beobachtungen hat Gottman festgestellt, dass die Art, wie ein Gespräch beginnt, sehr gut vorhersagt, wie es endet: Eine Diskussion, die mit einem Angriff beginnt, endet fast immer schlecht, selbst wenn sich einer danach Mühe gibt.</p>
<p>Die Übung besteht darin, den ersten Satz zu üben, wie man eine Bewegung im Sport übt. Die Form, die funktioniert, ist immer dieselbe: <strong>was ich fühle, wobei, und was ich brauche</strong>. „Ich fühle mich allein, wenn du nach Hause kommst und direkt ans Handy gehst. Ich bräuchte vorher zehn Minuten mit dir.“ Vergleich das mit „Du bist natürlich schon wieder am Handy“. Das Thema ist dasselbe; die Fortsetzung wird es nicht sein.</p>
<p>Übt das in Ruhe, bei Themen, die noch nicht ärgern, damit die Form zum Reflex wird an dem Tag, an dem es zählt.</p>`,
    },
    {
      id: "eine-sache-pro-tag",
      title: "4. Eine geschätzte Sache pro Tag",
      content: `<p>Paare, denen es gut geht, sagen sich viel mehr Positives als Negatives, selbst wenn sie streiten. Die, denen es schlecht geht, haben die Gewohnheit verloren: Nach ein paar Jahren bemerkt man nicht mehr, was der andere gut macht, nur noch, was er vergisst.</p>
<p>Die Übung ist ganz einfach: Jeden Tag sagt jeder dem anderen eine Sache, die er geschätzt hat. Eine kleine. „Danke, dass du Brot geholt hast“, „Ich fand es schön, dass du meine Mutter angerufen hast“, „Du warst lustig heute Abend“. Kein „aber“ dahinter. Macht das drei Wochen, und ihr werdet sehen, dass ihr den anderen wieder anders anschaut, weil ihr abends etwas zu sagen sucht.</p>`,
    },
    {
      id: "das-stressgespraech",
      title: "5. Das Gespräch zum Stressabbau",
      content: `<p>Noch eine Übung aus der Gottman-Methode, und eine der am leichtesten umzusetzenden. Jeden Tag, fünfzehn bis zwanzig Minuten lang, erzählt jeder, was ihn an seinem Tag gestresst hat. Die Arbeit, der Verkehr, ein Kollege, die Kinder. Mit einer Regel: <strong>Der andere hört zu und unterstützt, er gibt keinen Rat</strong>. Kein „Du hättest ihm einfach sagen sollen, dass...“. Nur „Das ist ätzend“, „Ich versteh dich“, „Das hat er echt gemacht?“.</p>
<p>Das ändert zwei Dinge. Erstens fällt der Stress von draußen nicht mehr auf die Beziehung zurück. Zweitens fangt ihr wieder an, euch von eurem Leben zu erzählen, was viele Paare aufgehört haben, ohne es zu merken. Wenn ihr an dem Punkt seid, nur noch über Organisatorisches zu reden, müsst ihr hier anfangen, lange bevor ihr euch fragt, <a href="/de/blog/wann-paartherapie/">ob es Zeit ist, sich Hilfe zu holen</a>.</p>`,
    },
    {
      id: "das-wiedersehen",
      title: "6. Das Ritual des Wiedersehens",
      content: `<p>Der Moment, in dem ihr euch abends wiederseht, sagt viel über ein Paar. Ein „Hallo“, ohne den Blick vom Bildschirm zu heben, oder zwei Minuten echte Aufmerksamkeit?</p>
<p>Die Übung: Wenn einer nach Hause kommt, hört der andere auf, kommt her, und ihr nehmt euch zwei Minuten. Ein Kuss, der länger als eine Sekunde dauert, eine Frage zum Tag, und das war's. Gottman empfiehlt sogar einen Kuss von sechs Sekunden, lang genug, dass man ihn nicht nebenbei machen kann, während man an etwas anderes denkt. Das bringt einen zum Schmunzeln, aber probiert es: Sechs Sekunden sind lang, und das ändert den Ton des ganzen Abends.</p>`,
    },
    {
      id: "die-fragen",
      title: "7. Die Fragen, die man sich nicht mehr stellt",
      content: `<p>Nach ein paar Jahren glaubt man, alles über den anderen zu wissen, und hört auf zu fragen. Nur verändert sich der andere: seine Wünsche, seine Ängste, das, wovon er in fünf Jahren träumt. Viele Paare entdecken in der Sitzung Dinge, von denen sie keine Ahnung hatten.</p>
<p>Die Übung: einmal pro Woche eine echte Frage, deren Antwort ihr nicht kennt. „Worauf warst du dieses Jahr stolz?“, „Wovor hast du gerade Angst?“, „Was würdest du an unseren Wochenenden ändern?“. Die Seite hat Hunderte davon, nach Thema sortiert, auf der Seite der <a href="/de/fragen-fuer-paare/">Fragen, die man sich als Paar stellen kann</a>, mit einer Zufallsauswahl für die, die nicht wissen, wo sie anfangen sollen.</p>`,
    },
    {
      id: "das-wochengespraech",
      title: "8. Das Wochengespräch",
      content: `<p>Viele Streits explodieren, weil sich die Themen drei Wochen lang angesammelt haben, ohne dass man darüber geredet hat. Die Übung, die manche Therapeuten „Paarmeeting“ nennen, besteht darin, <strong>jede Woche einen festen Termin zu blocken, eine halbe Stunde, nur um über die Beziehung zu reden</strong>. Nicht über die Logistik, über die Beziehung: was diese Woche gut war, wo es gehakt hat, was man sich für die kommende Woche wünscht.</p>
<p>Das klingt nicht sehr romantisch, so gesagt. Aber Paare, die das machen, reden über ihre Probleme, wenn sie klein sind, und genau das verhindert, dass sie groß werden. Und nichts spricht dagegen, danach essen zu gehen.</p>`,
    },
    {
      id: "die-saetze-die-entschaerfen",
      title: "9. Die Sätze, die entschärfen",
      content: `<p>In jedem Streit gibt es Momente, in denen einer von beiden etwas versucht, um die Lage zu beruhigen: einen Witz, ein „Warte, das habe ich schlecht ausgedrückt“, eine Hand auf dem Arm. Gottman nennt das Reparaturversuche, und er hat festgestellt, dass stabile Paare sich nicht dadurch unterscheiden, dass sie weniger streiten, sondern dadurch, dass <strong>diese Versuche gehört werden</strong>.</p>
<p>Die Übung macht man in Ruhe, zu zweit. Jeder sagt dem anderen, was ihm mitten im Streit hilft, runterzukommen. Für den einen ist es, wenn man ihm sagt „Ich liebe dich, auch jetzt“. Für den anderen ist es, wenn man einen kleinen Teil der Schuld eingesteht. Schreibt sie auf. Und beim nächsten Mal, wenn es hochkocht, nutzt sie. Die ersten zwei Male wirkt das künstlich, dann wird es natürlich.</p>`,
    },
    {
      id: "die-bitte-der-woche",
      title: "10. Die Bitte der Woche",
      content: `<p>Viele Vorwürfe sind Bitten, die man nie ausgesprochen hat. Man nimmt dem anderen übel, dass er es nicht errät, obwohl man nichts gesagt hat. Die Übung: Jede Woche äußert jeder dem anderen gegenüber <strong>eine genaue, machbare und positive Bitte</strong>. Nicht „Sei präsenter“, sondern „Ich hätte gern, dass wir Dienstag und Donnerstag ohne Handy essen“. Nicht „Hör auf zu meckern“, sondern „Ich hätte gern, dass du mir eine Sache sagst, die dir an meinem Tag gefallen hat“.</p>
<p>Der andere darf verhandeln. Aber wenn er Ja sagt, macht er es. Nach einem Monat habt ihr jeder vier kleine Dinge verändert, und das ist oft mehr, als ein großes Gespräch über „uns beide“ gebracht hätte.</p>`,
    },
    {
      id: "womit-anfangen",
      title: "Womit anfangen, und wann es nicht reicht",
      content: `<p>Nicht mit allen gleichzeitig. Sucht euch eine Übung aus, eine einzige, und haltet sie drei Wochen durch, bevor ihr eine weitere dazunehmt. Die ersten beiden der Liste sind gute Ausgangspunkte, wenn ihr viel streitet; die vierte und die fünfte, wenn ihr euch entfernt habt, ohne zu streiten.</p>
<p>Wenn ihr nicht wisst, wo es in eurer Beziehung hakt, gibt es eine Möglichkeit, es schwarz auf weiß zu sehen: Die Seite bietet eine <a href="/de/beziehungsanalyse/" data-bilan-src="article-therapie">Beziehungsanalyse mit hundert Fragen, jeder auf seinem Handy</a>, deren Bericht Bereich für Bereich zeigt, wo ihr einer Meinung seid und wo nicht. So könnt ihr die Übung wählen, die etwas bringt, statt aufs Geratewohl zu üben.</p>
<p>Und es gibt Situationen, in denen die Übungen nicht reichen: wenn einer von beiden sie nicht machen will, wenn eine Affäre dazwischenliegt, wenn jeder Versuch im Streit endet. Das ist kein Scheitern, es ist das Zeichen, dass ein Dritter nützlich wäre. <a href="/de/blog/paartherapie/">Der Leitfaden zur Paartherapie</a> erklärt, wie sie abläuft und wie man eine findet. Und wenn ihr mitten im Sturm steckt, gibt es zuerst <a href="/de/blog/beziehungskrise-was-tun/">die Schritte, wenn die Beziehung in der Krise ist</a>.</p>
<a href="/de/blog/paartherapie/" class="blog-read-also"><span class="blog-read-also-icon"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg></span><span class="blog-read-also-content"><span class="blog-read-also-label">Lies auch</span><span class="blog-read-also-title">Paartherapie: wie sie abläuft, was sie kostet und wie ihr anfangt</span></span><svg class="blog-read-also-arrow" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 12h14"/><path d="M12 5l7 7-7 7"/></svg></a>`,
    },
  ],
};

export default article;
