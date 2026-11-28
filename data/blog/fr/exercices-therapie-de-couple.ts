import type { BlogArticleData } from '@/types/blog';
import { AUTHORS } from '@/data/blog/authors';

const article: BlogArticleData = {
  slug: "exercices-therapie-de-couple",
  title: "10 exercices de thérapie de couple à faire à la maison",
  metaTitle: "Exercices de thérapie de couple : 10 à faire à la maison",
  metaDescription: "Dix exercices de thérapie de couple à faire chez vous : parler sans se couper, la pause de vingt minutes, le démarrage en douceur, le rendez-vous de la semaine.",
  featuredImage: "/blog/exercices-therapie-de-couple.webp",
  featuredImageAlt: "Les deux personnages de Quiz Couple de part et d'autre d'une table de cuisine, un sablier et deux tasses entre eux",
  publishedAt: "2026-12-10T08:30:00+01:00",
  author: AUTHORS['thomas'],
  excerpt: "Dix exercices que les thérapeutes de couple donnent à faire entre deux séances, expliqués pas à pas pour les faire chez vous, avec ou sans thérapie.",
  introduction: `<p>Les exercices de thérapie de couple, ce sont des choses à faire à deux, chez vous, pour apprendre à vous parler autrement. Les thérapeutes les donnent entre deux séances, parce que c'est à la maison que le couple change, pas dans le cabinet. Et <strong>la plupart peuvent se faire sans thérapie</strong>, à condition d'être deux à vouloir essayer.</p>
<p>En voici dix, parmi les plus utilisés, avec la façon de s'y prendre. Commencez par un seul. Celui qui vous parle le plus, ou celui qui vous fait le plus peur, c'est souvent le même.</p>`,
  quickSummary: [
    "Les exercices les plus efficaces sont très simples : parler chacun son tour, reformuler, se dire une chose positive par jour.",
    "La pause de vingt minutes pendant une dispute vient de la méthode Gottman : au-delà d'un certain stress, on n'entend plus rien.",
    "La façon de commencer une conversation difficile décide souvent de sa fin : on la travaille comme un geste sportif.",
    "Un rendez-vous fixe chaque semaine, rien que pour parler du couple, évite que les sujets s'accumulent jusqu'à l'explosion.",
    "Un exercice fait deux fois ne sert à rien. Choisis-en un, tiens-le trois semaines, et seulement après ajoutes-en un autre.",
  ],
  sections: [
    {
      id: "les-10-exercices",
      title: "Les 10 exercices",
      content: `<ol class="blog-liste-reperes">
<li><a href="#parler-chacun-son-tour">Parler chacun son tour, et reformuler</a></li>
<li><a href="#la-pause-de-vingt-minutes">La pause de vingt minutes</a></li>
<li><a href="#le-demarrage-en-douceur">Le démarrage en douceur</a></li>
<li><a href="#une-chose-par-jour">Une chose appréciée par jour</a></li>
<li><a href="#la-conversation-de-decompression">La conversation de décompression</a></li>
<li><a href="#les-retrouvailles">Le rituel des retrouvailles</a></li>
<li><a href="#les-questions">Les questions qu'on ne se pose plus</a></li>
<li><a href="#le-rendez-vous-de-la-semaine">Le rendez-vous de la semaine</a></li>
<li><a href="#les-phrases-qui-desamorcent">Les phrases qui désamorcent</a></li>
<li><a href="#la-demande-de-la-semaine">La demande de la semaine</a></li>
</ol>`,
    },
    {
      id: "parler-chacun-son-tour",
      title: "1. Parler chacun son tour, et reformuler",
      content: `<p>C'est l'exercice de base, celui que presque tous les thérapeutes font faire dès la première séance. Choisissez un sujet qui fâche, pas le pire, un moyen. L'un parle pendant trois à cinq minutes, sans être interrompu. Pas un mot, pas un soupir, pas de « oui mais ». Ensuite, <strong>l'autre reformule ce qu'il a compris</strong>, avec ses mots : « si je comprends bien, ce qui t'a blessée, c'est que je n'aie pas prévenu ». Le premier confirme ou corrige. Et seulement après, on échange les rôles.</p>
<p>Ça a l'air idiot, et c'est redoutablement difficile. La première fois, vous allez vous couper au bout de quarante secondes. Et vous allez découvrir que vous répondiez souvent à une phrase que l'autre n'avait pas dite. Les thérapeutes qui pratiquent la méthode des couples parlant et écoutant à tour de rôle l'utilisent depuis les années 1990, justement parce qu'elle casse ce réflexe.</p>`,
    },
    {
      id: "la-pause-de-vingt-minutes",
      title: "2. La pause de vingt minutes",
      content: `<p>Quand une dispute monte, le corps suit : le cœur s'accélère, les mains se crispent, et à partir d'un certain point, on n'entend plus ce que l'autre dit, on ne fait plus que se défendre. John Gottman l'a mesuré dans son laboratoire en posant des capteurs sur <a href="/test-4-cavaliers-de-l-apocalypse-couple/">des couples en train de se disputer</a>. <strong>Au-delà d'un certain rythme cardiaque, discuter ne sert plus à rien.</strong></p>
<p>L'exercice : convenez à froid d'un mot ou d'un geste qui veut dire « pause ». Quand l'un des deux le fait, la discussion s'arrête, sans discussion. Chacun part de son côté pendant vingt minutes au moins, et fait autre chose que ruminer : marcher, lire, ranger. Puis vous reprenez, et la plupart du temps, la conversation est devenue possible. Ce qui ne marche pas, c'est de partir en claquant la porte sans dire quand on revient : pour l'autre, ce n'est pas une pause, c'est un abandon.</p>`,
      tip: "La pause marche seulement si celui qui la demande revient. Dites tout de suite « on en reparle dans une demi-heure » ou « ce soir après manger ». Une pause sans heure de retour est une fuite.",
    },
    {
      id: "le-demarrage-en-douceur",
      title: "3. Le démarrage en douceur",
      content: `<p>Dans ses observations, Gottman a remarqué que la façon dont une conversation commence prédit très bien comment elle finit : une discussion qui s'ouvre par une attaque se termine presque toujours mal, même si l'un des deux fait des efforts ensuite.</p>
<p>L'exercice consiste à travailler la première phrase comme on travaille un geste au sport. La forme qui marche est toujours la même : <strong>ce que je ressens, à propos de quoi, et ce dont j'ai besoin</strong>. « Je me sens seule quand tu rentres et que tu vas direct sur ton téléphone. J'aurais besoin de dix minutes avec toi avant. » Comparez avec « tu es encore sur ton téléphone, évidemment ». Le sujet est le même ; la suite ne le sera pas.</p>
<p>Entraînez-vous dessus à froid, sur des sujets qui ne fâchent pas encore, pour que la forme devienne un réflexe le jour où ça compte.</p>`,
    },
    {
      id: "une-chose-par-jour",
      title: "4. Une chose appréciée par jour",
      content: `<p>Les couples qui vont bien se disent beaucoup plus de choses positives que négatives, même quand ils se disputent. Ceux qui vont mal ont perdu l'habitude : au bout de quelques années, on ne remarque plus ce que l'autre fait bien, seulement ce qu'il oublie.</p>
<p>L'exercice est tout simple : chaque jour, chacun dit à l'autre une chose qu'il a appréciée. Petite. « Merci d'avoir pris le pain », « j'ai aimé que tu appelles ma mère », « tu étais drôle ce soir ». Pas de « mais » derrière. Faites-le trois semaines, et vous verrez que vous vous remettez à regarder l'autre autrement, parce que vous cherchez quelque chose à dire le soir.</p>`,
    },
    {
      id: "la-conversation-de-decompression",
      title: "5. La conversation de décompression",
      content: `<p>Encore un exercice de la méthode Gottman, et l'un des plus faciles à mettre en place. Chaque jour, pendant quinze à vingt minutes, chacun raconte ce qui l'a stressé dans sa journée. Le boulot, les transports, un collègue, les enfants. Avec une règle : <strong>l'autre écoute et soutient, il ne donne pas de conseil</strong>. Pas de « tu n'avais qu'à lui dire que... ». Juste « c'est pénible », « je comprends », « il a vraiment fait ça ? ».</p>
<p>Ça change deux choses. D'abord, le stress du dehors ne retombe plus sur le couple. Ensuite, vous vous remettez à vous raconter votre vie, ce que beaucoup de couples ont arrêté de faire sans s'en apercevoir. Si vous en êtes à ne plus parler que de l'organisation, c'est par là qu'il faut commencer, bien avant de se demander <a href="/blog/quand-faire-une-therapie-de-couple/">s'il est temps de consulter</a>.</p>`,
    },
    {
      id: "les-retrouvailles",
      title: "6. Le rituel des retrouvailles",
      content: `<p>Le moment où vous vous retrouvez le soir dit beaucoup sur un couple. Un « salut » sans lever les yeux de l'écran, ou deux minutes de vraie attention ?</p>
<p>L'exercice : quand l'un rentre, l'autre s'arrête, vient, et vous prenez deux minutes. Un baiser qui dure plus qu'une seconde, une question sur la journée, et c'est tout. Gottman recommande même un baiser de six secondes, assez long pour qu'on ne puisse pas le faire en pensant à autre chose. Ça fait sourire, mais essayez : six secondes, c'est long, et ça change le ton de toute la soirée.</p>`,
    },
    {
      id: "les-questions",
      title: "7. Les questions qu'on ne se pose plus",
      content: `<p>Au bout de quelques années, on croit tout savoir de l'autre, et on arrête de demander. Sauf que l'autre change : ses envies, ses peurs, ce qu'il rêve de faire dans cinq ans. Beaucoup de couples se retrouvent en séance à découvrir des choses qu'ils ignoraient complètement.</p>
<p>L'exercice : une fois par semaine, une vraie question, à laquelle vous ne connaissez pas la réponse. « Qu'est-ce qui t'a rendu fier cette année ? », « de quoi tu as peur en ce moment ? », « qu'est-ce que tu changerais dans nos week-ends ? ». Le site en a des centaines, rangées par thème, sur la page des <a href="/questions-couple/">questions à se poser en couple</a>, avec un tirage au sort pour ceux qui ne savent pas par où commencer.</p>`,
    },
    {
      id: "le-rendez-vous-de-la-semaine",
      title: "8. Le rendez-vous de la semaine",
      content: `<p>Beaucoup de disputes explosent parce que les sujets se sont accumulés pendant trois semaines sans qu'on en parle. L'exercice, que certains thérapeutes appellent la « réunion de couple », consiste à bloquer <strong>un créneau fixe chaque semaine, une demi-heure, rien que pour parler du couple</strong>. Pas de la logistique, du couple : ce qui a été bien cette semaine, ce qui a coincé, ce qu'on voudrait pour la semaine qui vient.</p>
<p>Ce n'est pas très romantique, dit comme ça. Mais les couples qui le font parlent de leurs problèmes quand ils sont petits, et c'est précisément ce qui évite qu'ils deviennent gros. Et rien n'empêche d'enchaîner avec un dîner.</p>`,
    },
    {
      id: "les-phrases-qui-desamorcent",
      title: "9. Les phrases qui désamorcent",
      content: `<p>Dans toutes les disputes, il y a des moments où l'un des deux tente quelque chose pour calmer le jeu : une blague, un « attends, je me suis mal exprimé », une main sur le bras. Gottman appelle ça des tentatives de réparation, et il a remarqué que ce qui distingue les couples solides, ce n'est pas qu'ils se disputent moins, c'est que <strong>ces tentatives sont entendues</strong>.</p>
<p>L'exercice se fait à froid, à deux. Chacun dit à l'autre ce qui l'aide, en pleine dispute, à redescendre. Pour l'un, c'est qu'on lui dise « je t'aime, même là ». Pour l'autre, c'est qu'on reconnaisse une petite part de tort. Notez-les. Et la prochaine fois que ça monte, servez-vous-en. Ça paraît artificiel les deux premières fois, puis ça devient naturel.</p>`,
    },
    {
      id: "la-demande-de-la-semaine",
      title: "10. La demande de la semaine",
      content: `<p>Beaucoup de reproches sont des demandes qu'on n'a jamais faites. On en veut à l'autre de ne pas deviner, alors qu'on n'a rien dit. L'exercice : chaque semaine, chacun fait à l'autre <strong>une demande précise, faisable, et positive</strong>. Pas « sois plus présent », mais « j'aimerais qu'on dîne sans téléphone mardi et jeudi ». Pas « arrête de râler », mais « j'aimerais que tu me dises une chose qui t'a plu dans ma journée ».</p>
<p>L'autre a le droit de négocier. Mais s'il dit oui, il le fait. Au bout d'un mois, vous aurez changé quatre petites choses chacun, et c'est souvent plus que ce qu'une grande conversation sur « nous deux » aurait donné.</p>`,
    },
    {
      id: "par-ou-commencer",
      title: "Par où commencer, et quand ça ne suffit pas",
      content: `<p>Pas tous en même temps. Choisissez un exercice, un seul, et tenez-le trois semaines avant d'en ajouter un autre. Les deux premiers de la liste sont de bons points de départ si vous vous disputez beaucoup ; le quatrième et le cinquième si vous vous êtes éloignés sans vous disputer.</p>
<p>Si vous ne savez pas sur quoi coince votre couple, il y a un moyen de le voir noir sur blanc : le site propose une <a href="/evaluation-de-couple/" data-bilan-src="article-therapie">évaluation de couple en cent questions, chacun sur son téléphone</a>, dont le rapport montre domaine par domaine où vous êtes d'accord et où vous ne l'êtes pas. Ça permet de choisir l'exercice qui sert, au lieu de faire au hasard.</p>
<p>Et il y a des situations où les exercices ne suffisent pas : quand l'un des deux ne veut pas les faire, quand une infidélité est passée par là, quand chaque tentative tourne à la dispute. Ce n'est pas un échec, c'est le signe qu'un tiers serait utile. <a href="/blog/therapie-de-couple/">Le dossier sur la thérapie de couple</a> explique comment ça se passe et comment en trouver une. Et si vous êtes en pleine tempête, il y a d'abord <a href="/blog/crise-de-couple-que-faire/">la marche à suivre quand le couple est en crise</a>.</p>
<a href="/blog/therapie-de-couple/" class="blog-read-also"><span class="blog-read-also-icon"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg></span><span class="blog-read-also-content"><span class="blog-read-also-label">Lire aussi</span><span class="blog-read-also-title">Thérapie de couple : comment ça se passe, ce que ça coûte, et par où commencer</span></span><svg class="blog-read-also-arrow" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 12h14"/><path d="M12 5l7 7-7 7"/></svg></a>`,
    },
  ],
};

export default article;
