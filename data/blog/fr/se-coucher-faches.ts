import type { BlogArticleData } from '@/types/blog';
import { AUTHORS } from '@/data/blog/authors';

const article: BlogArticleData = {
  slug: "se-coucher-faches",
  title: "Se coucher fâchés : 81 % des gens préfèrent régler la dispute avant de dormir",
  metaTitle: "Se coucher fâchés : 81 % des gens disent non",
  metaDescription: "Faut-il régler une dispute avant de dormir ? 81 % des gens refusent d'aller se coucher fâchés, et 81 % se disent bonne nuit même quand ils sont fâchés.",
  featuredImage: "/blog/se-coucher-faches.webp",
  featuredImageAlt: "Un lit double vide la nuit, une lampe de chevet allumée d'un côté et éteinte de l'autre",
  publishedAt: "2026-12-04T08:30:00+01:00",
  modifiedAt: "2026-12-05",
  author: AUTHORS['thomas'],
  excerpt: "« Il ne faut jamais se coucher fâchés » : 81 % des gens sont d'accord avec le dicton, quitte à vider leur sac à minuit.",
  introduction: "<p>Il est minuit, la dispute tourne en rond depuis une heure, et quelqu'un propose d'aller se coucher. 81 % des gens refusent : entre se coucher fâchés et vider leur sac à minuit, ils choisissent de vider leur sac.</p>\n<p>Le dicton « il ne faut jamais se coucher fâchés » a donc encore beaucoup de partisans, même si le psychologue américain John Gottman conseille plutôt une pause quand la dispute s'emballe.</p>",
  quickSummary: [
    "81 % des gens refusent d'aller se coucher fâchés plutôt que de vider leur sac à minuit.",
    "81 % se disent bonne nuit même quand ils sont fâchés.",
    "13 % seulement trouvent normal de se disputer devant les enfants.",
    "D'après le psychologue John Gottman, le corps met une vingtaine de minutes à se calmer après une dispute.",
  ],
  sections: [
    {
      id: "se-coucher-faches",
      title: "Se coucher fâchés : 19 % de oui, 81 % de non",
      content: "<p>Entre aller se coucher fâchés et vider son sac à minuit, <strong>81 % des gens choisissent de vider leur sac</strong>. Le refus est encore plus net en italien, à 87 %, et un peu moins en français, où 23 % accepteraient d'aller dormir sans avoir réglé la dispute.</p>",
    },
    {
      id: "bonne-nuit-meme-faches",
      title: "81 % des gens se disent bonne nuit même fâchés",
      content: "<p>Même quand rien n'est réglé, la plupart gardent un geste : <strong>81 % des gens se disent bonne nuit même fâchés</strong>, et 88 % en espagnol. Ça coûte peu. Et ça évite de transformer une dispute en guerre froide jusqu'au petit déjeuner.</p>\n<p>La plupart des gens ne fuient pas pour autant les sujets qui fâchent : 90 % veulent se dire toutes les vérités, même les plus difficiles. En revanche, 29 % seulement comptent les points quand l'autre a tort, et 13 % trouvent normal de se disputer devant les enfants plutôt que de faire semblant. En espagnol, 40 % comptent les points, deux fois plus qu'en français.</p>",
    },
    {
      id: "faut-il-tout-regler",
      title: "Faut-il toujours régler une dispute avant de dormir ?",
      content: "<p>Pas forcément, surtout quand il est très tard. À minuit, on est fatigué et on dit plus facilement des choses qu'on regrette. Le psychologue américain John Gottman explique que le corps met une vingtaine de minutes à se calmer quand une dispute s'emballe, et il conseille de faire une pause de cette durée avant de reprendre la discussion au calme.</p>\n<p>On peut donc garder l'esprit du dicton sans s'épuiser. <a href=\"/blog/disputes-couple/\">La façon dont une dispute se passe</a> compte d'ailleurs plus que l'heure à laquelle elle finit.</p>\n<p>Si tu sens que la discussion dérape, propose une pause de vingt minutes plutôt que d'aller te coucher en claquant la porte. Et si le sujet est trop gros pour être réglé ce soir, rien n'empêche de se dire bonne nuit et de le reprendre le lendemain, au calme.</p>\n<p class=\"blog-sources\"><strong>Sources :</strong> réponses au jeu <a href=\"/jeu-oui-non-couple/\">Oui ou non</a> (de 707 à 745 réponses par question) de Quiz Couple relevées le 5 décembre 2026 (toutes langues réunies sauf mention de la langue) ; The Gottman Institute, « Physiological Self-Soothing » (<a href=\"https://www.gottman.com/blog/weekend-homework-assignment-physiological-self-soothing/\" rel=\"noopener\" target=\"_blank\">lire l'article, en anglais</a>).</p>\n<p class=\"blog-sources\"><strong>Image :</strong> photo générée pour cet article.</p>",
    },
  ],
};

export default article;
