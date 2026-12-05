import type { BlogArticleData } from '@/types/blog';
import { AUTHORS } from '@/data/blog/authors';

const article: BlogArticleData = {
  slug: "lire-les-messages-de-son-partenaire",
  title: "Lire les messages de son partenaire : 53 % des gens sont pour",
  metaTitle: "Lire les messages de son partenaire : 53 % sont pour",
  metaDescription: "53 % des gens sont pour lire les messages de leur partenaire, et 89 % donnent leur code. Mais 61 % ne fouilleraient pas un téléphone resté déverrouillé.",
  featuredImage: "/blog/lire-les-messages-de-son-partenaire.webp",
  featuredImageAlt: "Deux téléphones posés sur un lit le soir, l'un retourné et l'autre allumé",
  publishedAt: "2026-11-13T18:45:00+01:00",
  modifiedAt: "2026-12-05",
  author: AUTHORS['thomas'],
  excerpt: "Lire les messages de son partenaire ? 53 % des gens sont pour. Presque tout le monde donne son code, mais fouiller en cachette passe beaucoup moins bien.",
  introduction: "<p>Le téléphone de l'autre vibre sur la table de nuit pendant qu'il ou elle est sous la douche, et la tentation de jeter un œil n'a rien de rare. 53 % des gens sont d'ailleurs pour lire les messages de son partenaire, et 47 % sont contre.</p>\n<p>Presque tout le monde donne aussi le code de son téléphone à l'autre. En revanche, une majorité refuse de fouiller le sien quand il traîne déverrouillé.</p>",
  quickSummary: [
    "53 % des gens sont pour lire les messages de leur partenaire, 47 % sont contre.",
    "89 % donnent le code de leur téléphone à l'autre.",
    "73 % sont pour partager leur localisation, et 68 % leurs mots de passe.",
    "61 % ne regarderaient pas le téléphone de l'autre s'il traînait déverrouillé.",
  ],
  sections: [
    {
      id: "lire-ses-messages",
      title: "Lire les messages de son partenaire : 53 % pour, 47 % contre",
      content: "<p>Posée telle quelle, la question coupe les gens presque en deux : <strong>53 % sont pour lire les messages de leur partenaire</strong> et 47 % sont contre. Le pour monte à 57 % quand on pose la question en français, et il tombe à 43 % en italien.</p>\n<p>La formule laisse beaucoup de place à l'imagination, et c'est sûrement ce qui partage autant les réponses. Elle ne dit pas si l'autre est au courant. Certains pensent à un couple qui se tend le téléphone sans problème pour montrer une conversation de groupe, d'autres à quelqu'un qui lit en cachette pendant que l'autre dort. Ce ne sont pas du tout les mêmes situations, et la réponse change forcément avec l'image qu'on a en tête.</p>",
    },
    {
      id: "le-code-du-telephone",
      title: "89 % des gens donnent le code de leur téléphone à l'autre",
      content: "<p>Le code du téléphone, lui, ne fait presque pas débat : <strong>89 % des gens le donnent à leur partenaire</strong>, et même 92 % quand on pose la question en français.</p>\n<p>La localisation passe bien aussi, avec 73 % de pour, devant les mots de passe à 68 %. Une large majorité accepte donc que l'autre puisse ouvrir son téléphone et savoir où on se trouve. Passer une journée entière ensemble sans téléphone fait encore plus l'unanimité, avec 92 % de pour (même si ça se dit plus facilement que ça ne se tient un dimanche de pluie).</p>",
    },
    {
      id: "telephone-deverrouille",
      title: "Un téléphone qui traîne déverrouillé : 61 % des gens n'y touchent pas",
      content: "<p>Quand le téléphone de l'autre traîne déverrouillé sur le canapé, <strong>61 % des gens disent qu'ils ne le regarderaient pas</strong>. C'est sans doute le chiffre le plus parlant, alors que presque tout le monde donne son code sans hésiter.</p>\n<p>Donner son code est une décision qu'on prend pour soi. Regarder le téléphone de l'autre quand il a le dos tourné, c'est décider à sa place, et la plupart des gens font très bien la différence. Échanger son téléphone pendant une journée entière partage beaucoup plus : la moitié des gens accepteraient, l'autre moitié non.</p>",
    },
    {
      id: "sans-son-accord",
      title: "Sans son accord, lire ses messages peut être un délit",
      content: "<p>En France, prendre connaissance de mauvaise foi des messages destinés à quelqu'un d'autre est puni par l'article <span class=\"whitespace-nowrap\">226-15</span> du Code pénal, jusqu'à <strong>un an de prison et 45 000 euros d'amende</strong>. La peine monte à deux ans et 60 000 euros quand c'est le conjoint, le concubin ou le partenaire de pacs qui le fait. Un couple qui se montre ses conversations en riant n'a évidemment rien à craindre, tant que les deux sont d'accord.</p>\n<p>Entre partager et surveiller, la frontière passe souvent par là. Quand l'un exige de voir le téléphone de l'autre ou le regarde dès qu'il a le dos tourné, c'est une <a href=\"/test-jalousie-couple/\">jalousie qui passe aux actes</a> : la personne ne se contente plus d'<a href=\"/test-confiance-couple/\">avoir un doute</a>, elle fouille.</p>\n<p>Si tu as envie de lire ses messages, pose-toi une seule question : est-ce que tu le ferais devant lui ou devant elle ? Si la réponse est non, parle-lui plutôt de ce qui t'inquiète.</p>\n<p class=\"blog-sources\"><strong>Sources :</strong> réponses aux jeux <a href=\"/quiz-pour-contre-couple/\">Pour ou contre</a> (de 913 à 976 réponses par question) et <a href=\"/jeu-oui-non-couple/\">Oui ou non</a> (de 735 à 749 réponses par question) de Quiz Couple relevées le 5 décembre 2026 (toutes langues réunies sauf mention de la langue) ; article <span class=\"whitespace-nowrap\">226-15</span> du Code pénal, version en vigueur depuis le 1er août 2020 (<a href=\"https://www.legifrance.gouv.fr/codes/section_lc/LEGITEXT000006070719/LEGISCTA000006181757\" rel=\"noopener\" target=\"_blank\">lire sur Légifrance</a>).</p>\n<p class=\"blog-sources\"><strong>Image :</strong> photo générée pour cet article.</p>",
    },
  ],
};

export default article;
