# AdSense : comment en tirer le plus sans abîmer le site

Étude du 7 décembre 2026, demandée par Thomas le 6 décembre au soir : « je
veux que tu passes du temps à comprendre comment on va faire pour maximiser le
plus possible les revenus adsense [...] tout en gardant une expérience
utilisateur satisfaisante ». Ce fichier dit ce qu'on a lu, ce qu'on a décidé
et pourquoi, ce qui est posé dans le code, et ce que Thomas règle dans AdSense.

## Où on en est

- AdSense tourne depuis le 5 décembre 2026 au soir, à côté de The Moneytizer,
  sur une part des appareils (`ADSENSE.part` de `static-site/build/config.js`,
  tirage gardé sept jours, groupe enregistré avec chaque page vue).
- Le 6 décembre, sur trois appareils sur dix, Thomas relève 10 € dans la
  journée, un RPM de page de 2 € et un RPM d'impression de 1,15 €, contre
  0,44 € chez The Moneytizer. Il lance son préavis de fin de contrat le soir
  même (30 jours).
- La part passe à 0,7 le 7 décembre (PR 914). Pas plus pendant le préavis :
  la section 5 des conditions de la régie (https://www.themoneytizer.com/cgu)
  compte « a drop in traffic/ad requests on the publisher's account of 80% or
  more » comme une rupture sans préavis, sans dire par rapport à quelle
  période, et les revenus de la dernière période pourraient alors ne pas être
  payés. La même section dit la relation « non-exclusive ».
- Le site fait environ 160 000 pages vues par semaine (relevé du 6 décembre,
  `bilan-chiffres.yml`), 23 000 par jour. À 2 € pour mille pages, cent pour
  cent d'AdSense ferait environ 45 € par jour en décembre.

## La diffusion limitée du 7 décembre 2026

- **Le message du compte** : « Compte en cours d'évaluation : la diffusion
  d'annonces sur votre média est temporairement limitée, car votre compte est
  en cours d'évaluation. » La page « Limites de diffusion d'annonces »
  (https://support.google.com/adsense/answer/9437976?hl=fr) distingue deux
  cas : « une limite temporaire pendant que nous examinons votre compte et
  que nous évaluons la qualité de votre trafic », le nôtre, et une limite
  « suite à l'identification de problèmes de trafic non valide ». La limite
  est revue et mise à jour automatiquement, « généralement appliquée pour une
  période inférieure à 30 jours », parfois plus ; il n'y a pas de recours, et
  le compte reste accessible.
- **Ce qui a changé ce jour-là** : la part de 0,3 à 0,7, les six blocs, la
  vignette à déclencheurs supplémentaires et les annonces latérales. Pages du
  groupe AdSense (`page_views`, colonne `regie`, sans les écrans de
  résultat) : 2 441 le 5 décembre au soir, 6 243 le 6, 14 104 le 7. La page
  d'aide ne nomme pas de déclencheur ; un tel saut, sur un compte de deux
  jours, est la cause la plus probable.
- **Ce qui a été vérifié** : aucun essai n'a chargé le vrai AdSense ni la
  vraie régie (copie locale du site et doublure ; les deux scripts qui ont
  ouvert le site publié dans un navigateur bloquaient tout ce qui ne venait
  pas de quiz-couple.com) ; 77 % des visites viennent de Google, aucune
  n'est achetée.
- **Corrigé le soir même** :
  - le bloc au-dessus de la question est retiré du groupe AdSense : la
    carte du test commençait juste sous lui, et le règlement sur
    l'emplacement des annonces « recommande vivement » au moins 150 pixels
    entre une annonce et le cadre d'un jeu
    (https://support.google.com/adsense/answer/1346295?hl=fr ; la page des
    jeux, answer 2768340, dit aussi « or removed entirely from game play
    pages »). Le groupe de la régie garde son bandeau ;
  - les libellés au-dessus des annonces sont ceux du règlement, mot pour
    mot, relus dans chaque langue le 7 décembre 2026 : « Publicités » ou
    « Liens commerciaux » ; Advertisements ou Sponsored Links ; Anuncios ou
    Enlaces patrocinados ; Werbung ou Anzeigen ; Pubblicità ou Link
    sponsorizzati ; Advertenties ou Gesponsorde links. Le site écrit le
    premier de chaque paire (`ETIQUETTES` de `static-site/js/pub.js`).
- **Ce que fait Thomas pendant l'examen** : ses appareils dans le groupe de
  la régie (`?qc-regie=regie`, une fois par navigateur, celui d'Instagram
  compris) ; aucun clic ; pas de pages rechargées pour regarder les
  annonces (le règlement du programme interdit « les clics ou impressions
  manuels répétés ») ; rien demandé à des proches.
- **La part** : la barre est ce que The Moneytizer rapportait pour mille
  pages chargées, environ 0,74 € en novembre 2026 (409,76 € pour 550 713
  pages, écrans de résultat exclus, d'après `trafic_jour_pages`). Les
  0,44 € de son tableau de bord se comptent pour mille impressions, pas pour
  mille pages (409,76 € à 0,44 € font 931 000, plus que les 772 599 pages
  vues du mois, écrans de résultat compris). Si le RPM de page d'AdSense
  descend vers 0,74 €, on compare les deux groupes au revenu pour mille
  pages chargées de chacun (trafic-chiffres.yml, entrée `regie`), parce
  qu'AdSense ne compte que les pages où son code s'est chargé ; si AdSense
  est dessous, la part redescend à 0,3 jusqu'à la levée, puis remonte par
  paliers (0,5, puis 0,7 quelques jours plus tard), pour ne pas refaire un
  saut. Le soir du 7 décembre, son RPM de page restait entre 1,65 et
  1,95 € : la part est restée à 0,7.

## Ce qu'on a lu

Les pages d'aide d'AdSense et les règles de Google, lues à la source le
6 décembre 2026 :

- **Règles de placement** (https://support.google.com/adsense/answer/1346295) :
  pas de rafraîchissement d'une page ou d'un élément « without the user
  requesting a refresh » ; pas de « pre-roll » avant un jeu ; prudence près
  des liens, boutons « Précédent » et « Suivant » et fenêtres de jeu ; 150 px
  « strongly recommended » entre une annonce et un jeu ; étiquette
  « Advertisements » ou « Sponsored Links » seulement (en français
  « Publicités » ou « Liens commerciaux », au pluriel ; voir plus bas le
  libellé de chaque langue) ; pas d'annonce dans une fenêtre qui flotte.
- **Pages de jeu** (https://support.google.com/adsense/answer/2768340) : « at
  least 150 pixels away from the game, or removed entirely from game play
  pages » ; un bouton de jeu ne mène pas à une page dominée par les annonces.
- **Règlement du programme** (https://support.google.com/adsense/answer/48182) :
  jamais inciter à cliquer, jamais d'annonce prise pour un menu ou un lien de
  téléchargement, jamais de clic sur ses propres annonces.
- **Standard Better Ads** (https://www.betterads.org/mobile-ad-density-higher-than-30/) :
  sur téléphone, la hauteur des annonces ne dépasse pas 30 % du contenu
  principal (une annonce collée compte une fois).
- **Formats en superposition** (https://support.google.com/adsense/answer/9305577,
  16531962, 16531757, 15484692, 16853623) :
  - la vignette (pleine page) s'affiche au clic sur un lien du site, se ferme
    tout de suite, et pas plus souvent que la fréquence choisie (de 1 minute à
    1 heure, 10 minutes par défaut) ;
  - la case « Autoriser des déclencheurs supplémentaires » commande aussi les
    anciens déclencheurs (retour sur l'onglet, nouvel onglet, barre
    d'adresse) ; depuis le 9 février 2026 elle ajoute la fin de l'article
    suivie d'un retour vers le haut, et la reprise après 30 secondes sans
    geste. Le déclencheur du bouton retour a été retiré le 15 juin 2026, le
    jour où Google Search a commencé à sanctionner le détournement du bouton
    retour (Search Engine Roundtable, 8 mai 2026) ;
  - un lien qui porte `data-google-vignette="false"` ne déclenche jamais de
    vignette (https://support.google.com/adsense/answer/17016693) ;
  - les annonces sur les côtés (« side rails ») ne s'affichent que sur
    ordinateur, sans changer la mise en page ; l'attribut
    `google-side-rail-overlap="false"` les écarte d'une partie de la page ;
  - l'ancre peut être « dynamique » : plus grande, repliable, plafonnée par
    personne sur téléphone.
- **Offerwall** (https://support.google.com/adsense/answer/13865318, 13866332,
  12726063) : dans AdSense, le seul choix est de regarder une annonce
  récompensée ; il s'affiche après un nombre de pages vues choisi, au
  chargement d'une page, peut être refermable, et se limite à certaines
  pages. Le message de consentement passe d'abord. Google annonce +9 % de
  revenu en moyenne pendant ses essais et +8,15 % avec l'optimisation
  automatique, des moyennes de réseau ; un éditeur parle de +10 %, un autre
  d'un gain « meager » pour une page entière prise.
- **H5 Games Ads** (https://developers.google.com/ad-placement/docs/beta) : des
  pleines pages et des annonces récompensées aux pauses naturelles d'un jeu
  HTML5, par l'API `adBreak()`. Sur candidature seulement, accord non garanti.
- **Saisonnalité** (blog AdSense de Google, 2019 :
  https://www.blog.google/products/adsense/your-google-adsense-seasonal-guide/
  et https://blog.google/products/adsense/keep-your-audience-engaged-post-holidays/) :
  octobre à décembre est « the biggest annual seasonal opportunity » ; en
  janvier, une baisse des RPM et des impressions est « common », « your RPMs
  returning to normal ». Aucune page de Google ne dit qu'un nouveau compte
  gagne plus les premiers jours : on ne l'écrit pas.

## Ce qui est décidé

### Les emplacements (dans le code, depuis le 7 décembre 2026)

Tout est dans `static-site/js/pub.js`, groupe AdSense seulement. Un
emplacement n'existe que si son bloc a un numéro dans `ADSENSE.blocs`.

Les six blocs ont été créés par Thomas le 7 décembre 2026 et sont en ligne
le jour même (numéros dans `ADSENSE.blocs`) : QC résultat 9328417333, QC
texte milieu 5389172320, QC texte bas 4871839560, QC hub 2735475864, QC
article haut 6979128153, QC article milieu 4352964811.

| Clé | Bloc | Où | Pourquoi là |
|---|---|---|---|
| `resultat` | QC résultat | écran de résultat du moteur commun, juste avant les actions | le moment où l'on regarde le plus ; sur téléphone, après « Et maintenant ? », jamais entre le verdict et les tests à faire ensuite ; 66 px au moins de tout lien ou bouton |
| `texte2`, `texte3` | QC texte milieu, QC texte bas | texte d'une page de test, devant le titre d'une partie | sur téléphone, le texte d'une page de test fait plusieurs écrans, avec une seule annonce dedans |
| `hub` | QC hub | texte des hubs des jeux et des quiz fun, page des questions | des pages très visitées (le hub espagnol fait 2 000 entrées par semaine) sans aucune annonce dans la page |
| `article1`, `article2` | QC article haut, QC article milieu | articles du blog, après l'introduction et plus loin | aucune annonce dans la page jusqu'ici |

Les règles de pose dans le texte (`posesDansLeTexte`) : deux annonces au
plus, posées au chargement mais toujours un écran et demi sous ce qui est à
l'écran (aucun décalage visible), au moins un écran et demi de texte entre
deux annonces, jamais à moins de 120 px d'un bouton, jamais devant un titre
pris dans un encart. Chacune porte « Publicités » et 280 px réservés, la place
d'un 336 x 280. L'annonce du résultat est une seule fois par page vue.

Le bloc 1, « QC au-dessus de la question », est retiré du groupe AdSense le
7 décembre 2026 au soir (voir « La diffusion limitée du 7 décembre 2026 »).

Écartés : la pause des jeux sans fin (l'annonce serait dans la zone de jeu,
à côté de « Continuer à jouer ») et une colonne collante sur ordinateur (les
annonces sur les côtés d'AdSense font la même chose, sans risque de passer
pour une fenêtre qui flotte). Pas de Multiplex ni d'In-article : leur hauteur
varie et pousserait le texte, et leurs cartes ressemblent à nos cartes « À
faire ensuite ».

### Jamais de vignette avant nos pages de vente

Une pleine page entre « Évaluer son couple » et la page de l'évaluation,
c'est un acheteur perdu pour quelques centimes. `pub.js` pose
`data-google-vignette="false"` sur tous les liens vers l'évaluation, le thème
astral et le livre (`ROUTES_SANS_VIGNETTE` de config.js, les adresses de la
langue passent dans `data-adsense`, clé `v`), y compris ceux qui arrivent
après coup (écran de résultat, encarts).

### Les réglages d'AdSense (faits par Thomas le 7 décembre 2026)

Thomas a donné son accord pour les deux changements ci-dessous le
7 décembre 2026 (« Ok pour vignettes et latérales »), puis les a appliqués
le jour même (« c'est bon j'ai appliqué tout ce que tu as dis »), Google
Analytics relié compris. Le point du 16 décembre lit donc les vignettes avec
leurs déclencheurs supplémentaires et les annonces latérales depuis le
7 décembre.

Annonces → crayon à côté de quiz-couple.com :

- **Formats en superposition**
  - Annonces ancrées : en bas seulement, écrans de plus de 1 000 px compris
    (inchangé). Ancres dynamiques : non pour l'instant.
  - Annonces vignettes : oui, fréquence 10 minutes (inchangé).
  - **Autoriser des déclencheurs supplémentaires pour les annonces
    vignettes : oui.** Éteinte, la case coupe aussi le retour sur l'onglet, le
    déclencheur le plus courant sur téléphone (on partage son résultat dans
    une autre application, puis on revient). Le bouton retour n'en fait plus
    partie depuis le 15 juin 2026. La fréquence de 10 minutes reste le
    plafond.
  - **Annonces latérales : oui, à gauche et à droite.** Ordinateur seulement,
    dans les marges.
- **Formats encarts** : non (nos emplacements sont posés à la main).
- **Formats basés sur l'intention** : non (ils ajoutent des liens dans notre
  texte).
- **« Laissez Google optimiser la taille de vos annonces pour mobile »**
  (Paramètres généraux) : éteint, comme le 5 décembre. Il n'aurait de toute
  façon aucun effet sur nos cadres, qui ont une hauteur fixe et coupent ce
  qui dépasse.
- **Contrôle des annonces** : ne rien bloquer de plus que les réglages par
  défaut ; chaque catégorie bloquée retire des enchères.
- **Google Analytics** : relier AdSense à la propriété GA4 du site
  (Administration → Associations de produits → AdSense), pour lire le revenu
  par page et par source.

### Le message à ceux qui ont un bloqueur (22 décembre 2026)

Thomas a donné les deux codes « Récupération sur le blocage des annonces »
d'AdSense, avec sa question : « on est d'accord que c'est uniquement quand un
bloqueur a été détecté hein ? » Oui, et le site en fait un peu plus que
Google : `js/soutien.js` cherche d'abord un bloqueur, et ne charge la balise
de Google (`BALISE_BLOQUEUR` de config.js, 71 Ko compressés) que s'il en voit
un. Essayée telle quelle, elle déposait les cookies FCCDCF et FCNEC chez tout
le monde, sans bloqueur, alors que la politique de confidentialité promet
qu'aucun cookie n'est posé avant la réponse.

- **Le message de Google** n'apparaît que s'il est **publié** dans AdSense
  (Confidentialité et messages → Récupération sur le blocage des annonces).
  Son texte, ses langues, sa forme se règlent là, jamais dans le code. Thomas
  l'a publié le 22 décembre 2026 : une fenêtre au centre, refermable, dans
  les sept langues du site, vérifiées une à une. Google choisit d'après la
  langue de l'appareil, pas celle de la page, et prend la langue par défaut
  (le français) pour toutes les autres. Une langue s'ajoute par « Modifier »
  → « Langues supplémentaires » → « Publier », et arrive en quelques minutes.
  Pour la voir : `?fc=alwaysshow&fctype=ab` à la fin d'une
  adresse, avec un bloqueur.
- **Sur téléphone, Google n'affiche rien** : il voit le bloqueur (statut
  « extension ») et ne montre pas son message (essayé sous Android, Firefox
  Android et iPhone). Un filtre réseau (DNS) non plus.
- **Une fois fermé, il revenait à chaque page.** `soutien.js` note la
  fermeture et ne charge plus la balise pendant sept jours.
- **Notre barre** remplace le second code, le « message de protection contre
  les erreurs » : celui de Google est toujours en anglais, sans bouton pour le
  fermer, 168 px de haut sur un téléphone, et s'affiche même sans message
  publié. La nôtre parle la langue de la page (`soutien` de common.json, sept
  langues), se ferme pour sept jours, et ne sort que si Google n'affiche rien
  six secondes après sa balise : bloqueur qui l'arrête, ou téléphone. uBlock Origin est dans ce cas partout
  (`||fundingchoicesmessages.google.com^$3p` dans ses filtres par défaut) ;
  Adblock Plus et AdGuard laissent passer Google.
- **Ni dans pub.js ni sous un nom publicitaire** : la Liste FR des bloqueurs
  arrête tout fichier `/js/pub.js`. L'absence de son témoin (`window.__qcPub`)
  est d'ailleurs l'un des trois signes d'un bloqueur, avec un appât masqué et
  adsbygoogle.js arrêté. L'appât ne porte jamais la classe `adsbygoogle` :
  AdSense remplirait cette boîte invisible.
- **Où** : les pages à publicité seulement ; jamais l'évaluation, le livre, le
  thème astral ni les pages légales.
- **Les chiffres d'AdSense** (page des messages) : le « taux de blocage » n'y
  veut rien dire, la balise n'étant chargée que chez les bloqueurs. Les
  annonces réautorisées sont comptées : un appareil où un bloqueur a été vu
  charge la balise pendant trente jours.
- **À la bascule de janvier**, le message de consentement de Google aura
  besoin de sa balise chez tout le monde : c'est AdSense qui la charge alors,
  `soutien.js` ne doit pas être le seul à le faire.
- Vérification : `scratchpad/adb/final.mjs <L> <H> <clair|sombre> <langue>` de
  la session (neuf situations, Google et AdSense doublés, fermeture, retour
  des annonces) et `essai.mjs` (la vraie balise de Google, sans annonce).

### Ce qui attend

- **La fin du préavis (vers le 6 janvier 2027)** : la part passe à 1, les
  scripts de The Moneytizer sortent du site et de `ads.txt`. La plateforme de
  consentement d'aujourd'hui (InMobi) est celle du compte de la régie : elle
  doit être remplacée le même jour par le message « Réglementations
  européennes » de Google (Confidentialité et messages), avec un bouton
  « Ne pas autoriser » sur le premier écran, comme la CNIL le demande. Le
  message se prépare quelques jours avant et ne se publie qu'au moment de la
  bascule, sinon les visiteurs verraient deux bandeaux.
- **L'Offerwall** : pas avant la bascule. Il bloque une page entière, ne
  s'affiche qu'au chargement d'une page (nos résultats ne rechargent pas la
  page), passe par le message de consentement de Google, et rapporte de
  l'ordre de 5 à 10 % de plus selon les moyennes que Google publie. À essayer
  ensuite sur une part du trafic, refermable, après trois pages vues, hors
  des tests qui parlent de violence ou de peur, en suivant les pages par
  visite.
- **H5 Games Ads** : une candidature possible (formulaire de Google, numéro
  d'éditeur AdSense), accord non garanti ; il faudrait d'abord savoir si
  Google accepte un site de quiz et de jeux de cartes.

## La baisse du 8 au 14 décembre 2026

Thomas, le 14 décembre : « Le RPM adsense s'effondre. Il est passé de 1.21 le
8 décembre à 0.82 le 13 et 0.79 aujourd'hui [...] Les annonces sont pas opti ?
Il manque des trucs ? Les formats sont pas bons ? » Ces chiffres sont le RPM
des impressions. Lu dans le rapport d'AdSense croisé jour par jour
(`adsense-lecture.yml`, ci-dessous), du 5 au 14 décembre.

- **Rien n'est cassé.** De 81 à 84 % des demandes sont servies et on affiche
  2 annonces par page, avec 66 % des annonces vues. Le groupe AdSense fait de
  13 500 à 14 200 pages par jour (`page_views`). Le mélange de pays n'y est
  pour rien : aux prix du 8 décembre, les pays du 13 auraient donné un RPM de
  page plus haut que celui du 8.
- **C'est le prix de la vignette.** Elle s'affiche autant (2 550 puis
  2 590 fois), mais son RPM d'impression passe de 4,78 € le 8 décembre à
  2,50 € le 13. Elle fait 82 % de la baisse du revenu entre ces deux jours.
  L'ancre passe de 1,16 € à 0,97 €, et les blocs dans la page restent à
  0,25 €. Les enchères sont toutes au CPM.
- **La demande européenne.** RPM de page en France 3,44 € puis 1,92 €, en
  Italie 2,13 € puis 1,17 €, en Espagne 2,28 € puis 1,50 € ; aux États-Unis
  4,86 € puis 4,16 €.
- **Le 8 décembre était un pic.** Le RPM de page faisait 1,73 à 1,99 € du 5
  au 7, 2,46 € le 8, puis 1,81 à 2,18 €, et 1,66 € le dimanche 13.
- **Une journée en cours se lit mal.** La nuit, l'Amérique latine fait 29 %
  des pages d'AdSense (17 % sur une journée entière), à 0,30-0,70 € pour
  1 000 pages.
- **Le RPM des impressions sous-estime ce qui rentre.** Les blocs dans la
  page font 41 % des annonces affichées, sont vus de 22 % (dans le texte) à
  44 % (sous le jeu) et sont payés 0,25 € pour 1 000. La vignette et l'ancre
  font de 85 à 90 % du revenu. Le chiffre qui compte est le revenu pour 1 000
  pages : du 7 au 13 décembre, AdSense a fait environ deux fois ce que The
  Moneytizer faisait pour 1 000 pages chargées en novembre, et 1,6 fois le
  dimanche 13, son plus mauvais jour.
- Rien n'a été changé ce jour-là.

## Les pages sans AdSense (15 décembre 2026)

Thomas, le 15 décembre : « on est forcément passé à côté de quelque chose dans
la config ou les emplacements ». Oui : sur trois pages sur dix du groupe
AdSense, Google ne se chargeait jamais.

- **Ce qui se passait.** Le script d'AdSense ne partait qu'au premier
  défilement ou au premier geste dans le moteur, la règle écrite pour The
  Moneytizer (« rien dans le premier écran avant que la personne ait bougé »).
  Une page lue sans défiler, ou quittée par un lien du premier écran (le menu,
  une carte de l'accueil), n'avait ni bandeau en bas ni vignette au lien
  suivi, et AdSense ne la comptait pas.
- **Ce que ça faisait.** Du 8 au 13 décembre, AdSense a compté de 69,8 à
  72,5 % des pages chargées par le groupe AdSense (`PAGE_VIEWS` du rapport
  jour par jour contre `page_views` du groupe, écrans de résultat exclus) :
  de 3 800 à 4 100 pages par jour sans aucune annonce. Les pages sans
  publicité (`ROUTES_SANS_PUB`) n'y sont pour rien : elles ne tirent pas de
  groupe.
- **Ce qui change.** Le script part au chargement complet de chaque page, sur
  un moment libre du navigateur (`requestIdleCallback`, deux secondes au
  plus) : le bandeau du bas et la vignette valent pour toutes les pages. Les
  blocs dans la page attendent toujours le premier défilement ou le premier
  geste dans le moteur, et rien ne change pour le groupe de la régie.
- **Ce qu'on attend.** Une part des pages comptées par AdSense au-dessus de
  95 %, et plus d'ancres et de vignettes. Ces pages-là rapportent moins que la
  moyenne (on y reste peu), le gain se lit donc au revenu pour 1 000 pages du
  groupe, sur trois jours entiers, à partir du 16 décembre.
- **Ce que The Moneytizer faisait de plus.** Ses 40 000 impressions par jour
  venaient du rafraîchissement de ses emplacements toutes les 37 secondes, vus
  ou non. AdSense n'a pas de rafraîchissement automatique : chaque page affiche
  ses annonces une fois, et chacune est payée plus cher.

## Comment on mesure

- **Le rapport croisé jour par jour** : « Run workflow » sur « Admin ·
  AdSense, lecture chiffrée » (`adsense-lecture.yml`), avec le premier et le
  dernier jour et une clé publique RSA (PEM encodé en base64 sur une ligne).
  `adsense/lecture.mjs` appelle l'action `analyse` de la fonction
  `admin-adsense` avec la clé de service : neuf rapports qui croisent le
  jour avec le format, le bloc, le pays, l'appareil, le ciblage, l'enchère,
  l'acheteur et le type d'annonce servie, plus les demandes et la
  visibilité. Google ne connaît pas `BUY_SIDE_NAME`, le tableau des
  acheteurs revient donc en erreur. Le journal, public, n'écrit la réponse
  que chiffrée, avec le même procédé que `compta-paiements.yml`.

- Bloc par bloc dans AdSense (Rapports, par bloc d'annonces), et par format
  (ancre, vignette, annonces latérales).
- Les pages par visite et ce qui suit un résultat, groupe par groupe :
  `trafic-chiffres.yml`, entrée `regie` (le premier jour de la période).
- Le revenu par page dans Google Analytics, une fois AdSense relié.
- Un emplacement qui rapporte peu ou fait baisser les pages par visite se
  retire en vidant son numéro dans `ADSENSE.blocs`.

## Vérification

`scratchpad/adsplan/emplacements.mjs <largeur> <hauteur> <clair|sombre>
[captures]` de la session du 7 décembre 2026 : le site construit, AdSense
remplacé par une doublure, des numéros de blocs factices. Il joue un test
jusqu'au résultat et parcourt une page de test, un hub, la page des
questions et deux articles : emplacements posés au chargement, remplis,
280 px, étiquette dans la langue, loin des boutons, écarts, aucun décalage
de mise en page, l'annonce du résultat après « Et maintenant ? » sur
téléphone et dans la colonne de gauche sur ordinateur, les liens vers nos
pages de vente marqués, rien dans le groupe de la régie ni sans numéro.
Passé à 360 x 640, 390 x 844, 1 366 x 768 et 1 920 x 1 080, en clair et en
sombre.

## La mesure de la PR 982 (lue le 20 décembre 2026)

Depuis le 15 décembre 2026 à 17 h 10 UTC, le script d'AdSense part au chargement de chaque page (`scriptAdsenseAuRepos`) au lieu d'attendre le premier défilement ou le premier geste. Lecture du 7 au 19 décembre (adsense-lecture.yml, et `page_views` avec `regie = 'adsense'`, écrans de résultat exclus) :

- **Pages comptées par AdSense, rapportées aux pages du groupe** : 70 à 72 % du 7 au 14 décembre, 75 % le 15, puis 78 à 80 % du 16 au 19. L'objectif de 95 % n'était pas réaliste : notre mesure compte aussi les navigateurs qui bloquent les publicités et les visites qui partent avant le chargement complet, qu'AdSense ne voit jamais. Environ un visiteur sur cinq bloquant les publicités, ce chiffre est à peu près le plafond.
- **Revenu pour mille pages du groupe** : environ +30 % du 16 au 19 décembre par rapport aux 14 et 15, revenu au niveau du 7 au 13. Le prix de la vignette est remonté en même temps (+25 % pour mille impressions). Les deux effets ne se séparent pas, mais le revenu a monté alors que le site perdait 10 % de pages (mise à jour de Google de décembre).
- **Impressions par page vue AdSense** : environ 0,8 pour l'ancre et 0,23 pour la vignette, sans changement : le gain vient des pages en plus, pas d'annonces en plus par page.
- **Pages par visite** : 2,17 pour le groupe AdSense et 2,20 pour celui de The Moneytizer du 7 au 20 décembre, les mêmes chaque jour à quelques centièmes près. Seules les visites arrivées par l'accueil gardent un écart (3,19 contre 3,44), sans doute à cause de la vignette entre deux pages.
- **Blocs dans la page** : trois à quatre fois moins payés pour mille impressions que l'ancre, selon le bloc. Le bloc de l'écran de résultat (`resultat`) est le plus petit en revenu, et il est posé au même endroit que l'encart de l'évaluation et que la carte du livre.
