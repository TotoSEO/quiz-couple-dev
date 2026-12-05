import type { BlogArticleData } from '@/types/blog';
import { AUTHORS } from '@/data/blog/authors';

const article: BlogArticleData = {
  slug: "compte-commun-couple-votes",
  title: "Compte commun : 74 % des gens sont pour, mais 87 % gardent un compte perso",
  metaTitle: "Compte commun : 74 % pour, 87 % gardent un compte perso",
  metaDescription: "74 % des gens sont pour le compte commun, mais 87 % gardent un compte perso à côté. Et 86 % refusent de se faire rembourser un café payé pour l'autre.",
  featuredImage: "/blog/compte-commun-couple-votes.webp",
  featuredImageAlt: "Un grand bocal de pièces entre deux tirelires, une rose et une violette",
  publishedAt: "2026-11-25T08:30:00+01:00",
  modifiedAt: "2026-12-05",
  author: AUTHORS['thomas'],
  excerpt: "Faut-il un compte commun quand on est en couple ? 74 % des gens sont pour, mais presque personne ne veut tout y mettre.",
  introduction: "<p>Faut-il ouvrir un compte commun quand on vit à deux ? 74 % des gens sont pour, mais presque personne ne veut tout y mettre : 87 % gardent aussi un compte perso.</p>\n<p>Ce qui se dessine, c'est <a href=\"/blog/compte-commun-ou-compte-separe/\">un compte pour les dépenses de la maison</a> et un compte chacun pour le reste. Et presque personne n'a envie de compter les petites sommes.</p>",
  quickSummary: [
    "74 % des gens sont pour avoir un compte bancaire commun.",
    "87 % gardent chacun un compte perso en plus du compte commun.",
    "77 % se disent combien ils gagnent, au centime près.",
    "86 % refusent de se faire rembourser un café payé pour l'autre.",
  ],
  sections: [
    {
      id: "compte-commun",
      title: "Compte commun : 74 % des gens sont pour",
      content: "<p>Le compte commun a nettement la cote : <strong>74 % des gens sont pour</strong>, et 73 % disent oui quand on leur demande s'ils en auraient un. Les réponses en italien font exception avec 61 % de pour, quand le français monte à 75 %.</p>",
    },
    {
      id: "compte-perso",
      title: "87 % des gens gardent un compte perso à côté",
      content: "<p>Avoir un compte commun ne veut pas dire tout mettre dessus : <strong>87 % des gens gardent un compte perso en plus</strong>, et 85 % tiennent à garder une partie de leur argent pour eux. Ce compte à soi n'a rien d'un secret pour autant, puisque 77 % se disent combien ils gagnent au centime près.</p>\n<p>D'après une étude américaine publiée en 2023 dans le Journal of Consumer Research, le compte commun aiderait même le couple à aller bien. Les chercheurs ont tiré au sort des couples fiancés ou jeunes mariés : les uns ouvraient un compte commun, les autres gardaient leurs comptes séparés ou faisaient comme ils voulaient. Au bout de deux ans, <strong>les couples du compte commun allaient toujours aussi bien</strong> alors que les autres avaient connu la baisse habituelle des premières années de mariage.</p>",
    },
    {
      id: "rembourser-un-cafe",
      title: "Se faire rembourser un café : 86 % des gens disent non",
      content: "<p>Compter les petites sommes passe très mal : à l'idée de se faire rembourser un café payé pour l'autre, <strong>86 % des gens répondent non</strong>, et 91 % en français. Un café, c'est cadeau. Le partage au centime près ne convainc pas davantage, puisque tout faire à 50/50 ne recueille que 40 % de pour.</p>\n<p>Pour les vacances, 59 % des gens sont d'accord pour payer au prorata des salaires. En français, ce n'est plus que 49 % (sans doute parce qu'il faut sortir la calculatrice au moment de réserver).</p>\n<p>Si tu hésites avec ton partenaire, rien n'empêche de commencer petit : un compte commun pour le loyer et les courses, que chacun alimente chaque mois. Vous pourrez toujours ajuster après quelques mois.</p>\n<p class=\"blog-sources\"><strong>Sources :</strong> réponses aux jeux <a href=\"/quiz-pour-contre-couple/\">Pour ou contre</a> (de 937 à 978 réponses par question) et <a href=\"/jeu-oui-non-couple/\">Oui ou non</a> (de 663 à 742 réponses par question) de Quiz Couple relevées le 5 décembre 2026 (toutes langues réunies sauf mention de la langue) ; l'étude de Jenny G. Olson et ses collègues « Common Cents: Bank Account Structure and Couples’ Relationship Dynamics » parue dans le Journal of Consumer Research en 2023 (<a href=\"https://ideas.repec.org/a/oup/jconrs/v50y2023i4p704-721..html\" rel=\"noopener\" target=\"_blank\">résumé en anglais</a>).</p>\n<p class=\"blog-sources\"><strong>Image :</strong> photo générée pour cet article.</p>",
    },
  ],
};

export default article;
