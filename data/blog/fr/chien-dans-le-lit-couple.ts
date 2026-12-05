import type { BlogArticleData } from '@/types/blog';
import { AUTHORS } from '@/data/blog/authors';

const article: BlogArticleData = {
  slug: "chien-dans-le-lit-couple",
  title: "Laisser le chien dormir dans le lit : 65 % des gens disent non en français",
  metaTitle: "Le chien dans le lit : 65 % disent non en français",
  metaDescription: "Laisser le chien dormir dans le lit ? Quand la question est posée en français, 65 % des gens disent non. En espagnol et en italien, le oui l'emporte.",
  featuredImage: "/blog/chien-dans-le-lit-couple.webp",
  featuredImageAlt: "Un petit chien endormi au milieu d'un lit double, entre deux oreillers",
  publishedAt: "2026-11-28T08:30:00+01:00",
  modifiedAt: "2026-12-05",
  author: AUTHORS['thomas'],
  excerpt: "Laisser le chien dormir dans le lit ? En français, 65 % des gens disent non. En espagnol et en italien, c'est le oui qui l'emporte.",
  introduction: "<p>Un chien qui saute sur le lit dès que la lumière s'éteint et s'installe pile au milieu : la scène ne fait pas rire tout le monde. Quand on pose la question en français, 65 % des gens refusent de laisser le chien dormir dans le lit.</p>\n<p>C'est l'inverse en espagnol et en italien, où le oui l'emporte avec 57 % et 58 %. Toutes langues réunies, le résultat est coupé en deux avec 49 % de oui.</p>",
  quickSummary: [
    "En français, 65 % des gens refusent de laisser le chien dormir dans le lit.",
    "En espagnol, 57 % disent oui, et 58 % en italien.",
    "Toutes langues réunies, le oui est à 49 %.",
    "88 % des gens veulent un animal de compagnie.",
  ],
  sections: [
    {
      id: "le-chien-dans-le-lit",
      title: "Laisser le chien dormir dans le lit : un écart net selon la langue",
      content: "<p>À l'idée de laisser le chien dormir dans le lit, <strong>49 % des gens répondent oui</strong> et 51 % non. Ce partage à égalité cache un écart très net selon la langue dans laquelle on répond.</p>\n<p>En français, <strong>35 % seulement disent oui</strong> alors qu'on monte à 57 % en espagnol et à 58 % en italien. L'écart ne vient pas de la traduction, puisque la phrase dit exactement la même chose dans les trois langues.</p>",
    },
    {
      id: "l-animal-parfait",
      title: "Un animal qui dormirait entre les deux : le même écart",
      content: "<p>La même différence revient avec un dilemme : adopter l'animal de compagnie parfait, propre et affectueux, à condition qu'il dorme entre les deux toutes les nuits. En français, 38 % des gens acceptent le marché. Ils sont 60 % en espagnol et 59 % en italien.</p>\n<p>Difficile de dire d'où vient cet écart, entre les habitudes de chaque pays et la taille des lits. Il revient en tout cas d'une question à l'autre.</p>",
    },
    {
      id: "les-animaux",
      title: "88 % des gens veulent un animal de compagnie",
      content: "<p>Personne ne débat sur les animaux en général : <strong>88 % des gens veulent un animal de compagnie</strong> et 75 % en adopteraient un deuxième pour tenir compagnie au premier. 71 % paieraient une opération à mille euros pour le chat, et 63 % sont partants pour fêter l'anniversaire de leur animal avec un gâteau.</p>\n<p>Si ton partenaire et toi n'êtes pas d'accord sur le lit, tranchez avant l'arrivée du chien. Après, c'est trop tard. La taille compte aussi pour choisir <a href=\"/test-quel-chien-est-fait-pour-nous/\">le chien qui ira avec votre vie à deux</a> : un teckel et un bouvier bernois ne prennent pas la même place sous la couette.</p>\n<p class=\"blog-sources\"><strong>Sources :</strong> réponses aux jeux <a href=\"/jeu-oui-non-couple/\">Oui ou non</a> (de 711 à 746 réponses par question) et <a href=\"/dilemmes-couple/\">Dilemmes de couple</a> (769 réponses) de Quiz Couple relevées le 5 décembre 2026 (toutes langues réunies sauf mention de la langue).</p>\n<p class=\"blog-sources\"><strong>Image :</strong> photo générée pour cet article.</p>",
    },
  ],
};

export default article;
