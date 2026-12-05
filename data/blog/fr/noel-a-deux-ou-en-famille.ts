import type { BlogArticleData } from '@/types/blog';
import { AUTHORS } from '@/data/blog/authors';

const article: BlogArticleData = {
  slug: "noel-a-deux-ou-en-famille",
  title: "Noël à deux, sans la famille : 56 % des gens sont pour",
  metaTitle: "Noël à deux, sans la famille : 56 % des gens sont pour",
  metaDescription: "Passer Noël rien qu'à deux ? 56 % des gens sont pour, mais seulement 48 % en français. Et 80 % refusent de passer tous les Noëls dans la même belle-famille.",
  featuredImage: "/blog/noel-a-deux-ou-en-famille.webp",
  featuredImageAlt: "Une petite table dressée pour deux devant un sapin de Noël illuminé",
  publishedAt: "2026-12-01T08:30:00+01:00",
  modifiedAt: "2026-12-05",
  author: AUTHORS['thomas'],
  excerpt: "Passer Noël rien qu'à deux, sans la famille ? 56 % des gens sont pour. En français, c'est un peu moins de la moitié.",
  introduction: "<p>À l'approche du réveillon, la même question revient dans beaucoup de couples : chez qui passe-t-on Noël cette année ? 56 % des gens aimeraient répondre « nulle part » et sont pour passer Noël uniquement à deux.</p>\n<p>En français, le pour tombe à 48 %. Mais presque tout le monde est d'accord sur un point : passer tous les Noëls dans la même belle-famille, c'est non.</p>",
  quickSummary: [
    "56 % des gens sont pour passer Noël uniquement à deux, 44 % sont contre.",
    "En français, le pour tombe à 48 %, alors qu'il monte à 66 % en espagnol.",
    "80 % refusent de passer tous les Noëls dans la même belle-famille.",
    "69 % préfèrent faire un cadeau commun plutôt que deux cadeaux.",
  ],
  sections: [
    {
      id: "noel-a-deux",
      title: "Noël à deux : 56 % pour, 44 % contre",
      content: "<p>Passer Noël uniquement à deux séduit <strong>56 % des gens</strong>, et 44 % sont contre. L'écart entre les langues est grand, avec 48 % de pour en français, 52 % en italien et 66 % en espagnol.</p>\n<p>En français, Noël reste donc une fête de famille pour une petite majorité. On l'imagine assez bien : le repas qui dure jusqu'au milieu de la nuit, et les neveux qui veulent ouvrir leurs cadeaux bien avant minuit.</p>",
    },
    {
      id: "la-belle-famille",
      title: "Tous les Noëls dans la même belle-famille : 80 % disent non",
      content: "<p>Le vrai point de friction est ailleurs : à l'idée de passer tous les Noëls dans la même belle-famille, <strong>80 % des gens répondent non</strong>. La famille n'est pas rejetée pour autant, puisque 67 % sont d'accord pour inviter les deux familles au complet pendant les fêtes. Ce qui passe mal, c'est que ce soit toujours chez les mêmes.</p>\n<p>Pour ne fâcher personne, on peut alterner d'une année sur l'autre, ou faire le 24 d'un côté et le 25 de l'autre. Ça demande un peu d'organisation, et un bon GPS quand les deux familles habitent à 500 kilomètres l'une de l'autre.</p>",
    },
    {
      id: "cadeaux",
      title: "Un cadeau commun plutôt que deux : 69 % de oui",
      content: "<p>Côté cadeaux, <strong>69 % des gens préfèrent faire un cadeau commun</strong> plutôt que deux cadeaux séparés. Et le Père Noël a encore de beaux jours devant lui, puisque 80 % refusent de dire aux enfants dès le début qu'il n'existe pas.</p>\n<p>Il y a souvent dans un couple <a href=\"/quiz-quels-personnages-de-noel-etes-vous/\">un lutin qui sort la déco dès le 1er décembre</a>, et quelqu'un qui soupire en démêlant la guirlande. Si ton partenaire et toi ne tombez pas d'accord pour cette année, le plus simple est d'en parler tôt, avant que les invitations n'arrivent : un Noël à deux se prépare autant qu'un Noël en famille.</p>\n<p class=\"blog-sources\"><strong>Sources :</strong> réponses aux jeux <a href=\"/quiz-pour-contre-couple/\">Pour ou contre</a> (929 réponses) et <a href=\"/jeu-oui-non-couple/\">Oui ou non</a> (de 700 à 739 réponses par question) de Quiz Couple relevées le 5 décembre 2026 (toutes langues réunies sauf mention de la langue).</p>\n<p class=\"blog-sources\"><strong>Image :</strong> photo générée pour cet article.</p>",
    },
  ],
};

export default article;
