# Le japonais : cadrage du chantier

8 décembre 2026. Thomas : « je veux que tu traduises le site en japonais de A
à Z. Thème astral, bilan payant duo solo, articles de blog, toutes les pages
de test quiz et jeux, la home, mentions légales, TOUT doit être traduit. [...]
Les formulations des tests amoureux doivent être naturelles en japonais. Les
références aux relations de couple doivent être adaptées. Les expressions
recherchées par les Japonais ne correspondent pas forcément à une traduction
littérale française. Les titres et descriptions doivent être rédigés pour les
requêtes japonaises. [...] Ne pas oublier le maillage interne qui va
énormément changer, le gras, les title H1 qui doivent être différents mais
optimisé pour le mot-clé cible, et pour les plus grosses requêtes, genre
compatibilité, regarder ce que font les concurrents et adapter le contenu. »

La méthode est celle du néerlandais (`docs/langues/CADRAGE-NL.md`, à relire),
avec ce qui change pour une langue qui ne s'écrit pas en lettres latines. Le
fichier d'avancement est `docs/langues/ja/AVANCEMENT.md`, le guide de style
`docs/langues/ja/STYLE.md`, la carte des mots-clés
`docs/langues/ja/mots-cles.tsv`.

## 1. Pour qui

- **Le Japon** : Google y domine la recherche (Yahoo! Japan affiche les
  résultats de Google), l'iPhone y est très répandu, LINE est la messagerie
  de presque tout le monde. Préfixe `/ja/`, `hreflang="ja"`, `og:locale`
  `ja_JP`.
- **Ce que les Japonais tapent** : des « 診断 » (shindan, le test qui donne un
  résultat), et beaucoup. « 相性診断 » (le test de compatibilité) se décline
  en « 名前 » (par les prénoms), « 誕生日 » et « 生年月日 » (par la date de
  naissance), « 恋愛 », « カップル », « 無料 » (gratuit, très demandé). Les
  autres grosses familles relevées par la saisie semi-automatique de Google au
  Japon (768 requêtes, 8 décembre 2026) : 脈あり診断 (m'aime-t-il en
  secret), 復縁 診断 (mon ex va-t-il revenir), 付き合って何日 (le compteur de
  jours ensemble), 干支 相性 (les signes chinois), 名前 相性占い (la
  calculatrice), 私のことどれだけ知ってるクイズ (qui connaît le mieux
  l'autre), カップル 質問 et カップル 100の質問, 究極の選択 恋愛 (tu
  préfères), モラハラ 診断, 愛着スタイル 診断, 別れるべきか 診断.
- **Pas de volumes** : aucun outil de volumes n'est lisible depuis une session
  de travail. La saisie semi-automatique dit ce qui est tapé, et dans quel
  ordre de popularité ; la Search Console japonaise corrigera la carte après
  l'ouverture, comme pour l'allemand et le néerlandais.

## 2. L'étendue

| Ce qu'il y a | Combien |
|---|---|
| Routes | 127 (dont l'admin, la confirmation de l'e-book et la page du livre, sans japonais) |
| Textes des pages et des moteurs | 127 fichiers JSON par langue, environ 373 000 mots en anglais |
| dont les moteurs (`gd.json`) | 143 000 mots |
| dont l'évaluation payante (`bilan-questions.json`, `bilan.json`, `bilan-point.json`) | 33 000 mots |
| Blog | 125 articles par langue hors articles réservés au français |
| Thème astral | `theme-astral.json` et les textes du rapport (`supabase/functions/_shared/astro/textes/<langue>/`) |
| Code qui énumère les six langues | 583 passages relevés par `verifie-langue.mjs code ja` au départ (dont 371 adresses dans config.js) |

Le japonais compte environ deux caractères pour un mot anglais : plus d'un
million de caractères à écrire. C'est le plus gros chantier du site.

## 3. Le mécanisme : celui du néerlandais

- **L'interrupteur** : `LANGUES_CACHEES = ['ja']` (config.js). Les pages
  /ja/ sont construites et publiées en « noindex, follow », hors des sitemaps,
  du hreflang, des flux RSS, d'IndexNow et du sélecteur de langue des autres
  pages. Un article n'existe en japonais qu'avec son adresse et son fichier.
- **L'ouverture** : comme le néerlandais, la langue peut s'ouvrir avant
  d'être finie (`PAGES_EN_ATTENTE.ja`), une fois l'accueil, le menu, les pages
  juridiques et les familles principales traduits ; les pages encore en
  attente ne sont ni construites ni citées.
- **L'évaluation** a son propre interrupteur (`BILAN_LANGUES_FERMEES`).
- **Les contrôles** : `node build/verifie-langue.mjs code|textes|seo|site|liens ja`,
  avec ce qui change pour le japonais (§ 5).

## 4. Ce qui change avec le japonais

### L'écriture

- **Pas d'espace entre les mots**, donc pas de césure, pas d'espaces
  insécables (`avantPonct`, `insecables`, `_insec` ne jouent qu'en français).
- **La ponctuation** : 「」 pour citer, 『』 pour un titre d'œuvre ou une
  citation dans une citation, 、 et 。, ？ et ！ en pleine largeur dans une
  phrase japonaise, les chiffres arabes en demi-largeur (« 20問 », « 87% »).
- **La coupure des lignes** : sans règle, le navigateur coupe entre deux
  caractères n'importe où. `word-break: auto-phrase` (Chrome 119 et plus)
  coupe par groupes de mots sur les titres ; `line-break: strict` interdit un
  « 。 » ou un « ー » en début de ligne.
- **Les polices** : Fredoka, Poppins, Inter n'ont pas de japonais. Les
  caractères japonais prennent les polices du système, nommées dans l'ordre :
  Hiragino Maru Gothic ProN (arrondie, l'écho de Fredoka sur iPhone et Mac)
  pour les titres, Hiragino Sans, Noto Sans JP (Android), Yu Gothic et Meiryo
  (Windows) ; aucune police japonaise téléchargée (des centaines de kilo-octets
  par page). Interligne de 1,8 dans le texte. Pas d'italique : les polices
  japonaises n'en ont pas, le navigateur pencherait les caractères.
- **Les longueurs** : un title japonais tient en environ 32 caractères dans
  les résultats de Google (un caractère japonais prend la place de deux
  lettres latines), une description en 120. Le contrôle `seo` compte en
  « pleine largeur » (un caractère japonais = 1, un caractère latin = 0,5).

### La langue

- **Le registre** : です・ます pour parler au lecteur, comme les sites de 診断
  japonais ; une question de test se pose en forme polie (« 〜しますか？ »),
  les réponses en forme simple (« すぐに電話する »). Les pages juridiques en
  langue juridique (「当サイト」「利用者」).
- **Le couple** : 「ふたり」 pour le couple, 「恋人」 ou 「パートナー」 pour
  l'autre ; 彼氏 et 彼女 seulement quand le test vise un genre. Les prénoms
  saisis s'écrivent suivis de 「さん」 dans les phrases du site.
- **Les références** : LINE au lieu de WhatsApp et du SMS (le lien de partage
  de LINE), le 告白 (la déclaration qui ouvre une relation au Japon), les
  記念日 (le mois, les 100 jours, les 1 000 jours), la veille de Noël en
  amoureux, la Saint-Valentin où les femmes offrent et le White Day (14 mars),
  le 年越し et le 初詣, 同棲, 婚姻届 et 入籍, 事実婚, 割り勘, 既読スルー, 倦怠期,
  モラハラ. Jamais la galette des rois, le PACS ni la raclette.
- **Les calculs à adapter** : la calculatrice lit les prénoms en hiragana (les
  sites japonais de 名前 相性占い le demandent tous) ; le 干支 japonais change
  au 1er janvier, et le douzième animal est le sanglier (イノシシ), pas le
  cochon ; les noms des noces sont ceux du Japon (紙婚式, 銀婚式, 金婚式...).
- **Les numéros d'aide** : ceux du Japon (DV相談ナビ #8008, DV相談＋, 110,
  #9110, よりそいホットライン, 189...), chacun lu sur le site officiel avant
  d'être écrit.

### Le droit et l'argent (à faire valider par Thomas)

- **特定商取引法に基づく表記** : la loi japonaise sur les ventes à distance
  demande une page qui nomme le vendeur, son adresse et un moyen de le joindre,
  le prix, le paiement, la fourniture et les conditions d'annulation, et un
  écran de confirmation avant la commande. À écrire avec l'évaluation et le
  thème astral, à partir du texte du Consumer Affairs Agency.
- **La confidentialité** : la loi japonaise sur les données personnelles
  (個人情報保護法) s'applique à un site étranger qui sert des Japonais ;
  la politique japonaise dit en plus à quels pays les données vont.
- **La monnaie** : les pages françaises vendent en euros. Afficher et faire
  payer en yens (Stripe le sait faire) est une décision de Thomas.

## 5. Les contrôles, adaptés

- `code ja` : comme pour le néerlandais.
- `textes ja` : les mêmes comparaisons, plus la typographie japonaise (pas de
  « ? » ni de « ! » en demi-largeur collés à du japonais, pas d'espace insécable,
  pas de guillemets « », pas de lettre accentuée française restée).
- `seo ja` : longueurs en pleine largeur (title de 32 au plus, description de
  50 à 120), le mot-clé principal dans le title, le H1 et la description.
- `site ja` : aucun texte resté en français ou en anglais, aucune erreur de
  console, aucun débordement à 360 et 1 280 px, chaque moteur joué jusqu'au
  résultat.

## 6. Les mots-clés

Un fichier, `docs/langues/ja/mots-cles.tsv` : une ligne par route, le mot-clé
principal (jamais le même pour deux pages), les secondaires, l'adresse, la
source (la requête de la saisie semi-automatique). Les adresses sont en
romaji (Hepburn, sans macrons), tirées du mot-clé principal :
`/ja/aisho-shindan/`, `/ja/tsukiatte-nannichi/`. Une adresse ne change plus
une fois la langue ouverte.

Pour les plus grosses requêtes (相性診断, 脈あり診断, 復縁 診断, 名前 相性占い,
付き合って何日, カップル 質問), la page se rédige après avoir lu les trois à
cinq premiers résultats de Google au Japon : ce qu'ils proposent (nombre de
questions, forme du résultat, gratuité), ce qui manque, et ce que notre page
fait mieux, sans rien en reprendre.

## 7. Les lots

| Lot | Contenu |
|---|---|
| 0 | `ja` caché dans le code, polices et coupures japonaises, contrôles, guide de style, cadrage |
| 1 | Carte des mots-clés, adresses /ja/ des pages |
| 2 | Menu, accueil, pied de page, textes communs des moteurs, contact, mentions légales, confidentialité, création de quiz |
| 3 | Tests de couple |
| 4 | Tests célibataires et tests « ex » |
| 5 | Quiz et questions |
| 6 | Jeux |
| 7 | Outils (calculatrice, date de naissance, 干支, compteur, noces, différence d'âge), quiz fun et de saison |
| Ouverture | `ja` sort de `LANGUES_CACHEES`, les pages pas encore traduites attendent dans `PAGES_EN_ATTENTE.ja` |
| 8 | Évaluation payante (à deux et le point), CGV, 特定商取引法, e-mails, PDF, base |
| 9 | Thème astral |
| 10 | Blog |
| 11 | E-mails du parcours, AdSense en japonais (« 広告 ») |

## 8. Les risques

- **Le volume** : plus d'un million de caractères, plusieurs dizaines de
  sessions de travail.
- **Le naturel** : j'écris le japonais couramment, mais une relecture par une
  personne de langue maternelle reste la meilleure garantie, au moins sur
  l'accueil et cinq pages, tôt.
- **La pub** : la régie et AdSense vendent-ils bien le Japon ? À lire un mois
  après l'ouverture.
- **Les e-mails** : un e-mail japonais d'une adresse française finit plus
  souvent dans les indésirables ; à mesurer.
