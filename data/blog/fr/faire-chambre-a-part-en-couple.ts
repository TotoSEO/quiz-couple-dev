import type { BlogArticleData } from '@/types/blog';
import { AUTHORS } from '@/data/blog/authors';

const article: BlogArticleData = {
  slug: "faire-chambre-a-part-en-couple",
  title: "Faire chambre à part : 59 % des gens sont contre",
  metaTitle: "Faire chambre à part : 59 % des gens sont contre",
  metaDescription: "Dormir dans des chambres séparées quand on en a besoin ? 59 % des gens sont contre, et 68 % refusent même quand l'autre ronfle. Aux États-Unis, c'est l'inverse.",
  featuredImage: "/blog/faire-chambre-a-part-en-couple.webp",
  featuredImageAlt: "Un lit double dont une moitié est défaite et l'autre intacte",
  publishedAt: "2026-11-22T08:30:00+01:00",
  modifiedAt: "2026-12-05",
  author: AUTHORS['thomas'],
  excerpt: "Faire chambre à part quand on dort mal ? 59 % des gens sont contre, et même un ronflement ne les fait pas changer d'avis.",
  introduction: "<p>C'est souvent un ronflement qui met le sujet sur la table, vers deux heures du matin. 59 % des gens sont contre l'idée de dormir dans des chambres séparées quand on en a besoin, et la plupart tiennent bon même quand l'autre ronfle.</p>\n<p>Aux États-Unis, la chambre à part a pourtant tellement de succès qu'on lui a donné un nom : le « sleep divorce ».</p>",
  quickSummary: [
    "59 % des gens sont contre l'idée de faire chambre à part, même quand on en a besoin.",
    "Quand l'un des deux ronfle, 68 % refusent encore la chambre à part.",
    "71 % ont leur côté du lit, et il n'est pas négociable.",
    "Aux États-Unis, plus d'un tiers des adultes dorment parfois ou toujours dans une autre pièce pour ne pas gêner l'autre.",
  ],
  sections: [
    {
      id: "chambres-separees",
      title: "Chambres séparées : 41 % pour, 59 % contre",
      content: "<p>La question parle bien de dormir à part « quand on en a besoin », pas toutes les nuits. <strong>59 % des gens sont contre quand même</strong>, et 41 % sont pour. L'idée passe un peu mieux en français avec 45 % de pour, alors qu'elle tombe à 36 % en espagnol et en italien.</p>\n<p>Même quand l'un des deux ronfle, <strong>68 % des gens refusent encore de dormir dans des chambres séparées</strong>. Le refus monte même à 78 % en espagnol. On imagine les nuits.</p>",
    },
    {
      id: "le-lit-commun",
      title: "Dans le même lit, chacun garde son côté",
      content: "<p>Partager le lit ne veut pas dire tout partager : <strong>71 % des gens ont leur côté du lit</strong>, et il n'est pas négociable. Les deux tiers des gens gardent une seule couette pour deux, quitte à se la disputer vers trois heures du matin : 33 % seulement veulent chacun la sienne.</p>\n<p>Se coucher à la même heure tous les soirs ne séduit qu'un tiers des gens, et 28 % en français.</p>",
    },
    {
      id: "sleep-divorce",
      title: "Aux États-Unis, plus d'un tiers des adultes dorment parfois à part",
      content: "<p>Selon une enquête menée en 2023 auprès de 2 005 adultes par l'American Academy of Sleep Medicine, <strong>plus d'un tiers des Américains dorment de temps en temps ou tout le temps dans une autre pièce</strong> pour ne pas gêner l'autre. Les hommes le font bien plus souvent que les femmes (45 % contre 25 %), et les milléniaux plus que toutes les autres générations avec 43 %.</p>\n<p>Une chambre à part quelques nuits pour récupérer ne dit rien de l'amour qu'on se porte, et ça peut même éviter les disputes de fatigue.</p>",
    },
    {
      id: "quand-l-un-dort-mal",
      title: "Quand l'un des deux dort mal, mieux vaut en parler comme d'un problème de sommeil",
      content: "<p>Chaque couple a <a href=\"/quel-type-de-couple-etes-vous/\">sa façon de vivre à deux</a>, et le sommeil en fait partie. Si l'un des deux dort mal depuis des semaines, le plus simple est d'en parler comme d'un problème de sommeil, pas comme d'un problème de couple. Une chambre à part les nuits où l'un se lève très tôt ou ronfle plus fort que d'habitude peut très bien suffire.</p>\n<p class=\"blog-sources\"><strong>Sources :</strong> réponses aux jeux <a href=\"/quiz-pour-contre-couple/\">Pour ou contre</a> (959 réponses) et <a href=\"/jeu-oui-non-couple/\">Oui ou non</a> (de 718 à 768 réponses par question) de Quiz Couple relevées le 5 décembre 2026 (toutes langues réunies sauf mention de la langue) ; communiqué de l'American Academy of Sleep Medicine du 10 juillet 2023 « Over a third of Americans opt for a “sleep divorce” » (<a href=\"https://aasm.org/over-a-third-americans-opt-sleep-divorce/\" rel=\"noopener\" target=\"_blank\">en anglais</a>).</p>\n<p class=\"blog-sources\"><strong>Image :</strong> photo générée pour cet article.</p>",
    },
  ],
};

export default article;
