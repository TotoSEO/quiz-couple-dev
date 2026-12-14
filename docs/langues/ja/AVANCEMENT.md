# Le japonais : où on en est

Le chantier est décrit dans `docs/langues/CADRAGE-JA.md` ; ce fichier dit ce
qui est fait, ce qui reste, et les chiffres des contrôles au dernier lot. On
le met à jour dans la PR de chaque lot.

## Les lots

| Lot | Contenu | État |
|---|---|---|
| 0 | `ja` caché dans le code, polices et coupures japonaises, contrôles, guide de style | fait le 8 décembre 2026 |
| 1 | Carte des mots-clés (saisie semi-automatique de Google au Japon), adresses /ja/ des 124 pages | fait le 8 décembre 2026 |
| 2 | Menu, accueil, pied de page, textes communs des moteurs, contact, mentions légales, confidentialité, création de quiz | fait le 8 décembre 2026 |
| 3 | Tests de couple | fait le 8 décembre 2026 (3a compatibilité, 3b santé du couple, 3c sentiments et confiance, 3d signaux d'alerte, 3e projets à deux, tests de profil et pureté) |
| 4 | Tests célibataires et tests « ex » | fait le 8 décembre 2026 : 4a (trouver l'amour), 4b (crush et sentiments) et 4c (l'ex) |
| 5 | Quiz et questions | fait le 8 et le 9 décembre 2026 : 5a (どれだけ知ってるクイズ, 恋愛クイズ, カップルタイプ診断, 初デートの質問, マルバツクイズ, 中高生カップルクイズ), 5b (指差しゲーム, おもしろ質問, 恥ずかしい質問, 大人の質問, テンプテーション・アイランド) et 5c (カップルの質問) |
| 6 | Jeux | fait le 9 décembre 2026 : 6a (究極の選択, ネバーハブアイエバー, お題トーク, YES/NOゲーム, 恋愛アリナシ質問, 賛成反対ゲーム), 6b (どっちゲーム, カップルの指差しゲーム, 許せる？許せない？, 一問一答ゲーム, 花占い), 6c (真実か挑戦か et sa version adulte, 罰ゲームルーレット) et 6d (パーティーゲーム, カップルすごろく, 1年の振り返り, LINEでできるゲーム, la page des jeux) |
| 7 | Outils, quiz fun et de saison | fait le 9 décembre 2026 : 7a (付き合って何日, 結婚記念日, 年の差カップル計算, 名前の相性占い, 名前と星座の相性, 誕生日の相性占い, 干支の相性), 7b (les onze quiz fun et おもしろ診断一覧), 7c (les cinq quiz d'Halloween) |
| Ouverture | `ja` sort de `LANGUES_CACHEES` | fait le 9 décembre 2026 : `LANGUES_CACHEES` vide, `PAGES_EN_ATTENTE.ja` vide (le blog arrive par lots), clé retirée le 14 décembre 2026 avec le dernier article |
| 8 | Évaluation payante, CGV, 特定商取引法, e-mails, PDF, base | fait le 9 décembre 2026 : 8a (conditions et 特定商取引法に基づく表記), 8b (page de vente), 8c (application, écran de commande, rapport, serveur et base), 8d (les cent questions), 8e (le point), 8f (e-mails, PDF) et 8g (l'évaluation ouverte en japonais, ses encarts, la porte e-mail) |
| 9 | Thème astral | fait le 9 décembre 2026 : la page 「ふたりのホロスコープ相性」, le rapport, l'e-mail, la page de paiement, les conditions, les cartes sous 誕生日 et 名前×星座, les aperçus |
| 10 | Blog | fait : 10a (adresses des 125 articles, catégories, auteur, temps de lecture, compteur de lectures) et 10b (les douze 星座の相性) faits le 9 décembre 2026, 10c à 10f le même jour, 10g, 10h (le 夫婦カウンセリング et le 夫婦の危機), 10n (les trois histoires d'amour), 10i (le cocon de la プロポーズ), 10j (le cocon de la マンネリ), 10k (le cocon de l'argent), 10l (le cocon du 遠距離恋愛) et 10m (le cocon 星座と恋愛) le 14 décembre 2026 : tous les articles ont leur texte japonais, et la clé `ja` de `PAGES_EN_ATTENTE` est retirée le même jour ; 10o (les liens des pages vers les articles) le 14 décembre 2026 |
| 11 | E-mails du parcours | fait le 14 décembre 2026 : l'`e1` et l'`e2` en japonais (la version sobre est celle qui part), l'`e1` dans la minute, le pied que demande le 特定電子メール法, la carte 「究極の選択」 |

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
  sur les pages françaises) : depuis le lot 2, `cssDeLaLangue` de generate.js
  les ajoute à la feuille critique des pages japonaises.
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

## Lot 2 (8 décembre 2026)

- **Les textes** : `ja/common.json` (menu, familles et sections, pied de page,
  avis, porte e-mail, blog, page 404, compteurs d'achats), `ja/home.json`
  (accueil et phrases des cartes), `ja/contact.json`, `ja/legal.json`,
  `ja/custom-quiz.json`, `ja/quizGames.json` (les textes communs des moteurs :
  prénoms, questions, résultat, partage, avis, mode à distance, pause des jeux
  sans fin), `ja/gd.json` (une clé), le bloc `ja` de `about.ejs`, et
  `ja/cgv.json` pour l'identité du vendeur seulement (le reste des CGV au
  lot 8). Les titres des pages d'information : 運営者情報, プライバシーポリシー,
  利用規約・特定商取引法に基づく表記 (generate.js).
- **La confidentialité pour le Japon** (`privacy.sectionsLangue`, une
  section que seule la page japonaise écrit) : ce que la loi japonaise sur
  les données personnelles (個人情報保護法) demande de rendre public (le
  responsable, les finalités, la façon de demander l'accès, la rectification
  ou l'effacement, les mesures de sécurité, à qui se plaindre), et les données
  traitées à l'étranger : en Allemagne (la base Supabase, région
  eu-central-1, lue par le connecteur le 8 décembre 2026), en France, en
  Irlande, aux États-Unis. L'Union européenne et le Royaume-Uni sont reconnus
  par la commission japonaise (PPC) comme offrant une protection équivalente
  (avis n° 1 de 2019, lu sur le site de la PPC le 8 décembre 2026) ; pour les
  États-Unis, la page dit que le traitement est confié par contrat et que les
  informations sur ces pays sont données sur demande. La fenêtre de
  consentement aux cookies, réglée par la régie, peut ne pas s'afficher au
  Japon : la page le dit. À faire relire par Thomas.
- **Les espaces** : le japonais n'en met ni entre les mots ni entre un nombre
  et son unité. `espaceMots(lang)` (config.js) et `esp` dans les gabarits
  (accueil, mentions, confidentialité), `espMots()`, `minutesTexte()` et
  `exclam()` dans le moteur ; une phrase à deux prénoms prend sa forme
  japonaise entière quand elle existe (`avecNoms`, clés `*Noms`, japonais
  seulement), sinon l'assemblage d'avant.
- **Les coupures de ligne** (STYLE.md § 6) : `segmentsJa` (config.js, règles
  écrites ici, sans bibliothèque) et `coupe()` des gabarits posent un `<wbr>`
  entre les groupes de mots du menu, des tuiles du menu mobile, des cartes de
  l'accueil et des cartes « À faire ensuite » ; la feuille les met en
  `keep-all` et `overflow-wrap: anywhere`, et les titres en `anywhere` pour
  qu'un groupe trop long ne fasse jamais déborder une colonne. Le grand titre
  de l'accueil a sa taille propre (dix caractères par ligne sur un téléphone).
- **Le premier rendu** : `cssDeLaLangue` (generate.js) ajoute les règles
  `:lang(ja)` de styles.css, et les `@font-face` qu'elles nomment, à la
  feuille critique des seules pages japonaises (1,4 Ko).
- **L'image de partage** : `public/og/quiz-couple-ja.jpg` et ses trois WebP,
  dessinée avec M PLUS Rounded 1c (licence OFL, paquet Fontsource), dont
  `image-partage.mjs --police-ja <dossier>` n'embarque que les tranches
  utilisées.
- **Contact** : un nom ou un prénom d'un seul kanji est accepté (page et
  fonction `contact-message`, déployée à la fusion).
- **Avis** : 「12件のレビュー」 (`nAvis` de reviews.js et de common.json).
- **L'évaluation fermée en japonais** jusqu'au lot 8 :
  `BILAN_LANGUES_FERMEES = ['ja']`.
- **Le blog** s'appelle 「ブログ」 (clé `Blog` de common.json, lue par le menu
  et le pied de page ; « Blog » partout ailleurs, sans changement).
- **Le test karmique** a l'adresse `/ja/karma-mate-shindan/` (carte des
  mots-clés : 「カルマメイト 診断」).
- **Les tics de rédaction** : `tics-redaction.mjs` lit le japonais.
- **L'accueil garde du français** dans les phrases des cartes des pages pas
  encore traduites (elles viennent de `quizzes.json`) : chaque lot écrit la
  sienne (`home:quizGrid.cards.<clé>` et `quizzes:<clé>.description`).

Vérification : `scratchpad/ja/verif/lot2.mjs <port> <L> <H> <clair|sombre>
[captures] [chemins]` (les six pages, débordements, espaces entre deux
caractères japonais, français resté, console) et `menu.mjs <port>
<clair|sombre> <dossier>` (menu mobile et chaque famille, tuiles, onglets du
menu d'ordinateur, pied de page) de la session ; les 1 254 pages des autres
langues comparées à celles de main construites à la même date
(`compare.py`) : seules changent les pages de contact (le nom d'un seul kanji)
et la version des fichiers dans la page du thème astral.

## Lot 3a (8 décembre 2026) : la compatibilité

Six pages, chacune avec son texte (`ja/quiz-*.json`), les textes de son
moteur (`ja/gd.json`, parties `testerC`, `compatibilite`, `cp`, `compatSex`,
`ameSoeur`, `ameSoeurPortrait`, `karmique`, `question`), son title et sa
description (`ja/quizzes.json`) et le texte alternatif de son image de tête
(`QUIZ_FEATURED` de config.js).

| Page | Title | H1 |
|---|---|---|
| `/ja/couple-shindan/` | カップル診断【無料】ふたりの関係を20問でチェック | ふたりの絆はどれくらい強い？20問のカップル診断 |
| `/ja/renai-aisho-shindan/` | 恋愛相性診断【無料】ふたりで答える20問で相性度がわかる | ふたりの相性度は何%？質問に答えてわかる恋愛相性診断 |
| `/ja/ishin-denshin-game/` | 以心伝心ゲーム【カップル向け】153問から20問で共通点チェック | ふたりの答えはそろう？カップルで遊ぶ以心伝心ゲーム |
| `/ja/karada-no-aisho-shindan/` | 体の相性診断｜ふたりで答える20問でわかる夜の相性 | 夜の相性、ふたりは合ってる？20問の体の相性診断 |
| `/ja/soulmate-shindan/` | ソウルメイト診断【無料】恋人は運命の相手？4つの柱でチェック | この人は運命の相手？20問のソウルメイト診断 |
| `/ja/karma-mate-shindan/` | カルマメイト診断【無料】その恋はカルマ？ツインレイ？ | 離れられない恋はカルマ？20問のカルマメイト診断 |

- **Ce qui change pour le Japon** : au Japon, 「相性診断」 renvoie surtout à des
  sites d'horoscope (prénom, date de naissance, groupe sanguin, signe) ; la
  page de compatibilité a un bloc à elle (`section2.plus[1]`, 「名前や生年月日の
  相性占いとのちがい」) qui dit que ce test-là se fait sur les réponses, et
  mène aux deux outils du site qui font l'horoscope. La page karmique parle
  des mots que les Japonais emploient : カルマメイト, ツインレイ et sa
  「サイレント期間」, 「卒業」 pour la fin d'un lien karmique, 「腐れ縁」, le 業
  (ごう) du bouddhisme pour « karma », la パチンコ pour le renforcement
  intermittent, 不安型 et 回避型 pour les styles d'attachement. La page de
  l'âme sœur cite le mythe d'Aristophane dans 『饗宴』 et les croyances de
  destin et de croissance de C. Raymond Knee (C・R・ニー). Le quiz des points
  communs pose 「LINEの返信は早いほう？」 et ses réponses de cuisine sont 和食,
  イタリアン...
- **Les numéros d'aide** (âme sœur, section 8 ; karmique, section 7), lus à
  la source le 8 décembre 2026 : DV相談＋ (0120-279-889, téléphone 24 heures
  sur 24, discussion en ligne de 12 h à 22 h, soudanplus.jp) et DV相談ナビ
  (#8008, qui transfère au centre d'aide le plus proche, gender.go.jp).
  Ni le #9110 ni la gratuité de l'appel à DV相談＋ n'ont pu être confirmés :
  ils ne sont pas écrits.
- **Les liens** : le français mène à des articles du blog (love bombing,
  dépendance affective, les cinq langages de l'amour, les questions intimes)
  qui n'ont pas encore d'adresse japonaise : le japonais mène aux tests qui
  traitent le même sujet, et `textes ja` liste ces liens en « à faire » jusqu'au
  lot 10. Le lien du test de compatibilité de la dernière section de la
  compatibilité sexuelle est retiré (bas de page).
- **Les titres de six autres pages, écrits en avance** (`ja/quizzes.json`) :
  leurs cartes « À faire ensuite » paraissent sous les pages du lot, et la
  carte lit la description de `quizzes.json` (pureté, date de naissance,
  emménager, suis-je amoureux, action ou vérité coquin, qui de nous deux). À
  relire avec leur page.
- **ケンカ et 喧嘩** : ケンカ dans les phrases, 喧嘩 dans les mots composés et la
  requête des quatre cavaliers (喧嘩のクセ診断, 夫婦喧嘩). STYLE.md § 2.
- **Les tableaux** : la première colonne d'un tableau ne se coupe plus à
  chaque caractère sur téléphone (`:lang(ja) table :is(th, td):first-child`,
  keep-all), et un en-tête de colonne tient en cinq ou six caractères
  (いまの状態, 行きつく先). STYLE.md § 6.
- **Les gabarits** : le pied de page finit sa phrase par 「。」 en japonais,
  le bouton des cartes « À faire ensuite » passe par `coupe()`, les invites de
  l'avis n'ont plus d'espace après 「？」. Les 1 254 pages des autres langues,
  construites avec et sans ces retouches à la même date, ne diffèrent que par
  la version des fichiers.
- **Les contrôles** : l'automate du contrôle `site --jouer` réessaie les
  réponses après une pause quand tout a été tenté (le verrou de 600 ms d'un
  moteur lui faisait abandonner le jeu des points communs, en néerlandais
  aussi) ; `seo` compte en « à faire » une page dont le title est écrit et dont
  le H1 est encore celui du français ou de l'anglais.
- **La porte e-mail** s'affiche en japonais sous les résultats, mais une
  adresse laissée sur une page /ja/ serait rangée en français tant que la base
  ne connaît pas `ja` (lot 8, « Ce qui reste pour la base et le serveur ») :
  à régler avant l'ouverture.

Vérification : `scratchpad/ja/lot3/joue.mjs <port> <chemin> <L> <H>
<clair|sombre> [capture.png] [max]` (une partie jouée pas à pas jusqu'au
résultat, capturée en tranches), `vue.mjs` et `positions.mjs` (captures d'une
page à des hauteurs données), `table-essai.mjs` (la première colonne d'un
tableau), et les textes s'écrivent par `textes/<route>.page.tsv` et
`textes/<route>.gd.tsv`, assemblés par `monte.py` sur la structure du
français.

## Les contrôles à la fin du lot 3a

`textes ja` : aucune erreur (38 avertissements : les clés et les liens propres
au japonais, `em` absent puisque le japonais n'a pas d'italique). `seo ja`,
`liens ja` : aucune erreur. `site ja --jouer` sur les six pages : aucune
erreur, chaque moteur joué jusqu'au résultat dans chacun de ses modes.
`liens-supports` : aucune phrase-support. `code ja` : 337 erreurs, toutes
attendues (les lots suivants).

## Lot 3b, première partie (8 décembre 2026) : la santé du couple

Quatre pages, chacune avec son texte, les textes de son moteur (`ja/gd.json`,
parties `healthy`, `cavaliers`, `habitude`, `estCeLeBon` ; `ja/quizGames.json`,
parties `sainMode`, `healthy`, `est-ce-le-bon`, et déjà `parentalite`,
`divorce`, `finCouple`, `therapie-couple` pour la seconde partie), son title
et sa description, et le texte alternatif de son image de tête.

| Page | Title | H1 |
|---|---|---|
| `/ja/kenzen-na-renai-shindan/` | 健全な恋愛診断【無料】ふたりの関係は健全？20問でチェック | その恋愛、健全ですか？ふたりで答える健全な恋愛診断 |
| `/ja/kenka-shindan/` | 喧嘩が多いカップル診断【無料】ケンカのくせを20問でチェック | ケンカにひそむ4つの毒とは？喧嘩が多いカップル診断 |
| `/ja/jo-de-tsukiatteru-shindan/` | 情で付き合ってる診断【無料】好きか情かを20問でチェック | 好き？それとも情？情で付き合ってる診断 |
| `/ja/unmei-no-hito-shindan/` | 運命の人診断【無料】この人でいいのか20問でチェック | この人でいいの？20問で見えてくる運命の人診断 |

- **Le couple sain** : le français n'a que 30 questions (partie `couple`) ; les
  autres langues en ont 78 (partie `healthy`, la réponse a la moins saine, la d
  la plus saine) : le japonais suit l'anglais, structure et barème compris
  (`ORDRE=fr/gd.json` de `monte.py` range la partie comme le français).
- **Les quatre cavaliers** ne se cherchent pas en japonais : la page part de la
  question que se posent les gens, « on se dispute trop, est-ce grave ? »
  (bloc 「喧嘩が多いカップルは別れる？」 sous la section 1, avec le proverbe
  「喧嘩するほど仲がいい」), et nomme les quatre comportements 批判, 軽蔑, 自己弁護,
  逃避, réunis sous le nom de 「4つの毒」 que la page leur donne (sans dire que
  c'est l'usage au Japon : aucune source lue ne le montre), et cite
  「黙示録の四騎士」 comme le nom que Gottman leur a donné.
  Le menu et la fin de partie disent 「喧嘩が多いカップル診断」 (「喧嘩のクセ診断」
  jusque-là), la carte de l'accueil les quatre noms.
- **Amour ou habitude** se dit 「好きか情か」 : 情 (l'attachement né du temps
  passé ensemble), 惰性 et マンネリ ont leur bloc, 「情と惰性とマンネリは、どう
  ちがう？」 (`section2.plus`, que le gabarit `quiz-amour-habitude.ejs` lit
  désormais, pour toutes les langues ; aucune autre langue n'a la clé).
- **Est-ce le bon** : les 「運命の人 診断」 japonais sont surtout des tirages par
  date de naissance ; la page le dit dans 「運命の人診断は当たる？」
  (`section1.plus`).
- **Les liens** : ceux du français vers des articles du blog (le copain qui ne
  fait pas d'effort, le manque de communication, sauver son couple) attendent
  leur adresse japonaise (lot 10) ; le japonais ajoute des liens entre les
  pages de la santé du couple (家事の分担 vers la charge mentale, ケンカの終わり方
  vers les cavaliers, カップルカウンセラーに相談すること vers la thérapie), que
  `textes ja` compte en « lien en plus ».
- **Deux cartes « À faire ensuite »** montraient encore la description
  française : le title et la description japonais de 「別れるべきか診断」 (seconde
  partie) et de 「冷めた診断」 (lot 3c) sont écrits dans `ja/quizzes.json`, à
  relire avec leur page. La carte de 「付き合ってていい？診断」 se coupe en
  「付き合っててい / い？診断」 sur un téléphone (libellé trop long pour la
  demi-carte) : à revoir avec la page du test toxique (lot 3d).
- Le contrôle `tics-redaction` a fait retirer 「と言えるでしょうか」 de
  l'introduction du couple sain et 「まさに」 de la page amour ou habitude.

## Lot 3b, seconde partie (8 décembre 2026) : la santé du couple

Cinq pages, avec les textes de leur moteur (`ja/gd.json`, parties
`chargeMentale`, `distance`, `therapieCouple`, `finCouple`, `divorce`), leur
title et leur description, et le texte alternatif de leur image de tête.

| Page | Title | H1 |
|---|---|---|
| `/ja/kaji-buntan-shindan/` | 家事分担診断【無料】名もなき家事、考えているのはどっち？ | 名もなき家事を考えているのはどっち？家事分担診断 |
| `/ja/enkyori-renai-shindan/` | 遠距離恋愛診断【無料】ふたりの遠距離は続く？15問でチェック | 離れていても続く？ふたりで答える遠距離恋愛診断 |
| `/ja/fufu-counseling-shindan/` | 夫婦カウンセリング診断【無料】相談すべき？20問でチェック | わたしたちにカウンセリングは必要？20問の夫婦カウンセリング診断 |
| `/ja/wakareru-beki-ka-shindan/` | 別れるべきか診断【無料】別れた方がいいか24問でチェック | ふたりの関係はもう終わり？24問の別れるべきか診断 |
| `/ja/rikon-subeki-ka-shindan/` | 離婚すべきか診断【無料】離婚した方がいいか15問でチェック | 離婚したほうがいい？迷ったときの離婚すべきか診断 |

- **La charge mentale** se dit 「名もなき家事」 et 「家事分担」 ; la FAQ cite
  l'enquête sur l'emploi du temps de 2021 (総務省統計局, 令和3年社会生活基本調査,
  le résumé gaiyoua.pdf, lu à la source : dans les couples avec un enfant de
  moins de 6 ans, 1 h 54 de tâches domestiques et de soins par jour pour le
  mari, 7 h 28 pour la femme).
- **La distance** : le français a des chiffres sans source (14 à 15 millions
  d'Américains, 18 à 24 mois) et deux témoignages signés de prénoms inventés.
  Le japonais n'en reprend aucun : les deux témoignages deviennent les deux
  façons dont une relation à distance tourne le plus souvent (「続いていくふたり
  によくある考え方」, 「終わってしまうふたりによくある流れ」), et la section des
  chiffres cite Kelmer et al. 2013 et Stafford, Merolla et Castle 2006, déjà
  vérifiés pour le cocon de la distance. 「日本の遠距離恋愛」 parle du 転勤 et du
  prix du 新幹線, sans chiffre. Le lien vers l'article sur Marie-Antoinette et
  Fersen attend son adresse japonaise (lot 10).
- **La thérapie** se dit 「夫婦カウンセリング」 (et 「カップルカウンセリング」 dans
  le texte) ; la FAQ répond à 「夫婦カウンセリングは意味ない？」. Aucun prix ni
  remboursement japonais n'est donné (rien de lu à la source) : la page dit que
  le prix change d'un lieu à l'autre. Les six liens vers les articles du cocon
  de la thérapie attendent leur adresse japonaise (lot 10).
- **Les numéros d'aide** (dernier verdict de la thérapie, réponses sur la peur
  et la violence et dernier verdict du divorce, section 4 de la thérapie,
  section 2 du divorce, `emergencyNotice` du divorce) : 「DV相談＋（プラス）」
  0120-279-889, 24 heures sur 24 au téléphone, aussi par messagerie ;
  「DV相談ナビ」 #8008, qui renvoie vers le centre le plus proche ; le 110 en cas
  de danger immédiat. Ni « gratuit » ni « confidentiel » ne sont écrits : rien
  ne l'a montré à la source.
- **La fin de couple** se cherche en 「別れるべきか」 ; la « zone tiède » est
  「ぬるま湯の関係」. Le lien vers l'article « arrêter ou continuer » attend son
  adresse : la phrase ne cite plus ses 11 et 7 signaux.
- **Le divorce** : la section 5 parle du divorce au Japon, faits lus à la
  source le 8 décembre 2026 : les trois façons de divorcer, 協議・調停・裁判
  (法テラス, FAQ rikon-dv-008), le 協議離婚 par le 離婚届 au 市区町村役場 avec deux
  témoins majeurs (rikon-dv-009), 88,3 % de 協議離婚 en 2020 (厚生労働省, 令和4年度
  「離婚に関する統計」の概況), le 調停 du 家庭裁判所 quand on ne s'entend pas
  (courts.go.jp, kazi_07_01), la loi en vigueur depuis le 1er avril 2026
  (kazi_kaisei) qui laisse choisir 共同親権 ou 単独親権, toujours 単独親権 en cas
  de violence (kazi_shinken, 民法819条7項), et le 無料法律相談 du 法テラス sous
  conditions de revenus et de biens. Les pages du 法務省 et de gov-online
  refusent les lectures automatiques (403) : rien n'est écrit qui ne se lise
  qu'à cet endroit (法定養育費, durée du 財産分与, 調停前置). Le français dit que
  rester pour les enfants est « la raison la plus fréquente » : le japonais dit
  seulement que beaucoup le font.
- **Trois cartes « À faire ensuite »** montraient encore la description
  française : 「遠距離で冷めた？診断」 (lot 3c), 「LINEでできるゲーム」 (lot 6) et
  「一線を越えた？チェック」 (lot 3c) ont leur title et leur description dans
  `ja/quizzes.json`. La description des jeux par message dit qu'on copie la
  question pour l'envoyer : le partage par LINE est à faire avec sa page (lot 6),
  la page française envoyant par WhatsApp et SMS.
- Le joueur automatique de `site --jouer` n'a pas atteint le résultat du
  divorce deux fois sur six (700 étapes sans résultat) ; les quatre autres
  essais et `joue.mjs` vont jusqu'au bout. La cause n'est pas établie (ce test
  a aussi les boutons 「前の質問」 et 「この質問をとばす」).

## Lot 3c, première partie (8 décembre 2026) : les sentiments

Cinq pages, avec les textes de leur moteur (`ja/gd.json`, parties
`aimeEncore`, `jeLaime`, `distanceAime`, `attache`, `quiAime` ;
`ja/quizGames.json`, parties `aime-encore` et `distanceAime`), leur title et
leur description, et le texte alternatif de leur image de tête.

| Page | Title | H1 |
|---|---|---|
| `/ja/aisareteru-shindan/` | 愛されてる診断【無料】まだ好きでいてくれてる？20問でチェック | まだ愛されてる？毎日の20の場面で見る愛されてる診断 |
| `/ja/sameta-shindan/` | 冷めた診断【無料】恋人への気持ちは冷めた？20問でチェック | 恋人への気持ち、冷めた？20問でわかる冷めた診断 |
| `/ja/enkyori-sameta-shindan/` | 遠距離で冷めた？診断【無料】恋人の気持ちを15問でチェック | 距離のせい？気持ちのせい？遠距離で冷めたか見分ける診断 |
| `/ja/suki-ka-shuchaku-ka-shindan/` | 好きなのか執着なのか診断【無料】20問でわかる恋人への気持ち | 好きなのか執着なのか。ふたつの目盛りではかる恋愛診断 |
| `/ja/suki-do-shindan/` | カップル好き度診断【無料】どっちがより好き？20問でチェック | ふたりのうち、相手をより好きなのはどっち？20問のカップル好き度診断 |

- **Qui pense quoi** : 「愛されてる診断」 regarde les sentiments de l'autre
  (« m'aime-t-il encore »), 「冷めた診断」 les siens (« je l'aime encore »),
  sans 「好きかわからない」, le mot du test « suis-je amoureux » ;
  「好きか執着か」 parle de 執着, quand 「情で付き合ってる？」 (amour ou habitude)
  parle de 情.
- **Les affirmations sans source** du français sont adoucies ou retirées :
  « les papillons durent rarement plus de deux ans » (je l'aime encore), « le
  meilleur prédicteur connu », « facteur numéro un », « dans la majorité des
  cas » (distance), « le résultat le plus courant », « l'un des moins
  fréquents », « le cas le plus fréquent dans les couples qui durent » (amour ou
  attachement). La page de la distance s'appuie sur Maguire et Kinney 2010,
  vérifié pour le cocon de la distance.
- **Qui aime le plus l'autre** : 「カップル好き度診断」, les réponses 「自分」, le
  prénom de l'autre et 「同じくらい」, les questions en 「〜のは、どっち？」, le premier
  message devient une LINE et « je t'aime » 「好き」. Les prénoms prennent
  「さん」 dans les phrases du résultat ; seul(e), ces phrases ne nomment jamais
  que l'autre, dont le prénom par défaut est 「パートナー」 (d'où 「パートナーさん」,
  naturel en japonais). Ackerman 2011 parle d'un « I love you » américain : la
  FAQ dit 「愛してる」 et « une étude américaine ». Un bloc ajouté (section 1,
  `plus`) dit ce que le test ne mesure pas : 「愛が重い」, en japonais, c'est un
  amour qui étouffe, et 「愛の重さ診断」 est une requête à part ; le contrôle
  `textes` le signale en « clé en trop », voulu. Le lien du français vers
  l'article du copain qui ne fait pas d'effort attend son adresse (lot 10).
- **Deux cartes « À faire ensuite »** montraient encore la description
  française : 「ラブランゲージ診断」 et 「恋愛依存度診断」 ont leur title et leur
  description dans `ja/quizzes.json` (leurs pages viennent au lot 3e).
- **Un titre** de la page 「愛されてる診断」 disait 「本当に」 : 「心が離れてしまった
  とき」.
- **Le nombre de réponses communes** du test « qui aime le plus l'autre »
  (`quiAime.accordTexte`) se coupait au milieu d'un mot sur un téléphone
  (「しま / した」) : il dit 「{{total}}問中{{n}}問で一致」, et `.qa-accord-nb` a
  rejoint les éléments en `word-break: auto-phrase` (`:lang(ja)`, styles.css).
  Les 127 feuilles critiques sont régénérées après ce changement
  (`npm run critique -- --fusion`).

## Lot 3c, seconde partie (8 décembre 2026) : la confiance

Cinq pages, avec les textes de leur moteur (`ja/gd.json`, parties
`confiance`, `jalousie1`, `jalousie2`, `infidelite`, `coucheH`, `coucheF`,
`couche`, `sonExH`, `sonExF` ; `ja/quizGames.json`, parties `couche` et
`oublie-son-ex`), leur title et leur description, et le texte alternatif de
leur image de tête.

| Page | Title | H1 |
|---|---|---|
| `/ja/shinrai-shindan/` | 信頼関係診断【無料】恋人を信じられる？20問でチェック | 恋人を心から信じられる？20問でわかる信頼関係診断 |
| `/ja/shitto-shindan/` | 嫉妬深さ診断【無料】やきもち焼き度と恋人の束縛度をチェック | わたしって嫉妬深い？恋人はどう？ふたつの嫉妬深さ診断 |
| `/ja/uwaki-shindan/` | 浮気診断【無料】恋人の浮気サインを20問でチェック | 恋人の浮気サイン、見逃していない？20問でわかる浮気診断 |
| `/ja/issen-check/` | 一線を越えた？浮気チェック【無料】体の関係があったか15問でわかる | 恋人は一線を越えた？体の関係があったか見きわめる浮気チェック |
| `/ja/motokano-miren-shindan/` | 元カノ未練診断【無料】彼氏はまだ引きずってる？20問でチェック | 彼氏は元カノに未練がある？20のサインで見分ける診断 |

- **La confiance** : le français dit que Gottman tient la confiance et
  l'engagement pour « les deux facteurs les plus prédictifs », et sa FAQ
  donne « 1 à 3 ans » et « 35 à 40 % des couples », sans source lue. Le
  japonais garde ce qui est établi (la confiance et l'engagement, les deux
  piliers de Gottman) et retire les chiffres. « Les amis du sexe opposé »
  deviennent 「異性の友だち」, la question qui fâche au Japon (男女の友情).
- **La jalousie** : deux tests sur une page, sa propre jalousie
  (「嫉妬深さ」, 「やきもち」) et celle de l'autre (「束縛」). La section
  `questions` cite les questions japonaises des deux tests mot pour mot ;
  l'échelle de Pfeiffer et Wong (1989 : 24 affirmations, huit par forme, de
  1 à 7) a été vérifiée pour la page française le 4 décembre 2026. Les deux
  liens du français vers des articles (le téléphone fouillé, réservé au
  français ; l'amitié dont on dépend) attendent le lot 10.
- **L'infidélité** se cherche en 「浮気 診断」 et 「浮気 チェックシート」. Le
  français a des chiffres sans source lue (« environ la moitié » d'après
  Baucom et Gordon, « 1 à 3 ans », le tableau des chiffres de l'infidélité
  « en France » d'après l'IFOP) et des superlatifs : le japonais n'en garde
  aucun, et le tableau de la section 8 devient les signes et ce qu'ils peuvent
  vouloir dire d'autre. « Les hommes plus touchés par l'infidélité physique »
  devient ce qu'on dit au Japon (「よく言われます」), sans étude. Fouiller un
  compte ou poser une application de suivi 「法律にふれることもあります」, sans
  nommer de texte (aucune loi japonaise lue à la source).
- **Le test « a couché avec un(e) autre »** : la requête japonaise dit
  「一線を越えた」, au passé, comme la question du visiteur ; la carte des
  mots-clés passe de 「浮気 一線を越える」 à 「浮気 一線を越えた」 (Google lit les
  deux formes du verbe comme un seul). Le français donne le 3919 et une loi
  « en France » : le japonais donne DV相談＋ (0120-279-889, 24 heures sur 24
  au téléphone) et le 110. « Entre un et trois ans » et « le faisceau des
  enquêteurs » n'ont pas de source : retirés. Le français n'a qu'un lien dans
  son texte : le japonais en ajoute un, 「ふたりのあいだの信頼」 vers le test de
  confiance (section 1), que `textes ja` compte en « lien en plus ». Son title
  ne dit pas 「診断」 : avec 「浮気」, ce serait le mot-clé de 「浮気診断」. Les
  numéros d'aide de la dernière section sont en gras, exprès (`textes ja` le
  signale : le français n'a pas de gras à cet endroit).
- **« A-t-il oublié son ex ? »** devient 「元カノ未練診断」 (「彼氏 元カノ 未練」,
  et 「引きずってる」 dans le title et un H2) ; l'écran des modes dit 「恋人は
  男性」 (元カノ) ou 「恋人は女性」 (元カレ). La question 19 dit ce que veut dire
  le français, l'ex qui manque (「恋しい」, 「なつかしい」), jamais 「後悔」. Les
  études citées (Marshall 2012, Brumbaugh et Fraley 2015, l'étude de 2013 sur
  six mois, Chong et Fraley 2025) sont celles de la page française, vérifiées
  à sa création. Les deux liens du français vers des articles (les photos de
  l'ex, réservé au français ; rester ami avec son ex) attendent le lot 10.
- **Le gabarit de la jalousie** écrivait ses onglets et les deux paragraphes de
  son introduction langue par langue (`tabLabels`, deux chaînes de ternaires) :
  la page japonaise montrait les onglets en français et les paragraphes en
  italien, la dernière valeur des chaînes. Il a sa branche japonaise (`code ja`
  compte trois erreurs de moins). Le contrôle `site` ne voit que le français et
  l'anglais restés dans une page : une chaîne qui retombe sur l'italien lui
  échappe, `code ja` la trouve.
- **Une carte « À faire ensuite »** du test d'infidélité montrait encore la
  description française : 「誘惑に勝てる？」 (L'Île de la tentation, lot 5) a son
  title et sa description dans `ja/quizzes.json`, à relire avec sa page.
- **Le bouton de retour de l'écran des modes** (`modesRetour`) dit 「選び直す」
  sur les deux tests à modes de ce lot.
- **Cinq 「〜ことが大切です」**, que `tics-redaction` compte parmi les tournures
  automatiques, sont réécrits (deux dans la page de la confiance, le tableau
  et le dernier verdict de la jalousie, la reconstruction après une
  infidélité).

## Lot 3d (8 décembre 2026) : les signaux d'alerte

Six pages, avec les textes de leur moteur (`ja/gd.json`, parties `toxic`,
`redFlag`, `redFlagH`, `redFlagF`, `loveBombing`, `gaslighting`, `pervers`,
`emprise` ; `ja/quizGames.json`, parties `toxic`, `red-flag`, `love-bombing`,
`gaslighting`, `pervers`, `emprise`), leur title et leur description, et le
texte alternatif de leur image de tête.

| Page | Title | H1 |
|---|---|---|
| `/ja/tsukiatte-ii-noka-shindan/` | 付き合ってていいのか診断【無料】不健全な関係か25問でチェック | この人と付き合ってていいの？不健全な関係を見分ける25問の診断 |
| `/ja/red-flag-shindan/` | レッドフラッグ診断【無料】地雷男・地雷女か20問でチェック | その人、レッドフラッグかも？20の場面で見る恋愛のレッドフラッグ診断 |
| `/ja/love-bombing-shindan/` | ラブボミング診断【無料】ひとめぼれか、手口か20問で見分ける | その愛情、ラブボミングかも？見分け方がわかる20問の診断 |
| `/ja/gaslighting-shindan/` | ガスライティング診断【無料】恋人に自分を疑わされていない？ | 恋人といると自分を信じられない？ガスライティングを見抜く20問の診断 |
| `/ja/morahara-shindan/` | モラハラ診断【無料】彼氏・夫はモラハラ？20問でチェック | パートナーはモラハラ？彼氏・夫のモラハラを見抜く20問の診断 |
| `/ja/seishinteki-dv-check/` | 精神的DVチェック【無料】束縛や支配はない？20問で診断 | これって精神的DV？ふたりの関係のなかでの自由をはかる20のチェック |

- **Les numéros d'aide** : partout où le français donne le 3919, le 116 006,
  le 17 ou le 112, le japonais donne DV相談＋ (0120-279-889, 24 heures sur 24
  au téléphone, discussion en ligne de 12 h à 22 h), DV相談ナビ (#8008) et le
  110. Relu le 8 décembre 2026 sur soudanplus.jp : le service parle des
  « 様々な暴力（DV） » subies d'un « 配偶者やパートナー », et cite
  「これってDVかな？」 parmi ce qu'on peut lui demander ; les pages disent donc
  qu'on peut appeler en hésitant encore. La gratuité de l'appel n'est toujours
  pas écrite (non confirmée).
- **Le 精神的DV** : « l'emprise » n'a pas de mot courant en japonais ; la page
  dit 精神的DV et 精神的な支配 (束縛 et 洗脳 une fois chacun, デートDV pour les
  couples non mariés). La définition de la DV et ses formes viennent du 内閣府
  男女共同参画局 (pages « DVとは » et « 暴力の形態 » de gender.go.jp, lues le
  8 décembre 2026 : « 配偶者や恋人など親密な関係にある、又はあった者から振るわれる
  暴力 », des formes 身体的, 精神的 et 性的, et ses exemples de 精神的なもの, cités
  dans la FAQ). La FAQ française cite la loi française sur le harcèlement dans
  le couple : aucune loi japonaise n'a été lue à la source, la réponse
  s'appuie sur la seule définition du 内閣府.
- **Le « pervers narcissique » devient la モラハラ** : le mot n'existe pas en
  japonais, et モラハラ (モラル・ハラスメント) est justement le mot de
  Marie-France Hirigoyen (livre de 1998, traduit au Japon en 1999 sous le
  titre 『モラル・ハラスメント―人を傷つけずにはいられない』, 高野優訳, 紀伊國屋書店 ;
  lu sur ja.wikipedia le 8 décembre 2026). Le test parle de la パートナー
  (恋人, 夫, 妻 : 「モラハラ夫」 et 「モラハラ彼氏」 sont les requêtes), ses
  verdicts disent 「モラハラの特徴によく当てはまる」 et jamais une étiquette, et
  le double visage est le 「外面がいい」 qu'on dit au Japon. Le français, plus
  ancien que les autres pages, est réécrit au ton du site.
- **Le gaslighting** : la pièce de Patrick Hamilton (1938) et le film de 1944
  s'appellent 『ガス燈』 au Japon, où le film est sorti en 1947 (ja.wikipedia,
  « ガス燈 (映画) », lu le 8 décembre 2026, avec l'Oscar de la meilleure
  actrice d'Ingrid Bergman). Les phrases du gaslighting sont celles qu'on
  entend au Japon : 「そんなこと言ってない」「気にしすぎだよ」「思い込みでしょ」
  「被害妄想だよ」.
- **Le love bombing** garde son nom (ラブボミング) ; l'origine du mot
  (統一教会, années 1970) et l'étude de l'université de l'Arkansas (2017,
  484 étudiants) sont celles de la page française. Les messages sont ceux de
  LINE.
- **Le test toxique** : « toxique » se cherche peu en japonais, la page dit
  不健全な関係 (トキシックな関係 une fois). **Le test red flag** explique
  レッドフラッグ à sa première occurrence (危険信号) et le rapproche de
  地雷男・地雷女 ; les « ex toutes folles » de la série femme deviennent
  「モラハラ男」.
- **Les liens** : les liens du français vers le blog (signes d'une relation
  toxique, homme et femme toxiques, red flags chez l'homme et chez la femme,
  le love bombing, le gaslighting, les phrases des manipulateurs, la
  dépendance affective, les choses à ne pas accepter, la femme perverse
  narcissique) attendent le lot 10. Les six pages se renvoient l'une à l'autre
  sur des mots de leur texte (「精神的な支配」, 「見下す言葉」, 「人をあやつる人の
  口ぐせ」, 「激しいアプローチ」...), et mènent au 嫉妬深さ診断, au 健全な恋愛診断,
  au 運命の人診断 et au 恋愛依存症診断 (traduit au lot 3e) ; `textes ja` compte
  ces liens en « lien en plus ».
- **Les tournures** : cinq 「まさに」 (à éviter, d'après le guide de style), un
  「〜ではないでしょうか」 (`tics-redaction` le compte parmi les tournures
  automatiques) et un 「ふたりとも」 (l'équivalent de « tous les deux ») sont
  réécrits.
- **Le découpage des libellés** (`segmentsJa`, config.js) : un libellé long
  sans particule (「付き合ってていい？診断」) se coupait au milieu d'un mot sur
  téléphone. Après les particules, le découpage essaie la forme en 「て」 (jamais
  entre deux 「て」 ni devant une particule) : 「付き合ってて／いい？診断」.

## Lot 3e, première partie (8 décembre 2026) : les projets à deux

Quatre pages, avec les textes de leur moteur (`ja/gd.json`, parties
`marriage`, `emmenager`, `parentalite`, `veuxEnfant` ; la partie `parentalite`
de `ja/quizGames.json` était déjà écrite), leur title et leur description, et
le texte alternatif de leur image de tête.

| Page | Title | H1 |
|---|---|---|
| `/ja/kekkon-subeki-ka-shindan/` | 結婚すべきか診断【無料】ふたりは結婚の準備ができている？ | この人と結婚すべきか迷ったら。ふたりで答える20問の結婚準備診断 |
| `/ja/dosei-shindan/` | 同棲診断【無料】ふたりは一緒に暮らせる？20問でチェック | 同棲しても大丈夫？ふたりの相性をチェックする同棲診断 |
| `/ja/kodomo-junbi-shindan/` | 子供を作る準備診断【無料】ふたりは親になる準備ができてる？ | 親になる準備はできてる？ふたりで確かめる子供を作る準備診断 |
| `/ja/kodomo-hoshii-ka-shindan/` | 子供が欲しいかわからない診断【無料】欲しい気持ちと迷いを整理 | 子供が欲しいのか、自分でもわからない。気持ちを整理する20問の診断 |

- **Le mariage** : la requête japonaise est 「結婚すべきか」 (« dois-je
  l'épouser ? »), pas « prêts à se marier ». Le compte commun et le 家計 sont
  ceux des couples japonais, la belle-famille devient 義実家, le thérapeute de
  couple 夫婦カウンセリング. Le lien vers l'évaluation de couple reste dans le
  texte : il est neutralisé tant que l'évaluation est fermée en japonais
  (lot 8).
- **Le vivre ensemble** est le 同棲 : le couple n'est pas marié, la famille de
  l'autre est 相手の家族. Le loyer, les charges et les courses deviennent 家賃,
  光熱費 et 食費, la colocation ルームシェア. Le loyer moyen « en France » et les
  règles du bail français ne sont pas transposés (aucune source japonaise
  lue) : la page dit ce qu'il faut décider, sans chiffre.
- **La parentalité** : les chiffres français sans source lue (67 % des couples
  d'après le Journal of Family Psychology, 500 à 800 € par mois, 70 % des
  tâches, 6 000 à 10 000 € la première année, la fertilité après 35 ans) ne
  sont pas transposés. À leur place, le 産後クライシス (ja.wikipedia, lu le
  8 décembre 2026 : « 出産後から2 - 3年ほどの間に、夫婦仲が悪化するという現象 »,
  mot lancé par l'émission あさイチ de la NHK en septembre 2012). Le congé
  parental devient 育休, le CDI 正社員.
- **L'envie d'enfant** : la requête est 「子供欲しいかわからない」. La carte des
  mots-clés l'écrit désormais en trois termes (「子供 欲しいかわからない 診断」),
  pour que le title garde sa particule (「子供が欲しいかわからない」). Les chiffres
  de l'Ined, propres à la France, sont remplacés par ceux de l'enquête
  nationale japonaise, lus dans こども家庭庁『こども白書』令和7年版, 第2部第1章
  (p. 99 et 100), qui cite 国立社会保障・人口問題研究所「出生動向基本調査」
  (2021) : les personnes non mariées souhaitent en moyenne 1,82 enfant chez
  les hommes et 1,79 chez les femmes, sous 2 pour la première fois chez les
  femmes ; et les couples qui prévoient moins d'enfants que leur idéal
  donnent d'abord « 子育てや教育にお金がかかりすぎるから » (52,6 %). Le passage lu
  ne donne pas la tranche d'âge du premier chiffre : la page ne la donne pas.
  Le site de l'institut (ipss.go.jp) refuse les lectures automatiques. Les
  chiffres du Pew Research Center (2024) restent. Les mercredis après-midi des
  enfants français deviennent le 運動会.
- **La carte des noces de mariage**, écrite en avance (`nocesMariage` de
  `ja/quizzes.json`, la page vient au lot 7) : le test de mariage la propose
  sous son résultat, et sa description française y passait.
- **Les liens** : ceux du français vers le blog (faire chambre à part, la peur
  de l'engagement, les questions sur l'avenir) attendent le lot 10. Les pages
  se renvoient l'une à l'autre sur des mots de leur texte
  (「子どもと一緒の自分を想像したとき」, 「ふたりで安心して子どもを迎えられること」).
- **Les mots interdits dans les titres** : la liste des questions de la page
  met chaque question en titre, et trois questions perdent 「本当に」 ou
  「具体的に」. Les réponses à deux disent 「どちらも」 ou 「ふたりそろって」, jamais
  「ふたりとも」, que `tics-redaction` signale.

## Lot 3e, seconde partie (8 décembre 2026) : les tests de profil

Quatre pages, avec les textes de leur moteur (`ja/gd.json`, parties
`loveLanguage`, `attachement`, `personnalite`, `dependance` ;
`ja/quizGames.json`, partie `attachment`), leur title et leur description
(la dépendance avait déjà les siens, les langages de l'amour reçoivent les
noms japonais des cinq langages dans leur description), et le texte
alternatif de leur image de tête.

| Page | Title | H1 |
|---|---|---|
| `/ja/love-language-shindan/` | ラブランゲージ診断【無料】5つの愛の言語、あなたはどれ？ | あなたのラブランゲージは？5つの愛の言語から、30問で見つける診断 |
| `/ja/aichaku-style-shindan/` | 愛着スタイル診断【無料】安定型・不安型・回避型、あなたは？ | 恋愛の愛着スタイル診断：あなたは安定型？不安型？回避型？ |
| `/ja/renai-seikaku-shindan/` | 恋愛性格診断【無料】15問でわかるあなたの愛し方 | 恋愛性格診断：恋人の前のあなたは、どんなタイプ？ |
| `/ja/renai-izonsho-shindan/` | 恋愛依存症診断【無料】恋人がいないと不安？20問でチェック | 恋人に依存していませんか？恋愛依存度をチェックする20問の診断 |

- **Les langages de l'amour** ont leurs noms japonais courants : 肯定的な言葉,
  サービス行為, プレゼント, クオリティタイム, スキンシップ. Le livre de
  Chapman (1992) a paru au Japon sous le titre 『愛を伝える5つの方法』 (relevé
  le 8 décembre 2026 dans les résultats d'une recherche, page Audible du
  livre ; l'éditeur n'est pas nommé, faute de l'avoir lu). La Saint-Valentin
  d'une question devient Noël, la fête des couples au Japon ; le déjeuner
  emballé devient le お弁当, le cadeau pour l'hôte le 手みやげ, « je t'aime »
  「好きだよ」. Retirés, faute de source lue : « un des outils les plus
  utilisés en thérapie de couple », « plus de 50 langues », « des dizaines de
  millions de lecteurs », les tendances des questionnaires de Chapman. Le
  joueur automatique de `site --jouer` n'atteint pas le résultat de cette page
  (700 étapes), en japonais comme en néerlandais : la partie a été jouée
  jusqu'au résultat avec `joue.mjs` de la session (32 étapes, cinq jauges et
  le titre affichés).
- **L'attachement** : 安定型, 不安型 (とらわれ型), 回避型 (拒絶型), 恐れ・回避型
  (混乱型). Retirés, faute de source lue : « test scientifique », les parts de
  la population de chaque style (50-60 %, 20-25 %, 15-20 %, 5-10 %), le taux
  de réussite de l'EFT (70-75 %), le cerveau « recâblé ». À la place, lu le
  8 décembre 2026 sur en.wikipedia (« Attachment in adults ») : les quatre
  styles de l'adulte, le style craintif « least common », et environ 70 à
  80 % des personnes sans changement important de style au fil du temps,
  20 à 30 % qui changent. La table de la section 8 donne la réaction après une
  dispute au lieu de la prévalence : ces quatre valeurs sont les premières de
  `docs/langues/ja/ecarts.txt`, la liste des valeurs que les cinq autres
  langues écrivent pareil et que le japonais écrit autrement, exprès, lue
  depuis ce lot par le contrôle `textes` (sinon, « la même dans les
  6 langues » est une erreur).
- **La personnalité amoureuse** : 情熱タイプ, 尽くすタイプ, 親友タイプ,
  堅実タイプ, et バランスタイプ quand aucune ne domine. Le français tutoie ;
  le japonais garde la forme polie du guide de style, sur un ton d'amie. La
  classification de John Alan Lee (1973) reste, sans son nom japonais, non
  vérifié.
- **La dépendance affective** est le 恋愛依存 (恋愛依存症 dans le title, la
  requête). Le DSM-5 et son 依存性パーソナリティ障害 restent ; « les TCC bien
  documentées » devient une simple mention du 認知行動療法.
- **Les liens** : ceux du français vers le blog (les cinq langages, les styles
  d'attachement, l'attachement anxieux et évitant, amour ou dépendance, les
  symptômes, la rupture) attendent le lot 10 ; celui de « dépendant affectif
  et manipulateur » devient un lien vers le test du 精神的DV, sur
  「支配される関係」. Les pages se renvoient l'une à l'autre sur des mots de leur
  texte (「相手なしではいられない状態」, 「距離ができたときに、自分のなかで起きること」,
  「毎日の暮らしでの愛情の示し方」).
- **Les réponses sans point final**, comme le veut le guide de style, y
  compris celles de l'attachement et de la dépendance, que le français écrit en
  phrases.

## Lot 7a, première partie (9 décembre 2026) : cinq outils

- **付き合って何日** (`/ja/tsukiatte-nannichi/`, compteurCouple) : au Japon, le
  jour où l'on commence à sortir ensemble est le 1日目, et le 100日記念日 tombe
  99 jours plus tard. `calcul.premierJour: 1` de `ja/compteur-couple.json`,
  lu par compteur-couple.js, décale les caps en jours (`decalage(cap)`), pas
  ceux en heures ni en minutes ; la langue a ses caps (`calcul.capsJours`,
  sans 365, que le 1周年 dit déjà), ses mois nommés (`moisNommes` : 半年記念日),
  `moisAns` (« 1年2か月記念日 » plutôt que « 14か月記念日 ») et ses dizaines de
  milliers (`unite10000` : 万). La section 5 donne les noms des 結婚記念日 aux
  couples mariés.
- **結婚記念日** (`/ja/kekkon-kinenbi/`) : la liste japonaise, 26 noces du
  紙婚式 au 70e anniversaire (Wikipédia japonaise et mwed.jp), 銀婚式 et 金婚式
  en gras, l'origine (les noces d'argent de l'empereur Meiji en 1894,
  « とされています »), la question du 入籍日.
- **年の差カップル計算** (`/ja/toshi-no-sa/`) : les phrases japonaises (« あなたの
  ほうが…年上で、その差は…です »), les chiffres du ministère de la Santé
  (平成28年度「婚姻に関する統計」) et, pour un mineur, le 24時間こどもSOSダイヤル.
- **L'ordre des dates** : 年・月・日 en japonais, par l'ordre des listes dans la
  page (partial `champs-date.ejs`, `ORDRE_DATE_PAR_LANGUE` et `ordreDatePour`
  de config.js), dans les cinq outils à dates ; l'ordre visuel seul aurait
  laissé la tabulation et les feuilles critiques dans l'ordre français.
- **Les lignes courtes des résultats** (« 100日記念日おめでとう！ », le nom des
  noces, la phrase du 年の差) ne se coupent qu'à la ponctuation (`keep-all` et
  `overflow-wrap: anywhere` sous `:lang(ja)`, styles.css), jamais un
  paragraphe : Safari n'a pas `word-break: auto-phrase`.
- **名前の相性占い** (`/ja/namae-aisho-uranai/`, calculatriceAmour) : les
  prénoms se lisent en kana, par `js/kana.js` (chargé seulement quand
  `calcul.methode` vaut `kana`) : NFKC, katakana en hiragana, petites kana en
  grandes, ー comme la voyelle d'avant, ゝ et ゞ ; un kanji ou du romaji donne
  `form.erreurKana`. Les cinq mesures en kana : 同じ音 (kana et voyelles en
  commun), 画数ピラミッド (le test coréen des prénoms, d'après k-calc.com : une
  kana de chaque prénom tour à tour, ses traits d'après le tableau d'une école,
  eleschool-compass.com, ゛ 2 traits et ゜ 1, puis la somme des voisins au
  chiffre des unités jusqu'à deux chiffres, le prénom qui vient d'abord dans le
  五十音 en premier), 音の響き (la part de a, i, u, e, o), 名前の数秘術 (le
  五十音 numéroté de 1 à 9) et 文字数. Les réglages de kana.js (`REGLAGES`)
  donnent sur 3 160 paires de 80 prénoms japonais courants des scores de 35 à
  96 %, médiane 67, comme les prénoms français (36 à 92 %, 66). Vingt couples
  célèbres en hiragana (おりひめとひこぼし, いざなぎといざなみ, かぐやひめとみかど,
  のびたとしずか, たきとみつは...). La pyramide est écrite sous sa barre
  (« 画数 3・3・1・1・2・2 → 73 »).
- **名前と星座の相性** (`/ja/namae-seiza-aisho/`, testAstroPrenoms) : la même
  lecture des kana (`QCKana.somme`, réduite en gardant 11 et 22), les 12 星座,
  `form.personne1`, `form.personne2` et `form.prenom`, les traits des nombres
  et leur phrase en japonais, et `static-site/build/zodiac-data-ja.json` :
  78 textes, un par paire de signes, servis dans les deux sens (le test par
  date de naissance les lira aussi).
- **Pour toutes les langues** : trois paires de signes avaient une note qui
  changeait avec l'ordre des deux personnes (Bélier et Balance 9 ou 8, Bélier
  et Poissons 6 ou 5, Cancer et Poissons 8 ou 9) dans les six
  `zodiac-data-*.json` ; elles ont la note des articles du blog (9, 5 et 9).
- **La carte du thème astral** ne se montre plus dans une langue en cours de
  traduction qui n'a pas son `theme-astral.json` (`themeAstralTraduit` des
  gabarits, `astroArticlePour`) : sous un résultat japonais, elle parlait
  français et menait à une page en français. Elle revient avec le lot 9.

## Lot 7a, deuxième partie (9 décembre 2026) : 誕生日 et 干支

- **Le 干支 suit l'année civile.** « 現在の日本においては、太陽暦の年に対して
  干支を適用することが多い » (Wikipédia japonaise, « 干支 », lue le 9 décembre
  2026) : `calcul.annee` vaut `civile` dans `ja/quiz-date-naissance.json` et
  `ja/quiz-signes-chinois.json`, et `anLunaire` des deux scripts rend alors
  l'année de naissance telle quelle, sans la table du nouvel an lunaire. Les
  pages disent que certains 占い coupent l'année au 立春 (2月4日ごろ) et que la
  Chine la coupe au nouvel an lunaire, avec un exemple (2000年1月1日 : 庚辰 ici,
  己卯 au 立春).
- **Le nom de l'année** : `calcul.tronc` (les dix 十干 et leur lecture, les
  troncs cadets avec le « の » qui les relie au 十二支, 乙丑 = きのとのうし, la
  règle de la même page) et `calcul.branche` (les douze 十二支) donnent
  « 庚午（かのえうま） » (`kanshi` des deux scripts ; 1924 est l'année 甲子).
  L'animal s'écrit comme on le dit, « うま年 », 亥 est le sanglier (いのしし年,
  🐗) et 未 le mouton (ひつじ年, 🐑) : `emojis` des deux fichiers.
- **Les 星座 du Japon** : かに座 commence le 22 juin, さそり座 le 24 octobre et
  いて座 le 23 novembre (`calcul.bascule`, lu par date-naissance.js : les tables
  d'oggi.jp et d'All About ; k-calc.com met さそり座 au 23 octobre, la page dit
  que les jours du bord changent d'une année à l'autre).
- **誕生日の相性占い** (`/ja/tanjobi-aisho-uranai/`) : ライフパスナンバー
  (11, 22 et 33 restent), 星座 et 干支, les 78 textes de `zodiac-data-ja.json`,
  le 干支 de la fiche « うま年（庚午・かのえうま） ».
- **干支の相性** (`/ja/eto-aisho/`) : la page ne demande que les deux années de
  naissance (`calcul.anneeSeule`, avec l'année civile seulement : le gabarit ne
  pose alors que la liste des années, `ordre: ['annee']` du partial
  `champs-date.ejs`, classe `dn-champs--seul`, et le script prend le 1er
  janvier), et la fiche dit « 1990年生まれ » (`form.anneeAffichee`) et
  « 十干十二支 : 庚午（かのえうま） » à la place de l'année chinoise
  (`resultat.kanshiValeur`). Les relations s'appellent 三合, 支合, 冲 et 害 ; le
  早見表 de la section 4 donne pour chaque 干支 ceux qui vont bien et ceux qui
  demandent de l'attention. Les 78 textes de paires et les 12 portraits sont
  écrits pour le Japon (いのしし年 : 「猪突猛進」), avec les notes du français. La
  section 2 parle du 丙午 : le vieux préjugé, les quelque 136万 naissances de
  1966, environ 50万 de moins que les années voisines, et le 丙午 suivant, 2026
  (nippon.com, 吉川徹, 2 octobre 2025).
- **Pour toutes les langues** : les deux gabarits ne donnaient pas au script les
  libellés de leurs listes (`form.jour`, `form.moisLabel`, `form.annee`), et les
  pages anglaise, espagnole, allemande, italienne et néerlandaise affichaient
  « Jour », « Mois » et « Année » depuis le 18 novembre 2026 ; la page des signes
  chinois ne donnait pas non plus `form.erreurVide`.
- **Le cœur entre les deux personnes, sur téléphone** (les cinq outils à
  `.outil-duo` : différence d'âge, calculatrice, prénoms et signes, date de
  naissance, signes chinois, dans toutes les langues) : sous 560 px, les deux
  cartes s'empilent et le cœur se posait au milieu du bloc, sur la ligne
  d'aperçu de la première carte dès qu'elle était remplie. Il est désormais
  placé dans la grille, sur la rangée de la seconde carte, et remonté de la
  moitié de sa hauteur plus la moitié de l'écart : il tient dans l'espace entre
  les deux cartes, quelle que soit leur hauteur (vérifié à 320 et 390 px, en
  clair et en sombre, en français et en japonais, `scratchpad/ja/lot7c/coeur.mjs`
  de la session).

## Lot 8a et 8b (9 décembre 2026) : les conditions, le 特定商取引法に基づく表記 et la page de vente

L'évaluation reste fermée en japonais (`BILAN_LANGUES_FERMEES = ['ja']`) jusqu'à
la fin du lot 8 : sa page est en noindex et liée nulle part, comme les CGV.

- **La loi japonaise, lue à la source le 9 décembre 2026** : le texte du
  特定商取引法 (昭和51年法律第57号) et de son règlement d'application
  (施行規則), par l'API d'e-Gov (`laws.e-gov.go.jp/api/2/law_data/351AC0000000057`
  et `351M50000400089`), la page du 消費者庁 sur la vente à distance
  (no-trouble.caa.go.jp/what/mailorder/) et sa directive sur l'écran de
  confirmation (「通信販売の申込み段階における表示についてのガイドライン」,
  20230421la02_09.pdf). Ce qu'on en retient :
  - les mentions de la publicité (法第11条, 規則第23条) : le nom civil de la
    personne (un nom commercial seul ne suffit pas), l'adresse où l'on exerce
    vraiment, le téléphone, le prix total, les frais en plus, le paiement, le
    délai de fourniture, l'annulation, les conditions particulières ;
  - le téléphone peut ne pas être publié si la page dit qu'il est communiqué
    « 遅滞なく » sur demande (法第11条ただし書, 規則第25条第2項, qui n'exclut
    pas le 第23条第1号) : la page l'écrit, et **Thomas doit alors le donner
    par e-mail, sans délai, à qui le demande** ;
  - le retour de 8 jours (法第15条の3) ne vise que la vente de biens et de
    « 特定権利 », pas un service comme le rapport : les conditions d'annulation
    sont les nôtres (14 jours tant que le rapport n'est pas fourni, rien après),
    et elles doivent être affichées ;
  - **l'écran de confirmation (法第12条の6)** : quand le paiement se fait sur
    une page à part (Stripe), l'écran final est celui d'avant la redirection
    (note 2 de la directive). Il affiche la quantité, le prix, le paiement, le
    délai de fourniture et l'annulation, ou un lien clair vers eux, et son
    bouton dit que c'est une commande. À écrire au lot 8c sur l'écran
    « rapport prêt ». L'offre de 48 heures est une condition de prix, pas un
    « 申込みの期間 » : rien à afficher à ce titre.
- **La page** `/ja/riyo-kiyaku/` (title 「利用規約・特定商取引法に基づく表記｜Quiz
  Couple」, le pied de page dit 「利用規約・特商法表記」) commence par le tableau
  (`tokushoho` de `ja/cgv.json`, `#tokushoho`, dessiné par cgv.ejs à la place du
  bloc du vendeur quand la langue l'a) : 販売事業者 « Thomas Owaller（フランスの
  個人事業。屋号：Visibilitea）», 運営責任者, 所在地, 電話番号 sur demande,
  e-mail, SIRET, prix (en euros, « 表示価格がお支払いいただく総額です »), frais
  en plus (connexion, conversion et frais de la carte), paiement, moment du
  paiement, délai de fourniture, キャンセル・返金, 18 ans et plus, navigateurs,
  nature du service. Une ligne ou une section marquée `si: "theme"` (le thème
  astral) n'est écrite que si sa page existe dans la langue, et `introSansTheme`
  remplace l'introduction sans elle.
- **Les conditions** : les onze articles du français, en です・ます, au plus
  près du texte (droit français, articles du Code de la consommation nommés
  « フランス消費法典L221-28条13号 »), avec ce que le japonais ajoute : le
  « 188 » (消費者ホットライン, qui oriente vers le 消費生活センター le plus
  proche ; conseil gratuit, appel payant : caa.go.jp, lu le 9 décembre 2026)
  et, à l'article 10, le 法の適用に関する通則法 第11条第1項 (le consommateur
  peut demander les règles impératives japonaises) et le 民事訴訟法 第3条の4第1項
  (il peut saisir un tribunal japonais), tous deux lus sur e-Gov. Les numéros
  d'aide sont DV相談＋, DV相談ナビ (#8008) et le 110. Le site du 越境消費者センター
  ne répond pas depuis une session de travail : il n'est pas cité. Les phrases
  sur les offres envoyées par e-mail avant le 4 décembre 2026 et sur les
  évaluations seul(e) d'avant le 4 novembre ne concernent aucun acheteur
  japonais et ne sont pas traduites.
- **Les noms** : 「ふたりの関係診断」 pour l'évaluation (comme le menu et la
  confidentialité du lot 2), 「ひとりで受ける関係診断」 pour le point sur ma
  relation, 「ふたりのホロスコープ相性」 pour le thème astral.
- **La page de vente** (`lp` et `jsonLd` de `ja/bilan.json`, `bilanCouple` de
  `ja/quizzes.json`, texte alternatif de l'image) :

  | Page | Title | H1 |
  |---|---|---|
  | `/ja/kankei-shindan/` | 夫婦関係診断｜ふたりで答える100問とPDFレポート | カウンセリングに行く前に。ふたりで受ける夫婦関係診断 |

  Le mot-clé 「夫婦関係 診断」 ne sort, dans les résultats japonais lus le
  9 décembre 2026, que des listes de cases à cocher d'une minute (All About,
  le site d'un cabinet d'avocats) : la page dit ce qu'elles n'ont pas (les
  deux répondent, 100 questions, 12 thèmes, un rapport). H2 : 「夫婦関係診断の
  レポートでわかること」, 「夫婦関係診断とは？」, 「夫婦関係をチェックすると、何が
  わかる？」 (le secondaire 夫婦関係 チェック). La FAQ dit que l'évaluation ne
  remplace pas un 夫婦カウンセリング (une requête très cherchée au Japon). Le
  couple d'exemple s'appelle 美咲 et 蓮. La citation du prix d'une séance de
  conseil conjugal n'a pas d'équivalent : aucun tarif japonais n'a pu être lu à
  sa source, la citation dit autre chose. La question de l'argent citée et ses
  deux réponses extrêmes (「ふたりのお金は、理想を言えば…」, 「財布はひとつにする」,
  「財布は別々で、その都度決める」) seront celles de `ja/bilan-questions.json`
  (lot 8d), mot pour mot.
- **Hors du japonais**, seul cgv.ejs change (le tableau, la garde `si`, le prix
  du thème astral en japonais) : les conditions publiées des cinq autres
  langues sont identiques, vérifiées contre le site en ligne.

## L'ouverture (9 décembre 2026)

Thomas, ce jour-là : « continue jusqu'à ce que ce soit fini ». Toutes les pages
étaient traduites (lots 2 à 9) ; le blog arrive par lots.

- **L'interrupteur** : `LANGUES_CACHEES = []` (config.js). Les pages /ja/
  passent en « index, follow » (le thème astral reste en noindex, comme dans
  les autres langues), entrent dans le hreflang des autres langues
  (`hreflang="ja"`), dans `sitemap-ja.xml` (130 adresses ce jour-là), dans
  IndexNow à la mise en ligne suivante, et dans le sélecteur de langue de
  toutes les pages (vers l'accueil /ja/ quand la page n'existe pas en
  japonais). Le blog a son flux, `/ja/blog/feed.xml`.
- **`PAGES_EN_ATTENTE.ja = []`** : la clé reste, vide, tant que des articles
  attendent leur traduction. `langueEnCours('ja')` la lit : un article n'existe
  en japonais qu'avec son fichier `data/blog/ja/<slug>.ts`, et les liens vers
  un article pas encore écrit restent en texte simple jusqu'à son arrivée.
  Sans elle, les 125 articles qui ont une adresse /ja/ (lot 10a) seraient
  construits sans leur texte. On retire la clé quand le dernier article est
  écrit : c'est fait le 14 décembre 2026 (voir « Le retrait de la clé »).
- **La carte des mots-clés** : la page du thème astral, en noindex, a « - »
  pour mot-clé (comme en néerlandais) ; son H1 porte les prénoms saisis.
- **Les contrôles** : `seo ja` 0 erreur (15 avertissements : des titles de
  jeux qui portent 「カップル ゲーム」, la requête que tapent les Japonais pour
  chacun) ; `liens ja` 0 erreur sur 55 672 liens ; `site ja` 0 erreur sur 136
  pages, chacune ouverte à 360 et 1 280 px, en clair et en sombre.
- **Reste** : les 113 articles du blog (lot 10, sous-lots 10c à 10n) et le
  parcours e-mail (lot 11 : une adresse laissée à la porte d'une page /ja/ est
  rangée en japonais, sans e-mail du parcours tant qu'il n'a pas ses textes).

## Lot 11 (14 décembre 2026) : le parcours e-mail

Depuis le lot 8g, une adresse laissée à la porte des résultats d'une page /ja/
est rangée en japonais, mais le parcours ne prenait pas les langues sans
textes (`LANGUES` de `emails/contenu.mjs`) : une trentaine d'adresses
japonaises, arrivées depuis le 10 décembre, n'avaient reçu aucun e-mail.

- **Les textes** (`emails/textes/ja.json`, les mêmes clés que les autres
  langues) : です・ます, 「さくらさん、こんにちは！」, l'évaluation sous son nom
  du site (「ふたりの関係診断」, et 「ひとりで受ける関係診断」 pour le point), ce
  que la page de vente japonaise dit des questions (la recherche sur le
  couple, sans le « plus de 30 études » des autres langues, que la page
  japonaise ne dit pas), le prix au format japonais (€7.90, `ja-JP` dans
  `formatPrix`), le billet de cinéma des e-mails de l'évaluation (lot 8f) et,
  dans la note de l'`e2`, la séance de la FPIC (夫婦そろっての面談, 90分
  9,900円), lue à la source pour l'article 夫婦カウンセリングの料金. Le PS de
  l'`e1` est la phrase de la page de vente (`lp.prix.accroche`) : pas
  d'édition japonaise du livre, mais `sobre.livre` est écrit pour le jour où
  il y en aura une. Signé 「Quiz Couple　トマ」 dans la maquette, 「トマ」 dans la
  version sobre, la seule qui part.
- **Le nom d'expéditeur** reste en lettres latines, « Quiz Couple (Thomas) » :
  Brevo ne dit nulle part qu'il accepte un nom en japonais, une réponse de son
  forum dit qu'il refuse les caractères spéciaux, et un refus arrêterait le
  passage du soir pour toutes les langues.
- **Le 特定電子メール法** vaut pour un e-mail envoyé de l'étranger qui arrive au
  Japon (dépliant 「特定電子メールの送信の適正化等に関する法律のポイント」,
  p. 1). L'article 4 de la loi et les articles 7 et 9 de son règlement,
  relus dans la ligne directrice du 総務省 et du 消費者庁 (août 2011, p. 24 à
  27), demandent dans l'e-mail même le nom officiel de l'expéditeur (une
  marque ou le nom d'un site ne suffit pas, dit la note de la p. 27) et le
  lien de désinscription, avec juste à côté la phrase qui dit qu'on peut se
  désinscrire ; l'adresse et un contact peuvent être sur une page liée, à un
  clic. Le pied japonais : 「送信者：Thomas Owaller（フランスの個人事業。屋号：
  Visibilitea）」 (la forme de la page 特商法), le lien
  「配信停止の手続きはこちら」 et 「運営者情報（住所・お問い合わせ先）」 vers
  /ja/unei-sha-joho/, qui donne l'adresse et l'e-mail de contact. Le test
  « le japonais : le pied que demande la loi japonaise » de
  `emails/test/contenu.test.mjs` vérifie les trois dans les deux versions.
  L'accord (p. 3 et 4 de la ligne directrice : savoir que des e-mails
  publicitaires arriveront, et de qui) : la case de la porte
  (「Quiz Coupleからのアドバイスやお知らせ」) et la politique de confidentialité
  liée dessous, qui annonce l'e-mail présentant l'évaluation. Le registre de
  l'accord (`consent_at`, `source`) est gardé au-delà du mois que demande
  la loi après le dernier e-mail.
- **La carte 「究極の選択」** : « VS » dans la bulle, comme le jeu du site
  (`or: 'VS'`), en Inter ExtraBold 19,5 px sur la carte anglaise
  (`public/email/voir-tu-preferes-ja.png`, ImageMagick, palette de 182
  couleurs, 10 Ko).
- **Le reste** : l'`e1` dans la minute (`immediat.langues` de
  `emails/reglages.mjs`), aucune espace entre deux phrases japonaises dans la
  version sobre (`campagneSobre`), la file du soir (le japonais juste avant
  l'espagnol, qui reste le dernier, et dans la liste de repli des langues :
  `20261029120000_emails_immediat.sql`, `20261122120000_emails_sans_e2.sql`,
  rejouées par emails-base.yml), la colonne JA par source de l'onglet Leads
  (`get_abonnes_tableau` de `20261020100000_abonnes.sql` et
  `20261022140000_abonnes_prenom.sql`, rejouées par abonnes-base.yml ; elle
  restait vide depuis le lot 8g), le dossier `ja/` dans les listes
  sparse-checkout d'emails-parcours.yml et de brevo-reglages.yml.
  `lead-capture`, la page de désinscription et `capture.js` le connaissaient
  déjà.
- **Les e-mails de Resend** (évaluation : rapport prêt, lien du rapport, lien
  perdu ; thème astral : lien du rapport) ont le même pied en japonais, le
  même jour : leur ligne d'éditeur, « Quiz Couple · Visibilitea ·
  quiz-couple.com » dans toutes les langues, ne donnait que le 屋号.
  `editeurDe(lang)` de `supabase/functions/_shared/emails/carte.mjs` écrit en
  japonais 「送信者：Thomas Owaller（フランスの個人事業。屋号：Visibilitea）」 puis le
  lien 「運営者情報（住所・お問い合わせ先）」 vers /ja/unei-sha-joho/, dans le HTML et
  dans le texte brut ; les autres langues gardent leur ligne. Tests :
  `emails/test/carte.test.mjs` et « les e-mails japonais » de
  `bilan/test/courriel.test.mjs`.
- **À la fusion** : le passage du soir réécrit les réglages et les modèles
  de l'envoi immédiat ; une adresse japonaise reçoit ensuite son `e1` dans la
  minute, et celles des sept derniers jours le reçoivent ce soir-là, en
  campagne.
- **Vérifications** : 79 tests (`node --test emails/test/*.test.mjs
  supabase/functions/_shared/emails/test/*.test.mjs`), les tests des abonnés,
  `verifie-langue code ja` à 0 erreur (8 avant, toutes dans le parcours), les
  224 aperçus (`node emails/apercu.mjs`) et les e-mails japonais regardés
  dans Chromium à 390 px (`scratchpad/ja/lot11/cap.mjs` de la session :
  images servies depuis `public/email/`, aucune erreur), les migrations
  jouées deux fois sur un Postgres en mémoire (`scratchpad/pglite/
  sql-lot11.mjs` : file du soir avec et sans réglage, colonne JA, droits).
  Dans la maquette, la bulle coupe 「こん/にちは」 à 390 px ; elle ne part pas.

## Lot 10o (14 décembre 2026) : les liens des pages vers les articles

Les pages japonaises écrites aux lots 3 à 7 n'avaient aucun lien vers un
article du blog, qui n'existait pas encore en japonais. Là où l'anglais en
avait un, le japonais avait laissé le texte simple, ou mis un lien vers un test
voisin. Les 73 liens que `verifie-langue textes ja --complet` attendait sont
repris dans 40 fichiers, 74 placements en tout (`poser.py` de la session :
chaque remplacement doit trouver son passage une fois et une seule).

- **Sur les mots du texte japonais** : 「結婚や約束が怖くなる気持ち」,
  「電話で話すことがなくなった夜」, 「記憶はいい思い出ばかりを残します」,
  「やめたほうがいいサイン」, 「相手のいない自分がよくわからなくなる」,
  「まず気になるのは料金」, 「パートナーがカウンセリングを嫌がったら」...,
  au premier passage qui dit le sujet de l'article. `liens-contenu` ne
  signale rien de nouveau (les « BAS » du quiz ado, du quiz coquin et de
  la page 同棲 sont ceux de l'outil sur ces gabarits, les mêmes qu'en
  français), `liens-supports` aucune phrase-support.
- **Sept liens vers un test rendus à l'article** que visent le français et
  l'anglais, l'ancre disant le sujet de l'article : 「どうしても許せない地雷」
  (恋人に許せないこと, au lieu de la レッドフラッグ診断), 「愛情を伝える言葉の
  ひとつ」 (5つの愛の言語), 「ひそかな願望を話してみる」 (カップルの深い質問,
  qui a sa partie 大人のスキンシップ), 「人をあやつる人の口ぐせ」
  (モラハラの言葉一覧), 「本当の恋愛依存」 (恋愛依存症とは),
  「関係をいちばん壊す危険信号」 (付き合ってはいけない男の特徴) et
  「ラブボミングという手口」 (ラブボミングとは). Sur la page de la カルマ,
  le lien vers le test de la ラブボミング et celui vers le test du 恋愛依存
  restent, l'article prenant les mots voisins.
- **Les liens du français en plus** sur la page モラハラ (モラハラな恋愛,
  モラハラから抜け出す方法, モラハラ彼氏・夫との別れ方, ガスライティングとは)
  et sur le 浮気診断 (どこからが浮気？, sur 「どこからが浮気か」, en ligne le
  22 décembre ; les 浮気のサイン, montés de la FAQ au premier passage qui les
  dit, 「浮気を疑う人がよく気づく」, en ligne le 19 décembre). Jusqu'à leur
  date, ces deux liens restent en texte simple.
- **Les phrases retouchées pour porter le mot** : le 遠距離恋愛診断 dit
  maintenant que des lettres que Marie-Antoinette et Fersen s'envoyaient en
  1791 ne se sont lues qu'en 2021, aux rayons X (le fait de l'article
  japonais) ; le 浮気診断 dit 「彼の危険信号でも彼女の危険信号でも」 ; la page
  des questions ajoute 「気になる女の子を知りたいとき」 ; le 好きか憧れか
  診断 dit 「好きな人に送る質問」 ; la page du test toxique compare les
  comportements à ceux 「ダメ男と呼ばれる人」 ou 「地雷女と呼ばれる人」.
- **Un lien laissé** : celui du 健全な恋愛診断 vers l'article
  「彼女・妻が冷めたサイン」. L'article japonais parle à celui qui voit
  l'autre s'éloigner, le passage à celle qui n'est pas heureuse : l'ancre
  mentirait sur la page visée (seule erreur restante de `textes ja`).
- **Vérification** : `verifie-langue textes ja` (1 erreur, celle-là),
  `liens ja` (0 erreur), aucune page construite avec un lien échappé,
  douze pages ouvertes dans Chromium à 390 px (43 liens d'article visibles,
  aucun débordement ni erreur), deux passages en image, clair et sombre.

## Le retrait de la clé (14 décembre 2026)

Avec le lot 10m, `restants.py` ne compte plus aucun article sans texte
japonais : la clé `ja` sort de `PAGES_EN_ATTENTE` (config.js), et
`langueEnCours('ja')` devient faux. Plus rien ne vient du français pour le
japonais : ni un fichier de textes absent, ni une clé des textes des moteurs
(`games-ja.json`), ni une clé des questions de l'évaluation.

- **Ce qui manquait encore** (`verifie-langue textes ja --complet` et une
  comparaison des clés de chaque `fr/*.json` avec `ja/*.json`) : rien qu'une
  page japonaise lise. `livre.json` et la carte du livre (aucune édition
  japonaise, `LIVRE` n'a que fr, en et es), `quiz-zamours.json`, `nav.zamours`,
  `quizNames.zamours` et la partie `zamours` de `gd.json` (Les Z'amours n'a
  pas de page japonaise, comme l'e-book), la partie `couple` de `gd.json` (le
  japonais a son alias `testerC`, comme l'anglais), `calcul.mot` de la
  calculatrice (le japonais compte en kana, `calcul.methode`) et
  `versions.courte.phrases` de la marguerite (le japonais a `mots`, que le
  script lit d'abord). La partie `funny` que le contrôle demande dans `gd.json`
  n'existe pas en français et aucun script ne la lit.
- **La preuve** : le site construit deux fois à la même date, avec et sans la
  clé (`BUILD_DATE_OVERRIDE`, `QC_PREUVES`, `QC_BILAN_PERSONNES`, `QC_SAISON`,
  `QC_SAISON_QUIZ`, `QC_LIVRE_NOEL` figés), 1 424 pages chaque fois : sur les
  2 467 fichiers de texte (HTML, JSON, XML, JS), une fois neutralisé
  l'identifiant tiré au hasard du dégradé des vagues, un seul diffère,
  `js/data/games-ja.json`, où `quizNames.zamours` (le nom français de
  Les Z'amours) n'est plus recopié. Mêmes pages, mêmes sitemaps, même
  hreflang. `verifie-langue liens ja` (0 erreur) et `seo ja` (0 erreur) sur
  la construction sans la clé.
- **Ce qui reste du blog** : les pages japonaises écrites aux lots 3 à 7 n'ont
  aucun lien vers un article (ils n'existaient pas encore en japonais), là où
  les pages françaises en ont 73 (`textes --complet`, « lien manquant ») : ils
  sont posés au lot 10o. Le contrôle `code ja` ne signale plus que le parcours
  e-mail (lot 11).

## Lot 10m (14 décembre 2026) : le cocon des signes

Les neuf articles du sixième et dernier cocon, programmés comme en français,
du 18 mars au 2 avril 2027 : un pilier et huit articles, écrits pour les
requêtes japonaises (`kw/graines-10m.json` et sa réponse dans le scratchpad
de la session), jamais traduits du français. Les classements sont ceux du
français (le plus fidèle, le plus jaloux...), donnés « 男女共通 » pour les
recherches 男性 et 女性.

| Article | Requête visée | Ce qui change par rapport au français |
|---|---|---|
| `12-seiza-renai` (pilier, 18 mars) | 12星座 恋愛 (傾向), 星座別 恋愛傾向, エレメント 相性, 星座占い 当たらない (理由), 星座 相性 当たる のか | Helgertz et Scott 2020 (registres suédois de 1968 à 2001, université de Lund) à la place de David Voas ; l'étude de 縄田健悟 (京都文教大学, 2014 : plus de 10 000 personnes au Japon et aux États-Unis, 65 items sur 68 sans différence, moins de 0,3 % de la personnalité) pour 「星座 血液型」 ; l'effet Barnum défini d'après Poškus et al. 2014 ; sans Forer, Carlson ni le Pew Research Center |
| `ichizu-na-seiza` (19 mars) | 一途な星座 (ランキング, 男性, 女性, 血液型), 浮気しない星座 (ランキング) | 不動宮・活動宮・柔軟宮 et les 守護星 ; Helgertz et Scott, 縄田 |
| `shittobukai-seiza` (21 mars) | 嫉妬深い星座 (ランキング, 女性, 男性), やきもち焼きな星座 | aucun fait chiffré, comme le français |
| `romanchisuto-seiza` (23 mars) | ロマンチストな星座, ロマンチックな星座, 恋愛体質 星座 | les cinq langages de l'amour sous les noms de l'article japonais (肯定的な言葉, クオリティタイム, サービス行為, プレゼント, スキンシップ) |
| `uwakisho-seiza` (25 mars) | 浮気しやすい星座 (ランキング, 女, 男, 血液型), 統計学 浮気しやすい星座, 浮気性の星座 | une section 「統計で見ると」 (Helgertz et Scott, 縄田) ; sans « ce que la recherche sur l'infidélité trouve toujours », qu'aucun résumé lu ne dit |
| `sokubaku-seiza` (27 mars) | 束縛が強い星座, 束縛する星座, 独占欲が強い星座 | « beaucoup de possessifs découvrent » devient une possibilité |
| `jonetsuteki-na-seiza` (29 mars) | 情熱的な星座, 愛が重い星座, クールな星座 | Aron et al. 2000 (Stony Brook : sept minutes d'une activité nouvelle à deux) et Bao et Lyubomirsky 2013 (Riverside : l'adaptation hédonique) ; sans « entre la première et la deuxième année » |
| `aisho-no-warui-seiza` (31 mars) | 相性の悪い星座 (カップル), 相性最悪 星座, 星座 スクエア 相性, 星座 180度 相性 | chaque paire en スクエア avec sa note des articles 星座の相性 (3 à 5 sur 10) et un lien vers sa carte (`#aisho-<signe>`) ; une section 「相性最悪の組み合わせは、スクエアだけではない」 (les seules paires à 2 points : le 水瓶座 avec le 蟹座, le 乙女座, le 山羊座 et le 魚座) ; les oppositions à 8 ou 9 points ; sans Voas |
| `ascendant-renai` (2 avril) | アセンダント とは, アセンダント 恋愛, アセンダント 調べ方 (無料), アセンダント 出生時間 わからない, アセンダント 相性 | le 母子健康手帳 : le modèle officiel de こども家庭庁 (府令様式, en vigueur le 1er avril 2026) a, page 「出産の状態」, la ligne 「娩出日時 … 時 分」 (lue dans le PDF du modèle) ; le lien vers le thème astral sur la Lune, Vénus et Mars, jamais pour l'ascendant, qu'il ne calcule pas |

- **Les faits lus à la source** (14 décembre 2026) : par OpenAlex, les
  résumés et les affiliations de Helgertz et Scott (2020), de 縄田 (2014,
  titre japonais, nom et affiliation relus sur J-STAGE), de Poškus,
  Kairys, Liniauskaitė et Žukauskienė (2014), d'Aron et al. (2000) et de
  Bao et Lyubomirsky (2013). L'étude de David Voas n'a pas de notice
  lisible, les résumés de Forer (1949) et de Carlson (1985) manquent à
  OpenAlex et la page de Nature demande une connexion, kotobank n'a pas
  d'entrée 「バーナム効果」 : rien de cela n'est cité.
- **Les liens** : le pilier ouvre sur la liste des huit articles, mène aux
  douze articles 星座の相性, au 恋愛相性診断, au 名前×星座の相性 et au
  誕生日の相性占い, et finit sur la carte de 結婚前に話し合うことリスト ;
  les autres articles se renvoient entre eux (un, jaloux, possessif,
  infidèle, passionné, romantique, incompatibles) et mènent au
  信頼関係診断, au 嫉妬深さ診断, au 精神的DVチェック, au 浮気診断, au
  love-language診断, au 体の相性診断, aux articles 5つの愛の言語 et
  マンネリ解消法, et au thème astral. Chaque article finit sur la carte du
  pilier. Les identifiants de section ne commencent jamais par un chiffre
  (`kumiawase`, `oposition`, `betsu`).
- **Vérification** : `tics-redaction`, `liens-supports` et `gras.py` sans
  signal sur les neuf, construction datée du 3 avril 2027 (1 767 pages,
  0 échec), `verifie-langue liens ja` (0 erreur), `verifie-article` (« Tout
  est bon », ancres `#aisho-<signe>` comprises), pages ouvertes dans
  Chromium à 360, 390 et 1 280 px, en clair et en sombre (aucun débordement,
  aucune erreur, aucun lien mort, la carte du thème astral en bas).
  `restants.py` ne compte plus aucun article sans texte japonais.

## Lot 10l (14 décembre 2026) : le cocon de la distance

Les neuf articles du cinquième cocon, programmés comme en français, du
2 au 17 mars 2027 : un pilier et huit articles, écrits pour les requêtes
japonaises (`kw/graines-10l.json` et sa réponse dans le scratchpad de la
session), jamais traduits du français.

| Article | Requête visée | Ce qui change par rapport au français |
|---|---|---|
| `enkyori-renai` (pilier, 2 mars) | 遠距離恋愛 (コツ, 結婚, どこから, 定義), 遠距離恋愛 続く (確率, 割合), 遠距離恋愛 うまくいく, 遠距離 カップル 別れる確率 | Kelmer et al. 2013 (870 personnes, université de Denver), Dargie et al. 2015 (717 personnes à distance, 425 proches, université Queen's), Jiang et Hancock 2013 (Cornell et City University of Hong Kong), Maguire 2007 (Cleveland State), Stafford et al. 2006 (Ohio State : la moitié arrive à vivre près de l'autre, un tiers des couples réunis se séparent en trois mois) ; une section 「遠距離恋愛はどこからか」 sans définition chiffrée ; sans « 63 couples », « 285 à distance », ni les chiffres du centre d'études de Guldner (200 km, 1,5 visite, 14 mois) |
| `enkyori-renai-kotsu` (3 mars) | 遠距離恋愛 コツ (社会人, 海外, 大学生, 高校生), 遠距離恋愛 連絡頻度 (合わない, 毎日), 遠距離恋愛 会う頻度 (平均), 遠距離 交通費 (折半, 彼氏持ち), 遠距離 電話 毎日 | Guldner et Swensen 1995 (194 et 190 personnes, université Purdue : aucune différence de satisfaction, d'intimité ni de confiance), Maguire 2007, un exemple de frais de trajet (1 万 5 000 円 l'aller), le 寝落ち通話, le décalage Japon–Royaume-Uni (9 heures, 8 en été) et une section pour les lycéens et étudiants, les salariés et l'étranger |
| `enkyori-renai-kikan` (5 mars) | 遠距離恋愛 期間 (平均, 限界), 遠距離恋愛 何年 (続く, で結婚, で同棲), 遠距離恋愛 いつまで, 遠距離恋愛 終わりが見えない, ゴールが見えない | Stafford et al. 2006, Kelmer et al. 2013, Maguire 2007 ; les étapes de la distance données comme ce qui arrive souvent, sans « entre douze et dix-huit mois » ni « un à deux ans » |
| `enkyori-renai-tsukareta` (7 mars) | 遠距離恋愛 疲れた (別れたい), 遠距離恋愛 冷める (理由), 遠距離恋愛 寂しい (伝える, 言えない, 泣く, と言われたら), 遠距離恋愛 マンネリ | Jiang et Hancock 2013 ; Maguire et Kinney 2010 (étudiantes, université Wayne State : quand la distance pèse, se confier va avec la satisfaction), d'où une section 「寂しいときは、寂しいと言っていい」 |
| `enkyori-renai-fuan` (9 mars) | 遠距離恋愛 不安 (にさせない方法, 伝える), 遠距離恋愛 浮気 (確率, 心配, どこから), 遠距離恋愛 信頼関係, 遠距離恋愛 嫉妬 | Guldner et Swensen 1995 (aucune différence de confiance), Jiang et Hancock 2013 ; une section 「遠距離だと浮気されやすいのか」 sans chiffre d'infidélité, avec les articles どこからが浮気 et 浮気のサイン |
| `enkyori-online-date` (11 mars) | 遠距離 オンラインデート, 遠距離恋愛 電話 話題, 遠距離 カップル ゲーム, 遠距離恋愛 ビデオ通話, 遠距離 一緒に できること | les jeux du site qui ont la リモートモード (カップル診断, 以心伝心ゲーム, ネバーハブアイエバー, どっちゲーム, 指差しゲーム, 許せる？許せない？, 遠距離恋愛診断), le 一問一答 joué pendant un appel vidéo, la page des jeux par LINE ; aucun fait chiffré |
| `enkyori-renai-present` (13 mars) | 遠距離 プレゼント (送り方, 郵送, 彼氏, 彼女, 海外), 遠距離 誕生日 (会えない, 祝い方, ライン だけ), 遠距離 サプライズ (会いに行く), 遠距離 手紙 (例文, 重い, 頻度) | le 交換日記, le 宅配便 à date fixée, une section 「誕生日に会えないときの祝い方」 et un exemple de lettre ; sans « le cadeau le plus cité » ni « le plus apprécié, de loin » |
| `enkyori-hisashiburi` (15 mars) | 遠距離 久しぶりに会う (何する, ハグ, 緊張, 生理), 遠距離 会った後 寂しい, 遠距離恋愛 再会, 遠距離恋愛 同棲 | Stafford et al. 2006 (dont : ceux qui se sont séparés regrettaient davantage la distance), Jiang et Hancock 2013 ; une section 「会った後の寂しさ」 ; le seul lien du cocon vers l'évaluation (`data-bilan-src="article-distance"`) ; « entre le deuxième et le quatrième mois » devient une possibilité |
| `enkyori-renai-wakare` (17 mars) | 遠距離恋愛 別れ方 (line), 遠距離恋愛 別れるべきか, 遠距離 別れ話 (会いに行く, 泊まり, 電話, line), 遠距離 振られた (復縁) | Chong et Fraley 2025 (320 personnes, université de l'Illinois : 4,18 ans en point médian, le contact gardé avec l'ex fait durer le lien) à la place de « toutes les études sur l'après-rupture » ; le 復縁診断 pour qui a été quitté |

- **Les faits lus à la source** (14 décembre 2026) : par OpenAlex, les
  résumés et les affiliations de Jiang et Hancock (2013), de Kelmer, Rhoades,
  Stanley et Markman (2013), de Dargie, Blair, Goldfinger et Pukall (2015), de
  Stafford, Merolla et Castle (2006), de Maguire (2007), de Maguire et Kinney
  (2010), de Guldner et Swensen (1995) et de Chong et Fraley (2025). Les
  chiffres du centre d'études de Guldner, cités par le français, ne sont lus
  nulle part et ne sont pas repris. Le dictionnaire de kotobank n'a pas
  d'entrée pour 遠距離恋愛 : aucune définition n'est citée.
- **Les liens** : le pilier ouvre sur la liste des huit articles et mène au
  同棲診断, au 別れるべきか診断 et à l'article des questions pour le
  téléphone ; les autres articles se renvoient entre eux et mènent aux jeux
  (カップルゲーム, LINEでできるゲーム, et les sept jeux à distance), au
  遠距離で冷めた？診断, au 嫉妬深さ診断, au 精神的DVチェック, au
  信頼関係診断, au 復縁診断, aux articles どこからが浮気, 浮気のサイン,
  夫婦のお金の管理, カップルの習慣, デートで何する, サプライズ,
  別れるか迷う時 et 別れた後の男性心理. Chaque article finit sur la carte du
  pilier, et le pilier sur celle des questions pour le téléphone.
- **Vérification** : `tics-redaction`, `liens-supports` et `gras.py` sans
  signal sur les neuf, construction datée du 18 mars 2027 (1 710 pages,
  0 échec), `verifie-langue liens ja` (0 erreur), `verifie-article` (« Tout
  est bon »), pages ouvertes dans Chromium à 360, 390 et 1 280 px, en clair
  et en sombre (aucun débordement, aucune erreur, aucun lien mort), le bloc
  de chiffres du pilier et l'exemple de lettre relus à 360 et 390 px.
  `restants.py` compte 9 articles sans texte japonais : le cocon des signes
  (dès le 18 mars 2027).

## Lot 10k (14 décembre 2026) : le cocon de l'argent

Les neuf articles du quatrième cocon, programmés comme en français, du
14 février au 1er mars 2027 : un pilier et huit articles, écrits pour les
requêtes japonaises (`kw/graines-10k.json` et sa réponse dans le scratchpad de
la session), jamais traduits du français.

| Article | Requête visée | Ce qui change par rapport au français |
|---|---|---|
| `couple-okane` (pilier, 14 février) | 夫婦 お金 管理 (共働き, 割合, 方法, どうしてる), カップル お金 (ルール, 管理, 割合), お金の価値観 合わない, 結婚前 お金の話し合い | Dew et al. 2012 (4 574 couples), Papp et al. 2009 (748 disputes), Olson et al. 2023, Rick et al. 2011, NEFE 2021 ; l'enquête 2024 de SBI新生銀行 (55,3 %, 39 081 円, 45,9 / 30,0 / 23,3 %), le 司法統計年報 2024 (29,5 % des épouses qui saisissent le tribunal citent 「生活費を渡さない」), le 白書 令和7年版 (trois fois plus de 共働き que de femmes au foyer), le 民法 760, 761, 762 et 768 ; ni l'Insee, ni le pacs, ni « 230 couples », ni les « cinq ans » de Dew |
| `fufu-kyotsu-koza` (15 février) | 夫婦 共通口座 (贈与税, 名義, いくら入れる, 割合), 共通口座 作り方, 別財布 夫婦 (離婚率, 老後, 子供, 財産分与) | le 新婚生活実態調査2020 de la リクルートブライダル総研 (13,1 / 23,9 / 59,4 % contre 9,8 / 16,9 / 69,9 % en 2018), SBI 2024 selon les enfants (61,3 % des femmes sans enfant gèrent à part, 33,2 % avec), le 贈与税 (国税庁 No.4405 et No.4408), le 財産分与 (民法768) ; sans le compte joint français (solidarité, interdiction bancaire), ni une règle des banques japonaises sur les comptes à deux noms, non vérifiée |
| `dosei-seikatsuhi-wariai` (17 février) | 同棲 生活費 (折半 おかしい, 割合, 収入差, 内訳), 生活費 折半 (家事しない, 家事は妻), 夫婦 生活費 負担割合 収入差 計算 | un exemple en yens (20 et 30 万円, 25 万円 de dépenses), le 民法760, le 社会生活基本調査 2021 (51 min contre 3 h 24 ; 1 h 54 contre 7 h 28 avec un enfant de moins de six ans) ; sans « la méthode qu'on recommande » ni « celle qui fait le plus de disputes » |
| `okane-no-hanashi` (19 février) | 夫婦 お金の話 (できない, 切り出し方), 彼氏 お金の話 (嫌がる, 心理), 彼氏 貯金額 聞く | quinze questions en quatre groupes, le 貯金額 d'un petit ami, le 車検 et la ご祝儀 dans le rendez-vous du mois ; Dew 2012 seul ; sans « un couple sur deux ne connaît pas le salaire de l'autre » ni le notaire |
| `nenshu-sa-couple` (21 février) | 年収差 夫婦 (生活費, 家事), 妻の方が年収が高い (離婚), 夫婦 収入差 | le 賃金構造基本統計調査 2024 (363 100 et 275 300 円, 75,8, le plus petit écart depuis 1976), le 白書 令和7年版, Bertrand et al. 2015, la page 「暴力の形態」 du 内閣府 (「誰のおかげで生活できるんだ」) avec les numéros DV ; sans l'Insee (trois femmes sur quatre, 42 %) ni « un couple sur quatre » |
| `rohi-guse` (23 février) | 浪費癖 (病気, 治し方, 治らない), 浪費癖 夫, 浪費癖 彼氏, ケチな夫 (疲れる, 心理, 離婚), ケチ 彼氏 | Rick et al. 2011 (résumé relu), Kelley et al. 2022 (1 585 couples de jeunes mariés), le 司法統計年報 2024 (« 浪費する » : 1 764 maris sur 15 406, 3 665 épouses sur 43 046), la page 「依存症対策」 du 厚生労働省 (保健所, 精神保健福祉センター), 法テラス ; sans « plus de mille personnes mariées » |
| `okane-kenka` (25 février) | 夫婦 お金 喧嘩 (離婚, 仲直り), お金のことで喧嘩 (カップル, 彼氏, 同棲), 夫婦喧嘩 原因 お金 | Papp 2009 et Dew 2012 pour ce que disent leurs résumés, le 司法統計年報 (« 生活費を渡さない », deuxième motif des épouses), l'argent de la famille (仕送り, 結婚祝い) ; sans « quinze jours », « cinq ans » ni la liste des autres sujets de dispute |
| `fufu-kakei-kanri` (27 février) | 夫婦 家計管理 (やり方, アプリ, 共働き, エクセル, お小遣い制), お小遣い制 (平均, ありえない, おかしい), 先取り貯金 夫婦 | un budget de 40 万円 (17, 13, 6 et 4 万円), le 50/30/20 donné comme repère, SBI 2024 (39 081 et 34 921 円, 45 779 円, de 31 000 à 33 000 円 et des poussières avec enfants, le déjeuner puis le téléphone), le 生活防衛資金, le 袋分け, le 贈与税 entre époux (No.4408) ; sans la reconnaissance de dette française |
| `okane-no-kakushigoto` (1er mars) | へそくり (語源, 意味), へそくり バレた, 夫 借金 発覚 (離婚), 夫婦 隠し口座 | la définition et l'étymologie de へそくり (日本大百科全書 : 綜麻繰), NEFE 2021 (43, 39 et 21 % ; 47 contre 39 % ; raisons 38, 34, 33 et 27 % ; effets 85, 42, 32 et 16 %), le 民法761 (日常家事債務) et 768, 法テラス ; NEFE 2018 remplacé par 2021, sans le recel de communauté du droit français |

- **Les faits lus à la source** (14 décembre 2026) : par OpenAlex, les
  résumés de Dew, Lutter (Britt) et Huston (2012), de Papp, Cummings et
  Goeke-Morey (2009), d'Olson, Rick, Small et Finkel (2023), de Rick, Small et
  Finkel (2011), de Bertrand, Kamenica et Pan (2015) et de Kelley et al.
  (2022) ; le communiqué de la NEFE du 18 novembre 2021 (Harris Poll, 2 073
  adultes, juin 2021) ; le PDF de l'enquête 2024 de SBI新生銀行 sur l'argent
  de poche (avril 2024, 2 718 personnes) ; le PDF du 新婚生活実態調査2020
  (femmes de 20 à 49 ans mariées dans l'année, couples où les deux se marient
  pour la première fois) ; le tableau 19 du
  令和6年 司法統計年報（家事編）, vérifié contre son erratum ; le communiqué du
  令和6年賃金構造基本統計調査 ; le 白書 令和7年版 ; le 結果の概要 du 令和3年
  社会生活基本調査 ; les fiches No.4405 et No.4408 du 国税庁 ; la page
  「暴力の形態」 du 内閣府 et la page 「依存症対策」 du 厚生労働省 ; la page
  d'accueil du 法テラス ; l'article 「へそくり」 du 日本大百科全書, lu par
  l'agent de lecture web sur kotobank ; le 民法 (e-Gov, texte XML).
- **Les liens** : le pilier ouvre sur la liste des huit articles et mène au
  同棲診断, au 夫婦カウンセリング et à l'évaluation
  (`data-bilan-src="article-argent"`), et finit sur la carte de la liste des
  60 questions avant le mariage ; les autres articles se renvoient entre eux et
  mènent au 家事分担診断, au 精神的DVチェック, au 喧嘩が多いカップル診断, au
  信頼関係診断, à 「どこからが浮気」, au 浮気を許すべきか et au 夫婦カウンセリング.
  Chaque article finit sur la carte du pilier. Le lien de
  `couple-ryoko-yasui` (lot 10j) vers `dosei-seikatsuhi-wariai` devient actif
  à la date de sa cible.
- **Vérification** : `tics-redaction`, `liens-supports` et `gras.py` sans
  signal sur les neuf, construction datée du 2 mars 2027 (1 647 pages,
  0 échec), `verifie-langue liens ja` (0 erreur), `verifie-article` (« Tout
  est bon »), pages ouvertes dans Chromium à 360, 390 et 1 280 px, en clair
  et en sombre (aucun débordement, aucune erreur, aucun lien mort). Les blocs
  de chiffres du pilier et du budget, relus à 360 px, ont été resserrés : des
  nombres comme « 12,681件 » s'y coupaient en deux lignes. `restants.py` compte
  18 articles sans texte japonais : les cocons de la distance (dès le
  2 mars 2027) et des signes.

## Lot 10j (14 décembre 2026) : le cocon de la マンネリ

Les neuf articles du troisième cocon, programmés comme en français, du
29 janvier au 13 février 2027 : un pilier et huit articles, écrits pour les
requêtes japonaises (`kw/graines-10j.json` et sa réponse dans le scratchpad de
la session), jamais traduits du français.

| Article | Requête visée | Ce qui change par rapport au français |
|---|---|---|
| `manneri-kaisho` (pilier, 29 janvier) | マンネリ 解消 (解消法, 解消方法), マンネリ カップル (特徴, とは), マンネリ化 カップル (いつ, 対策), マンネリ 夫婦 (改善, 防止), ときめき 取り戻す | trois leviers lus dans leurs résumés (Aron et al. 2000 : sept minutes d'une activité nouvelle ; Bao et Lyubomirsky 2013 : la variété et l'appréciation ; Lucas et al. 2003 : en moyenne, le retour au niveau de départ après le mariage), la soirée à deux chiffrée par l'édition 2023 du National Marriage Project (83 et 84 % de « très heureux » contre 68 et 70 %), Gottman (86 % contre 33 %), le 日本家族計画協会 (51,9 %) ; ni « deux ans », ni « trois fois et demie », ni « 1 600 couples » |
| `kentaiki-couple` (30 janvier) | 倦怠期 カップル (いつ, 乗り越え方, 特徴), 倦怠期 いつ (来る, 終わる), 倦怠期 彼氏だけ, 倦怠期 夫婦 | « 3か月、1年、3年 » donnés pour ce qui se dit, sans valeur prouvée ; le cas où un seul des deux s'ennuie (片方だけ) ; sans « entre la deuxième et la cinquième année » |
| `date-idea` (1er février) | デート 何する (社会人, 大学生, 大人), デート アイデア (雨の日), デートプラン 考えてくれない, デート 行き先 決まらない, デート 安い | cinquante idées en cinq groupes, puis le jour de pluie ; le 吊り橋効果 (Dutton et Aron 1974, lu dans son résumé) ; sans prix en euros, ni le premier dimanche gratuit des musées, ni le mardi du cinéma |
| `ouchi-date` (3 février) | お家デート (何する, やること, 社会人), おうちデート (アイデア, ゲーム, 夫婦), 家デート (映画, ご飯) | 鍋, たこ焼き, 手巻き寿司 et ホットプレート à la place de la fondue et de la raclette, le 入浴剤, l'album, la タイムカプセル ; une partie pour les couples qui viennent de se mettre ensemble (付き合いたて), que demandent les requêtes |
| `couple-ryoko-yasui` (5 février) | カップル 旅行 安い (1泊2日, 温泉), 1泊2日 カップル 旅行 (持ち物), カップル 旅行 予算, カップル 旅行 費用 割り勘 | aucun prix relevé : un budget proposé (« ふたりで3万円以内 »), dit comme un plan ; ゲストハウスの個室, 民宿, 素泊まり, 日帰り温泉 ; la liste des affaires et le 割り勘, que le français n'avait pas |
| `fuyu-date` (7 février) | 冬デート (何する, スポット, 大人), 冬 デート 室内, 冬 デート 夜, 冬 カップル | こたつ, 鍋, 雪見露天風呂, 銭湯とサウナ et la Saint-Valentin du 14 février ; le coup de mou de l'hiver d'après la page du NIMH, sans « on se dispute plus en janvier » |
| `surprise-koibito` (9 février) | サプライズ 彼氏 (誕生日, 1年記念日), サプライズ 彼女 (日常, 誕生日), ちょっとしたサプライズ, サプライズ 手紙 (書き方, 渡し方) | cinquante surprises en six groupes, la お弁当, la LINE, les 記念日, le White Day, la lettre (書き方, 渡し方) et quatre surprises qui tombent à plat ; sans « les hommes reçoivent moins de surprises » |
| `couple-shukan` (11 février) | 夫婦 習慣, カップル ルール (一覧, 決め方), 夫婦 ルール, 夫婦 ハグ (毎日, 効果), 仲良し 夫婦 | trente habitudes, du matin à l'année, avec les six heures par semaine de Gottman (six secondes au retour, vingt minutes pour se raconter la journée, le 夫婦会議 de la semaine) et Fiese et al. 2002 ; ce qui sépare une habitude d'une règle de couple ; sans « prédire en quinze minutes » ni « quarante ans » |
| `yoru-no-manneri` (13 février) | 夜 マンネリ (解消, 防止, 対策), 夫婦 夜 マンネリ, カップル 夜 マンネリ, レス 解消 きっかけ | les 51,9 % de mariés de 20 à 49 ans et le « 気乗りしないのに応じることがある » (68,4 % des femmes, 45,0 % des hommes) du 日本家族計画協会, Muise et al. 2015 (30 645 personnes, une fois par semaine), Esther Perel lue dans la transcription japonaise de sa conférence TED ; suggestif, jamais cru ; ni les 41,1 % et 49,5 % de « 1年以上していない » (tous les répondants, célibataires compris), ni « 30 000 Américains sur vingt ans », ni « la plupart des couples » |

- **Les faits lus à la source** (14 décembre 2026) : par OpenAlex, les
  résumés d'Aron et al. (2000), de Lucas et al. (2003), de Bao et Lyubomirsky
  (2013), de Dutton et Aron (1974), de Fiese et al. (2002) et de Muise,
  Schimmack et Impett (2015) ; le PDF de « The Date Night Opportunity »
  (2e édition, 2023 ; l'édition de 2012, celle des « trois fois et demie »,
  n'a pas été retrouvée) ; trois pages du Gottman Institute (« Turn Towards
  Instead of Away », « 6 Hours a Week to a Better Relationship », « The
  Six-Second Kiss ») ; le résumé du « 第4回ジャパン・セックス・サーベイ2020 »
  du 日本家族計画協会 (5 029 personnes de 20 à 69 ans, février 2020) ; la
  transcription japonaise de la conférence TED d'Esther Perel (2013), citée
  sous son titre anglais, son titre japonais contenant 「の秘訣」, que les
  contrôles refusent ; la page du NIMH sur le trouble affectif saisonnier.
- **Les liens** : le pilier ouvre sur la liste des huit articles et mène au
  好きか情か診断, à la カップル質問集, aux langages de l'amour, au 夫婦の危機,
  au 夫婦カウンセリング et à l'évaluation (`data-bilan-src="article-flamme"`) ;
  les autres articles aux jeux (究極の選択, ネバーハブアイエバー, 真実か挑戦か
  et sa version adulte, 大人の質問クイズ, どっちゲーム, どれだけ知ってる？クイズ),
  au compteur 付き合って何日？, aux 結婚記念日の名前, à l'一年の振り返り, au
  家事分担診断, au 体の相性診断, à la ラブランゲージ診断 et aux 深い質問.
  Chaque article finit sur la carte du pilier, et le pilier sur celle du
  夫婦の危機. Le lien de `couple-ryoko-yasui` vers le partage des dépenses
  (`dosei-seikatsuhi-wariai`, cocon de l'argent) reste en texte simple jusqu'à
  ce que sa cible soit écrite.
- **Vérification** : `tics-redaction`, `liens-supports` et `gras.py` sans
  signal sur les neuf, construction datée du 14 février 2027 (1 584 pages,
  0 échec), `verifie-langue liens ja` (0 erreur), `verifie-article` (« Tout
  est bon »), pages ouvertes dans Chromium à 360, 390 et 1 280 px, en clair
  et en sombre (aucun débordement, aucune erreur, aucun lien mort).
  `restants.py` compte 27 articles sans texte japonais : les cocons de
  l'argent (dès le 14 février 2027), de la distance et des signes.

## Lot 10i (14 décembre 2026) : le cocon de la プロポーズ

Les neuf articles du deuxième cocon, programmés comme en français, du
13 au 28 janvier 2027 : un pilier et huit articles, écrits pour les requêtes
japonaises (`kw/graines-10i.json` et sa réponse dans le scratchpad de la
session), jamais traduits du français.

| Article | Requête visée | Ce qui change par rapport au français |
|---|---|---|
| `propose` (pilier, 13 janvier) | プロポーズ (とは, とは 婚約, いつ, 準備, 流れ, 言葉, 場所, 指輪なし) | les chiffres de la ゼクシィ (75.6 %, 57.5 mois, 55.9 %, 43.8万円), le 婚約 au sens du droit (法テラス), le mariage par le 婚姻届 (民法739 et 731) ; ni « deux à cinq ans », ni « trois ans, moins de divorces », ni « une demande sur vingt par une femme » |
| `propose-hoho` (14 janvier) | プロポーズ やり方, 方法, 手順, 流れ 当日, 準備 いつから, 言葉 例, 指輪なし 何渡す | sept étapes, des exemples de phrases écrits en japonais, le 婚約記念品 acheté à deux (13.0 %) et les cadeaux autres que la bague ; la visite aux parents après la demande et le 顔合わせ (74.2 %) à la place de la demande de la main |
| `propose-idea` (16 janvier) | プロポーズ アイデア, サプライズ, 自宅, 演出, 旅行, 夜景 | trente idées (le français en annonce trente et en liste trente-cinq), avec le 夜景, le 観覧車, le 旅館, le 花火, l'イルミネーション et le 初日の出 |
| `kosai-kikan-kekkon` (18 janvier) | 付き合って何年で結婚 (平均, 中央値, 30代, 20代後半), 交際期間 結婚 (マッチングアプリ, 結婚相談所) | le tableau de la ゼクシィ : 57.5 mois de moyenne, 49.3 % sous trois ans (médiane entre trois et quatre ans), par âge et par lieu de rencontre (école 80.8, travail 61.6, applis 32.3, agence 16.0 mois, ses 22 réponses dites) ; l'âge au premier mariage (こども白書) ; sans l'étude d'Emory sur la durée avant les fiançailles, absente du résumé lu |
| `propose-zencho` (20 janvier) | プロポーズ 前兆 (旅行, なし, 彼氏), プロポーズ サイン, プロポーズ 予感 外れ | douze signes, les faux signes avec l'anniversaire et le jour anniversaire (« 予感 外れ ») ; ni スピリチュアル, ni タロット |
| `konyaku-yubiwa-soba` (22 janvier) | 婚約指輪 相場 (20代, 30代), 値段 (平均, 中央値), 給料3ヶ月分, いらない, 男性 お返し | la répartition des 258 bagues (60.7 % sous 40万円, médiane dans les 30万円), l'âge (les petits effectifs dits), le 「給料の3か月分」 des CM de De Beers (1971-2001, Wikipédia, « と言われています »), le collier (22.5万円), la paire d'alliances (32.1万円), la お返し (18.6万円) ; ni euros, ni dollars, ni « deux à trois fois moins cher » |
| `konyaku-kikan` (24 janvier) | 婚約期間 (とは, 平均, 何する, 長い), 婚約から入籍まで, 顔合わせ 結納 | pas de durée moyenne inventée : la durée dépend du 結婚式 ; 顔合わせ 74.2 % et 結納 26.5 % ; le coût des 挙式・披露宴・食事会 (210.1万円, 298.6万円) et la ご祝儀 (161.7万円) ; le nom (民法750), le régime des biens (762) et le contrat de mariage avant le 婚姻届 (755, 758) |
| `gyaku-propose` (26 janvier) | 逆プロポーズ (やり方, 言葉, プレゼント, 指輪の代わり, 情けない), 女性からプロポーズ | des phrases écrites en japonais, les cadeaux pour lui, la お返し de la ゼクシィ en repère ; sans pourcentage de demandes faites par une femme (le rapport ne sépare pas les sexes), sans la légende du 29 février |
| `kareshi-kekkon-suru-ki-ga-nai` (28 janvier) | 結婚する気がない彼氏 (特徴, 見切り, 別れるべき, バツイチ), 事実婚 (とは, デメリット, 相続, 子供) | le 事実婚 à la place du pacs : 配偶者 au sens du 国民年金法 (5条7項) et du 健康保険法 (3条7項), pas au sens du 民法 (739, 890 : pas d'héritage sans testament, 964), la reconnaissance de l'enfant (772, 779), le nom de chacun (750) |

- **Les faits lus à la source** (14 décembre 2026) : le rapport détaillé du
  « 結婚マーケット調査2025 » de la リクルートブライダル総研 (publié le
  22 janvier 2026 ; 821 personnes de 20 à 49 ans mariées d'avril 2024 à mars
  2025), lu tableau par tableau, sans comparaison avec l'ancienne « ゼクシィ
  結婚トレンド調査 », comme le rapport le demande ; le Code civil, le
  国民年金法 et le 健康保険法 par l'API des lois d'e-Gov (textes XML) ; la
  FAQ du 法テラス sur la rupture des fiançailles ; le résumé de Francis-Tan et
  Mialon (Economic Inquiry, 2015) par OpenAlex ; la page « デビアス » de
  Wikipédia en japonais, qui signale elle-même des sources insuffisantes ;
  la こども白書 de 2025 pour l'âge au premier mariage.
- **Les liens** : le pilier ouvre sur la liste des huit articles et mène au
  結婚すべきか診断, à l'article des questions d'avenir (結婚前に話し合うこと) et à l'évaluation
  (`data-bilan-src="article-mariage"`) ; les autres pages au 同棲診断, au
  結婚式スタイル診断, au 運命の人診断, à la peur de l'engagement et à 別れるか
  迷う時. Chaque article finit sur la carte du pilier, et le pilier sur celle
  des questions d'avenir. Les liens déjà écrits vers `/ja/blog/propose/` (les
  questions d'avenir) et `/ja/blog/kareshi-kekkon-suru-ki-ga-nai/` (la peur de
  l'engagement) deviennent actifs le jour de leur cible.
- **Vérification** : `tics-redaction`, `liens-supports` et `gras.py` sans
  signal sur les neuf, construction datée du 29 janvier 2027 (1 521 pages,
  0 échec), `verifie-langue liens ja` (0 erreur), `verifie-article` (« Tout
  est bon »), pages ouvertes dans Chromium à 360, 390 et 1 280 px, en clair
  et en sombre (aucun débordement, aucune erreur, aucun lien mort).
  `restants.py` compte 36 articles sans texte japonais : les cocons de la
  マンネリ (dès le 29 janvier 2027), de l'argent, de la distance et des signes.

## Lot 10n (14 décembre 2026) : les trois histoires d'amour

Les trois articles de la catégorie ラブストーリー. Leurs dates françaises (22,
23 et 24 octobre) sont passées : ils sont en ligne dès la fusion
(`kw2/graines.json`, `kw2/graines2.json` et leurs réponses dans le scratchpad
de la session pour les requêtes).

| Article | Requête visée | Ce qui change par rapport au français |
|---|---|---|
| `marie-antoinette-fersen` | マリーアントワネット フェルゼン (実話, 出会い, 年齢, 最後, 手紙), フェルゼン (実在, 最期, 死因), マリーアントワネット 手紙 (内容, 暗号, 黒塗り), ヴァレンヌ逃亡事件 | la フェルゼン de 『ベルサイユのばら』 en tête (l'un des quatre 主人公, 『週刊マーガレット』 1972-1973, film d'animation du 31 janvier 2025), フェルセン donné une fois ; le même âge (nés en 1755) et la date du bal (30 janvier 1774) ; ヴァレンヌ逃亡事件 nommé ; « encre sympathique, cryptage » (暗号) ; sa mort racontée (rumeur d'empoisonnement du prince héritier, foule, innocenté), et le manga qui le fait mourir ce jour-là ; Bondy, « jamais marié » et « dernière rencontre » retirés (rien de lu à la source) |
| `curie-fusai` | キュリー夫人 夫 (名前, 死因), キュリー夫妻 (死因, 娘, 映画), キュリー夫人 (結婚 いつ, 自転車, 日記, パンテオン, 死因) | les deux causes de décès (le chariot de six tonnes rue Dauphine ; l'anémie aplasique, d'après le directeur du sanatorium cité par l'AIP), Ève Curie et 『キュリー夫人伝』 (河野万里子訳, 白水社), le film 『キュリー夫人 天才科学者の愛と情熱』 (2019, sorti au Japon en 2022) ; la phrase de Pierre traduite d'après l'AIP ; Kowalski, l'été 1894 en Pologne, « le soleil et les fleurs », 1908 retirés |
| `juliette-drouet-victor-hugo` | ジュリエット・ドルーエ, ヴィクトル・ユゴー (手紙, 記念館), ヴィクトル・ユーゴー (レ・ミゼラブル), レ・ミゼラブル 作者 ユゴー | 『レ・ミゼラブル』 et le mariage de マリユス et コゼット le 16 février 1833 en tête, la ヴィクトル・ユゴー記念館 ; ユーゴー donné une fois (seul, ce mot renvoie à des personnages d'anime) ; le « mariage symbolique » de 1839 et la tuberculose de Claire (chronologie de Rouen) ; l'adresse de la fin de leur vie n'est pas écrite (Wikipédia dit 124, avenue Victor-Hugo ; Rouen, le 130, avenue d'Eylau en 1878, avenue renommée en 1881) |

- **Les faits lus à la source** (14 décembre 2026) : l'étude de Michelin,
  Pottier et Andraud (Science Advances, 2021, texte de PubMed Central) et
  l'article d'Anne Michelin dans The Conversation (3 janvier 2022) ; les
  pages de Wikipédia sur Fersen (français et anglais), la fuite à Varennes et
  『ベルサイユのばら』 (japonais) ; dix-sept pages de l'exposition de l'AIP
  sur Marie Curie et sa page de citations ; Wikipédia en français et en
  japonais pour le lieu du mariage (Sceaux), la première femme au Panthéon
  pour ses propres mérites, la rue Dauphine, la traduction et le film ;
  l'édition des lettres de Juliette Drouet de l'université de Rouen
  (présentation, biographie, chronologie : 17 647 lettres en ligne le
  14 décembre 2026) ; Wikipédia en français pour l'interdiction de sortir
  seule, le cortège de Claire, la tombe de Saint-Mandé et le texte de Hugo
  du 25 septembre 1870, qu'aucune source primaire lisible depuis la session
  n'a donné (le site des ressources de la Maison de Victor Hugo répondait
  503). Les lignes de sources des trois articles citent ces pages.
- **Les liens** : le test 恋か友情か (« 恋だったのか、熱い友情だったのか ») et
  le 遠距離恋愛診断 pour Marie-Antoinette ; le 結婚式スタイル診断, le
  健全な恋愛診断 et le 以心伝心ゲーム (« ふたりの共通点 ») pour les Curie ; le
  ラブランゲージ診断 (« 彼女なりの愛情表現 ») et le 浮気診断 pour Drouet. Le
  脈あり診断, cible du lien français « garder secret », ne parle pas de ça en
  japonais : pas de lien. Chaque article finit sur les cartes des deux autres.
- **Vérification** : `tics-redaction`, `liens-supports` et `gras.py` sans
  signal sur les trois, construction à la date du jour (1 424 pages,
  0 échec), `verifie-langue liens ja` (0 erreur), `verifie-article` (« Tout
  est bon »), pages ouvertes dans Chromium à 360, 390 et 1 280 px, en clair
  et en sombre (aucun débordement, aucune erreur, aucun lien mort).
  `restants.py` compte 45 articles sans texte japonais : les cocons de 2027,
  du 13 janvier au 2 avril.

## Lot 10h (14 décembre 2026) : le 夫婦カウンセリング et le 夫婦の危機

Le cocon de la thérapie de couple, le pilier et ses huit articles. Leurs dates
françaises, du 29 novembre au 11 décembre, sont passées : les neuf articles
sont en ligne dès la fusion (`kw/graines-10h.json` et `kw/res-10h.json` de la
session pour les requêtes).

| Article | Requête visée | Ce qui change par rapport au français |
|---|---|---|
| `fufu-counseling-towa` (pilier) | 夫婦カウンセリングとは, カップルカウンセリング, 夫婦カウンセリング 効果, 意味ない, 臨床心理士 | qui consulter au Japon (le 公認心理師, titre réservé par la loi ; le 臨床心理士 ; « カウンセラー » n'est pas un titre protégé) et où (カウンセリングルーム, 心療内科・精神科, FPIC, 円満調停 du tribunal de la famille), le 健康保険 ; Doherty 2021 à la place des « six ans » ; « un mariage sur deux », la Sécurité sociale et les mutuelles retirés |
| `fufu-counseling-nagare` | 夫婦カウンセリング 流れ, 何を話す, 内容, 回数 | la durée d'une séance d'après la FPIC (90 ou 120 minutes à deux) ; le rythme et le nombre de séances, sans source japonaise, deviennent « à demander » |
| `fufu-counseling-ryokin` | 夫婦カウンセリング 料金, 費用, 保険適用, 無料 | les tarifs de la FPIC (janvier 2025) en tableau, un calcul sur six et douze séances, le 健康保険 réservé aux 保険医療機関, le 円満調停 (1 200 yens de timbre fiscal et des timbres postaux), le téléphone gratuit de la FPIC, ce qu'il faut demander avant de réserver |
| `fufu-counseling-timing` | 夫婦カウンセリング 受けるべき, タイミング (aucune proposition), 夫婦関係 修復 | les huit signes, Doherty 2021, les numéros DV japonais |
| `fufu-counseling-kyohi` | 夫婦カウンセリング 拒否, 誘い方 | « ce sont souvent les hommes qui refusent » retiré (rien de lu à la source) |
| `fufu-counseling-hitori` | 夫婦カウンセリング 一人で | la FPIC reçoit aussi une seule personne ; Gottman sur le début d'une discussion |
| `fufu-counseling-online` | 夫婦カウンセリング オンライン (おすすめ, 口コミ, 無料) | Doss 2016 et Doss 2020, dits américains ; aucune plateforme nommée |
| `fufu-kankei-kaizen` | 夫婦関係 改善 (方法), 夫婦関係 修復, 夫婦 会話 増やす | dix exercices ; n'est attribué à Gottman que ce qui a été lu sur le site du Gottman Institute ; la « conversation de décompression » reste sans attribution (sa page répond 404) |
| `fufu-no-kiki` | 夫婦の危機 (何年目, 乗り越え方, 必ずある), 離婚の危機 | une section « 何年目 » avec les divorces de 2023 par durée de vie commune, le 産後クライシス ; la charge mentale (article réservé au français) sans lien |

- **Les faits lus à la source** (14 décembre 2026) : Lebow, Chambers,
  Christensen et Johnson 2012 (OpenAlex : 70 % des couples aidés, IBCT et
  EFT prometteuses) ; Doherty, Harris, Hall et Hubbard 2021 (les « six ans »
  très cités et mal étayés, 270 couples, 2,68 ans en moyenne, la plupart en
  moins de deux ans) ; Doss et al. 2016 (300 couples, programme en ligne de
  huit heures contre une liste d'attente de deux mois) et 2020 (742 couples
  à petits revenus, mieux sur cinq points pendant quatre mois, pas moins de
  séparations à six mois) ; le 「公認心理師法概要」 du ministère de la Santé
  (PDF lu en texte : objet, quatre missions, titre et mot « 心理師 »
  réservés, sanctions) ; la page des tribunaux sur le 夫婦関係調整調停（円満）
  (retrouver une relation harmonieuse, aussi quand on hésite à divorcer,
  demandé par le mari ou la femme, 収入印紙1200円分 et timbres postaux qui
  varient d'un tribunal à l'autre) ; la page de la FPIC mise à jour le
  28 octobre 2026 (tarifs de janvier 2025, téléphone gratuit les lundis,
  mercredis et vendredis) ; le 「令和5年(2023) 人口動態統計月報年計（概数）の概況」,
  tableau 12 (183 808 divorces, dont 52 783 après moins de cinq ans de vie
  commune et 39 812 après vingt ans ou plus ; parts calculées sur le total,
  durées inconnues comprises) ; quatre pages du Gottman Institute (« Soften
  Your Start-Up », « The Six-Second Kiss », « R is for Repair », « The Magic
  Relationship Ratio »).
- **Ce qui n'est pas écrit**, faute de source lue : l'enquête de Benesse sur
  l'amour après la naissance (ses deux adresses redirigent ailleurs), le
  確定数 des divorces (seul le 概数 a été lu), la date d'entrée en vigueur de
  la loi sur les 公認心理師, une prise en charge de séances par l'assurance
  maladie, les tarifs des cabinets privés, les capteurs du laboratoire de
  Gottman.
- **L'évaluation** : quatre liens vers `/ja/kankei-shindan/` (tarifs, bon
  moment, exercices, crise) et deux vers `#point` avec `data-bilan-mode="solo"`
  (refus, seul(e)), tous avec `data-bilan-src="article-therapie"` comme en
  français ; ce sont les premiers liens du blog japonais vers l'évaluation,
  posés sur des mots qui disent ce qu'on y fait.
- **Les cartes** : chaque article finit sur la carte du pilier, le pilier
  sur celle du 夫婦の危機.
- **Vérification** : `tics-redaction`, `liens-supports` et `gras.py` sans
  signal sur les neuf, construction à la date du jour (1 421 pages, 0 échec),
  `verifie-langue liens ja` (0 erreur), `verifie-article` sur les neuf
  adresses (« Tout est bon »), pages ouvertes dans Chromium à 360, 390 et
  1 280 px, en clair et en sombre (aucun débordement, aucune erreur, aucun
  lien mort). Le tableau des lieux de consultation du pilier, illisible sur
  téléphone (la colonne des tarifs tombait à un caractère par ligne), est
  devenu une liste. `restants.py` compte 48 articles sans texte japonais :
  les trois histoires, puis les cocons de 2027.

## Lot 10g, seconde partie (14 décembre 2026) : le 浮気

Les trois derniers articles du lot, publiés les 19, 22 et 26 décembre, comme
en français (`kw/graines-10g2.json` et `kw/res-10g2.json` de la session pour
les requêtes ajoutées) :

| Article | Requête visée | Ce qui change par rapport au français |
|---|---|---|
| `uwaki-sign` | 浮気 サイン (彼氏, 夫, 彼女), 浮気 兆候, 浮気してる サイン, 浮気 見抜く, 浮気 疑う | la LINE et ses notifications, le 「逆ギレ」, le 「投影」 donné comme une possibilité, « 探偵にならなくてもいい関係 » ; « 浮気 診断 » reste au test, lié dans le texte |
| `uwaki-no-kyokaisen` | どこからが浮気 (質問, チェックリスト, シート, カップル), 浮気 グレーゾーン, 心の浮気 | « マイクロチーティング » n'a aucune demande au Japon (Google propose マイクロティーチング) : l'article vise どこからが浮気 et la グレーゾーン, le mot anglais n'est cité qu'une fois ; une liste de neuf situations à remplir à deux (「OK」「いやだ」「場合による」) ; « 浮気 一線を越えた » reste au test, lié sur « 体の関係はなかった » |
| `uwaki-yurusu` | 浮気 許すべきか, 浮気 許す 条件, 浮気 再構築, 浮気 フラッシュバック, 浮気 許せない | 再構築, フラッシュバック (et le 心療内科 quand elle empêche de dormir ou de travailler), 誓約書 ; Atkins, Eldridge, Baucom et Christensen 2005 à la place de « les couples accompagnés s'en sortent nettement mieux » |

- **Les faits lus à la source** (14 décembre 2026) : Atkins, Eldridge,
  Baucom et Christensen 2005 (résumé sur OpenAlex : étude exploratoire,
  19 couples touchés par une infidélité parmi les 134 d'un essai de thérapie
  de couple, plus en détresse au départ ; ceux dont l'infidélité avait été
  révélée avant ou pendant la thérapie semblent avoir gagné davantage en
  satisfaction que les autres).
- **Ce qui n'est pas écrit**, faute de source lue : la définition juridique
  du 「不貞行為」 (la page de l'arrêt sur courts.go.jp répond 404), Knopp et
  al. 2017 sur l'infidélité répétée (résumé absent d'OpenAlex, PubMed refuse
  la lecture automatique), « tous les thérapeutes le confirment », « les
  vagues s'espacent », « le concept a explosé avec les réseaux sociaux »,
  « presque aucun couple ne le fait » ; les blocs d'appel vers un test.
- **Les liens** : le gaslighting (« あなたの記憶のほうを疑わせる »), la
  jalousie (« 証拠のない嫉妬をくり返してきた »), l'amitié avec un ex
  (« 元恋人と友達でいる »), les relations toxiques, la モラハラ, le
  依存 après une rupture, les tests de fin de couple, du 浮気 et du
  « 一線 », la page des questions ; les trois articles se renvoient par des
  cartes « あわせて読みたい ».
- **Vérification** : `tics-redaction`, `liens-supports` et `gras.py` sans
  signal sur les trois, construction datée du 27 décembre (1 440 pages) et à
  la date du jour (1 412 pages : les articles programmés restent cachés
  jusqu'à leur date), `verifie-langue liens ja` (0 erreur), `verifie-article`
  sur les trois adresses, pages ouvertes dans Chromium à 360, 390 et 1 280
  px, en clair et en sombre (aucun débordement, aucune erreur, aucun lien
  mort). `restants.py` compte 57 articles sans texte japonais après le lot
  10g : le cocon de la thérapie de couple et la crise (lot 10h), les trois
  histoires, puis les cocons de 2027.

## Lot 10g, première partie (14 décembre 2026) : la vie de couple, les langages de l'amour, la jalousie

Huit des onze articles du lot, chacun sur la requête que la saisie
semi-automatique de Google propose au Japon (`kw/graines-10g.json` et
`kw/res-10g.json` de la session : 168 requêtes). Les trois articles sur le
浮気 sont dans la seconde partie, juste au-dessus.

| Article | Requête visée | Ce qui change par rapport au français |
|---|---|---|
| `koibito-yurusenai-koto` | 恋人 許せないこと, 恋愛 我慢しすぎ, 彼氏 見下してくる | sept choses à ne pas accepter ; Gottman et Levenson 2000 ; DV相談＋, #8008, 110番 |
| `shiawase-janai-renai` | 彼女 冷めた サイン, 妻 冷めた サイン | neuf signes, sans le tableau ; « 彼氏 冷めた サイン » reste au test « m'aime-t-il encore » |
| `kareshi-nanimo-shite-kurenai` | 彼氏 何もしてくれない, 彼氏 私ばっかり, 釣った魚に餌をやらない | クリスマスイブ, 誕生日, quand on est malade ; Hill, Rubin et Peplau 1976 ; l'article français n'a pas d'image, le japonais non plus |
| `natsu-date` | 夏 デート 何する, 夏 カップル やること, 夏 デート 安い | 熱中症, 川遊び et 増水, 蚊取り線香, 朝市, 使い捨てカメラ ; les Perséides d'après le 国立天文台 (極大 vers le 13 août, juste avant お盆) ; aucun prix |
| `wakareru-ka-tsuzukeru-ka` | 別れるか迷う 判断基準, 別れるべきサイン | onze signes ; Gottman 1993, Amato, Loomis et Booth 1995, Basson 2000 ; « 別れるべきか 診断 » reste au test de fin de couple |
| `ryoko-kenka-couple` | カップル 旅行 喧嘩, 旅行中 喧嘩 仲直り, 成田離婚 | une section 成田離婚 ; l'IFOP de 2022, Talker Research de 2026, Coffey et al. 2024 ; ligne de sources |
| `ai-no-gengo` | 愛の言語, 5つの愛の言語 (とは, 相性, 本), ラブランゲージ (とは, 種類, 意味) | 『愛を伝える5つの方法』, la お弁当 et la LINE, Noël ; Impett, Park et Muise 2024, Mostova, Stolarski et Matthews 2022 ; « 診断 » et « テスト » restent au test |
| `shitto-ijo` | 異常な嫉妬 (病気), 嫉妬心 強い, 嫉妬深い 治し方 | 既読スルー, 羹に懲りて膾を吹く ; une section « 異常な嫉妬は病気？ » d'après MSDマニュアル家庭版 (妄想症, 嫉妬型) ; « 嫉妬深さ 診断 » reste au test |

- **Les faits lus à la source** (14 décembre 2026, résumés sur OpenAlex sauf
  mention) : Gottman et Levenson 2000 (14 ans de suivi, les émotions
  négatives pendant les disputes prédisent les divorces précoces) ; Hill,
  Rubin et Peplau 1976 (deux ans, l'implication inégale prédit la rupture) ;
  Gottman 1993 (73 couples suivis quatre ans, trois façons stables de se
  disputer, deux instables) ; Amato, Loomis et Booth 1995 (douze ans : les
  enfants des familles très conflictuelles vont mieux si les parents se
  séparent, ceux des familles peu conflictuelles s'ils restent) ; Basson 2000
  (le désir « réactif » des relations longues) ; Coffey, Shahvali, Kerstetter
  et Aron 2024 (238 partenaires et 102 couples : les expériences nouvelles en
  vacances vont avec plus de passion et d'intimité au retour) ; Impett, Park
  et Muise 2024 (peu de recherches, qui n'appuient pas solidement les trois
  hypothèses du livre de Chapman ; l'amour comme une alimentation
  équilibrée) ; Mostova, Stolarski et Matthews 2022 (100 couples : exprimer
  son affection comme l'autre préfère la recevoir va avec plus de
  satisfaction, l'empathie aide chez les hommes seulement). Lus sur leur
  page : le 国立天文台 (« 主な流星群 »), l'IFOP pour Voyage Avec Nous
  (1 099 personnes en couple, juin 2022), Talker Research pour Club Wyndham
  (2 000 Américains, mars 2026), l'article 成田離婚 de ja.wikipedia.org et la
  page « 妄想症 » de MSDマニュアル家庭版 (revue en juillet 2025 :
  le type « 嫉妬型 », un mois au moins, la conviction qui résiste aux
  preuves, le risque de violence).
- **Ce qui n'est pas écrit**, faute de source lue : « le mépris, parmi les
  plus prédictifs d'une rupture », « l'une des causes les plus fréquentes de
  rupture », les chiffres d'OpinionWay (28 %, 83 %), « deux heures par
  jour » et « 70 % des parents » (introuvables sur la page de Talker
  Research que cite le français), « la hiérarchie des langages bouge selon
  les périodes », « au bout d'un mois, l'effet est déjà là », la réassurance
  qui « soulage vingt minutes », « un psy accélère énormément », le terme
  「嫉妬妄想」 (aucune source lue ne l'emploie). Les blocs d'appel vers un
  test sont partis : le test est lié dans le texte, sur des mots qui disent
  ce qu'il mesure.
- **Les liens** : chaque article a au moins deux liens dans le texte, sur des
  mots qui disent le sujet de la page visée (le test des langages sur
  « 自分のいちばん強い愛の言語 », celui de la jalousie sur « どんな場面で
  嫉妬し », « qui aime le plus » sur « 自分のほうが多く与えている ») ; les
  articles réservés au français (manque de communication, disputes, sauver
  son couple) ne sont pas liés ; les articles du lot se renvoient par des
  cartes « あわせて読みたい ».
- **L'outil d'écriture** (`ecrire.py`) accepte désormais un article français
  sans image : l'article japonais reste alors sans image lui aussi.
- **Vérification** : `tics-redaction`, `liens-supports` et `gras.py` sans
  signal sur les huit, construction datée du 16 décembre (l'article sur la
  jalousie sort le 15), `verifie-langue liens ja` (0 erreur),
  `verifie-article` sur les huit adresses, pages ouvertes dans Chromium à
  360, 390 et 1 280 px, en clair et en sombre (aucun débordement, aucune
  erreur, aucun lien mort). `restants.py` compte 60 articles sans texte
  japonais après ce lot.

## Lot 10f (9 décembre 2026) : la psychologie masculine et l'ex

Neuf articles, chacun sur la requête que la saisie semi-automatique de
Google propose au Japon (`kw/graines-10f2.json`, `kw/graines-10f3.json` et
`kw/res.json` de la session) :

| Article | Requête visée | Ce qui change par rapport au français |
|---|---|---|
| `wakareta-ato-dansei-shinri` | 別れた後 男性心理, 振った側 男性心理 | les six étapes de celui qui est quitté et le cycle de celui qui quitte ; Chong et Fraley 2025 ; 「男は名前を付けて保存、女は上書き保存」 donné comme un dicton ; #いのちSOS et よりそいホットライン |
| `dansei-honki-sign` | 男性 本気 サイン, 男性が本気で好きになると | six étapes ; Del Giudice 2011 (113 échantillons, 66 132 personnes) ; sans les durées de la FAQ |
| `dansei-kincho-koui` | 好きな人の前 緊張 男, 緊張する男性 好意 | douze signes, 奥手男子 ; le regard détourné (Glenberg 1998), le rougissement (Darwin 1872, chapitre XIII et non le dernier) |
| `dansei-mushi-shinri` | 冷却期間 男性心理, 既読スルー 男性心理 | 冷却期間 et 既読スルー ; Cyberball (Williams 2000, 1 486 personnes de 62 pays), Eisenberger 2003, Zadro 2004, Gonsalkorale 2006, Onoda 2010 (université de Hiroshima) ; sans les délais du tableau |
| `dotakyan-dansei-shinri` | ドタキャン 男性心理, デート ドタキャン 男 | les LINE à envoyer, le 代替案 ; Rempel 1985, Bradbury et Fincham 1990 |
| `motokare-unmei-no-hito` | 元彼 運命の人, 元彼が忘れられない 運命 | 赤い糸 ; six questions ; Walker et Skowronski 2009, Spielmann 2012 et 2015, Morrison et Roese 2011, Franiuk 2002, Langeslag 2018, Tashiro et Frazier 2003 |
| `wakaretari-kuttsuitari` | 別れたりくっついたり, 復縁 繰り返す | le mot japonais à la place de « on-off » ; Dailey 2009 et 2013, Halpern-Meekin 2012 et 2013, Vennum 2013 et 2014, Monk 2018 ; DV相談＋ et #8008 |
| `hoka-ni-suki-na-hito-ga-dekita` | 他に好きな人ができた 別れ, 乗り換え | 「男は次の相手がいないと別れない」 à la place de « un homme quitte toujours pour une autre » ; Joel 2017, Rosenfeld 2018, Amato et Previti 2003, Marshall 2012 |
| `motokare-tomodachi` | 元彼 友達に戻る, 元彼 友達として会う (復縁, 辛い, 今彼) | une section 復縁 et une section « 今の恋人が元恋人と友達だったら » ; Griffith 2017 (université du Kansas), Busboom 2002, Rodriguez 2016 |

- **Les faits lus à la source** (résumés sur OpenAlex, sauf mention, 9
  décembre 2026) : Joel, MacDonald et Page-Gould 2017 (27 raisons de rester,
  23 de partir, beaucoup veulent les deux à la fois) ; Rosenfeld, chapitre
  de 2018 (résumé sur link.springer.com : la majorité des divorces voulue
  par la femme, autant d'hommes que de femmes hors mariage) ; Amato et
  Previti 2003 (208 divorcés, l'infidélité d'abord, l'ex accusé plus que
  soi) ; Marshall 2012 (464 personnes, regarder le Facebook de l'ex va avec
  plus de détresse) ; Griffith, Gillath, Zhao et Martinez 2017 (quatre
  raisons de rester amis ; le désir pas réglé mène à de moins bonnes
  issues) ; Busboom et al. 2002 (386 étudiants, trois freins à l'amitié) ;
  Rodriguez et al. 2016 (environ 40 % des étudiants en couple parlent à un
  ex) ; et ceux qu'indique l'en-tête de chaque module dans
  `scratchpad/ja/lot10/articles/textes/` de la session. Le texte de Darwin
  est celui du projet Gutenberg (n° 1227), l'étude de Glenberg celle de
  link.springer.com, les numéros d'aide ceux de mhlw.go.jp.
- **Ce qui n'est pas écrit**, faute de source lue : Shirley Glass (56 % et
  34 %, liaisons sexuelles ou émotionnelles), les 69 % et les 2 000 adultes
  de Rosenfeld, l'Insee, les 33 % et 5 % d'Amato et Previti, les « 370 » et
  « 18 % » de Morrison et Roese, l'étude de 2011 sur les raisons du retour,
  les « quinze mois », Sprecher et Felmlee, Mogilski et Welling 2016, ce que
  le français prête à Griffith (« amitiés moins proches ») et à Rodriguez
  (« moins engagés »), Foster et al. 2014 sur les couples formés en
  « volant » le partenaire d'un autre (ScienceDirect refuse), les durées des
  tableaux et des FAQ.
- **Le gras** : jamais une phrase entière (`gras.py` à 0 sur les neuf).
- **Les liens** : les tests japonais de l'ex (元彼未練, 復縁, 復縁すべきか,
  まだ好き, 忘れるまでの期間, 振られた理由, 元カノ未練) et de la
  rencontre (脈あり, 運命の人, 曖昧な関係) sont liés sur des mots qui disent
  leur sujet ; les articles du lot se renvoient par des cartes « あわせて
  読みたい ». Le lien de « 彼氏に聞きたい質問 » vers l'amitié avec un ex
  (lot 10c) devient actif avec ce lot.
- **Vérification** : `tics-redaction`, `liens-supports` et `gras.py` sans
  signal sur les neuf, construction, `verifie-langue liens ja`,
  `verifie-article` sur les neuf adresses, pages ouvertes dans Chromium.
- **Les outils** du blog japonais (écriture d'un article depuis son module,
  contrôles, lecture des études sur OpenAlex, saisie semi-automatique de
  Google au Japon, captures) sont dans `docs/langues/ja/outils-blog/`, avec
  leur mode d'emploi, et `restants.py` y liste les articles qui attendent
  encore leur texte japonais (68 après ce lot) : la suite du lot 10 ne
  dépend plus du dossier temporaire d'une session.

## Lot 10e (9 décembre 2026) : 恋愛依存, attachement, peur de l'engagement

Douze articles, chacun sur la requête que la saisie semi-automatique de
Google propose au Japon (`kw/graines-10e.json` et `kw/res.json` de la
session) :

| Article | Requête visée | Ce qui change par rapport au français |
|---|---|---|
| `renai-izonsho` | 恋愛依存症, 恋愛依存症 特徴 | le pilier : 8 signes, causes, 5 étapes, « 恋愛依存症は病気？ » (Earp 2017), le lien avec l'attachement anxieux (Cavalli 2025) |
| `renai-izonsho-check` | 恋愛依存症 チェック, 恋愛依存 症状 | les 16 symptômes en quatre domaines, trois repères, FAQ |
| `renai-izonsho-naoshikata` | 恋愛依存症 治し方, 恋愛依存 克服 | 3 étapes, 12 exercices ; sans les « 15-20 minutes » d'une vague, ni le livre français |
| `suki-to-izon-no-chigai` | 好きと依存の違い, 執着と愛の違い | les 7 différences, le week-end sans nouvelles, une section 片思い (« 好きと依存の違い 片思い »), le 情 à la place de l'habitude |
| `renai-izon-dansei` | 恋愛依存 男 特徴, 依存する男 | 8 visages ; « メンヘラ彼氏 » cité comme mot ; DV相談＋ quand le contrôle devient violence |
| `kyoizon-morahara` | 共依存 モラハラ | le mot japonais 共依存 ; Kirkpatrick et Davis 1994 à la place de « c'est bien documenté » |
| `tomodachi-izon` | 友達依存 | écrit au neutre (友達, 親友), bloc fort / étouffant |
| `shitsuren-tachinaorenai` | 失恋 立ち直れない | Chong et Fraley 2025 (320 personnes, point médian 4,18 ans) |
| `aichaku-style` | 愛着スタイル, 種類 | les noms du test japonais (安定型, 不安型, 回避型, 恐れ・回避型) ; Hazan et Shaver 1987, Bartholomew et Horowitz 1991, Mickelson 1997, Kirkpatrick et Davis 1994, Fraley 2002 |
| `fuangata-aichaku` | 不安型愛着, 不安型 恋愛 | 11 % (Mickelson 1997) à la place d'« une personne sur cinq » ; « 不安型愛着障害 » cité comme mot, sans affirmation médicale |
| `kaihigata-aichaku` | 回避型愛着, 回避型 男性 特徴 | 25 % (Mickelson 1997) ; la stabilité des couples homme évitant et femme anxieuse (Kirkpatrick et Davis) |
| `commitment-kyofusho` | コミットメント恐怖症, 付き合うのが怖い | 結婚 怖い dans le H1 |

- **Les faits lus à la source** (résumés sur OpenAlex, 9 décembre 2026) :
  Hazan et Shaver 1987 (Journal of Personality and Social Psychology,
  l'amour adulte comme processus d'attachement, trois styles, répartition à
  peu près la même que chez le petit enfant, en partie déterminée par les
  relations avec les parents) ; Bartholomew et Horowitz 1991 (quatre groupes,
  image de soi et image des autres) ; Mickelson, Kessler et Shaver 1997
  (échantillon représentatif d'adultes américains : 59 % sécures, 25 %
  évitants, 11 % anxieux) ; Kirkpatrick et Davis 1994 (354 couples, aucune
  paire anxieux-anxieux ni évitant-évitant, couples homme évitant et femme
  anxieuse étonnamment stables sur trois ans malgré de mauvaises
  évaluations) ; Fraley 2002 (sécurité modérément stable de 0 à 19 ans) ;
  Earp, Wudarczyk, Foddy et Savulescu 2017 (le lien entre amour et addiction
  décrit de façon incohérente ; décider d'aider selon le tort et le
  bien-être, pas selon une définition de maladie) ; Cavalli, Feeney, Rogier
  et Velotti 2025 (Journal of Behavioral Addictions, 15 études, 3 628
  personnes, lien positif avec l'attachement anxieux, faible et négatif avec
  l'évitant) ; Chong et Fraley 2025 (Social Psychological and Personality
  Science, 320 personnes, lien avec l'ex défait à moitié en 4,18 ans en
  médiane, plus lentement selon l'attachement et le contact maintenu).
  OpenAlex (`api.openalex.org/works/doi:...`) répond depuis une session de
  travail, là où Semantic Scholar et Crossref refusent.
- **Ce qui n'est pas écrit**, faute de source lue : « environ la moitié des
  gens sont sécures », « un quart change de style », « une personne sur cinq
  est anxieuse » (remplacé par les chiffres de 1997), « la recherche est
  formelle », « le couple le plus fréquent des cabinets », « les stratégies
  de désactivation » comme terme des chercheurs (le résumé de Mikulincer et
  Shaver 2003 n'est pas sur OpenAlex), « ce n'est pas un diagnostic
  officiel » pour la dépendance affective (la page MSD japonaise sur
  l'attachement n'a pas été trouvée), la durée d'une vague d'angoisse, les
  témoignages de survivants. Aucun article n'affirme que 「不安型愛着障害」
  est ou n'est pas un diagnostic : il dit seulement de quoi il parle.
- **Le gras** : jamais une phrase entière (`gras.py` à 0 sur les douze).
- **Les liens** : chaque article renvoie au pilier ou à un voisin du lot sur
  des mots du texte ; les tests japonais (恋愛依存度診断, 愛着スタイル診断,
  好きか執着か, 好きか情か, 脈あり, 精神的DVチェック, 曖昧な関係診断,
  健全な恋愛診断) sont liés sur des mots qui disent leur sujet. Les liens vers
  des articles pas encore écrits en japonais (受け入れてはいけないこと, 女性
  の不幸, 別れの段階, ドタキャン, 結婚したくない彼, 続けるか終わりにするか)
  restent en texte simple jusqu'à leur lot.
- **Vérification** : `tics-redaction`, `liens-supports` et `gras.py` sans
  signal sur les douze, construction, `verifie-langue liens ja`,
  `verifie-article` sur les douze adresses, pages ouvertes dans Chromium.

## Lot 10d (9 décembre 2026) : モラハラ, relations toxiques, red flags

Quatorze articles, chacun sur la requête japonaise que la saisie
semi-automatique de Google propose au Japon (`kw/graines-10d.json` et
`kw/res.json` de la session), pas sur le titre français :

| Article | Requête visée | Ce qui change par rapport au français |
|---|---|---|
| `morahara-renai` | モラハラ 恋愛 | « pervers narcissique » devient モラハラ, le mot de Marie-France Hirigoyen au Japon ; le 正論 qui écrase, l'外面がいい |
| `morahara-otoko-tokucho` | モラハラ男 特徴 | モラハラ彼氏 et モラハラ夫, dans l'ordre où les signes apparaissent |
| `morahara-kotoba` | モラハラ 言葉一覧 | 40 phrases entendues au Japon (「誰のおかげで…」), et comment y répondre |
| `jikoaisei-personality-renai` | 自己愛性パーソナリティ障害 恋愛 | les faits du manuel MSD (version japonaise) ; aucun diagnostic posé sur un partenaire |
| `morahara-onna-tokucho` | モラハラ妻 特徴 | le 外の顔 et le 家の顔 ; la ligne des hommes de DV相談＋ |
| `toxic-na-kankei` | トキシックな恋愛, 不健全な恋愛 | « toxique » se cherche peu : le test garde 付き合ってていいのか 診断, l'article prend とは et サイン |
| `morahara-wakarekata` | モラハラ 別れ方, 別れた後 | LINE ou en face, le 同棲, la ストーカー規制法 et le 保護命令 de la loi DV |
| `dameo-tokucho` | ダメ男 特徴, ダメンズ | les six profils, avec 重い, 既読無視, 沼る, いじり, 門限 |
| `toxic-na-onna` | 地雷女 特徴 | séparé du style vestimentaire 地雷系 ; jamais メンヘラ comme étiquette ; 尻に敷かれる |
| `morahara-nukedasu` | モラハラ 抜け出す, 洗脳 | les quatre étapes, 洗脳がとける ; trauma bond cité comme mot, sans étude |
| `gaslighting` | ガスライティング とは, 例 | 『ガス燈』 (lot 3d), Merriam-Webster 2022, les phrases japonaises, le 無意識 |
| `tsukiatte-wa-ikenai-otoko` | 付き合ってはいけない男 | 13 signes ; les listes « 3B », « 3C » citées sans être définies |
| `tsukiatte-wa-ikenai-onna` | 付き合ってはいけない女 | 12 signes, même règle pour « 3C » |
| `love-bombing` | ラブボミング | 統一教会 et l'étude de l'université de l'Arkansas (2017, 484 étudiants), comme la page du test |

- **Les faits lus à la source** (e-Gov, 9 décembre 2026) : la ストーカー行為等の
  規制等に関する法律, article 2 (la つきまとい等 : appels, messages et
  « 電子メールの送信等 » répétés malgré un refus, SNS comprises par le
  paragraphe 2 ; ce qui nuit à l'honneur, porté à la connaissance de la
  personne ; dans le but de satisfaire un sentiment amoureux ou la rancune
  qui suit), article 4 (警告, sur demande) et article 5 (禁止命令 du
  公安委員会) ; la loi DV (配偶者からの暴力の防止及び被害者の保護等に関する
  法律), article 1 (« これに準ずる心身に有害な影響を及ぼす言動 »), article 10
  (保護命令 après des violences ou des menaces contre la vie, le corps, la
  liberté, l'honneur ou les biens, quand le risque est grand ; 接近禁止命令
  d'un an) et article 28-2 (les partenaires qui vivent ensemble, même après
  la séparation) ; 民法 709 et 710. DV相談＋ (0120-279-889, 24 heures sur
  24, chat de 12 h à 22 h, ligne réservée aux hommes le dimanche de 15 h à
  21 h, lue sur soudanplus.jp), DV相談ナビ (#8008) et le 110. Le manuel MSD
  (« 自己愛性パーソナリティ症 », version japonaise) pour le trouble de la
  personnalité narcissique.
- **Ce qui n'est pas écrit**, faute de source lue : « la plupart des victimes
  partent en plusieurs fois », « les vagues durent vingt minutes », les
  circuits de la récompense du cerveau, « des milliers de femmes » ; l'article
  dit plutôt qu'un premier départ raté n'est pas rare. Les sites qui refusent
  les lectures automatiques (Semantic Scholar sur Dutton et Painter) ne sont
  pas cités.
- **Le gras** : une phrase entière n'est jamais en gras (STYLE.md, § 7) ;
  `scratchpad/ja/lot10/articles/gras.py <fichiers>` liste celles qui le sont.
  Le lot 10d en avait 37 et le lot 10c 8 : toutes resserrées sur les mots
  qui portent le sens.
- **Les liens** vont aux tests japonais (モラハラ診断, 精神的DVチェック, 診断
  de la レッドフラッグ, de la ガスライティング, de la ラブボミング, 曖昧な関係,
  愛着スタイル, 別れるべきか, 付き合ってていいのか) et aux articles de ce lot,
  sur les mots du texte ; ceux qui mènent à un article pas encore écrit
  (恋愛依存, 嫉妬, 許せないこと, 夫婦カウンセリング) restent en texte simple
  jusqu'à son arrivée. Les encarts d'appel des articles français (« Situer ma
  relation ») ne sont pas repris : un lien vers un test se pose sur les mots
  qui disent son sujet, jamais dans une phrase qui annonce le test.

Vérification : `ecrire.py <dépôt> <id>` (un article par appel),
`precheck.py <id>` (tous les mots interdits d'un coup), `tics-redaction`
et `liens-supports` sans signal sur les quatorze.

## Lot 10c (9 décembre 2026) : les dix listes de questions

Thomas, ce jour-là : « attention à ce qu'ils soient bien optimisés SEO pour
le japonais ». Chaque article part de la requête japonaise (saisie
semi-automatique de Google au Japon, `kw/res.json` de la session), pas du
titre français :

| Article | Requête visée | Ce qui change par rapport au français |
|---|---|---|
| `kareshi-ni-kikitai-shitsumon` | 彼氏に聞きたい質問 | 100 questions et vingt questions façon 心理テスト |
| `suki-na-hito-ni-kiku-shitsumon` | 好きな人に聞く質問 | les questions qui s'envoient par LINE, le 脈あり |
| `onnanoko-ni-kiku-shitsumon` | 女の子に聞く質問 | les premiers messages d'une マッチングアプリ, polis |
| `kanojo-ni-kikitai-shitsumon` | 彼女に聞きたい質問 | 75 questions, du nouveau même après des années |
| `couple-fukai-shitsumon` | カップル 深い質問 | 65 questions pour un soir calme |
| `otagai-wo-shiru-shitsumon` | お互いを知る質問 | les deux répondent à la même question, à tour de rôle |
| `tsukiaitate-shitsumon` | 付き合いたて 質問 | 告白 : la question de l'exclusivité devient celle des règles (LINE, rythme des rendez-vous, SNS, 記念日), le 100日目 mène au compteur, et 「経験人数は？」 parmi les questions à ne pas poser |
| `kekkon-mae-hanashiau-koto` | 結婚前に話し合うこと | le nom de famille (民法750条), 転勤, お盆やお正月, 奨学金, et le régime des biens (民法755・756・758・762条), lus sur e-Gov |
| `koi-ni-ochiru-36-no-shitsumon` | 恋に落ちる36の質問 | les 36 questions d'Aron et al. (1997) en japonais, 模範解答, 友達 |
| `couple-denwa-wadai` | カップル 電話 話題 | LINE通話, 寝落ち電話, 作業通話 |

- **Les faits** : les 36 questions sont celles de la page « 36 Questions for
  Increasing Closeness » de Greater Good in Action (UC Berkeley, lue le
  9 décembre 2026 : 45 minutes, trois séries de douze, chacun répond à tout,
  on alterne qui commence, deux couples ensemble) et l'étude d'Aron, Melinat,
  Aron, Vallone et Bator (1997, titre et auteurs lus sur Semantic Scholar).
  Les quatre minutes de regard, le couple marié et l'essai du New York Times,
  que la page française raconte, ne sont pas écrits : aucune source n'a pu
  être lue (le New York Times et la revue refusent les lectures
  automatiques).
- **Les liens** vont aux tests et aux articles japonais sur les mots du
  texte ; ceux qui mènent à un article pas encore écrit (la demande en
  mariage, l'argent, la relation à distance) restent en texte simple jusqu'à
  son arrivée.

Vérification : `scratchpad/ja/lot10/articles/ecrire.py <dépôt> <ids>` écrit
les fichiers depuis `textes/<id>.py` (marqueurs de liens, mots interdits du
guide de style, ponctuation pleine chasse) ; `node build/tics-redaction.mjs`
et `node build/liens-supports.mjs` passent sur les dix ; `liens ja` 0 erreur
sur 59 820 liens ; `scratchpad/ja/lot10/voir.mjs` à 390 px en clair et à
1 280 px en sombre : aucun débordement, aucun lien mort, aucune erreur.

## Lot 10a et 10b (9 décembre 2026) : le blog, et les douze 星座の相性

- **Les fondations (10a, PR 955)** : l'adresse japonaise des 125 articles
  qui ne sont réservés ni au français ni à l'espagnol (`slugs.ja` de
  `BLOG_ARTICLES`, prises dans la saisie semi-automatique de Google au Japon :
  `ohitsujiza-aisho` pour le Bélier, `12-seiza-renai` pour le pilier de
  l'astrologie, `tsukiatte-wa-ikenai-otoko` pour les red flags chez un
  homme, `renai-izonsho` pour la dépendance affective...), les catégories
  (星座占い, 恋愛・カップル, 恋愛心理, 元カレ・元カノ, ラブストーリー, データで見る恋愛),
  la présentation de l'auteur, le compteur de lectures qui accepte
  `/ja/blog/` (migration `20261011110000_compteur_lectures_articles.sql`,
  rejouée par securite-base.yml), et les textes alternatifs japonais de cinq
  images de tête restés en français. Le temps de lecture se compte en
  caractères, 500 par minute (`tempsDeLecture` de generate.js) : le japonais
  n'a pas d'espace entre les mots, et chaque article aurait dit 「1分」. Un
  article n'existe en japonais qu'avec son fichier `data/blog/ja/<slug
  interne>.ts` ; un lien vers un article pas encore écrit reste en texte
  simple.
- **Les douze 星座の相性 (10b)** : au Japon, on tape 「牡羊座 相性」,
  「相性のいい星座」, 「相性悪い星座」 ou 「相性ランキング」 (saisie
  semi-automatique, `kw/res.json` de la session), et les pages qui sortent
  en tête, comme celle de マイナビウーマン sur le 牡羊座, classent les douze
  signes. Chaque article suit donc la forme de ces pages, pas celle du
  français : H1 「牡羊座（おひつじ座）と相性のいい星座は？12星座の恋愛相性ランキング」,
  title 「牡羊座の相性ランキング｜相性のいい星座・悪い星座【12星座】」 (29 ou
  30 signes), description de 74 à 85 signes ; le résumé (les plus
  compatibles, les plus difficiles, ce que le signe cherche), le classement
  en tableau (chaque signe mène à sa carte, `#aisho-<signe>`), 「こんな人」, la
  エレメント (火・地・風・水, et les deux groupes qui vont bien au signe, comme
  l'expliquent les sites japonais), les douze cartes de la meilleure note à
  la plus basse, 「相性の悪い星座は？」, trois questions et les liens vers les
  onze autres signes. Les notes sont celles du français, des cinq autres
  langues et de `zodiac-data-ja.json` (le générateur le vérifie), les dates
  celles du Japon (蠍座 du 24 octobre au 22 novembre, 射手座 du 23 novembre au
  21 décembre). Les cartes sont réécrites en japonais d'après les
  françaises, jamais traduites mot à mot. L'introduction mène au pilier
  「12星座の恋愛」 (`12-seiza-renai`, en texte simple tant qu'il n'est pas écrit)
  sur une phrase qui dit comment le signe aime, et la FAQ au test de
  compatibilité et au thème astral. Comme les articles d'astrologie des
  autres langues, ils ont en bas la carte du thème astral, à la place de
  l'évaluation. Un article japonais porte le `publishedAt` et le
  `modifiedAt` du fichier français, comme le néerlandais.
- **La typographie** : un intertitre japonais ne laisse plus un 「人」 ou un
  「？」 seul sur sa dernière ligne (`text-wrap: balance` sur les h2 et h3 des
  textes, styles.css) ; les feuilles critiques n'ont changé que d'empreinte,
  la règle étant en `:lang(ja)`, que `cssDeLaLangue` ajoute aux pages
  japonaises.

Vérification : `scratchpad/ja/lot10/zodiaque/ecrire_ja.py <dépôt> [signes]`
écrit les douze fichiers depuis `textes/<signe>.py` (notes comparées à
`zodiac-data-ja.json`, ponctuation pleine chasse, ni accent grave ni `${`),
`node build/tics-redaction.mjs` et `node build/liens-supports.mjs` passent
sur les douze, et `scratchpad/ja/lot10/voir.mjs <dossier> <L> <H>
<clair|sombre> <chemins>` les ouvre dans Chromium (390 px en clair et 1 280
px en sombre : aucun débordement, aucun lien mort, aucune erreur, la carte du
thème astral, 「7分で読めます」).

## Lot 9 (9 décembre 2026) : le thème astral (ふたりのホロスコープ相性)

- **La page** : `/ja/horoscope-aisho/` (adresse du lot 1), textes
  `ja/theme-astral.json` (toutes les clés du français, écrits par
  `scratchpad/ja/lot9/page_ja.py <dépôt>` de la session), title
  「ホロスコープで見るふたりの相性｜月・金星・火星まで読み解く」, le nom du produit
  「ふたりのホロスコープ相性」 partout (fil d'Ariane, page de paiement de Stripe,
  e-mail, conditions). En です・ます au lecteur, les prénoms suivis de 「さん」,
  les signes en hiragana (おひつじ座), les éléments 火・地・風・水 (「火の星座」),
  les aspects en katakana (コンジャンクション, トライン...), le couple d'exemple
  美咲さんと蓮さん, comme la page de vente de l'évaluation. Rien d'invérifiable :
  la page dit 「占星術のレポートなので、ふたりで楽しむ読みものとしてお読みください。
  何かを予言するものではありません。」, et aucun superlatif (景品表示法).
- **Le code** : le formulaire range ses listes dans l'ordre 年・月・日
  (`ordreDate` passé au gabarit, `.as-date--amj` de themeAstral.css, deux
  colonnes sous 380 px) ; le prix s'écrit 「€4.90」 comme en anglais
  (`prixTexte` du gabarit et de js/astro.js) ; le 干支 se prend à l'année
  civile, la règle des outils japonais (`cielDuCouple(personnes, debut,
  { anneeCivile })` et `signeChinois(date, civile)` de ciel.mjs, passé par
  js/astro.js et par `cielDe` de serveur.mjs pour une commande en japonais) ;
  l'année se nomme par son 十干十二支 et sa lecture, 「うま年（丙午・ひのえうま）」
  (`rapport.chinois.tronc` et `branche` de ja/theme-astral.json, `kanshi` de
  js/astro.js et de js/astro-rapport.js, qui met aussi le bon tronc et la
  bonne branche dans le sceau) ; les mois du rapport s'écrivent 「2027年5月」
  et 「1月10日〜4月1日」 (`MOIS`, `nomMois`, `dateCourte` de rapport.mjs,
  `ciel.moisDe` de la page) ; une phrase finit par 「。」「！」「？」, et le
  résumé d'un lien prend la phrase suivante quand la première fait moins de
  40 signes (`premiere` de rapport.mjs : elle redit souvent le titre). Le
  « et » du grand titre, que seul un lecteur d'écran entend, était écrit en
  français dans le gabarit : il vient désormais de `scene.et`, dans les sept
  langues.
- **Le rapport** : `supabase/functions/_shared/astro/textes/ja/` (`base.mjs`,
  `planetes.mjs` : les soixante textes des planètes, `liens.mjs`, `couple.mjs`,
  `ailleurs.mjs`, `annee.mjs`), mêmes clés que le français, réunis par
  `textes/index.mjs`. Les quatre profils du couple sont 炎のふたり, 港のふたり,
  磁石のふたり et 冒険家のふたり, sur deux notes, やすらぎ et ときめき ; les six
  domaines 愛情, 情熱, 会話, 仲のよさ, 毎日の暮らし, 長続き ; les relations du
  干支 三合, 支合, 同じ干支, 害, 冲 et 「味方でもライバルでもない」, les éléments
  相生 et 相剋 ; les ライフパスナンバー de 1 à 9, 11, 22 et 33. Les questions
  que le couple se pose sont écrites entre partenaires, sans 「わたし」 ni
  pronom genré, comme celles des jeux.
- **L'e-mail** (`courriel.mjs` du thème astral) : 「美咲さんと蓮さんのホロスコープ
  相性レポート」, envoyé de `results@` comme le lien du rapport de l'évaluation,
  avec la confirmation de la renonciation au droit de rétractation et le lien
  des conditions (`/ja/riyo-kiyaku/`). La page de paiement de Stripe a son nom,
  sa description et sa mention (`PRODUIT.ja` de serveur.mjs). `lien.mjs`
  connaît `ja` et son adresse.
- **Les conditions** : la section 11 des CGV et la section de la
  confidentialité existaient depuis le lot 8a ; le 特定商取引法に基づく表記 dit
  aussi la nature de la ホロスコープ相性 (`tokushoho`, 「サービスの性質」).
- **La typographie** : Cormorant Garamond n'a ni kana ni kanji ; les titres
  de la page et du rapport passent au mincho du système (Hiragino Mincho, Yu
  Mincho, Noto Serif CJK), aucune police téléchargée, avec des interlignes de
  1,2 à 1,45 et des chiffres alignés (fin de themeAstral.css et
  d'astro-rapport.css). La règle des titres japonais de styles.css
  (« :lang(ja) :is(h1, h2...) », la gothique ronde) l'emportait sur une
  simple classe : la police des titres y est redite, plus précise. Les sceaux
  du 干支 prennent un mincho japonais (`--ar-han`), les tailles d'impression
  du livret restent. Le compteur d'achats (「31組のカップルがすでにホロスコープを
  受け取っています」) et le bouton de la carte se coupent par groupes de mots
  (styles.css et astro-carte.ejs).
- **Les entrées** : la carte 「ふたりのホロスコープを見る」 s'affiche sous le
  誕生日の相性占い (deux majeurs, dates reprises dans l'ordre 年月日) et sous le
  名前×星座の相性 (prénoms en kana repris) ; pas sous le 干支の相性, qui ne
  demande que l'année et ne peut pas dire si les deux ont 18 ans. Les articles
  d'astrologie l'auront au lot 10.
- **Le mois à surveiller, dans toutes les langues** : relu en japonais, un
  mois marqué 「気をつけたい月」 se disait 「おだやかな月」 (« Le mois à surveiller »,
  « Un mois tranquille » en français) : la troisième rétrogradation de Mercure
  de l'année perdait son ton par l'usure (`USURE`), alors qu'elle faisait
  choisir ce mois. `moisAVenir` (ciel.mjs) lui rend sa raison :
  「すれ違いに気をつけたい月」 avec une rétrogradation de Mercure d'au moins dix
  jours, sinon 「波の高い月」 quand des planètes frottent. Sur 400 couples tirés
  au hasard, il ne reste que 4 mois à surveiller « tranquilles », faute de
  toute raison (un test le vérifie, ciel.test.mjs).
- **Les aperçus** : `public/astro/apercu-{couverture,carte,mois}-ja.webp` et
  leurs `-360`, rendus par la vraie page avec 美咲さん et 蓮さん, les polices
  Noto JP du PDF de l'évaluation servies à la capture
  (`scratchpad/astro-i18n/polices-ja.mjs` de la session : le Chromium de la
  session n'a qu'une gothique chinoise).
- **Vérification** : `node --test supabase/functions/_shared/astro/test/*.test.mjs`
  (27 tests, deux cents couples assemblés par langue, japonais compris) ;
  `scratchpad/astro-i18n/parcours.mjs <L> <H> <clair|sombre> <dossier> ja
  [mobile]` (la page de la fin de l'animation au prix : aucun débordement,
  aucun mot français, aucune accolade) ; `cartes-ja.mjs <L> <H> <clair|sombre>
  <dossier>` (les cartes sous les outils japonais, les bornes de 18 ans au
  jour près en heure de Tokyo, le clic jusqu'à la page préremplie, la source
  et la langue de chaque commande, l'arrivée directe) ; `apercus.mjs <dossier>
  ja <captures>` ; `scratchpad/ja/lot9/assemble.mjs <dépôt> [dateA] [dateB]
  [heureA]` (tous les textes d'un rapport assemblé, pour relire les accords).

## Lot 8g (9 décembre 2026) : l'évaluation ouverte en japonais

- **L'interrupteur** : `BILAN_LANGUES_FERMEES` est vide (config.js). Le
  japonais restant une langue cachée, la page de vente et toutes les pages
  /ja/ restent en noindex jusqu'à l'ouverture ; mais l'évaluation y est
  proposée partout comme ailleurs : le bouton 「関係を診断する」 du menu (bureau
  et téléphone), la section de l'accueil, la carte sous le moteur de la
  カップル診断 et du 恋愛相性診断, la bannière du bas des pages jouables, des
  questions et des articles, la carte sous le score et l'encart sous le
  verdict, et sur les tests où l'on doute seul(e) l'encart du point.
- **Les textes des encarts** : `BILAN_TEXTES`, `BILAN_POINT_TEXTES` et
  `BILAN_SCORE_TEXTES` (quiz-engine-core.js), `_BILAN_BAS` et `_POINT_BAS`
  (bilan-banniere.ejs), `_SM` (bilan-sous-moteur.ejs). Le japonais ne dit pas
  « l'évaluation la plus complète en ligne » : un superlatif qu'on ne peut pas
  prouver est interdit par la loi japonaise sur les représentations
  (景品表示法, 優良誤認) comme par le droit français (L121-2) ; il dit
  「Quiz Coupleの、ふたりで受ける本格診断です！」. La carte sous le score met
  「さん」 aux deux prénoms et colle 「と」 (« さくらさんとはるとさんは、20問の診断で
  88%でした。 »), et sa phrase se colle à la suivante sans espace (`espMots`).
- **La porte e-mail** : une adresse laissée sur une page /ja/ est rangée en
  japonais (`LANGUES` de `_shared/abonnes/regles.mjs`, la liste de
  capture.js), et non plus en français. Le parcours e-mail la laisse de côté
  tant qu'il n'a pas ses textes japonais : l'envoi du soir saute une langue
  absente de `LANGUES` de emails/contenu.mjs, et l'`e1` dans la minute ne part
  que dans les langues de `immediat.langues`. Un prénom peut porter le point
  médian (「マリア・ルイーザ」). La page de désinscription a ses textes
  japonais : « #ja-ok » y passait pour un lien invalide.
- **L'admin et les quiz personnalisés** : la colonne JA des abonnés
  (`LANGUES_ABONNES`), et un quiz créé sur une page /ja/ garde sa langue
  (manage-custom-quiz).
- **Vérification** : `scratchpad/ja/lot8g/encarts.mjs <dépôt> <port> <L> <H>
  <clair|sombre> [captures]` de la session, contre le site construit, à
  390 x 844 en clair et 1 280 x 800 en sombre : la section de l'accueil, le
  menu, la carte sous le moteur des deux tests, la bannière du bas (et celle du
  point), le test de couple joué à deux jusqu'au bout avec la porte e-mail
  (langue envoyée : `ja`) et la carte sous le score, le clic qui garde les
  prénoms jusqu'à la page de vente, l'encart sous le verdict du 「結婚すべきか診断」
  et celui du point (「運命の人診断」) ; aucun débordement ni erreur dans la console.
  `node --test supabase/functions/_shared/abonnes/test/*.test.mjs` (8 tests).

## Lot 8f (9 décembre 2026) : les e-mails et le PDF

- **Les e-mails** (`courriel.mjs`) : toutes les tables de textes ont leur
  japonais (`TEXTES`, le lien du rapport ; `TEXTES_LIEN`, les liens perdus ;
  `TEXTES_RAPPEL`, le « prêt » et, arrêtés, le rappel et la reprise ;
  `TEXTES_OFFRE`, qui ne partira pas, aucune case d'accord n'existant en
  japonais ; `TEXTES_POINT`). Un prénom prend toujours 「さん」, la
  partenaire sans prénom est 「パートナー」, sans 「さん」. Le salut est
  「さくらさん、こんにちは！」, la signature 「これからもよろしくお願いします。」
  puis 「Quiz Couple　トマ」. Le ticket du prix compare la part de chacun à
  une place de cinéma (2 000 yens chez TOHO, lu sur ses pages de tarifs) ;
  la phrase sur la séance chez un conseiller conjugal est vide en japonais :
  on n'a pas lu à la source ce que coûte une séance au Japon. La confirmation
  légale du lien du rapport reprend la demande de fourniture immédiate et la
  fin du droit de rétractation, puis l'article 293 B du code général des
  impôts et le lien des 利用規約・特定商取引法に基づく表記. L'expéditeur est
  `Quiz Couple <results@quiz-couple.com>`, comme en anglais : une adresse en
  romaji se lit mal.
- **La carte commune des e-mails** (`emails/carte.mjs`) : en japonais, la
  citation n'est pas en italique, la bulle ne coupe qu'entre deux groupes de
  mots (`word-break: keep-all`, 「さくらさん、 / こんにちは！」 et non plus
  「こんにち / は！」), et les deux-points du texte brut sont 「：」.
- **Le nom du PDF** (`nomFichier`) : 「kankei-shindan-sakura-to-haruto.pdf」.
  Les prénoms en hiragana ou en kanji n'ont pas de lettres latines : le nom
  n'en garde que la forme latine (NFKC, puis les lettres et les chiffres), et
  se réduit à `kankei-shindan.pdf` quand l'un des deux n'en a pas ;
  `hitori-kankei-shindan` pour le point.
- **Les polices du PDF** : Noto Sans JP et Noto Serif JP (fontsource 5.3.2,
  licence OFL, `bilan/polices/ja/` avec `OFL.txt`), en 120 tranches chacune,
  décrites par `polices.json`. `policesPour(lang, texte)` (document.mjs)
  n'écrit en data URI que les tranches dont le document utilise un caractère
  à partir de U+2000 : un rapport japonais pèse environ 3,8 Mo. Les familles
  japonaises passent devant Fraunces et Inter dans les piles de
  `.rap:lang(ja)` (rapport.css), sans prendre l'alphabet latin, qui reste à
  Fraunces et à Inter (`unicode-range` à partir de U+2000) : sinon Fraunces
  dessinait 「…」 en points bas. `pdf.mjs` charge toutes les polices avant
  l'impression (le pied de page n'est mis en page qu'à l'impression), et
  `mise-en-page.mjs` vérifie que les deux familles japonaises se sont
  chargées. À l'écran, les polices du système (Hiragino, Yu, Noto CJK).
- **La typographie du rapport** (`.rap:lang(ja)` de rapport.css) : interligne
  de 1,8 pour le texte, des titres serrés, aucune italique ni espacement de
  lettres, `line-break: strict`, des titres coupés par groupes de mots
  (`word-break: auto-phrase`, `text-wrap: balance`). `rapport.mjs` termine
  un intitulé en gras par 「。」 (`finTitre`), retire l'espace qu'un assemblage
  laissait après 「。」, 「！」, 「？」 ou 「」」 (`sansEspaceJa`, aussi dans
  rapport-point.mjs), et compte double un caractère japonais dans la taille
  des prénoms de la couverture (`largeurNom`). Pas de césure en japonais
  (`bilan/cesure.mjs`).
- **Les rapports d'exemple** (`bilan/exemples.mjs`) : さくら et はると, et pour
  les noms longs deux noms en katakana de plus de vingt signes. Les soixante-dix
  rapports (sept langues, dix cas) passent les deux contrôles de mise en page ;
  en japonais, 38 à 62 pages pour l'évaluation, 12 à 14 pour le point.
  `bilan-rapport.yml` récupère le dossier `ja`.
- **Les aperçus de la page de vente** : `public/bilan/apercu-*-ja.webp`
  (`node bilan/apercus.mjs ja`, `--point ja`), avec les polices japonaises.
- **Vérification** : `node --test supabase/functions/_shared/bilan/test/*.test.mjs`
  (142 tests, dont les e-mails japonais : 「さん」, ponctuation japonaise,
  confirmation légale, nom du PDF), `cd bilan && npm test` (50 tests),
  `node bilan/exemples.mjs <dossier>` (soixante-dix PDF), et de la session
  `scratchpad/ja/lot8f/un-exemple.mjs <dépôt> <dossier> <langue> <nom...>` (un
  rapport) et `courriels.mjs <dépôt> <dossier> [largeur] [clair|sombre]` (les
  e-mails japonais rendus dans Chromium).

## Lot 8e (9 décembre 2026) : le point sur ma relation (ひとりで受ける関係診断)

`ja/bilan-point.json` : le nom (ひとりで受ける関係診断, celui de la page de
vente et de `app.point`), les neuf parties, les cinquante questions et tout
le rapport du point (522 textes). Écrits par `scratchpad/ja/lot8/point.py
<dépôt> --ecrire` de la session (modules `p_ja.py` pour les questions et
`pr_ja.py` pour le rapport), avec les contrôles de `questions.py`, plus le
refus de 「無料」 et 「匿名」 : on n'a pas lu à la source que les lignes d'aide
japonaises sont gratuites ou anonymes (le français le dit du 3919), les
textes ne le promettent donc pas.

- **Les numéros d'aide** sont ceux du reste du site japonais, lus le
  8 décembre 2026 : DV相談＋ (0120-279-889, le téléphone 24 heures sur 24, la
  discussion en ligne de 12 h à 22 h pour qui ne peut pas parler), DV相談ナビ
  (#8008, le centre de consultation le plus proche) et le 110. « Votre
  médecin est tenu au secret » devient 「かかりつけの医師に話すこともできます」,
  sans promesse sur le secret.
- **Les mots** : 名もなき家事 pour la charge mentale (le mot du test de la
  charge mentale), 安定型, 不安型, 回避型 et 恐れ・回避型 pour les quatre
  styles (ceux du test d'attachement), 「求められていると感じる」 pour se sentir
  désiré(e), DV, et 「医学的な診断ではありません」 là où le français dit « pas un
  diagnostic » (le produit s'appelle 診断). Les phrases que la personne peut
  dire à son ou sa partenaire évitent 「わたし」 et 「おれ」 (« 自分も »), qui
  diraient son genre.
- **L'écran « prêt » du point** : les libellés courts des tuiles et la liste
  de ce que contient le rapport se coupent par groupes de mots
  (`word-break: auto-phrase`, fin de bilanCouple.css) : 「注意したいサインはありま
  / せん」 se coupait au milieu du mot.
- **Les contrôles** : `point.test.mjs` lit le japonais ; son test de forme
  laisse de côté `paywall.commande` de `app.point`, le récapitulatif de
  commande que seul le japonais affiche (lot 8c). 141 tests passent.
- **Vérification** : `scratchpad/ja/lot8/ecran8e.mjs <dépôt> <port> <dossier>
  [clair|sombre]` répond aux cinquante questions à l'écran, jusqu'au rapport
  payé et rouvert ; `rapport-point-cas.mjs <dépôt>` rend le rapport pour neuf
  jeux de réponses (épanouie, solide, fragile, en train de partir, sécurité,
  refus de répondre, les quatre styles d'attachement) sans accolade, mot latin
  ni marque de prénom restée.

## Lot 8d (9 décembre 2026) : les cent questions et la lecture du couple

`ja/bilan-questions.json` : les 118 questions de la réserve (cent posées à
chacun), les sept questions de situation, les réponses communes des questions
« qui », les douze domaines et leurs textes du rapport, puis la partie
`analyse` (la lettre, les dix axes des profils, les forces et les cercles, le
plan de quatre semaines, les quinze exercices, les rôles, les conversations).
1 141 textes, écrits par `scratchpad/ja/lot8/questions.py <dépôt> --ecrire`
de la session (quatre modules de questions `q_ja1.py` à `q_ja4.py` et
`a_ja.py` pour l'analyse), qui compare chaque chemin au français (clés,
listes, variables simples `{autre}` et doubles `{{nom}}`), refuse un prénom
sans 「さん」, les mots de `STYLE.md` et la ponctuation demi-largeur, et
signale les phrases à trois virgules (48 restent, presque toutes des
énumérations entre parenthèses).

- **Des questions qu'un couple japonais se pose**, pas des phrases traduites :
  les domaines s'appellent 家での毎日の暮らし, ふたりの時間と、ひとりの時間,
  家族と友だち, 仕事と、これからの目標, お金, どこで、どんなふうに暮らすか,
  子ども, 価値観, 話し合いとケンカ, 信頼と、浮気の境界線, スキンシップと夜の生活
  et いまの気持ち. L'argent parle de 財布 (「財布はひとつにする」 et
  「財布は別々で、支払いは分ける」, la vraie question de la page de vente,
  `arg1`, mot pour mot), d'un achat de plus de 3万円 et de 10万円 reçus
  par surprise ; le logement, d'une 35年のローン et d'un 転勤 ; la famille,
  de 年末年始 (à la place de Noël) et d'un parent qu'on prend chez soi (親との
  同居) ; la confiance, de 「どこからが浮気？」, la formule japonaise ; les
  mots d'amour, de 「好き」 plutôt que 「愛してる」 ; la religion, de la
  お宮参り à côté du baptême.
- **La situation suit le droit japonais** : 「結婚している」, 「事実婚、または
  パートナーシップ制度を利用」 (à la place du pacs : la valeur `pacses` de
  `coeur.mjs` garde le même rôle, la question sur le mariage `val3b` étant
  posée aux deux) et 「どちらでもない」.
- **La lecture** donne à chacun son 「さん」 (「{{a}}さん、{{b}}さんへ」), appelle
  le mode d'emploi de chacun トリセツ, les semaines 「{{n}}週目」, le pacte
  「ふたりの約束」, et ses exercices sont ceux d'un couple japonais (la pause de
  20 minutes, le dimanche soir pour faire le point, l'inventaire des tâches,
  le budget en trois parts, un rendez-vous par semaine).
- **Les cartes de paiement** : la page de vente et l'écran de paiement
  montrent la JCB à la place de la CB (`moyensPaiementPour(lang)` de
  config.js, dessin `jcb` de `PICTOS_PAIEMENT`). La page « Supported card
  brands » de Stripe, lue le 9 décembre 2026, dit la JCB acceptée sans
  réglage par un compte de l'Espace économique européen, pour des porteurs du
  monde entier ; les porteurs de la CB sont en France.
- **Les contrôles** : `node --test supabase/functions/_shared/bilan/test/*.test.mjs`
  lit désormais le japonais dans `coeur.test.mjs` (la structure des questions,
  les jetons) et `lecture.test.mjs` (les variables de chaque texte de la
  lecture, un texte pour chaque cercle et chaque exercice qui peut sortir) :
  139 tests ; `cd bilan && npm test` : 49 ; `node build/verifie-langue.mjs
  textes ja` : aucune erreur.
- **Vérification** : `scratchpad/ja/lot8/ecran8d.mjs <dépôt> <port> <dossier>
  <clair|sombre> [largeur] [hauteur]` de la session répond aux cent questions
  à l'écran, sur deux téléphones, contre le site construit et la fonction en
  mémoire : aucune lettre latine, aucune accolade ni rien qui déborde sur un
  écran de question, puis le rapport payé, rouvert par le lien personnel.

## Lot 8c (9 décembre 2026) : l'application, l'écran de commande et le rapport

L'évaluation reste fermée en japonais : ce lot écrit tout ce qui s'affiche
autour des questions, et fait accepter le japonais au serveur et à la base.

- **Les 640 textes de l'application** (`app` de `ja/bilan.json`) : l'accueil,
  le départ, l'invitation, le téléphone partagé, les questions, l'adresse,
  l'attente, l'écran « prêt », le paiement, le rapport et ses chapitres, les
  célibataires et le point (ひとりで受ける関係診断). Écrits par
  `scratchpad/ja/lot8/app.py` de la session (quatre modules `app_ja1.py` à
  `app_ja4.py`), qui compare chaque chemin au français (clés, listes,
  variables), refuse 「ふたりとも」「まさに」「さまざま」, les guillemets
  français, les lettres accentuées et un « ? » demi-largeur, et signale toute
  phrase à trois virgules. Les mots : 一致, 近い回答, すれ違い (accords, réponses
  proches, écarts), 一致度 et 関係の雰囲気 (alignement et climat, ceux de la
  page de vente), 重要な質問 (sujet décisif), 譲れない (non négociable),
  最優先 (point bloquant), 見えていないところ (zones d'ombre), 夫婦・カップル
  カウンセラー, ケンカ en katakana (la page de vente disait けんか, corrigé).
- **Les prénoms prennent 「さん」**, jamais le mot qui les remplace tant qu'ils
  ne sont pas écrits (「パートナー」, `creation.autreDefaut`) : les textes
  écrivent 「{{autre}}さん」, `remplir` de bilan.js retire le 「さん」 qui suit
  le mot par défaut (`sansSan`), et le prénom qui se met à jour pendant la
  saisie emporte son 「さん」 dans son span (`nomAutreSpan`, `data-san`). Sur
  la couverture du rapport, les prénoms restent seuls (「美咲 と 蓮」) ; deux
  prénoms à la fois s'écrivent 「美咲さんと蓮さん」 (`rapport.nnDe`).
- **L'écran de commande** (特定商取引法第12条の6) : l'écran « prêt » est le
  dernier avant la page de Stripe, donc l'écran final de la commande. Juste
  avant la case et le bouton, le récapitulatif `paywall.commande` (et
  `point.paywall.commande`) : ご注文 (la quantité : 1件), 価格 (le prix payé,
  barré devant quand une offre le change), お支払い, 提供時期 (une variante
  tant que l'autre n'a pas fini), キャンセル, et le lien vers
  `/ja/riyo-kiyaku/#tokushoho`. `blocCommande` de bilan.js ne l'écrit que pour
  une langue qui a ces textes (le japonais seul), styles `.bilan-commande*`.
  Le bouton dit 「注文を確定する · €7.90」 ; la case reprend la renonciation
  des conditions (提供された時点で撤回できなくなることを了承します).
- **Ce qui ne se traduit pas** : le prix d'une séance de conseil conjugal
  (aucun tarif japonais lu à sa source) laisse `paywall.conseiller` vide, et
  bilan.js n'écrit alors pas la phrase (écart déclaré dans `ecarts.txt`) ; la
  mention de la TVA française devient 「表示価格がお支払いの総額です（ユーロ建て）」.
  「ひとりあたり、映画のチケット1枚より安い金額です」 (`paywall.cine`, et
  `point.paywall.comparaison`) s'appuie sur les tarifs de TOHOシネマズ, lus le
  9 décembre 2026 (tohotheater.jp, ららぽーと門真 : 一般 2 000 yens, 1 400 yens
  le mercredi pour tous) : 3,95 € et 4,90 € restent en dessous à tout taux
  de change plausible. Les numéros d'aide sont ceux lus le 8 décembre 2026
  (DV相談＋ 0120-279-889 au téléphone 24 heures sur 24, sa discussion en ligne
  de 12 h à 22 h pour qui ne peut pas parler, DV相談ナビ #8008, le 110).
- **Les formats** : `%` collé et 「：」 en pleine largeur dans les deux rapports
  (`pcSuffixe`, `dp`, `pc`, `deuxPoints` de rapport.mjs et rapport-point.mjs),
  dates par `ja-JP` (« 2026年12月9日 »), l'heure de fin d'une offre
  「19時05分」, 「残り47時間59分」.
- **Le serveur et la base acceptent le japonais** : `LANGUES`, l'adresse de la
  page (`CHEMINS.ja`) et les textes de la page Stripe (`PRODUIT.ja`) de
  serveur.mjs ; la migration `20261209120000_langue_ja.sql`, appliquée par
  bilan-base.yml juste après celle du néerlandais, ajoute « ja » aux sept
  contraintes de langue (relues dans la base, comme pour le néerlandais), et
  les migrations qui recréent `bilans_bornes`, `bilan_celib_bornes` et les
  tables des abonnés et des e-mails portent « ja » elles aussi. Vérifiée sur
  un Postgres en mémoire (`scratchpad/pglite/sql-langue-ja.mjs`). Les e-mails
  partent encore en français jusqu'au lot 8f (`courriel.mjs` retombe sur le
  français), et l'évaluation reste fermée en japonais.
- **Les textes que le point partage avec le parcours à deux** restent vrais
  pour une personne seule : la barre collée dit 「診断レポート」, l'écran de
  paiement fermé 「レポート全文」, et l'accueil 「{{autre}}さんとの診断」. Le nom
  du point, l'état de la relation et le style d'attachement de l'écran
  « prêt » viennent de `bilan-point.json` et restent en français jusqu'au
  lot 8e, comme les questions jusqu'au lot 8d.
- **Vérification** : `scratchpad/offre25/essai.mjs <dépôt> <port> duo|point ja
  390 844 <clair|sombre> <dossier>` de la session joue les deux parcours contre
  le site construit et la fonction en mémoire, jusqu'au paiement au prix de
  l'offre (5,92 € à deux, 3,67 € seul), sans erreur dans la console ; les
  tests du serveur (139) et du rapport (49) passent.

## Lot 7c (9 décembre 2026) : les quiz d'Halloween

Les cinq quiz de la section Halloween des quiz fun, chacun sur la requête de
la carte : シリアルキラー診断 (« シリアルキラー 診断 »), ホラー映画で最初に死ぬのは？
(« ホラー映画 最初に死ぬ » ; le menu disait « 先に »), 取り憑かれやすい診断,
ヴィラン診断 et ヴィランコンビ診断. Barèmes, paliers et images du français.

- **Les tueurs en série** : les faits des portraits et de la page sont lus sur
  Wikipédia en japonais (切り裂きジャック, 1888, jamais identifié ; ゾディアック事件,
  les lettres codées, le chiffre de 340 signes décodé le 5 décembre 2020 ;
  デニス・レイダー, BTK, de 1974 à son arrestation en 2005, marié, président du
  conseil de son église, et la disquette de 2005 qui a mis la police sur sa
  piste, l'arrestation reposant sur l'ADN ; チャールズ・マンソン, qui n'a pas tué
  lui-même et a été condamné pour complot ; H・H・ホームズ, l'immeuble aux
  pièces cachées appelé « 殺人の城 », dont la partie hôtel n'a jamais été
  finie). La page le dit : ces personnes ont fait de vraies victimes, et le
  quiz ne garde qu'un trait de caractère, très grossi ; rien n'y décrit un
  crime. Les scènes deviennent japonaises : le cimetière à minuit est un
  肝試し, la maison hantée du village est celle du 町内会, la brocante un
  古本屋.
- **Le film d'horreur** : les « règles » s'appellent les お約束 de la ホラー映画 ;
  la poupée de porcelaine devient un 日本人形, que la bonne réponse fait
  « 人形供養 » au temple et qu'on donne à la « お祓い » au lieu de la vendre ;
  l'appel « Je suis dans la maison » prend le ton de la légende de メリーさん
  (« わたし、いま家の中にいるの »), sans la nommer.
- **La possession** : la maison dont on tait l'histoire est un logement
  « いわくつき » à petit loyer ; la planche de Ouija une こっくりさん (le papier et
  la pièce de 10 yens, qu'on dépense tout de suite) ; le sel un 盛り塩 ; le
  prêtre qui passe un 神主 qui propose une お祓い, l'eau bénite une お札 ; la
  maison hantée visitée de jour un 心霊スポット ; la statue sans yeux une
  お地蔵さん usée dans un temple abandonné. Le texte alternatif de l'image dit
  ウィジャボード : c'est ce que montre la photo.
- **Les super-vilains** : les noms des films et des éditions japonaises
  (ジョーカー, ハーレイ・クイン, ロキ, サノス, ダース・ベイダー, ヴォルデモート,
  マレフィセント, クルエラ・ド・ヴィル) ; les devises ne sont pas présentées
  comme des répliques de film, sauf « Why so serious? », connue en anglais.
- **Les duos** : Jessie et James sont ムサシとコジロウ de la ロケット団, qui
  s'envolent sur un « やなかんじ〜！ » et récitent leur 口上 ; Minus et Cortex
  sont ピンキーとブレイン. Le moteur nomme le rôle de chacun par « Léaさんは »
  (`roleLibelle`).
- **Le moteur** : un prénom suivi de son libellé (« Léaさんに似ているのは »,
  « Léaさんは ») et la phrase qui suit le nombre de réponses identiques
  s'écrivent sans espace en japonais (`espMots()` dans `cartePortrait`,
  `renderResults` de `PortraitQuiz`) ; la ligne du temps du film d'horreur
  gradue « 1時間 », « 2時間 », une durée s'écrit « 1時間5分 » sans zéro, et le
  texte partagé à deux « レア：45分、トム：1時間2分 » (`formate`, `ligne`,
  `renderResults` de `SurvieQuiz`). Rien ne change dans les autres langues.
- **Les liens** : le texte du quiz des tueurs mène au 主導権診断 (« なんでも仕切り
  たい気持ち ») et au film d'horreur (« ホラー映画を見る »), celui de la
  possession au 恋人タイプ診断 (« 心霊スポットに行きたがる人と、車で待っている人 »),
  celui des super-vilains au 恋愛性格診断 (« 性格診断 ») ; le français n'en a
  aucun.
- Les textes s'écrivent par `scratchpad/ja/lot7e/ecrire.py <dépôt> <modules>`
  de la session, les textes alternatifs par `scratchpad/ja/lot3/alt.py`.

## Lot 7b (9 décembre 2026) : les quiz fun

- **Onze quiz et la page qui les réunit** : ふたりに合う犬種
  (`/ja/inu-shindan/`), 理想の家 (`/ja/risou-no-ie-shindan/`), 10年後に住む場所
  (`/ja/sumu-basho-shindan/`), ふたりに合う結婚式
  (`/ja/kekkonshiki-shindan/`), 子どもは何人？ (`/ja/kodomo-nannin-shindan/`),
  主導権診断 (`/ja/shudoken-shindan/`), 動物カップル診断
  (`/ja/couple-dobutsu-shindan/`), 恋人タイプ診断
  (`/ja/koibito-type-shindan/`), 有名カップル診断
  (`/ja/yumei-couple-shindan/`), クリスマス診断 (`/ja/christmas-shindan/`),
  いい子悪い子診断 (`/ja/ii-ko-warui-ko-shindan/`) et おもしろ診断一覧
  (`/ja/omoshiroi-shindan/`). Les barèmes (`_axes`, `_pts`, `_poids`) et les
  identifiants des photos sont ceux du français ; les titles prennent la
  requête de la carte des mots-clés dans leurs quinze premiers signes, les H1
  une autre forme (「かかあ天下？亭主関白？ふたりの主導権がわかる20の質問」).
- **Ce qui est propre au Japon, lu à la source** : le chien se déclare à la
  commune et reçoit son vaccin contre la rage chaque année (狂犬病予防法,
  articles 4 et 5, e-Gov), et la puce d'un chien acheté se met à jour dans les
  30 jours (動物愛護管理法, articles 39-2 et 39-6) ; le mariage tient au
  婚姻届 et à ses deux témoins majeurs (民法, article 739), et un mariage
  célébré à l'étranger se déclare dans les trois mois (戸籍法, article 41) ;
  les naissances de 2025 (67万1,236, un taux de 1,14, 31,0 ans au premier
  enfant : 人口動態統計月報年計（概数） du ministère de la Santé) ; かかあ天下 et
  亭主関白 (Wikipédia japonaise : 「からっ風」と並んで上州名物, le 養蚕,
  « うちのかかあは天下一 », « 夫を尻に敷く強い妻 ») ; おしどり夫婦 et les vraies
  オシドリ, qui changent de partenaire chaque hiver ; 犬猿の仲 (« 非常に仲が悪い
  ことの例え », Wiktionnaire), pour dire que le couple « 犬と猫 » ne l'est pas ;
  『俺たちに明日はない』 (1967) pour Bonnie et Clyde ; 『高慢と偏見』 (1813) ;
  『サンタが街にやってくる』 (ヘヴン・ギレスピー et フレッド・クーツ, première
  diffusion à la radio en novembre 1934) ; la ベファーナ, 魔女 qui met du 炭
  dans le 靴下 des enfants pas sages le 1月6日 ; スクルージ et 1843. Le « une
  fois par an » de 七夕 n'a pas pu être lu en entier : la page parle seulement
  du 天の川 qui sépare 織姫 et 彦星. La Wikipédia japonaise n'a pas de page sur
  Philémon et Baucis, écrits フィレモンとバウキス.
- **Le Noël japonais** : la クリスマスケーキ à la place de la bûche, la
  フライドチキン, les イルミネーション, la コンビニ du 24 au soir, le budget de
  1万円, le repas chez les parents de l'autre avec la こたつ, la フリマアプリ du
  26 ; pour l'un, Noël se passe en famille avec une ケーキ, pour l'autre avec
  son amoureux devant les イルミネーション (section 4 des personnages).
- **Les liens** : le texte mène au 家事分担診断, au ケンカ診断 (les quatre
  cavaliers, sur « よくケンカになる »), au 精神的DV check, au 遠距離恋愛診断, au
  恋人タイプ診断, au 好き度診断, à la カップルタイプ診断, au 1年の振り返り et
  d'un quiz fun à l'autre ; les liens du français vers des articles (les Curie,
  Juliette Drouet, les questions sur l'avenir, la demande en mariage, « mon
  copain ne fait pas d'effort ») attendent le lot 10, et celui de l'article sur
  les disputes, réservé au français, n'existe pas en japonais.
- **La page qui les réunit** nomme aussi les cinq quiz d'Halloween, dont les
  pages restent pour le lot 7c.
- Les textes s'écrivent par `scratchpad/ja/lot7d/ecrire.py <dépôt> <modules>`
  de la session (un module par quiz, le même contrôle de structure, de clés et
  de variables que le français), les textes alternatifs par
  `scratchpad/ja/lot3/alt.py`.
- **Les mots-clés dans les balises** : le contrôle `seo` voulait le mot-clé de
  la carte dans chaque description et dans le H1 de cinq pages ; le title et le
  H1 du quiz des enfants disent « 子供は何人？ » (la requête, comme 子供を作る準備診断
  et 子供が欲しいかわからない診断), le menu et le nom du quiz aussi, et le texte
  garde 子ども. La page qui les réunit dit « 面白い診断 » dans son H1.
- **Les contrôles à la fin du lot** : `textes`, `seo` et `liens` sans erreur,
  `code` sans erreur nouvelle, et `site --jouer` sur les douze pages (22 parties
  jusqu'au résultat, deux formules par quiz) sans erreur.

## Lot 6c et 6d (9 décembre 2026) : pimenter, la soirée, la LINE et la page des jeux

Huit pages : les banques de `gd.json` (70 cartes du 真実か挑戦か, 70 de sa
version adulte, 140 罰ゲーム de la ルーレット, les cases de la すごろく avec 20
思い出 et 20 どっち？, les 55 questions et 賞 du 1年の振り返り), les textes des
moteurs (`jeu`, `roue` et `plateau` de `quizGames.json`), les 36 questions et
14 manches spéciales de la パーティーゲーム, les pages, leurs cartes et les
textes alternatifs de leurs images.

| Page | Title | H1 |
|---|---|---|
| 真実か挑戦か (`jeuActionVerite`) | 真実か挑戦か【カップル向け】70枚のカードで遊べる無料ゲーム | 準備なしで遊べる、カップルの真実か挑戦か |
| 大人向け (`jeuActionVeriteHot`) | 真実か挑戦か【大人向け】カップルで遊べる70のお題 | ふたりきりの夜に、大人向けの真実か挑戦か |
| 罰ゲームルーレット (`jeuGages`) | カップルの罰ゲーム140個【ルーレット】ランダムで決まる | 何度でも回せる、カップルの罰ゲームルーレット |
| カップルすごろく (`jeuPlateau`) | カップルすごろく【無料】40マスで勝負する恋愛すごろく | 勝ち負けがつく、カップルのすごろく |
| 1年の振り返り (`jeuNouvelAn`) | 今年の振り返り質問｜カップルで1年を振り返る年越しゲーム | カップルで1年の振り返り。年越しの夜の質問ゲーム |
| パーティーゲーム (`jeuSoireeCouples`) | カップルのパーティーゲーム｜4〜10人でスマホで遊ぼう | 何組かのカップルで遊べるパーティーゲーム。最大10人まで |
| LINEでできるゲーム (`jeuxParMessage`) | LINEでできるゲーム【カップル向け】質問を選んで送るだけ | LINEでできるゲーム12選。カップルで質問を送り合って遊ぼう |
| カップルゲーム (`jeuxCouple`) | カップルゲーム18選｜2人でできる無料のスマホゲーム | 2人でできるカップルゲーム。スマホ1台ですぐに遊べる18種類 |

- **Les mots du Japon** : le « gage » est le 罰ゲーム, le mot japonais de la
  punition d'un jeu, d'où la recherche 「カップル 罰ゲーム」 ; le « show » de la
  roue devient l'一発芸 ; le jeu de plateau est la すごろく, le jeu de dés et
  de cases japonais ; « action ou vérité » garde 「真実か挑戦か」, le nom
  sous lequel les Japonais cherchent le jeu, et sa version coquine dit
  「大人向け」 (`textes` avertit seulement : « Hot » dans les six autres
  langues) avec deux ambiances, 「ドキドキ」 et 「大人向け」. Les cartes parlent de
  l'un à l'autre au tutoiement des couples (「私の目を見ながら、好きなところを
  3つ言って。」), les 罰ゲーム à la forme d'une règle, sans point final.
- **Le 1年の振り返り** : 「今年の振り返り」 est le mot des fins d'année au Japon,
  et le jeu se joue le soir du 大みそか. Les 賞 sont ceux d'un couple
  japonais (ねぼすけ賞, 遅刻魔賞, シェフ賞, リモコン支配賞, 幹事賞...), et le
  bilan liste les gagnants avec 「、」 (`virguleListe()` du socle de
  quiz-engine-core.js, `', '` dans les autres langues).
- **La パーティーゲーム** : 「以心伝心ラウンド」 pour les manches d'accord
  (以心伝心ゲーム est le nom japonais du jeu où il faut donner la même
  réponse que l'autre),
  「スペシャルラウンド」, 「ゲームマスター」 et 「ルーム」 ; les titres des manches
  spéciales sont des surnoms japonais (パリピカップル, 遅刻常習カップル,
  おしどりカップル, カーナビ必須カップル). soiree.js colle ce qu'il assemble
  sans espace en japonais (`LANGUES_SANS_ESPACES`, `esp()`, `liste()` avec
  「、」, `entre()` avec les parenthèses pleine chasse) : 「（あなた）」, la liste
  des arrivées, les égalités.
- **La LINEでできるゲーム** : au Japon, on s'écrit sur LINE, pas sur WhatsApp.
  Le bouton du générateur ouvre l'écran de partage de LINE
  (`https://line.me/R/share?text=` et le message encodé en UTF-8, format lu à
  sa source le 9 décembre 2026 : https://developers.line.biz/en/docs/line-login/using-line-url-scheme/ ;
  il marche dans LINE pour iOS et Android, pas dans LINE pour PC, d'où le
  bouton caché sur ordinateur, où l'on copie le message). La messagerie de
  chaque langue est `MESSAGERIE_PAR_LANGUE` de config.js (`{ ja: 'line' }`,
  WhatsApp partout ailleurs), passée aux gabarits par `messagerie` ;
  jeux-par-message.ejs dessine la bulle de LINE et jeux-message.js écrit
  l'adresse de LINE. Les exemples de la page sont des questions des banques,
  mot pour mot avec le modèle de chaque jeu (「ふたりのうち、どっちが1日に送る
  メッセージが多い？」, 「どっちが高級時計を衝動買いしそう？」).
- **La page des jeux** : le tableau devient 「お家デート、ドライブ、通話中…
  シーン別のおすすめカップルゲーム」, avec les situations où les couples
  japonais cherchent un jeu (お家デート, ドライブ, 通話, 付き合いたて, 年越し) ;
  un bloc 「道具なしでできる2人のゲーム」 et un autre 「遠距離でもできる
  カップルゲーム」 reprennent deux autres recherches.
- **Le moteur** (pour toutes les langues, sans rien changer ailleurs) : le
  tour d'un joueur s'écrit par une forme à variable quand la langue en a une
  (`jeu.tourForme`, 「{{nom}}さんの番」, lue par `annonce` de `PartyGame` et
  de `BoardGame`), et les compteurs passent par `espMots()`.
- **La feuille de style** (règles `:lang(ja)` seulement) : le tableau
  「シーン別」 de la page des jeux avait sa première colonne à 324 px sur un
  téléphone (la règle `keep-all` des premières colonnes, écrite pour des
  libellés courts, gardait les scènes entières) et le nom du jeu à une lettre
  par ligne ; il a des largeurs fixes en japonais (`table-layout: fixed`,
  38rem, 30 % et 32 %) et des coupures aux groupes de mots. Les deux retouches
  mises de côté aux lots 3 et 5a sont faites : le fil d'Ariane coupé par
  groupes de mots (`.breadcrumb-current`, `word-break: auto-phrase`) et la
  description d'un mode équilibrée (`.choix-mode-desc`, `text-wrap: pretty`).
  Les 127 feuilles critiques sont refaites (`npm run critique -- --fusion`).
- **« 罰ゲームルーレット »** (noté au lot 3) se coupe en 「罰ゲーム / ルーレット」
  dans le menu et sur les cartes (`<wbr>` posé par `coupe()` de generate.js).

## Lot 6b (9 décembre 2026) : les jeux pour rire

Cinq jeux : les banques de `gd.json` (80 questions de la どっちゲーム, 108 du
指差しゲーム, 60 cartes du 許せる？許せない？, 75 questions du 一問一答), les textes
des moteurs, les pages, leurs cartes et les textes alternatifs de leurs
images.

| Page | Title | H1 |
|---|---|---|
| どっちゲーム (`jeuQuiDeNous`) | どっちゲーム【カップル向け】80のお題で答え合わせ | カップルで遊ぶどっちゲーム：こっそり投票して、同時に答え合わせ |
| カップルの指差しゲーム (`jeuQuiPourrait`) | カップルの指差しゲーム｜どっちがやりそう？全108問 | カップルで遊ぶ指差しゲーム：どっちがやりそう？お題108 |
| 許せる？許せない？ (`jeuDixMais`) | 恋愛で許せる？許せない？｜10点の恋人、でも…60枚 | 恋人の欠点、許せる？許せない？10点満点から点数をつけるゲーム |
| 一問一答ゲーム (`jeuQuestionsRapides`) | カップルの一問一答ゲーム｜3・2・1で答える75のお題 | 早く答えたほうが勝ち！カップルの一問一答ゲーム |
| 花占い (`jeuMarguerite`) | 花占い【無料】好き、嫌い、好き…オンラインで花びらをつむ | 花占いをオンラインで：好き、嫌い、好き…最後の1枚はどっち？ |

- **Deux jeux de doigt pointé** : le 指差しゲーム des soirées entre amis
  (`quizMost`, lot 5b) garde 「指差しゲーム お題」, le jeu « qui pourrait »
  prend 「カップル 指差しゲーム」 ; son title ne dit plus « お題 » (「全108問」),
  que `seo` comptait comme une cannibalisation. Dans le menu, il s'appelle
  「どっちがやりそう？」, pour ne pas mettre deux « 指差しゲーム » dans le site.
- **« C'est un 10 mais... » devient 「許せる？許せない？」** : la tendance
  « He's a 10 but... » n'a pas de nom au Japon, la recherche est 「恋愛 許せる
  許せない」. L'accroche porte le genre (「10点満点の彼。でも…」, 「10点満点の彼女。
  でも…」), les cartes n'ont pas de sujet, sauf la dernière
  (「『{俺|私}はこういう人間だから』で、全部すませる」). Les cartes sont
  japonaises : la réponse 「りょ」 à un long message LINE, le 既読 qui reste deux
  jours sans réponse, le 「。」 au bout des messages quand on est fâché, le 割り勘
  au yen près, la パイナップル du 酢豚 (à la place de l'ananas sur la pizza),
  「マクド」 (à la place de « chocolatine »), l'âge 「サバ読み」, la ドタキャン.
  Le dernier groupe de la liste s'appelle 「見すごせない地雷」 : 地雷 est le mot
  du test red flag (地雷男・地雷女), vers lequel la page renvoie.
- **Le 一問一答** : 「一問一答」 est le mot que les couples japonais emploient
  pour ces questions rapides. Les questions sont japonaises : 「相手の最寄り
  駅」 (au lieu de la rue où l'autre habitait), 「名前の最初の一文字で始まる言葉」
  (au lieu de la rime), 「共通の知り合いのカップル」 (sans « ふたりとも »). Le
  « this or that » de la page devient le 「〇〇派？」 japonais (「犬派？猫派？」,
  「きのこの山派？たけのこの里派？」). Le cri du jeu (「答えて！」) n'est plus cité
  avec son point d'exclamation dans le texte, qui en comptait huit.
- **Le 花占い** : la formule japonaise est 「好き、嫌い」, un pétale sur deux ;
  elle est par défaut, sous une tête (「彼は私のこと…」, 「ゆうとは私のこと…」)
  et un mot (「好き」, 「嫌い」), et la formule française en cinq mots reste en
  second, 「フランス式」. La page dit ce qu'est la formule française sans la
  citer en français (`textes` refuse les lettres accentuées), et la scène de
  *Faust* sans la citation allemande. `PROPRES_A_LA_LANGUE` de
  verifie-langue.mjs compte `versions` de `jeu-marguerite.json` comme propre à
  la langue (une tête et des mots là où le français a deux phrases).
- **Le code** (pour toutes les langues, sans rien changer ailleurs) : l'amorce
  et la question se suivent sans espace en japonais (`esp` dans
  jeu-qui-pourrait.ejs et jeu-dix-mais.ejs, `espMots()` dans `ligneCarte` du
  許せる？許せない？ et le rappel de la どっちゲーム), et le texte copié du
  花占い colle la tête et le mot (`esp` passé par le gabarit, `D.esp` dans
  marguerite.js).
- **Les cartes du catalogue écrites d'avance** : la page des jeux
  (`jeuxCouple`, 「カップルゲーム18選」, dont le texte vient au lot 6d : son nom
  court sert au fil d'Ariane des jeux), et la calculatrice (`calculatriceAmour`,
  「名前の相性占い」, lot 7), qui est dans les « À faire ensuite » du 花占い.
- **Les noms alignés** : 「YES/NOゲーム」 et 「賛成反対ゲーム」 dans le menu et les
  fins de partie, comme dans les titles.

## Lot 6a (9 décembre 2026) : les jeux de questions

Six jeux : les banques de `gd.json` (300 clés du 究極の選択, 100 phrases de la
ネバーハブアイエバー, 20 phrases à compléter, 120 situations du YES/NO, 100 dilemmes,
60 propositions du 賛成反対), les textes des moteurs, les pages, leurs cartes et
les textes alternatifs de leurs images.

| Page | Title | H1 |
|---|---|---|
| 究極の選択 (`quizTuPreferes`) | 究極の選択【恋愛編】カップルで遊べる100問 | 恋愛の究極の選択100問：カップルで答えをくらべよう |
| ネバーハブアイエバー (`jeuJamais`) | ネバーハブアイエバーのお題100｜カップル版で遊べる無料ゲーム | カップルで遊ぶネバーハブアイエバー：「したことない」お題100問 |
| お題トーク (`jeuPhrases`) | カップルのお題質問20｜穴埋めで答える会話ゲーム | カップルのお題トーク：20の穴埋め質問に、ふたりで答えよう |
| YES/NOゲーム (`jeuOuiNon`) | YES/NOゲームのお題120｜カップル版、みんなの答えもわかる | カップルで遊ぶYES/NOゲーム：120のお題に、ふたりで答えよう |
| 恋愛アリナシ質問 (`jeuDilemmes`) | 恋愛アリナシ質問100選｜ふたりで答えてみんなと比べる | 恋愛のアリナシ質問100問：ふたりで決めて、みんなの答えも見てみよう |
| 賛成反対ゲーム (`pourContre`) | 賛成反対ゲームのお題60｜カップルで決めて、みんなの答えと比べる | カップルで遊ぶ賛成反対ゲーム：60のお題に、ふたりで答えを出そう |

- **Les jeux de vote** (YES/NO, アリナシ, 賛成反対) : les votes de toutes les
  langues partagent le numéro de la question, et la page montre le compte de
  toutes les langues. Une question japonaise garde donc le sens exact de la
  question française qui porte le même numéro ; seuls les montants changent
  de monnaie et de mesure (10 millions d'euros → 10億円, 5 000 € par mois →
  毎月80万円, mille euros → 15万円), et Noël en famille devient 年末年始.
- **Ce que les pages françaises disaient à tort, et que le japonais ne dit
  pas** : le YES/NO « sans question coquine » (quelques situations parlent de
  la nuit), les dilemmes « sans publicité » ; les FAQ parlent de la
  リモートモード là où le jeu l'a (`distance: true`).
- **Le 究極の選択** : les libellés de l'écran de départ et des résultats sont
  dans le gabarit (`uiLabels.ja` de quiz-tu-preferes.ejs), avec le compteur
  「3問目／全15問」 et 「15問中13問で同じ答え」 (`compteur`, `scoreSub`).
- **Le moteur** (pour toutes les langues) : les deux-points que le moteur
  ajoute après un libellé passent par `deuxPoints()` (「：」 en japonais), et
  l'espace entre un nombre et son mot, ou une amorce et sa question, par
  `espMots()`.
- **La LINEゲーム** (`jeuxParMessage`) passe à la fin du lot 6 : elle pioche
  dans les banques des lots 6b et 6c, et son bouton LINE demande d'abord de
  lire le format de partage de LINE à sa source.

## Lot 5c (9 décembre 2026) : les questions pour couple

La page 「カップルの質問」 (`questionsCouple`, `/ja/couple-shitsumon/`) : le
tirage au sort, les 120 questions en cinq thèmes, les dix situations et leurs
exemples, les dix jeux à questions, les conseils et la FAQ
(`ja/quiz-questions-couple.json`), et sa carte.

| Page | Title | H1 |
|---|---|---|
| カップルの質問 (`questionsCouple`) | カップルの質問120選｜恋人に聞きたいことをテーマ別に | カップルで聞き合う質問120：恋人のことをもっと知るために |

- **Les mots** : 「カップル 質問」 en tête du title, avec le nombre de la page
  (la carte disait « 100選 » pour 120 questions) ; 「恋人に聞きたい」 dans le
  title et la description ; 「カップル 100の質問」, un genre à part entière au
  Japon, dans l'introduction de la liste (「ここから好きな100問を選んでください」).
  Les pages qui sortent sur 「カップル 質問」 (smartlog.jp : 150 questions, et
  240 pour un « jeu de questions », rangées par scène) sont des listes par
  thèmes ; la nôtre en a cinq, écrites dans la page.
- **Le registre** : les 120 questions et les exemples sont dits par l'un à
  l'autre, en langue parlée (「〜は？」), comme les autres banques que les
  partenaires se posent ; le texte de la page reste poli.
- **Ce que la page ne dit pas** : chaque situation renvoyait à une liste du
  blog (lot 10) ; en japonais, elle donne ses trois exemples sans annoncer de
  liste, et `textes` garde les onze liens d'articles en « à faire ». Les 36
  questions d'Arthur Aron : l'étude de 1997 (*Personality and Social
  Psychology Bulletin*), trois séries de douze questions ; ni les quatre
  minutes de regard ni la durée de la version française, qu'on n'a pas pu
  vérifier dans l'étude.
- **Les liens** : 「どこに住むか」 (住む場所診断), 「ふたりで過ごしたこの1年をふり
  返る」 (1年のふり返り), 「なかなか会えないふたり」 (遠距離恋愛診断), 「会話がまた
  動き出します」 (LINEゲーム).
- **Le gabarit** : le titre en gras d'un conseil se colle à son texte sans
  espace en japonais (`esp`).

## Lot 5b (9 décembre 2026) : pour s'amuser

Cinq pages : les banques de `gd.json` (244 お題 du 指差しゲーム, 150 questions
drôles, 80 questions gênantes et les quinze questions du test, 60 questions
d'adulte, 30 situations de l'île), les textes des moteurs, les pages, leurs
cartes et les textes alternatifs de leurs images.

| Page | Title | H1 |
|---|---|---|
| 指差しゲーム (`quizMost`) | 指差しゲームのお題244選｜飲み会で盛り上がる無料ゲーム | みんなで遊べる指差しゲーム：お題はスマホが出します |
| おもしろ質問 (`quizMarrant`) | カップルで盛り上がる面白い質問150｜ふたりで遊べる無料ゲーム | 恋人と笑える面白い質問150：出会いの話から「もしも」まで |
| 恥ずかしい質問 (`quizGenant`) | 恋人への恥ずかしい質問80選｜バカップル度診断つき | 恋人に聞きたい恥ずかしい質問と、ふたりのバカップル度診断 |
| 大人の質問 (`quizCoquin`) | 大人の質問【カップル向け】30問でふたりの本音をチェック | カップルで答える大人の質問：ふたりの「好き」を当て合おう |
| テンプテーション・アイランド (`quizTentation`) | テンプテーション・アイランド診断【無料】誘惑に勝てる？ | もしもテンプテーション・アイランドに参加したら？12日間の誘惑診断 |

- **Un mot-clé par page** : le « qui est le plus » se joue entre amis, c'est
  le 指差しゲーム des soirées (« せーの » et tout le monde pointe), et son title
  vise 飲み会 pour laisser 「カップル 指差しゲーム」 au jeu « qui pourrait »
  (lot 6) ; les questions drôles prennent 「面白い質問」, et 「カップル 質問」
  reste à la page des questions (lot 5c) ; le test du couple gênant devient
  la バカップル度診断, à côté des 「恥ずかしい質問」 de son jeu.
- **Les registres** : questions des banques en langue parlée entre
  partenaires, avec 「私」 pour celui qui lit et 「あなた」 seulement quand il le
  faut ; les phrases du résultat du 指差しゲーム disent qu'on « a été montré du
  doigt » (`voteInstruction`, `clearlyTheStar`, `standsOut`). Les questions
  d'adulte sont suggestives, jamais crues, comme en français.
- **Le 大人の質問** : sa banque est sous `coquinQ`, le nom que les autres
  langues donnent à la partie (`coquin` en français, l'alias du moteur).
- **La テンプテーション・アイランド** : aucune version japonaise ; la page dit ce
  qu'est l'émission, d'après l'article de Wikipédia en anglais lu ce jour-là
  (Fox, 10 janvier 2001 ; quatre couples non mariés séparés deux semaines,
  avec des célibataires de l'autre sexe chargés de les séduire ; une douzaine
  par groupe la première saison ; nouvelle série sur USA Network en 2019,
  passée sur Netflix en 2024 ; TF1 en 2002, Canale 5 en 2005, RTL en 2019,
  JioCinema en 2023) et ne dit rien de l'endroit où la regarder au Japon :
  la question « où regarder » de la FAQ devient « d'autres pays la font-ils ? ».
  L'alliance ou le bracelet de couple sont la 「ペアリング」, le feu de camp la
  「たき火」, les tentateurs les 「誘惑役」.
- **Le moteur de l'île** (pour toutes les langues) : les douze situations
  tirées au sort gardent l'ordre de la banque, qui suit le séjour, si bien
  que « Jour 1 » ou « Dernier feu de camp » ne tombent plus au milieu ;
  le jour se dit 「3日目（全12日）」 et 「3日目」 au feu de camp (`jourSur`,
  `jourN`), le prénom tapé prend 「さん」 et le mot générique 「恋人」 non
  (`suffixeNom`), et le score s'écrit 「誘惑ポイント：9/36」 (`deuxPoints()`).
  Les situations japonaises ne portent aucun numéro de jour.
- **La carte du jeu de soirée** (lot 6) est traduite dès maintenant : elle
  est dans les « À faire ensuite » du 指差しゲーム.
- **Le découpage des libellés** (`segmentsJa`) : après 「を」 ou 「が」, le
  hiragana qui suit commence un mot (« クイズを | はじめる », qui se coupait en
  « クイズをは | じめる » sur le bouton des cartes) ; un kanji seul devant un mot
  en katakana en fait partie (« 元カノ », « 初デート », « 罰ゲーム »). Sur les 208
  libellés courts du japonais, seuls ces cinq changent.
- **À reprendre au lot 6** : 「罰ゲームルーレット」 n'a plus de coupure
  possible ; sur une carte étroite, il se coupe où il peut (réglé : voir les
  lots 6c et 6d).
- **À reprendre au prochain changement de styles.css** : le fil d'Ariane
  (`.breadcrumb-current`) montre le title entier dans une vingtaine de
  gabarits et le coupe au milieu d'un mot (「テー / マ別に」) ;
  `word-break: auto-phrase`, comme pour les titres, le rattrapera (fait aux
  lots 6c et 6d).

## Lot 5a, troisième partie (9 décembre 2026) : le 中高生カップルクイズ

Le quiz des collégiens et lycéens (`quizAdo`, `/ja/chugakusei-couple-shindan/`),
qui a son propre moteur (`quiz-ado-multiplayer.js`, un seul téléphone ou deux
téléphones par un code) : les quatre-vingts questions et leurs réponses, les
verdicts, les textes de la page (`ja/quiz-ado.json`), sa carte et le texte
alternatif de son image (ミサンガ, le mot japonais des bracelets d'amitié).

| Page | Title | H1 |
|---|---|---|
| 中高生カップルクイズ (`quizAdo`) | 中学生カップル診断【無料】ふたりで答える20問の相性チェック | 中学生・高校生のためのカップル診断。ふたりの答えはいくつ同じ？ |

- **Les mots** : 「中学生 カップル 診断」 dans le title et le H1, 「高校生」 dans
  le H1, la description et les intertitres (「中学生・高校生のカップル診断」,
  「中高生の恋は長続きする？」).
- **Le collège et le lycée japonais** : le bac et le lycée français deviennent
  「同じ高校や大学」, 「進学」, 「別々の学校」, 「クラス替え」 ; le voyage d'été à
  deux, impensable pour des collégiens japonais, devient 「ふたりで夏祭りに行こう」 ;
  la réussite scolaire, 「勉強や部活」 ; « je t'aime », 「好き」 (「愛してる」
  est trop lourd à cet âge) ; les messages, 「LINEや電話」 ; les « inside
  jokes », 「ふたりにしか通じないネタや、ふたりだけの呼び方」 ; « je joue un
  rôle », 「キャラを作ってしまう」 ; les mille euros du dernier bloc, 「1万円」.
- **Les registres** : questions en forme polie avec 「{{name}}さん」, réponses
  courtes sans point final, comme les autres tests ; les exemples de
  questions à se poser (bloc `seo.plus`) restent dans la langue que deux
  collégiens s'écrivent sur LINE (「最近、何の曲をずっと聴いてる？」).
- **Le moteur** : il a reçu son dictionnaire japonais (`UI.ja`), et ce qu'il
  assemble passe par `espMots()` et `deuxPoints()` (copies de celles du moteur
  commun, que la page ne charge pas) : 「プレイヤー1」, 「質問3/20」,
  「12/20問が同じ答え」, 「{{name}}さんの番です」. Le tableau des réponses dit
  « même réponse » par 〇 et « réponse différente » par × en japonais
  (`signePareil`, `signeDifferent`, la coche et la croix ailleurs).
- **Le gabarit** : le libellé des encadrés (「知っておきたいこと：」) se colle à
  son texte sans espace en japonais (`esp`).
- **Les liens** : 「健全な関係」 (健全な恋愛診断), 「離れたまま付き合い続けること」
  (遠距離恋愛診断), 「不健全な関係」 (付き合ってていいのか診断), et, à la place de
  l'article du blog sur les phases de la rupture (lot 10), 「立ち直るまでの時間」
  (元彼を忘れる期間診断) ; `textes` garde le lien de l'article en « à faire ».
- **Ce que la page ne dit plus** : la FAQ française parle de sessions qui
  expirent au bout de 30 minutes, ce que faisait l'ancienne version du jeu ;
  la japonaise dit ce qui est vrai aujourd'hui (rien n'est gardé, les réponses
  passent d'un téléphone à l'autre) et décrit les deux façons de jouer.
  « Une des premières causes de rupture » (la jalousie), sans source, devient
  une cause fréquente de rupture.
- **Les débuts de paragraphe** que `tics-redaction` lisait comme des annonces
  (「よく聞かれる質問のひとつです。」, 「はっきり言います。」, 「これは悪い疑問では
  ありません。」, 「これは判定ではありません。」) entrent dans le sujet ; une
  réponse qui portait un 。 au milieu (q14d) devient 「ふたりで話し合ったから、
  きっと続く」 ; deux phrases qui redisaient la précédente sont parties, et
  quatre paragraphes de la même longueur n'en ont plus.
- **À reprendre au prochain changement de styles.css** : la description d'un
  mode (`.choix-mode-desc`) peut finir sur un seul caractère (「遊べま / す」) ;
  `text-wrap: pretty`, déjà posé sur les `p` et les `li` japonais, la
  rattrapera. Pas fait ici : toucher la feuille demande de refaire les
  127 feuilles critiques (fait aux lots 6c et 6d).

## Lot 5a, deuxième partie (8 décembre 2026) : la マルバツクイズ

Le vrai ou faux (`quizVraiFaux`, `/ja/marubatsu-quiz/`) : les cent
affirmations avec leur réponse et leur explication (`vraifaux` de `gd.json`),
les libellés du moteur (`truefalse` de `quizGames.json`), la page
(`ja/quiz-vrai-faux.json`), sa carte (`quizzes.json`) et le texte alternatif
de son image de tête. Le quiz des collégiens (`quizAdo`) suit dans une
troisième partie.

| Page | Title | H1 |
|---|---|---|
| マルバツクイズ (`quizVraiFaux`) | 恋愛マルバツクイズ【無料】心理学と雑学の〇×100問 | 恋愛マルバツクイズ100問、ふたりで何問正解できる？ |

- **Les mots** : 「マルバツクイズ 恋愛」 dans le title, le H1 et la
  description ; 「〇×クイズ」 dans un H2 et dans le title.
- **Les faits du Japon** : les affirmations françaises sur la France (Insee,
  Ifop, Code civil français) deviennent des affirmations sur le Japon, lues à
  la source : le 人口動態統計 du ministère de la Santé (489 158 mariages et
  179 073 divorces en 2025, âge moyen au premier mariage et par préfecture,
  part des remariages, durée de vie commune des divorcés, le record de 1972 et
  ses 1 099 984 mariages), le recensement de 2020 (38,1 % de ménages d'une
  personne), la part des personnes jamais mariées à 50 ans (28,3 % des hommes
  et 17,8 % des femmes en 2020), le Code civil (articles 4, 731, 734, 739 et
  750), le 「ゼクシィ結婚トレンド調査2024」 (343,9万円), la Saint-Valentin et le
  White Day, le 「いい夫婦の日」 du 22 novembre, le voyage de 坂本龍馬 et お龍.
  Cinq réponses changent avec leur affirmation (q43, q56, q83, q95, q96,
  dans `ecarts.txt`).
- **Un chiffre lu à la source** : l'étude d'imagerie de Fisher (Acevedo et
  al., 2012, lue dans Europe PMC) portait sur 17 personnes mariées depuis
  21 ans en moyenne ; la question 5 et la page le disent, là où le français
  écrit « plus de 20 ans ».
- **〇 et ×** : au Japon, on corrige par 〇 et ×, et la coche marque souvent
  une faute. Les boutons prennent 〇 et × (`truefalse.iconeVrai` et
  `iconeFaux`, des clés du seul japonais, lues par `iconeVraiFaux()` dans le
  socle du moteur), la bulle 「正解！」 un rond, et le récapitulatif ⭕ et ❌.
  Les autres langues gardent ✓, ✗ et ✅.
- **Le gabarit** : le H1 colle le titre et sa partie surlignée sans espace en
  japonais (`esp`), et les réponses des données structurées viennent des
  libellés du moteur (`truefalse.true` et `false`) au lieu de « Vrai » et
  « Faux » écrits en dur (même sortie dans les six autres langues). Le score
  en cours passe par `deuxPoints()` : 「スコア：1/1」 en japonais, et le
  français y gagne son espace insécable (« Score : »).
- **Trois explications** commençaient par 「まちがい。」 puis disaient
  「そうです」 (le « Faux, en moyenne » français pris à l'envers) : q7, q12 et
  q35 sont réécrites. La question 7 perd 「ふたりとも」 (`tics-redaction`).
- **Les liens** : les cibles du français, sur des mots japonais :
  「健全な関係」 (健全な恋愛診断), 「大事な価値観」 (恋愛相性診断),
  「恋人の浮気」 (浮気診断). Le gras, absent du français, marque ce qu'un
  lecteur pressé doit retenir (une ou deux fois par paragraphe).

## Lot 5a, première partie (8 décembre 2026) : se connaître à deux

Quatre quiz de la section « se connaître à deux », avec leurs textes de moteur
(`gd.json` : `knowledge`, `amoureux`, `typeCouple`, `rencontre`), leurs cartes
(`quizzes.json`) et le texte alternatif de leur image de tête. Le vrai-faux
(`quizVraiFaux`, dont les faits français deviennent des faits japonais lus à
la source) et le quiz des collégiens (`quizAdo`, son propre moteur) suivent
dans la seconde partie.

| Page | Title | H1 |
|---|---|---|
| どれだけ知ってるクイズ (`quizKnowledge`) | 私のことどれだけ知ってるクイズ｜恋人と遊べる問題100 | 恋人のこと、どれだけ知ってる？ふたりで答え合わせするカップルクイズ20問 |
| 恋愛クイズ (`quizAmoureux`) | 恋愛クイズ【カップル向け20問】ふたりの答えは同じ？ | ふたりの答えは同じ？カップルで遊ぶ恋愛クイズ20問 |
| カップルタイプ診断 (`quizTypeCouple`) | カップルタイプ診断【15問】ふたりは密着・友達・自立・計画のどれ？ | ふたりはどんなカップル？15の場面で答えるカップルタイプ診断 |
| 初デートの質問 (`quizRencontre`) | 初デートの質問60選｜会話が自然に深まる3つのレベル | 初デートで聞きたい質問。会話が深まる3つのレベルのゲーム |

- **Les mots** : 「私のことどれだけ知ってるクイズ」 (la requête japonaise de ce
  jeu, avec 「恋人 クイズ」 et 「カップル クイズ問題」), 「恋愛クイズ」,
  「カップルタイプ診断」 et 「初デート 質問」. Les exemples de la page
  どれだけ知ってる sont des questions de la banque à la forme 「私の〜は？」,
  celle que les gens tapent, dix par catégorie au lieu de sept.
- **La banque de 100 questions** de どれだけ知ってる est montée sur la structure
  française (`q1` à `q100`, et les réponses `q1a` à `q30d` que lisent les
  données structurées ; l'anglais et l'espagnol ont une autre structure),
  avec des réponses du Japon : ラーメン, お寿司, 焼肉, カレー ; せんべい ;
  J-POP et アニソン ; 「1億円もらったら」 ; 「コーヒー派？お茶派？」.
- **Le type de couple** : les lettres de chaque question renvoient à un axe
  dans le code (`TYPOLOGIES`), les réponses sont donc traduites lettre par
  lettre ; quatre types (密着, 友達, 自立, 計画) et la カメレオン.
- **Les phrases du moteur à deux prénoms** passent par des formes entières,
  dans l'ordre japonais : `coquin.guessForNoms`, `coquin.passPhoneNoms`,
  `coquin.verdictDevineNom` et `coquin.resultsOfNoms` (en plus de
  `result.knows*Noms` du lot 2) ; les deux-points du score en cours sont en
  pleine chasse (`deuxPoints()`), 「10/10問正解」 et 「8/15問的中」 n'ont pas
  d'espace (`espMots()`), et la durée du quiz coquin s'écrit 「5分」
  (`minutesTexte`). La partie `coquin` de `quizGames.json` (les 45 libellés
  que partage le quiz coquin du lot 5b) est faite dès ce lot, parce que
  どれだけ知ってる lit deux de ses libellés et que le contrôle `textes` veut une
  partie entière.
- **Un bug corrigé le même jour** : `avecNoms` (lot 2) prenait pour un texte la
  clé que `tg()` rend quand une langue n'a pas la forme demandée. De la fusion
  du lot 2 à ce correctif, le résultat de « qui connaît le mieux l'autre »
  affichait « result.knowsMuchBetterNoms » (ou `Slightly`, `Little`) dans les
  six autres langues dès qu'un joueur gagnait. `tgSi()` rend vide un texte
  absent ; une forme facultative s'y lit toujours. Les six autres langues ont
  reçu la même forme entière, dans leur ordre des mots : la phrase assemblée
  disait « Alpha knows much better Beta! » ou « Alpha kennt viel besser
  Beta! », elle dit « Alpha knows Beta far better than the other way around! »
  et « Alpha kennt Beta viel besser als umgekehrt! ».
- **Les liens** : 初デートの質問 garde la cible française du passage sur l'ex
  (「元恋人の話をする」 vers 元彼の未練診断) ; どれだけ知ってる mène à la
  création de quiz (「質問を自分で書いて」) et au compteur (「付き合って1年の
  記念日」) ; 恋愛クイズ au 以心伝心ゲーム (「ふたりの共通点を探す」, dans une
  phrase qui existe dans toutes les langues) et au 動物カップル診断 ; カップル
  タイプ診断 à la カップル診断 et au 情で付き合ってる診断. Les liens vers les
  articles du blog restent en texte simple jusqu'au lot 10.
- **Les titres** : quatre questions du jeu du premier rendez-vous, que la page
  montre aussi en H3, perdent 本当に et 実は (「初対面でよく誤解されるところは？」,
  「心からうれしいほめ言葉と、何も感じないほめ言葉は？」, 「予定がまったくない日は、
  何をして過ごす？」, 「どんなことがあれば、相手といて心から安心できる？」), et
  la réponse 「唯一無二」 du quiz amoureux devient 「特別」 (`tics-redaction`).
- **Les cartes du catalogue** de 一問一答ゲーム (`jeuQuestionsRapides`), 恋愛
  アリナシ質問 (`jeuDilemmes`) et カップルの質問 (`questionsCouple`) sont
  écrites dès ce lot, parce que ces quiz les proposent sous leur résultat ;
  leurs pages viennent aux lots 5c et 6.
- `TikTok` et `YouTube` sont gardés tels quels (`identiques.txt`). Le seul
  texte latin de 初デートの質問 est le titre de l'étude d'Aron (1997) et le nom
  de sa revue, cités tels quels.

## Lot 4c (8 décembre 2026) : l'ex

Les six tests de la section « votre ex » des tests célibataires, avec leurs
textes de moteur (`gd.json` : `exH`, `exF`, `ex`, `encoreEx`, `oublierEx`,
`exRevenir`, `remettreEx`, `pourquoiQuitte` ; `quizGames.json` : `ex-revenir`,
`remettre-ex`), leurs cartes (`quizzes.json`) et le texte alternatif de leur
image de tête. Le septième test sur l'ex, 元カノの未練診断 (`testOublieSonEx`),
est un test de couple, fait au lot 3c.

| Page | Title | H1 |
|---|---|---|
| 元彼の未練診断 (`testEx`) | 元彼の未練診断【15問】元恋人はまだあなたを想ってる？ | 元彼・元カノに未練はある？相手の行動でわかる診断 |
| 元彼がまだ好き？診断 (`testEncoreAmoureuxEx`) | 元彼がまだ好きかわからない診断【20問】好きなのか寂しいだけか | 元彼を吹っ切れた？まだ好きなのか、寂しいだけなのかがわかる診断 |
| 元彼を忘れる期間診断 (`testOublierEx`) | 元彼を忘れる期間はどれくらい？20問で立ち直るまでを予測 | 失恋から立ち直る期間は？元恋人を忘れるまでの月数がわかる診断 |
| 復縁診断 (`testExRevenir`) | 復縁診断【無料】元彼・元カノが戻ってくる可能性を20問でチェック | 元彼・元カノと復縁できる？占いではなく、20問で可能性がわかる診断 |
| 復縁すべきか診断 (`testRemettreEx`) | 復縁すべきか診断【20問】元彼・元カノとやり直していい？ | 元彼・元カノと復縁すべきか？やり直す前に確かめる20問の診断 |
| 振られた理由診断 (`testPourquoiQuitte`) | 振られた理由診断【20問】なぜ振られたのかわからない人へ | なぜ振られたの？別れまでの数か月から、振られた理由を探す診断 |

- **Le 復縁診断, la grosse requête de la série** : le H1 dit 「占いではなく」,
  pour se distinguer des pages de voyance (占い) qui promettent de lire le cœur
  de l'ex : le test estime des chances à partir de ce qui s'est passé, ce que
  la page dit dès le haut et dans son avertissement. Le 「冷却期間」 (laisser passer du temps sans contact), le mot
  que tout le monde tape avec 復縁, est le titre d'un conseil de cette page, et
  seulement une réponse de FAQ ailleurs.
- **Les quatre pages qui parlent de revenir ou d'oublier ont chacune leur
  mot** : 「元彼 未練」 (ce que l'ex ressent encore), 「元彼 まだ好き」 et
  「吹っ切れた」 (ce que la personne ressent), 「忘れる 期間」 et 「失恋 立ち直る」
  (combien de temps), 「復縁」 (les chances) et 「復縁すべきか」 (la décision).
  Le 振られた理由診断 vise 「振られた理由」 et 「理由がわからない」.
- **Les faits** sont ceux du français, vérifiés quand il a été écrit (Fisher
  2010, Chong et Fraley 2025, Halpern-Meekin 2013, Dailey 2011, Vennum 2014,
  Sprecher et Felmlee 1992, Joel 2018, Hill, Rubin et Peplau 1976,
  Langeslag et Sanchez 2018) ; les « 11 semaines » restent présentées pour ce
  qu'elles sont, une fenêtre d'étude. La page du temps pour oublier donne
  よりそいホットライン (0120-279-338, 24 heures, gratuit), relu sur la page du
  ministère de la Santé ; les verdicts graves du 復縁すべきか診断 donnent
  DV相談＋ (0120-279-889), DV相談ナビ (#8008), le 110 et, pour un ex qui
  menace de se faire du mal, le 119.
- **Les mots du Japon** : 「束縛」 pour le besoin d'air, 「重い」 pour qui
  étouffe l'autre, 「気持ちが冷めた」 et 「好きかどうか、わからなくなった」 pour
  la flamme éteinte, 「あなたは悪くない、自分の問題なんだ」 pour « ce n'est pas
  toi, c'est moi », le 就活 et le 受験 parmi les mauvais moments, le mariage
  plutôt que le bébé dans les projets, 「元彼・元カノ」 dans les titres et
  「元恋人」 dans le texte. Le week-end chez les beaux-parents devient 「家族ぐるみ
  の付き合い」.
- **Les liens** se renvoient d'un test à l'autre sur les mots qui disent leur
  sujet (「元恋人が戻ってくる」, 「相手が戻ってきそうな気配がある」, 「その人と
  やり直したい気持ち」, 「恋人がいない寂しさ」, 「別れの理由」, 「失恋から早く
  立ち直る」...), et vers レッドフラッグ診断 (「いちばん深刻なレッドフラッグ」),
  好き度診断 (「片方がもう片方よりずっと関係に力を注いでいた」), 愛着スタイル診断,
  曖昧な関係診断, 脈あり診断, 別れるべきか診断 et 次の恋の準備診断. Les liens
  vers les articles du blog (la dépendance affective après une rupture, mon ex
  était-il le bon, se remettre ensemble après plusieurs ruptures, quitter
  quelqu'un pour quelqu'un d'autre) restent en texte simple jusqu'au lot 10.
- Un tic (「あなたたちふたり」) et deux mots creux (「圧倒的に」) sont partis
  (`tics-redaction`).

## Lot 4b (8 décembre 2026) : crush et sentiments

Les six tests de la section « crush et sentiments » des tests célibataires,
avec leurs textes de moteur (`gd.json` : `suisjeamoureux`, `crushH`,
`crushF`, `crush`, `situationship`, `secretH`, `secretF`, `secret`,
`amourAmitie`, `amourAmiH`, `amourAmiF`, `amourAmi` ; `quizGames.json` :
`secret`, `situationship`, `amour-ami`), leurs cartes (`quizzes.json`) et le
texte alternatif de leur image de tête.

| Page | Title | H1 |
|---|---|---|
| 好きかわからない診断 (`testSuisJeAmoureux`) | 好きかわからない診断【20問】これって恋？気持ちを確かめる | これって恋？好きかわからない気持ちを確かめる診断 |
| 恋か憧れか診断 (`testCrush`) | 恋か憧れか診断【35問】好きな人への気持ちは本物？ | その気持ちは恋か憧れか、35問でわかる診断 |
| 曖昧な関係診断 (`testSituationship`) | 曖昧な関係診断【15問】付き合ってる？それとも友達以上恋人未満？ | 付き合ってるの？曖昧な関係かどうかがわかる診断 |
| 脈あり診断 (`testSecret`) | 脈あり診断【10問】あの人はあなたが好き？両思いチェック | あの人は脈あり？好きバレしているサインがわかる診断 |
| 恋愛感情か友情か診断 (`testAmourAmitie`) | 恋愛感情か友情か診断【20問】この気持ちは恋？友情？ | 恋愛感情か友情かわからない。そんな気持ちを整理する20問の診断 |
| 親友を好きになった？ (`testAmourAmi`) | 親友を好きになったかも？15問の診断で友達への気持ちを確かめる | 親友を好きになったかも。友達への「好き」が恋か確かめる診断 |

- **Le 脈あり診断, la grosse requête de la série** : les pages qui sortent sur
  「脈あり診断」 (zexy、smartlog、oggi、マイナビ) sont des listes de 「脈ありサイン」
  rangées par situation (行動、会話、LINE、職場), avec les signes qu'on prend à
  tort pour un 「脈なし」 et une façon de vérifier, et les quiz (k-calc) en 8 à
  10 questions finissent sur quatre types, du 「友達認定」 au 「本命」. La page
  garde le plan du français, qui couvre déjà tout cela, et le dit avec les mots
  qu'on tape : les six signes deviennent 「好きバレしやすい6つの脈ありサイン」,
  la question des garçons et des filles 「男性と女性で、脈ありサインは違う？」
  (avec le 職場, où l'on cache davantage), la fin 「両思いだったら？」, et les
  questions parlent de LINE, de 既読スルー et de ボディタッチ. La bise et
  l'accolade des questions françaises deviennent une simple あいさつ.
- **Le 曖昧な関係診断** dit que シチュエーションシップ se dit aussi 「友達以上
  恋人未満」, que le couple japonais commence d'ordinaire par un 告白 (c'est le
  「付き合おう」 qui manque), et que la dernière marche est d'être 「キープ」
  (« vous méritez quelqu'un qui vous choisit, pas qui vous garde en réserve »).
  Le fait du mot de l'année 2023 d'Oxford (finaliste, « rizz » l'a emporté)
  est celui du français.
- **Le 親友を好きになった？** est écrit au registre poli comme le reste du
  site, quand le français tutoie ; 「幼なじみ」 entre dans la description et le
  texte pour la requête 「幼馴染 好き 診断」 ; « faire l'amour » devient
  「キスより先のこと」. « Ceux qui franchissent le pas disent tous... » devient
  ce qu'on entend souvent de ceux qui l'ont fait, sans prétendre à un chiffre.
- **Pas de « ふたりとも »** (le contrôle des tics) : 「お互いに」.
- **Les liens** se renvoient d'un test à l'autre sur les mots qui disent leur
  sujet (「もう友情ではない」, 「本当にただの友達」, 「脈ありのサイン」,
  「ふたりがどういう関係なのか」, 「知り合ったばかりの人へのときめき」,
  「友情と恋が共有しているもの」, 「友達を好きになって何も言えずにいる」...),
  et vers 愛されてる診断 (「気持ちが冷めてきた人」) et 恋愛できない診断
  (「恋愛がなかなか始まらない」). Deux liens posés dans la dernière section du
  脈あり診断 ont été retirés (`liens-contenu`, « BAS ») ; celui du 親友 est
  remonté dans l'encadré de la section 5, sur une phrase qui dit déjà le sujet.
  Les liens vers les articles du blog (la peur de l'engagement, l'attachement
  évitant, la dépendance affective en amitié, les questions à poser à son
  crush) restent en texte simple jusqu'au lot 10.
- **La carte du 花占い** (`jeuMarguerite` dans `quizzes.json`) est posée
  d'avance, parce qu'elle apparaît sous le 脈あり診断 ; sa page vient au lot 6.
- La description du 恋愛感情か友情か診断 dit 「診断」 (contrôle `seo`), et deux
  phrases d'annonce (「大事なことをひとつ。」, 「最後にひとつ、大事なこと。」)
  sont parties.

## Lot 4a (8 décembre 2026) : trouver l'amour

Les cinq tests de la section « trouver l'amour » des tests célibataires, avec
leurs textes de moteur (`gd.json` : `trouverAmour`, `celib`, `dureeCelib`,
`balance`, `pretRelation` ; `quizGames.json` : `trouver-amour`,
`pret-nouvelle-relation`), leurs cartes (`quizzes.json`) et le texte
alternatif de leur image de tête.

| Page | Title | H1 |
|---|---|---|
| 恋愛できない診断 (`testTrouverAmour`) | 恋愛できない診断【無料】15問で恋愛できない理由がわかる | 恋愛できない理由を、15の質問で見つける診断 |
| 恋人ができない理由診断 (`testCelibataire`) | 恋人ができない理由診断【20問】彼氏・彼女ができない原因は？ | 恋人ができない理由はひとつじゃない。20問で原因を探る診断 |
| 恋人いつできる診断 (`testDureeCelibat`) | 恋人いつできる診断【20問】あと何か月か計算する無料テスト | 彼氏・彼女はいつできる？あと何か月かを20問で計算する診断 |
| 恋愛に向いてない診断 (`testCoupleOuCelibat`) | 恋愛に向いてない診断【20問】ひとりとふたり、どっちが合う？ | 恋愛に向いてない？ひとりとふたり、合う暮らし方を20問で測る診断 |
| 次の恋診断 (`testPretRelation`) | 次の恋診断【20問】新しい恋の準備はできてる？ | 新しい恋をする準備はできている？20問でわかる次の恋診断 |

- **Adaptés au Japon, pas traduits** : 合コン et 街コン à la place des soirées
  et des bars, 社会人サークル et 習いごと, la LINE des amis qu'on ne voit plus,
  le 「いいね」 des applications japonaises, 年収 dans la liste des critères,
  縁があれば, 予防線を張る, 駆け引き, 自然消滅, 「恋人いない歴＝年齢」 dans la
  FAQ, おひとりさま pour la vie seul(e), 穴埋めの恋 pour la relation pansement,
  吹っ切れた, 未練 et 復縁 pour l'ex. Parler à un inconnu dans une file
  d'attente ne se fait guère au Japon : l'exemple devient le voisin d'un cours
  ou une phrase à un commerçant.
- **Le temps dans le test de la durée** : 「約7か月」, 「1年と3か月」 (la clé
  `et` vaut 「と」 : vide, le moteur écrirait « + »), la fourchette 「たいていは
  11か月〜3年のあいだ」 et la date par `Intl.DateTimeFormat` en japonais,
  「2028年10月ごろ」. La page dit que ce n'est pas de la divination (占い), ce
  que cherchent beaucoup de requêtes 「彼氏 いつできる」.
- **L'enquête Épic de l'Ined n'est pas reprise** : le français s'appuie sur
  elle pour dire où se forment les couples en France. Le pendant japonais,
  la question 「夫婦が知り合ったきっかけ」 du 出生動向基本調査, n'a pas pu être
  lu à sa source (ipss.go.jp refuse les lectures automatiques, et l'article
  de Jiji qui le citait répondait 404). La page garde l'effet de simple
  exposition de Zajonc (1968, 「単純接触効果（ザイアンス効果）」, très connu au
  Japon) et l'étude de Festinger (1950), et ne dit plus que « la grande
  majorité des couples se sont rencontrés dans la vraie vie ».
- **Les liens** : chaque page renvoie aux autres tests de la série sur les
  mots qui disent leur sujet (「しばらく恋人がいない」, 「恋人のいない期間が長く
  続く」, 「新しい人とすれ違うことがほとんどありません」, 「ふたりでいる毎日が、
  そもそも自分に向いていない」...), au test de l'attachement, au 脈あり診断,
  au test de dépendance, au test d'emménagement (「ひとつ屋根の下」) et aux
  tests de l'ex. Les liens vers des articles du blog (la peur de
  l'engagement) restent en texte simple jusqu'au lot 10.
- **La carte du test de l'ex** (`testEx` dans `quizzes.json` : 元彼の未練診断)
  est posée d'avance, parce qu'elle apparaît sous le 次の恋診断 ; sa page vient
  au lot 4c.
- Le titre H2 du 恋愛できない診断 qui disait 「本当に起きていること」 dit
  「実際に起きていること」 (mot interdit dans les titres).

## Lot 3e, troisième partie (8 décembre 2026) : la ピュア度診断

La page (`ja/test-purete.json`) et sa banque de questions (`ja/purete.json`,
copiée par la construction en `/js/data/purete-ja.json`) : 50 questions en
solo, 50 en couple, onze catégories, quatorze paliers. Title (déjà posé au
lot 1) 「ピュア度診断【50問】ひとりでもカップルでもできる無料テスト」, H1
「ピュア度診断 ひとりでもカップルでも」.

- **La banque est écrite par `scratchpad/ja/lot3g/purete_ja.py`** de la
  session, montée sur le français : seuls les textes changent (questions,
  réponses, noms des catégories, titres et textes des paliers), les
  identifiants, catégories, drapeaux `ado`, points et bornes sont ceux du
  français, et le script refuse un nombre de réponses différent. Questions en
  forme polie, réponses courtes en forme simple, chiffres arabes (「1回」
  「2回」).
- **Adaptées au Japon**, pas traduites : 経験人数 pour le « bodycount »,
  セフレ, 3P, スワッピング, la ハプニングバー à la place du club libertin,
  マッチングアプリ, 心の浮気 pour la relation trop proche sans rien de
  physique, 裏アカ et 見る専 pour le compte secret, la トーク履歴 effacée,
  グループLINE pour le message envoyé au mauvais groupe, 宅飲み pour la soirée
  chez quelqu'un, オール pour la nuit blanche, 飲み会のノリ et 罰ゲーム pour le
  défi de soirée, ドタキャン, 口裏を合わせる, よりを戻す, 距離を置く, le
  駄菓子 volé enfant, le cadeau revendu sur une フリマアプリ, les fêtes passées
  ensemble devenues クリスマスや年末年始, le repas de Noël du palier « sage »
  devenu la お正月, le casino devenu 競馬やパチンコ (pas de casino légal au
  Japon), la カラオケ à côté du cinéma vide. Catégories : エッチ, 浮気, ウソ,
  お酒と夜遊び, 家族, スマホ・SNS, ルール違反, 大胆さ, オープンな関係, ハメ外し,
  秘密.
- **L'âge de la version tout public est 18 ans** en japonais, 16 dans les cinq
  autres langues : 18 ans est l'âge de la majorité au Japon depuis 2022, et
  celui des contenus réservés aux adultes. Seuls les textes changent (le
  moteur ne lit qu'un oui ou un non).
- **« 0人 »** répond à « 経験人数は何人ですか？ » : un « 0 » seul ne se lit pas
  comme une réponse. C'est la cinquième ligne de `docs/langues/ja/ecarts.txt`.
- **Deux phrases du français ne sont pas reprises**, parce que les scores
  enregistrés les contredisent (`purete_scores`, comptes seulement, lus le
  8 décembre 2026 : 7 279 parties en solo, 2 979 en couple) : « La majorité
  des gens se situent entre 25 et 40 % du maximum » (30,6 % des parties en
  solo, 18 % en couple ; médianes 24 % et 16 %) et « C'est le score le plus
  fréquent » sous le palier de 22 à 38 % en couple (24,5 %, quand 49,4 % font
  de 9 à 22 %). La FAQ japonaise renvoie à la jauge du score moyen, en haut de
  la page. Et la deuxième ligne du tableau des points dit 「外でエッチして、
  人に見られた」 pour 26 points : le français écrit « là où on aurait pu vous
  voir », la réponse qui en vaut 19.
- **Le Rice Purity Test**, relu sur en.wikipedia (« Purity test ») : né d'un
  questionnaire du journal étudiant de l'université Rice (le Rice Thresher,
  Houston, 1924), et sa version en 100 questions s'est répandue sur TikTok
  chez les plus jeunes (The Independent, cité par l'article). La page le dit,
  et dit que les deux modes du test font 100 questions à eux deux, pour la
  requête 「ピュア度診断 100」.
- **Les liens** : `{{jeuxCouple}}` sur 「ふたりや仲間で遊べるゲーム」,
  `{{questionsCouple}}` sur 「恋人になかなか聞けないこと」, `{{quizAdo}}` sur
  「中高生カップル」 (le français l'annonçait par « il y a aussi un quiz »),
  `{{testCouple}}` sur 「ふたりの関係がいまうまくいっているか」 dans une phrase
  qui dit qu'un score élevé n'en dit rien, `{{testCompatibilite}}` sur
  「価値観や将来の考え方」.
- **Quatre titres posés d'avance** dans `ja/quizzes.json`, pour les cartes de
  la fin du test : 大人の質問 (quizCoquin), 真実か挑戦か (jeuActionVerite),
  究極の選択 (quizTuPreferes), 罰ゲームルーレット (jeuGages). Leurs pages
  viennent aux lots 5 et 6, qui pourront revoir ces titres.
- **Trois corrections du gabarit et du moteur, pour toutes les langues** :
  l'étiquette « Tu es ici » sortait à moitié de la carte à 0 point et au
  maximum (`placeEtiquette` de purete.js l'aligne sur le curseur aux deux
  bouts de la jauge) ; la classe de la colonne des points du tableau était
  échappée par `<%=` (`class="&#34;pu-tableau-pts&#34;"`), et son style (gras,
  sur une ligne) ne s'appliquait nulle part ; en japonais, la colonne de gauche
  du tableau se coupe entre groupes de mots (la règle `keep-all` des tableaux
  japonais la gardait entière et le tableau débordait), comme le titre du
  tableau et les phrases des cartes (« 20問 » reste entier).

## Les contrôles à la fin du lot 7a (première partie)

`textes`, `seo`, `liens` et `site` (les cinq pages, 360 et 1 280 px, clair et
sombre) sans erreur ; les cinq outils joués dans Chromium à 320, 390 et
1 280 px, clair et sombre, horloge figée au 9 décembre 2026
(`scratchpad/ja/lot7a/{compteur,noces,age}.mjs` et
`scratchpad/ja/lot7b/{calc,astro}.mjs` de la session : 100日記念日 le jour même,
半年記念日, 銀婚式, un mariage à venir, l'écart d'âge et ses faits, さくら et
はると à 79 %, katakana et demi-chasse, kanji et romaji refusés, おりひめ et
ひこぼし, みさき et はると à 64 %, les nombres maîtres, la paire おひつじ座×うお座
dans les deux sens), et les pages françaises rejouées (99 jours ensemble,
Thomas et Elisa à 59 %, Emma et Hugo à 64 %, aucun kana.js) ;
`tics-redaction`, `liens-supports` et `liens-contenu` sur les cinq fichiers ;
les 127 feuilles critiques régénérées (`--fusion`). `code` compte 226
erreurs : les textes alternatifs des pages qui restent, la date de naissance
(lot 7a, seconde partie), le blog, l'évaluation et le thème astral.

## Les contrôles à la fin des lots 6c et 6d

`textes`, `seo` et `liens` sans erreur ; `site --jouer` sur les huit pages ;
la すごろく et le 1年の振り返り relus en capture à 390 px ; la パーティーゲーム
jouée à quatre téléphones dans Chromium (doublure du canal sur
BroadcastChannel : création, arrivées par le lien, couples dans l'ordre
d'arrivée, dix questions dont des manches spéciales, 「まだの人：そうた」, la
prolongation proposée, le podium derrière la porte e-mail, console sans
erreur) ; le bouton LINE essayé sur téléphone (adresse `line.me/R/share`,
message avec l'appel, le lien et l'ancre du jeu, autre question, ancre reçue)
et caché sur ordinateur, et le français qui garde WhatsApp sur téléphone et
sur ordinateur ; `tics-redaction`, `liens-supports` et `liens-contenu` sur
les huit pages (les points d'exclamation de la パーティーゲーム sont ceux de
l'application, 2 dans le texte). `code` ne signale que les textes
alternatifs des pages du lot 7, les catégories et les articles du blog
(lot 10), les aperçus de l'évaluation (lot 8) et l'image de l'e-mail du
究極の選択 (lot 11).

## Les contrôles à la fin des lots 6a et 6b

`textes`, `seo` et `liens` sans erreur ; `site --jouer` sur les onze pages,
les deux modes du 究極の選択 compris, et les écrans de résultat relus en
capture à 390 px (la carte de la calculatrice, en français sous le 花占い,
a reçu son entrée de catalogue) ; le 花占い joué trois fois dans Chromium
(formule 「好き・嫌い」 avec 「彼」, puis un prénom, 「彼女」 et la 「フランス式」,
résultat attendu recalculé sur le nombre de pétales, texte copié sans espace
entre la tête et le mot) ; `tics-redaction` (les annonces restantes sont des
réponses courtes, des cases du barème et des descriptions de jeux),
`liens-supports` et `liens-contenu` sur les onze pages. `code` ne signale que
les textes alternatifs des pages des lots 6c, 6d et 7 et les aperçus de
l'évaluation (lot 8).

## Les contrôles à la fin des lots 5b et 5c

`textes`, `seo` et `liens` sans erreur (le H1 des questions drôles a pris
« カップル », mot-clé principal de la page ; `seo` signale encore que le title
des questions gênantes contient « カップル » et « 質問 », par « バカップル ») ;
`site --jouer` sur les six pages, les deux modes du test gênant compris, et
leurs écrans de résultat relus en capture à 390 px ; l'île rejouée en japonais
avec et sans prénom (« ゆうとさん », « 恋人 », « 4日目 », « 誘惑ポイント：18/36 »),
en français (« Jour 4/12 », « Score de tentation : 18/36 », situations dans
l'ordre du séjour) et en néerlandais ; `tics-redaction` (les annonces
restantes sont des réponses courtes des banques et des descriptions de
jeux), `liens-supports` sur les 1 608 fichiers, `liens-contenu`. `code`
compte 60 erreurs, les textes alternatifs des pages des lots 6 et 7 et les
aperçus de l'évaluation (lot 8).

## Les contrôles à la fin du lot 5a (troisième partie)

`textes`, `seo`, `liens` et `site --jouer` sans erreur sur le 中高生カップルクイズ ;
une partie entière sur un seul téléphone (`scratchpad/ja/lot5a3/jouer-ado.mjs`,
« 12/20問が同じ答え », 〇 et ×, aucun prénom ni jeton resté), ses écrans relus
en capture à 390 px ; le français et le néerlandais rejoués (« 12/20 RÉPONSES
IDENTIQUES », « 12/20 DEZELFDE ANTWOORDEN », ✓ et ✗) ; `tics-redaction` (les
« ！ » restants sont ceux des textes de partage et de « コピーしました！ »),
`liens-supports` et `liens-contenu` (les quatre liens « en bas » sont signalés
aussi en français et en néerlandais : l'outil ne lit pas les sections de ce
gabarit) ; `latin.py`.

## Les contrôles à la fin du lot 5a (deuxième partie)

`textes`, `seo` et `liens` sans erreur ; `site --jouer` sur la マルバツクイズ,
son écran de résultat relu en capture ; l'écran de départ, une question et la
correction relus en clair et en sombre à 390 px
(`scratchpad/ja/lot5a2/outils/vf-ecrans.mjs`), et le français et le
néerlandais rejoués (✓ et ✗, la coche dans la bulle) ; `tics-redaction`,
`liens-supports` et `liens-contenu` (les trois liens « en bas » sont signalés
aussi en français et en néerlandais : l'outil ne lit pas les sections de ce
gabarit) ; `latin.py`.

## Les contrôles à la fin du lot 5a (première partie)

`textes`, `seo` et `liens` sans erreur ; `site --jouer` sur les quatre pages,
sans erreur ni avertissement, et leurs écrans de résultat relus en capture ;
`tics-redaction`, `liens-supports` et `liens-contenu` (les deux liens
« en bas » signalés sont ceux du français : la page du quiz amoureux n'a
qu'une section titrée, et celle du premier rendez-vous garde son lien vers le
couple sain dans sa dernière section) ; `latin.py` ; le verdict de « qui
connaît le mieux » joué avec un gagnant en français, en anglais et en
japonais (`scratchpad/ja/lot5a/knowledge-noms.mjs`), et le quiz coquin et
« qui connaît le mieux » joués en néerlandais.

## Les contrôles à la fin du lot 4b

`textes ja`, `seo ja`, `liens ja` : aucune erreur. `site ja --jouer` sur les
six pages, dans tous leurs modes (homme et femme pour le crush, le 脈あり et le
親友) : chaque moteur joué jusqu'au résultat, aucun texte non traduit (la carte
du 花占い, encore en français sous le 脈あり診断, a été écrite). `latin.py` :
aucun mot latin resté. `liens-supports` : aucune phrase-support ;
`liens-contenu` : rien à signaler. `tics-redaction` : rien à revoir.

## Les contrôles à la fin du lot 4a

`textes ja`, `seo ja`, `liens ja` : aucune erreur. `site ja --jouer` sur les
cinq pages : chaque moteur joué jusqu'au résultat, aucun texte non traduit
(la carte de `testEx`, encore en français sous le 次の恋診断, a été écrite).
`latin.py` : aucun mot latin resté dans le texte visible. `liens-supports` :
aucune phrase-support ; `liens-contenu` : rien à signaler. `tics-redaction` :
rien à revoir (« 〜ことが大切です » et « ふたりとも » retirés).

## Les contrôles à la fin du lot 3e (troisième partie)

`textes ja`, `seo ja`, `liens ja` : aucune erreur. `site ja --jouer` : les
deux modes joués jusqu'au résultat. `scratchpad/ja/lot3g/joue-purete.mjs
<port> <chemin> <solo|couple> <rang> <L> <H> <clair|sombre> <capture>` de la
session joue le test avec la réponse de rang donné : à 0 point (清廉潔白) et au
maximum (規格外), en solo et en couple, l'étiquette reste dans la carte, sans
débordement ; la page française aussi, à 0 point. Le tableau tient à 320, 390
et 1 280 px. `liens-supports` : aucune phrase-support. `tics-redaction` :
rien à revoir.

## Les contrôles à la fin du lot 3e (seconde partie)

`textes ja` : aucune erreur. `seo ja`, `liens ja` : aucune erreur. `site ja
--jouer` : l'attachement, la personnalité et la dépendance jouées jusqu'au
résultat sans erreur ; les langages de l'amour jouées par `joue.mjs` (voir
plus haut). `code ja` : 301 erreurs, toutes attendues. `liens-supports` :
aucune phrase-support. `tics-redaction` : rien à revoir. `liens-contenu`
signale « BAS » sur la personnalité, dont il ne reconnaît pas les sections :
les liens y sont aux places du français. Aucune phrase latine dans les pages.

## Les contrôles à la fin du lot 3e (première partie)

`textes ja` : aucune erreur. `seo ja`, `liens ja` : aucune erreur
(l'avertissement de l'accueil, qui porte 「カップル診断」, reste). `site ja
--jouer` sur les quatre pages : aucune erreur, chaque moteur joué jusqu'au
résultat, les deux formats de la parentalité compris. `code ja` : 305
erreurs, toutes attendues (309 à la fin du lot 3d). `liens-supports` : aucune
phrase-support. `tics-redaction` : rien à revoir. `liens-contenu` signale
« BAS » sur le mariage, le vivre ensemble et la parentalité, dont il ne
reconnaît pas les sections : les liens y sont aux places du français. Aucune
phrase latine dans les pages (`latin.py`). Résultats relus dans Chromium à
390 x 844.

## Les contrôles à la fin du lot 3d

`textes ja` : aucune erreur (les avertissements des six pages sont voulus :
le gras ajouté, les liens en plus vers les autres tests). `seo ja` sur les six
pages : aucune erreur, aucun avertissement. `liens ja` : aucune erreur.
`site ja --jouer` sur les six pages : aucune erreur, chaque moteur joué
jusqu'au résultat, les deux séries du test red flag comprises.
`liens-supports` : aucune phrase-support. `tics-redaction` : rien à revoir.
`code ja` : 309 erreurs, toutes attendues. Aucune phrase latine de quatre mots
ou plus dans les six pages construites (`scratchpad/ja/lot3/latin.py` de la
session). Le découpage des libellés ne change que quatre libellés sur 210
(`scratchpad/ja/lot3d/segments.mjs` de la session, avant et après).

## Les contrôles à la fin du lot 3c (seconde partie)

`textes ja` : aucune erreur (deux avertissements voulus sur la page
「一線を越えた？チェック」 : le lien en plus et le gras des numéros d'aide).
`seo ja` : aucune erreur (l'avertissement sur le title de l'accueil date du
lot 2). `liens ja` : aucune erreur. `site ja --jouer` sur les cinq pages :
aucune erreur, chaque moteur joué jusqu'au résultat, dans chacun de ses modes.
`liens-supports` : aucune phrase-support sur tout le site. `tics-redaction` :
rien à revoir. `code ja` : 315 erreurs, toutes attendues (318 avant le
gabarit de la jalousie). Aucune phrase latine de quatre mots ou plus ne reste
dans les pages japonaises déjà traduites, hors noms propres
(`scratchpad/ja/lot3/latin.py` de la session, sur `dist/ja/`).

## Les contrôles à la fin du lot 3c (première partie)

`textes ja` : aucune erreur (deux « clés en trop » voulues, le bloc de la
section 1 du test « qui aime le plus »). `seo ja`, `liens ja` : aucune erreur.
`site ja --jouer` sur les cinq pages : aucune erreur, chaque moteur joué
jusqu'au résultat, dans chacun de ses modes. `liens-supports` : aucune
phrase-support. `tics-redaction` : rien à revoir.

## Les contrôles à la fin du lot 3b (seconde partie)

`textes ja` : aucune erreur. `seo ja`, `liens ja` : aucune erreur. `site ja
--jouer` sur les cinq pages : aucune erreur. `liens-supports` : aucune
phrase-support. `tics-redaction` : rien à revoir. Résultats relus dans Chromium
à 390 x 844.

## Les contrôles à la fin du lot 3b (première partie)

`textes ja` : aucune erreur. `seo ja`, `liens ja` : aucune erreur. `site ja
--jouer` sur les quatre pages : aucune erreur, chaque moteur joué jusqu'au
résultat. `liens-supports` : aucune phrase-support. `tics-redaction` : rien à
revoir. Résultats relus dans Chromium à 390 x 844 (`ABONNE=1 joue.mjs`, sans
la porte e-mail).

## Les contrôles à la fin du lot 2

`node build/verifie-langue.mjs code ja` : 352 erreurs, toutes attendues (les
mêmes qu'à la fin du lot 1, sans `about.ejs` ni `tics-redaction.mjs`).
`textes ja` : aucune erreur (19 avertissements, les clés propres au japonais).
`liens ja` et `seo ja` : aucune erreur.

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

- Faits : les contraintes de langue de la base (lot 8c), `CHEMINS` et
  `PRODUIT` de l'évaluation (lot 8c), les e-mails, la césure et les polices
  japonaises du PDF de l'évaluation (lot 8f).
- Faits au lot 8g : `capture.js` et `lead-capture` (une adresse laissée sur
  une page /ja/ est rangée en japonais), `LANGUES_ABONNES` de l'admin, les
  quiz personnalisés, la page de désinscription.
- Pour le thème astral (lot 9) : `CHEMINS` de `_shared/astro/lien.mjs`, ses
  textes, son e-mail et son `PRODUIT`. Pour le parcours e-mail (ouverture) :
  les textes japonais de emails/, `immediat.langues`, et la file du soir.

## Les phrases que le code assemble (à reprendre avec chaque page)

Le japonais met le verbe à la fin : une phrase faite de morceaux collés dans
l'ordre français (« prénom + connaît beaucoup mieux + prénom », dans
`KnowledgeQuiz`) ne se traduit pas morceau par morceau. Chaque page qui en a
reçoit une forme à variables (`{{a}}`, `{{b}}`) lue en premier quand elle
existe.
