# Le japonais : où on en est

Le chantier est décrit dans `docs/langues/CADRAGE-JA.md` ; ce fichier dit ce
qui est fait, ce qui reste, et les chiffres des contrôles au dernier lot. On
le met à jour dans la PR de chaque lot.

## Les lots

| Lot | Contenu | État |
|---|---|---|
| 0 | `ja` caché dans le code, polices et coupures japonaises, contrôles, guide de style | fait le 8 décembre 2026 |
| 1 | Carte des mots-clés (saisie semi-automatique de Google au Japon), adresses /ja/ des 124 pages | fait le 8 décembre 2026 |
| 2 | Menu, accueil, pied de page, textes communs des moteurs, contact, mentions légales, confidentialité, création de quiz | à faire |
| 3 | Tests de couple | à faire |
| 4 | Tests célibataires et tests « ex » | à faire |
| 5 | Quiz et questions | à faire |
| 6 | Jeux | à faire |
| 7 | Outils, quiz fun et de saison | à faire |
| Ouverture | `ja` sort de `LANGUES_CACHEES` | à faire |
| 8 | Évaluation payante, CGV, 特定商取引法, e-mails, PDF, base | à faire |
| 9 | Thème astral | à faire |
| 10 | Blog | à faire |
| 11 | E-mails du parcours | à faire |

## Lot 0 (8 décembre 2026)

- **L'interrupteur** : `LANGUAGES` a `ja`, `LANGUES_CACHEES = ['ja']`,
  `LOCALES.ja = 'ja_JP'` (config.js). Les pages /ja/ sont construites en
  « noindex, follow », hors des sitemaps, du hreflang, des flux et du
  sélecteur de langue des autres pages, avec les textes français en attendant
  leur lot (un fichier de textes absent vient du français).
- **Les libellés écrits dans le code** (correctif `lot0.py` de la session) :
  formats de nombres et de dates (`ja-JP` partout), pourcentage collé (« 87% »,
  `PCT_COLLE`), point décimal des notes (« 4.8/5 »), libellés du sélecteur de
  langue (日本語), des avis (moteur, quiz-extras.js, reviews.js), de l'écran
  « 結果が出ました！ », du chargement trop long, des cartes « 次はこちら », de la
  preuve sociale (« 12,345回プレイ », « 123件のレビュー », sans espace), de la
  page 404, du plan du site, du blog (公開日, 分で読めます), du fil d'Ariane, des
  titres et descriptions des pages d'information, du flux RSS, de l'image de
  partage (à dessiner au lot 2), de l'admin (« Japonais »).
- **Les avis en japonais** : un caractère japonais porte bien plus qu'une
  lettre, la note de trois étoiles ou moins demande 40 caractères au lieu de
  90, et un prénom peut tenir en un seul kanji (愛, 蓮) : un caractère au
  minimum (`AVIS_JA`, écrit dans les deux formulaires). `LANGUES_AVIS` a `ja` :
  si la base refuse la langue, l'avis repart sans elle (envoiAvis).
- **La publicité** : 「広告」, l'un des deux seuls libellés que le règlement
  d'AdSense permet en japonais (« 広告 » ou « スポンサーリンク »,
  support.google.com/adsense/answer/1346295?hl=ja, lu le 8 décembre 2026).
- **La typographie** (`styles.css`, bloc « Le japonais ») : polices du système
  nommées dans l'ordre (Hiragino Maru Gothic ProN pour les titres, l'arrondie
  des iPhone ; Hiragino Sans, Noto Sans JP, Yu Gothic en graisse Medium,
  Meiryo), interligne de 1,7 (1,85 dans les articles), `line-break: strict`,
  titres et libellés coupés par groupes de mots (`word-break: auto-phrase`),
  aucune italique. Ces règles ne sont pas dans les feuilles critiques (relevées
  sur les pages françaises) : à ajouter avant l'ouverture (`TOUJOURS` de
  critique.mjs, ou relevé sur les pages /ja/).
- **Les contrôles** (`verifie-langue.mjs ... ja`) : une marque d'exception
  peut nommer plusieurs langues (« langues: sans-nl, sans-ja ») ; pour le
  japonais, un mot-clé est présent quand chacun de ses termes l'est (pas
  d'espaces entre les mots), le title tient en 32 caractères pleine largeur
  avec le mot-clé dans les 15 premiers, la description en 50 à 125 signes, et
  la typographie japonaise est contrôlée (« ? » demi-largeur collé, espace
  entre deux caractères japonais, chiffres pleine largeur, 「」 sans sa paire,
  guillemets « », lettres accentuées restées). Mots interdits dans les titres
  et tournures de rédaction automatique : STYLE.md § 5.
- **Les phrases-supports** (`liens-supports.mjs`) : les tournures japonaises
  qui annoncent une autre page (「別の診断」「という記事も」「詳しくはこちら」
  「関連記事」...).
- **Les relevés** (`trafic-chiffres.yml`, `contenus-liens.yml`) connaissent
  /ja/ et l'adresse de l'évaluation (`kankei-shindan`).

## Lot 1 (8 décembre 2026)

- **La carte** : `mots-cles.tsv`, une ligne par route (124), le mot-clé
  principal tiré de la saisie semi-automatique de Google au Japon (768
  requêtes, `scratchpad/ja/kw/` de la session : `suggest.py graines.json
  res.json`), jamais le même pour deux pages.
- **Les choix qui ne sont pas des traductions** : le test toxique devient
  「付き合ってていいのか 診断」 (« toxique » ne se cherche presque pas), le
  pervers narcissique 「モラハラ 診断」, l'emprise 「精神的DV チェック」, les
  points communs 「以心伝心ゲーム」, les quatre cavaliers 「喧嘩が多いカップル
  診断」, la situationship 「曖昧な関係 診断」, les dilemmes « ok / pas ok »
  「恋愛 アリナシ 質問」, « c'est un 10 mais » 「恋愛 許せる 許せない」, le
  compteur 「付き合って何日」, la marguerite 「花占い」, les jeux par message
  「LINEでできるゲーム」, l'évaluation 「夫婦関係 診断」.
- **Les adresses** : `ROUTE_SLUGS.ja`, le mot-clé en romaji (Hepburn, sans
  macrons) : `/ja/couple-shindan/`, `/ja/myakuari-shindan/`... La page du livre
  et les pages réservées au français n'en ont pas.

## Les contrôles à la fin du lot 1

`node build/verifie-langue.mjs code ja` : 355 erreurs, toutes attendues, qui
partent avec les lots qui les concernent :

- `config.js` (247) : les textes alternatifs des images de tête et les autres
  objets par langue, écrits avec chaque page ;
- les gabarits qui écrivent des textes par langue : prénoms et signes (19),
  jalousie (3), vrai ou faux (2), tu préfères (2), date de naissance (2),
  bannière et carte de l'évaluation (3), page de vente (1), à propos (1) ;
- le moteur (`quiz-engine-core.js`, 3 : textes des encarts de l'évaluation),
  le quiz ado (1), `capture.js` (1), l'admin (1), `astro-rapport.js` (1) ;
- le serveur, les e-mails et les tests de l'évaluation et du thème astral, les
  e-mails du parcours, les migrations (lots 8, 9 et 11) ;
- `tics-redaction.mjs` (8) : les tics japonais, à écrire avec les premiers
  textes (lot 2).

Fichiers propres à la langue, à faire : l'image de partage
(`public/og/quiz-couple-ja.jpg`), l'image de l'e-mail
(`public/email/voir-tu-preferes-ja.png`), les aperçus du rapport
(`node bilan/apercus.mjs`).

## Ce qui reste pour la base et le serveur (lot 8)

- Les contraintes de langue (`reviews_lang_valeur`, `abonnes`, `bilans`,
  `bilan_celib`, `emails_*`, `astro_rapports`, `custom_quizzes`) : une
  migration qui ajoute `ja`, sur le modèle de `20261031130000_langue_nl.sql`.
- `capture.js` et `lead-capture` (`LANGUES` de `_shared/abonnes/regles.mjs`) :
  une adresse laissée sur une page /ja/ est rangée en français tant que la base
  ne connaît pas `ja`.
- `LANGUES_ABONNES` de l'admin, `CHEMINS` de l'évaluation, les textes de
  `courriel.mjs` (évaluation et thème astral), `PRODUIT` de Stripe, la césure
  (`bilan/cesure.mjs` : rien à couper en japonais), les polices japonaises du
  PDF.

## Les phrases que le code assemble (à reprendre avec chaque page)

Le japonais met le verbe à la fin : une phrase faite de morceaux collés dans
l'ordre français (« prénom + connaît beaucoup mieux + prénom », dans
`KnowledgeQuiz`) ne se traduit pas morceau par morceau. Chaque page qui en a
reçoit une forme à variables (`{{a}}`, `{{b}}`) lue en premier quand elle
existe.
