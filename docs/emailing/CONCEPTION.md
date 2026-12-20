# L'e-mailing : la capture d'adresses et ce qu'on en fera

19 octobre 2026. Thomas : « aujourd'hui la seule manière d'obtenir des e-mails
c'est le e-book. Mais si je récolte des emails tous les jours, je vais pouvoir
contacter les gens pour leur promouvoir le test payant, avec des codes de
réduction et tout. [...] Il faut la langue de l'utilisateur ! Pour envoyer le
bon mail dans la bonne langue et surtout construire une base prospect avec la
langue de l'utilisateur. »

Ce document dit ce qui est en place, chaque décision, et ce qui reste à faire
le jour où on envoie le premier e-mail.

## Ce que voit la personne

À la fin d'un test de couple ou d'un quiz à résultat, la carte de résultat
s'affiche comme avant : le score (l'anneau, les points) et le titre du
verdict sont nets. Tout ce qui suit (le texte du verdict, les conseils, le
reste de la carte) est flouté et inerte, et sous le titre apparaît une
petite carte. Dès que l'adresse est acceptée, tout se déverrouille en une
demi-seconde, et l'appareil s'en souvient deux ans (`localStorage`
`qc-abonne`) : on ne redemande pas à la même personne à chaque test.

**Depuis le 20 octobre 2026** (Thomas : « pour le nombre de visites peu de
gens me laissent leur email », « Plus qu'une étape pour découvrir vos
résultats complets gratuits ! »), la carte dit, de haut en bas : « Vos
résultats sont prêts » avec une coche verte, une barre presque pleine (une
couleur unie, 90 %), le titre « Plus qu'une étape pour découvrir vos
résultats complets gratuits ! », le champ (« Votre adresse e-mail »), la
case (« J'accepte de recevoir les conseils et nouveautés de Quiz Couple par
e-mail. » et le lien Confidentialité), le bouton « Voir mes résultats »,
trois choses que l'adresse débloque (`capture.points` : l'analyse détaillée
du résultat, les conseils pour la suite, tous les autres tests du site) et
« Pas de spam. Désinscription en un clic. » Une case oubliée est entourée
de rouge en plus du message. Avant, la carte disait « Pour déverrouiller le
reste de vos résultats, renseignez votre e-mail » sous un cadenas, et la
case faisait trois lignes sur les « conseils et offres ».

La largeur de la carte vient de l'écran et non de la carte de résultat où
elle se glisse (`--qc-porte-l`, 30rem au plus, 0,75rem du bord de l'écran au
moins, centrée par des marges négatives) : dans le test de couple elle était
posée au fond de trois rembourrages, à 244 px de large sur un téléphone de
390, 634 px de haut et le bouton sur deux lignes. Mesuré à l'arrivée sur le
résultat (390 x 844) : le champ de la compatibilité amoureuse tombait sous le
pli, ni le champ ni le bouton n'étaient à l'écran. La porte fait maintenant
436 à 495 px de haut, les trois coches sont sous le bouton, et le champ est à
l'écran à l'arrivée sur sept cas sur huit (quatre tests, 390 x 844 et
390 x 664, la hauteur visible de Safari avec ses barres). Un parent qui coupe
ce qui dépasse (la carte rose des tests à deux, `overflow: hidden`) reçoit
`qc-porte-hote` tant que la porte est là, sinon elle était rognée.

Les pages concernées sont celles de `CAPTURE_PAGES` (config.js) : les tests
de couple et les quiz à résultat, c'est-à-dire les groupes `score`, `projet`
et `doute` de `BILAN_ENTREES`. Jamais les tests célibataires (Thomas : « c'est
pas la peine »), ni les jeux (rien à flouter), ni les questions. Le body de
ces pages porte `data-capture="<id>"`, et seul ce `capture.js` est chargé.

### Où passe la frontière du flou

`capture.js` ne connaît pas les trente moteurs : il observe l'apparition
d'une carte `.quiz-result-card` (MutationObserver, donc avant le premier
dessin), prend le premier titre `h2` ou `h3` de la carte hors bloc d'avis,
formulaire, story et cartes « à faire ensuite », garde net tout ce qui le
précède (l'anneau, le score, le titre lui-même) et floute tout ce qui le suit
à chaque niveau jusqu'à la carte. Le formulaire s'insère juste après le
titre. Les blocs floutés reçoivent `aria-hidden` et `inert` : un lecteur
d'écran ne les lit pas, on ne peut ni les sélectionner ni cliquer dedans.
Ce que la personne lit avant de donner son adresse est donc exactement ce
que lui montrerait un test gratuit sans détail : le chiffre et le mot.

## Pas de code de validation par e-mail

Thomas posait la question : faut-il envoyer un code pour forcer une vraie
adresse, ou Resend ne tiendra pas ? Décision : **pas de code**.

- Le plan Resend donne cent e-mails par jour. Une confirmation par adresse
  les épuiserait avant midi, et l'évaluation de couple a besoin de ce
  quota pour envoyer ses rapports.
- Le déverrouillage doit être immédiat (« ça déverrouille automatiquement »).
  Un code à aller chercher dans sa boîte casse le geste, surtout sur
  téléphone.
- Le vrai tri se fait au moment des envois : une adresse qui rebondit passe
  en `invalide` et ne reçoit plus rien. On n'a pas besoin de savoir avant.

À la place, trois contrôles côté serveur (`lead-capture`,
`_shared/abonnes/regles.mjs`) : une **forme stricte** (partie locale sans
espace, domaine à deux étiquettes au moins, extension alphabétique),
les **domaines jetables** refusés (yopmail, mailinator, temp-mail et deux
cents autres, sous-domaines compris), et le **domaine vérifié** par le DNS
(un enregistrement MX, ou A à défaut ; si le DNS ne répond pas, on accepte :
une panne de notre côté ne bloque personne). Côté navigateur, les fautes de
frappe des grands fournisseurs sont proposées, pas imposées (« Vous vouliez
dire gmail.com ? »). Un pot de miel (champ invisible) écarte les robots sans
leur dire. Trente envois par heure et par adresse IP (derrière le NAT d'un
opérateur mobile, une adresse sert des dizaines de personnes), et au 429 la
page s'ouvre quand même, sans garder l'adresse : la limite freine les robots,
jamais une personne.

Si le serveur ne répond pas (fonction absente, panne), la page déverrouille
quand même après huit secondes au plus : la personne a fait sa part.

## Le consentement, au plus simple mais pas en dessous

Pour écrire à un particulier à des fins commerciales, la loi (L34-5 du CPCE,
RGPD) demande un accord explicite : une case à cocher, pas cochée d'avance,
qui dit à quoi on s'engage. C'est le strict minimum, et c'est ce qu'il y a :
une case, une phrase, le lien vers la confidentialité.

Le 20 octobre 2026, Thomas a proposé « En cochant cette case j'accepte les
politiques de confidentialité », pour ne plus parler d'e-mails. Ce n'est pas
retenu : accepter une politique de confidentialité n'est pas consentir à
recevoir des e-mails (la CNIL demande un accord propre à la prospection, et
une politique se lit, elle ne s'accepte pas), et les adresses ainsi
recueillies ne pourraient servir à aucun envoi, ce qui est la raison de les
demander. La case dit donc ce qu'on enverra, en une phrase courte :
« J'accepte de recevoir les conseils et nouveautés de Quiz Couple par
e-mail. » Les nouveautés sont les nouveaux tests et l'évaluation de couple
avec ses offres, ce que la politique de confidentialité écrit en toutes
lettres (`privacy.emailsItems[1]`, cinq langues). « Pas de spam,
désinscription en un clic » est passé sous le bouton, où il rassure au lieu
d'allonger la case.

Ce qui reste possible si le taux ne bouge pas : retirer la case et écrire
la même phrase sous le bouton (« En validant, vous recevrez aussi nos
conseils et nouveautés par e-mail »). C'est courant et ça enlève un geste,
mais c'est plus discutable : l'accord se lit alors dans le clic sur un bouton
qui sert d'abord à voir ses résultats. La décision est à Thomas. Le double opt-in
(confirmer par e-mail) est recommandé par la CNIL mais pas obligatoire : on
ne le fait pas, pour les raisons ci-dessus.

Ce qui est gardé avec l'accord : la date (`consent_at`), la page
(`source`, `page`), la langue, une empreinte salée de l'adresse IP (jamais
l'adresse). La politique de confidentialité a sa section « Les e-mails de
Quiz Couple » dans les cinq langues : ce qui est gardé, pourquoi, la base
légale, la durée (trois ans après le dernier e-mail ouvert), le prestataire.

Chaque abonné a un jeton de désinscription (`jeton`, 32 hexadécimaux) : le
lien `lead-capture?d=<jeton>` dans chaque e-mail passe l'adresse en
`desinscrit` et affiche une page dans sa langue. Une adresse désinscrite
qui se redonne à la fin d'un test redevient `actif` : c'est un nouvel accord
explicite.

## La base

Table `abonnes` (migration `20261020100000_abonnes.sql`, appliquée par
`abonnes-base.yml`) : `email` (unique, en minuscules), `lang` (l'une des
cinq), `source` (« ebook » ou l'id de la page : `tester-couple`,
`toxique`...), `page`, `statut` (`actif`, `desinscrit`, `invalide`),
`consent_at`, `created_at`, `maj_le`, `desinscrit_le`, `derniere_source` et
`captures` (une adresse redonnée à la fin d'un autre test compte, sans
doublon), `verifie` (confirmée pour l'e-book, ou un e-mail reçu sans rebond),
`ip_hash`, `jeton`. Fermée à la clé publique, bornes de taille sur chaque
colonne, index sur la date, la source et le couple statut-langue.

Les leads de l'e-book déjà vérifiés y sont repris en source « ebook », en
français (le seul e-book), et `ebook-verify` y ajoute chaque nouvelle
adresse confirmée. La table `leads` reste telle quelle pour le circuit de
confirmation de l'e-book.

## L'admin

**Le taux de capture** (20 octobre 2026) : une cinquième tuile de l'onglet
Leads rapporte les nouvelles adresses aux écrans de résultat vus sur les
pages qui portent la porte (`/<page>/resultat/`, enregistrés par
resultat-url.js, lus par `get_trafic_pages` dans les cinq langues ; les
chemins par source sont écrits dans la page de l'admin au build,
`capturePages` dans generate.js). Aujourd'hui en grand, sept jours et la
période dessous, les fenêtres ne remontant pas avant le lancement de la porte
(`LANCEMENT_PORTE`, 19 octobre 2026) ; le tableau par source a les colonnes
« Résultats vus » et « Taux ». Les visites ne servent à rien ici : seuls ceux
qui arrivent au résultat d'un test à porte la voient. Le taux est un
plancher : un appareil qui a déjà donné son adresse voit ses résultats sans
porte, et son écran de résultat compte quand même.

L'onglet Leads lit `get_abonnes_tableau` (par `admin-stats`, jamais la clé
publique) : les totaux (abonnés, actifs, aujourd'hui, sept jours, période),
les abonnés **par source** avec la répartition par langue, **par langue**,
la courbe des jours, les cinquante dernières adresses, et un bouton
**Exporter en CSV** (`admin-leads?vue=export`, les actifs avec langue,
source et date : c'est le fichier à importer dans l'outil d'envoi, par
langue). La liste de l'e-book (demandes, vérifications, clôture) reste en
dessous.

## Le parcours e-mail (24 octobre 2026)

Thomas : « une personne vient sur quiz couple, met son mail pour avoir des
résultats. On a son mail, X jours plus tard, un premier mail lui est envoyé
[...] Si le mail est reçu mais rien, alors on attend encore X jours et on
envoi un second mail. Si le mail est reçu et que ça converti, alors ça
s'arrête au premier mail [...] Réfléchi bien à tout, il ne faut pas que les
mails qui s'envoient ne soient pas les bons, ou que le tracking n'est pas
bon. »

### Ce qui part, et quand

| E-mail | Quand | À qui |
|---|---|---|
| `e1` | depuis le 29 octobre 2026, dans la minute qui suit l'adresse (lead-capture, anglais, français, italien et allemand, 180 par jour au plus) ; sinon le soir, vers 19 h à Paris, au moins 18 heures après l'adresse, au plus 7 jours (60 jusqu'au 29 octobre) | toute adresse active dont la source n'est pas l'e-book |
| `e2` | le soir, au moins 66 heures après `e1` (trois jours), au plus 30 jours | seulement si Brevo a dit que `e1` était remis, sans rebond, plainte ni désinscription |

Personne ne reçoit rien dès que son adresse est dans une évaluation (donnée
par l'une des deux personnes, ou au paiement) : ce sont alors les e-mails de
l'évaluation qui prennent le relais. Jamais deux e-mails du parcours à moins
de 44 heures, et jamais deux fois le même : une ligne par adresse et par
e-mail dans `emails_envois`, unique.

Quand le plafond du soir coupe la file, le plus en retard part d'abord
(migration `20261024190000_emails_ordre.sql`, 24 octobre 2026, Thomas : « La
priorité c'est en retard, puis s'ajoutent au quota les nouveaux du jour,
jusqu'à ce que tout soit rééquilibré ») : chaque e-mail est rangé à son
échéance, le moment où il pouvait partir, 18 heures après l'adresse laissée
pour `e1`, 66 heures après `e1` pour `e2`. Jusque-là, les adresses de moins
de 48 heures passaient en tête, puis `e2`, puis le retard, les plus récentes
d'abord : simulé sur la file du 24 octobre au soir (686 `e1` en attente,
environ 120 nouvelles adresses par jour, 97 % de remis), une partie du
retard aurait attendu près de quatre semaines son premier e-mail ; rangé par
échéance, plus personne n'attend plus de six jours environ, et la file
revient à l'équilibre au bout des mêmes trois semaines. Le plafond compte
tout, `e1` et `e2` ensemble, et jamais plus que les crédits que Brevo dit
rester ce soir-là moins dix : l'offre gratuite fait 300 envois par jour. La
file est dans l'admin : quand elle grossit de soir en soir, il faut l'offre
supérieure de Brevo, puis relever `plafond` dans `emails/reglages.mjs`.

Depuis le 27 octobre 2026, la file sert d'abord l'anglais, puis le
français, l'italien et l'allemand, l'espagnol en dernier ; dans une même
langue, le plus en retard d'abord (migration
`20261027120000_emails_langues.sql`, appliquée par `emails-base.yml`).
Thomas, ce jour-là : « ça fait 48h qu'il n'y a eu aucune conversion, alors
que dimanche on était presque à 8000 visites en une journée », puis « ok
vas-y » sur cette proposition. Depuis le lancement de l'évaluation, les
ventes sont toutes en anglais (trois couples sur les six allés au bout dans
cette langue), aucune en espagnol pour vingt-deux couples allés au bout, et
sept visiteurs hispanophones sur dix viennent d'Amérique latine, où l'e-mail
ne peut pas dire le prix de leur région (un abonné a une langue, pas de
pays). Conséquence sur l'offre gratuite : avec environ 225 adresses par jour,
dont un bon tiers en espagnol, et deux e-mails par adresse, les quatre autres
langues remplissent presque à elles seules le plafond du soir, et
l'espagnol ne reçoit presque plus rien ; un `e1` qui attend plus de 60 jours
sort de la file sans être parti. Pour remettre l'espagnol dans l'ordre
commun, une migration réécrit `emails_du_jour` sans le `CASE` de la langue.

Depuis le 28 octobre 2026, la file sert d'abord les adresses laissées dans
les 48 dernières heures, puis les `e2`, puis le reste des `e1`, les plus
récents d'abord dans chacun des trois groupes, et la langue en second
(migration `20261028120000_emails_recents.sql`) ; le soir n'envoie pas plus
de 100 e-mails tant que la retenue est posée (voir « 28 octobre 2026 : le
bilan du test A/B, la retenue »).

Au lancement, la file part avec tout le retard (766 adresses en attente de
`e1` le 24 octobre 2026). Thomas : « il faut vider la base actuelle sans
envoyer 900 mails d'un coup, faut faire par vague pendant plusieurs jours
jusqu'à ce que tout le retard soit rattrapé. » Le plafond s'en charge déjà
(290 par soir au plus), et les premiers soirs réels partent moins fort
(`montee` dans `emails/reglages.mjs`, `plafondDuSoir` dans `parcours.mjs`) :
le domaine d'envoi est neuf, et les messageries le jugent sur ses premiers
envois. Seuls comptent les soirs où quelque chose est vraiment parti. Le
premier soir (24 octobre 2026), 100 `e1` sont partis à 18 h 55, 150 le
lendemain. La montée prévue était 100, 150, 200 puis le plafond ; depuis le
26 octobre 2026 elle est 100, 150 pendant cinq soirs, 200 pendant deux, 250
un soir, puis le plafond (voir « 26 octobre 2026 : le premier audit »).
Depuis le 28 octobre 2026, la retenue (`retenue` dans `emails/reglages.mjs`,
100) l'arrête : aucun soir n'envoie plus, et les soirs retenus ne comptent
pas, si bien que la montée reprend à son palier quand on l'enlève.

### 26 octobre 2026 : le premier audit

Thomas : « Analyse toutes les campagnes de mails qui ont été mises en place
et vérifie que tout soit parfait [...] qu'on exploite bien les quotas
gratuits journaliers de brevo [...] tu peux même analyser les premiers
résultats des campagnes. » Ce qui a été lu, le matin du 26 octobre (les
chiffres viennent de `verif`, de `get_emails_tableau` et de l'onglet
Évaluation, jamais d'une personne) :

- **Les envois partent et arrivent.** Deux soirs, 250 `e1` (100 puis 150,
  les deux passages à 18 h 55, l'horloge pg_cron juste après le passage à
  l'heure d'hiver), 235 remis (94 %), 5 rebonds durs (adresses supprimées),
  9 rebonds doux, 0 désinscription, 0 plainte. Le webhook renvoie bien les
  remises, condition des `e2`. 202 des 250 adresses sont chez Gmail.
- **Les ouvertures.** Premier soir : 20 ouvertures uniques sur 97 remis au
  bout de 36 heures, dont 9 automatiques d'Apple Mail, soit 11 % de
  personnes (le français à 16 %, l'anglais à 10 %, l'espagnol à 6 %) : bas,
  mais c'est l'onglet Promotions d'un domaine inconnu. Deuxième soir : au
  bout de 13 heures, 4 ouvertures sur 138 remis, toutes automatiques, aucune
  personne, dans les deux versions du test A/B ; et les rebonds doux sont
  passés de 1 sur 100 à 8 sur 150, dont 5 chez Gmail. Ce sont les deux signes
  d'un domaine neuf que Gmail commence à freiner quand le volume monte. D'où
  le palier à 150 pendant cinq soirs. `verif` donne désormais chaque
  campagne avec ses chiffres d'ensemble et la somme par messagerie
  (`statsByDomain`, dix remis au moins), pour relire ça chaque matin ; les
  raisons des rebonds doux se lisent dans Brevo (statistiques de la
  campagne), le webhook ne les garde pas.
- **Les clics : zéro.** Aucun clic sur 235 remis, aucune visite de la page
  de vente avec une source `email-e1` ou `email-e1-sobre` (le compteur
  marche : la source est lue dans l'adresse par `arrivee()` et acceptée par
  `sourcePropre`). Sur 11 ouvertures humaines, un ou deux clics étaient
  attendus ; trop peu pour conclure sur le texte, assez pour dire que le
  parcours n'a encore rien rapporté. Le test A/B ne départage rien tant que
  personne n'ouvre.
- **Les quotas.** L'offre gratuite de Brevo donne 300 crédits par jour,
  remis à 300 chaque soir ; le parcours en garde 10 pour les essais. Mais la
  porte des résultats laisse environ 225 adresses par jour (284 adresses de
  moins de 48 heures dans la file ce matin, 899 en attente en tout), et
  chaque adresse appelle deux e-mails : 225 `e1` et environ 210 `e2` par
  jour, 435 pour 290 possibles. La file ne se résorbe donc jamais sur
  l'offre gratuite : elle grossit d'environ 150 par jour, et comme
  `emails_du_jour` sert le plus en retard d'abord (la règle de Thomas du
  24 octobre, écrite quand on pensait rattraper le retard), les `e1`
  partiraient à des adresses vieilles d'une semaine pendant que celles de la
  veille attendent, et les `e2` (échéance à `e1` + 66 h, plus récente que le
  retard des `e1`) ne partiraient presque jamais. Trois issues, à trancher
  par Thomas : l'offre Starter de Brevo (plus de plafond journalier ; le
  palier de 20 000 e-mails par mois suffit, autour de 30 $ par mois d'après
  les comparateurs, à vérifier sur la page de Brevo), ou rester gratuit en
  servant d'abord les `e2` dus puis les `e1` les plus récents (les plus
  vieux sortent de la file après 60 jours sans rien recevoir), ou rester
  gratuit avec le seul `e1` (225 par jour tiennent dans 290). Rien à payer
  tant que les e-mails ne produisent pas un clic : d'abord savoir où ils
  arrivent (Google Postmaster Tools sur quiz-couple.com, que seul Thomas
  peut ajouter ; deux essais envoyés ce matin dans sa boîte Gmail pour voir
  l'onglet où ils tombent).
- **Les e-mails de l'évaluation (Resend, 100 par jour).** Depuis le
  21 octobre : 18 « rapport prêt », 21 rappels, 3 liens de rapport, 0 reprise
  (le drapeau `a_reprise` n'existe que depuis le soir du 25 octobre, les
  premières partent 48 heures plus tard), aucune erreur d'envoi. Les trois
  ventes ont toutes eu l'e-mail « rapport prêt » avant de payer, aucune
  n'est venue d'un rappel. Les plafonds (40 rappels et « prêt », 40
  reprises, 40 liens, réserve à 60 envois tous genres) tiennent sous 100,
  sauf un cas limite : les confirmations de l'e-book (40 par jour au plus,
  `ebook-verify`) ne sont pas comptées dans la réserve ; 60 + 40 = 100 un
  jour de pointe, et le lien d'un rapport payé serait refusé. À corriger si
  l'e-book repart.
- **Les textes** ont été relus dans les cinq langues (sujets, aperçus,
  corps, version sobre, e-mails de Resend) et rendus en aperçu à 420 px :
  rien à corriger.

**Les adresses de l'e-book n'entrent pas dans le parcours** : leur case
disait « me contacte occasionnellement à des fins informationnelles », pas
des offres. Celle de la porte des résultats dit « les conseils et
nouveautés de Quiz Couple », et la politique de confidentialité nomme
l'évaluation de couple avec ses offres.

### 28 octobre 2026 : le bilan du test A/B, la retenue

Le rappel demandé par Thomas le 24 octobre (« on regarde d'ici 3 jours les
résultats »). L'e1 du 25 au 27 octobre, d'après la section « Le test A/B »
de `verif` (chiffres d'ensemble des campagnes, jamais une personne) :

| | Maquette | Sobre |
|---|---|---|
| Envoyés / remis | 221 / 210 | 229 / 211 |
| Ouvertures | 6, dont 4 par Apple Mail | 6, dont 5 par Apple Mail |
| Clics | 8 | 0 |
| Désinscriptions, plaintes | 0 | 0 |
| Visites de la page de l'évaluation | 2 | 0 |
| « Commencer », évaluations, ventes | 0 | 0 |

- **Rien à départager :** hors Apple Mail (qui charge d'office chaque
  e-mail reçu), 2 vraies ouvertures pour la maquette et 1 pour la version
  sobre, sur 421 e-mails remis. Les 8 clics de la maquette viennent tous
  d'une seule campagne (anglais, 26 octobre, 20 remis) qui n'a eu qu'une
  ouverture, et d'aucune adresse Gmail, iCloud ou Hotmail (`statsByDomain`) :
  selon toute vraisemblance des filtres de sécurité de messageries
  d'entreprise, qui ouvrent chaque lien pour le tester. Les 2 visites
  peuvent aussi venir des e-mails du 24, qui portent le même lien. L'e2 du
  test n'était pas parti : le 27, les 150 places étaient allées à des `e1`
  anglais en retard, et 97 `e2` attendaient.
- **Presque personne n'ouvre :** hors Apple Mail, environ une personne sur
  dix le premier soir (24 octobre, avant le test), puis 0 sur 136 le 25,
  3 sur 140 le 26 et 0 sur 144 le 27. Le pixel marche (Apple Mail le
  déclenche dans les deux versions), et le DNS du domaine d'envoi est en
  règle (les deux clés DKIM de Brevo publiées, DMARC hérité de
  quiz-couple.com en `quarantine`, qui passe par l'alignement DKIM). Huit
  adresses sur dix sont chez Gmail : un domaine neuf, un premier soir peu
  ouvert, des rebonds doux qui montent le deuxième soir, puis plus
  personne, c'est le signe que Gmail range nos e-mails dans les spams, où
  il ne charge pas les images (même une personne qui ouvre n'y est pas
  comptée). Brevo compte « remis » un e-mail arrivé dans les spams : seul
  Google Postmaster Tools peut le confirmer.
- **Ce qui a été fait (Thomas : « vasy ») :** deux essais du jour (e1 en
  français, maquette et sobre) vers infoquizcouple@gmail.com, pour voir
  l'onglet où ils tombent ; la retenue à 100 par soir au lieu des 200 puis
  300 prévus (envoyer plus dans les spams enfonce le domaine) ; et la file
  qui sert d'abord les adresses de moins de 48 heures, les plus récentes en
  premier, parce que ceux qui viennent de faire un test se souviennent du
  site et ouvrent, et que c'est ce que Gmail regarde. Rangée par échéance,
  avec 1 048 `e1` en attente pour 150 places, une adresse du jour attendait
  des jours, puis recevait l'e-mail d'un site qu'elle avait oublié. C'est
  l'ordre du premier jour, la langue en second : à 100 par soir, les
  adresses récentes remplissent à peu près le soir à elles seules, les `e2`
  et le retard attendent que le plafond remonte.
- **Ce qui reste à Thomas :** inscrire `mail.quiz-couple.com` dans Google
  Postmaster Tools (réputation du domaine et part rangée en spam chez Gmail,
  jour par jour, dès que le volume suffit).
- **La suite :** le test A/B continue ; on le relit, e2 compris, quand les
  ouvertures reviennent, et on enlève alors la retenue par une PR
  (`retenue: null`).

### 29 octobre 2026 : l'e1 dans la minute, la file sur sept jours

Thomas demandait si l'on exploitait assez les quotas : le soir n'envoyait
que 100 e-mails sur les 300 de l'offre gratuite, et plus de mille
attendaient. La lecture de ce matin-là (`verif` et `get_emails_tableau`) :

- **Le volume dépasse l'offre gratuite :** environ 220 nouvelles adresses
  par jour (781 `e1` en attente le 24 au soir, 1 146 le 29 au matin, plus
  650 envoyés entre-temps). Deux e-mails par adresse, c'est environ 400
  envois par jour, plus que les 300 de l'offre gratuite, quel que soit le
  réglage. Aucun des 236 `e2` en attente n'était encore parti.
- **Presque personne n'ouvre :** hors Apple Mail, 10 ouvertures sur 91
  e-mails remis le premier soir, puis environ 6 sur 500. Le lot du 28 au
  soir, lu le lendemain : 2 sur 91. Les 650 e-mails ont amené 4 visites sur
  la page de l'évaluation, aucune évaluation, aucune vente (les cinq ventes
  du moment venaient du site).

Thomas : « Vas-y et non pour brevo payant ». Ce qui a changé (migration
`20261029120000_emails_immediat.sql`, appliquée par `emails-base.yml`) :

- **L'e1 part de lead-capture, une minute après l'adresse.** La minute
  laisse le temps de donner son prénom, et le prénom donné le fait partir
  tout de suite. L'envoi passe par l'API transactionnelle de Brevo, avec le
  même HTML que la campagne du soir. La personne est encore sur le site et
  reconnaît l'expéditeur, et c'est sur les ouvertures que Gmail juge un
  domaine d'envoi neuf. `emails_immediat_prendre` fait les contrôles du soir
  (adresse active, pas l'e-book, pas dans une évaluation, pas d'`e1` déjà
  parti), regarde la langue et le plafond du jour, et écrit la ligne d'envoi
  avant l'envoi : une fonction qui s'arrête au mauvais moment ne fait jamais
  partir l'`e1` deux fois. Quand Brevo refuse, `emails_immediat_resultat`
  rend la ligne et l'adresse attend le soir ; quand Brevo ne répond pas, la
  ligne reste.
- **Les langues :** anglais, français, italien et allemand. L'espagnol n'a
  pas d'envoi immédiat, puisque l'e-mail ne peut pas annoncer le prix de
  l'Amérique latine (décision du 27 octobre) ; ses `e1` passent le soir,
  après les `e2`.
- **Le budget de l'offre gratuite :** 180 e-mails immédiats par jour au plus
  (jour de Paris, `immediat.parJour` dans `emails/reglages.mjs`), plus la
  retenue du soir (100) et la marge des essais (10) : 290 sur 300. Le soir
  lit toujours les crédits qui restent chez Brevo avant de partir.
- **Les modèles :** chaque passage du soir écrit dans `emails_modeles` le
  HTML de l'`e1` (cinq langues, deux versions du test A/B), les phrases
  d'accroche de chaque famille de test et la salutation, et dans
  `emails_reglages` les réglages de `emails/reglages.mjs`. Un modèle vaut
  30 heures : sans passage pour le refaire, plus rien ne part tout de suite
  et la file du soir reprend les adresses. Le mode `arret` arrête aussi
  l'envoi immédiat, au passage suivant.
- **Le désabonnement en un clic :** chaque `e1` immédiat porte l'en-tête
  `List-Unsubscribe` vers le lien personnel de lead-capture (`?d=<jeton>`),
  que les messageries appellent en POST (RFC 8058). Le bouton « Se
  désabonner » de Gmail évite que les gens passent par « Signaler comme
  spam ».
- **Le webhook transactionnel :** créé par l'action `installer`, à la même
  adresse et avec la même clé que celui des campagnes. Ses événements
  portent l'identifiant du message au lieu du numéro de campagne, et
  `emails_evenement` retrouve l'envoi par lui. Sans lui, aucune remise ne
  reviendrait et aucun `e2` ne suivrait un `e1` immédiat.
- **La file du soir garde un `e1` sept jours, au lieu de 60 :** une adresse
  laissée il y a plus d'une semaine n'ouvre presque jamais l'e-mail d'un
  site qu'elle a oublié, et c'est ce genre d'envoi qui fait marquer en spam.
  Les adresses restent dans `abonnes`. Le soir sert d'abord les `e1` de
  moins de 48 heures que l'envoi immédiat n'a pas faits, puis les `e2`, puis
  les `e1` plus anciens, puis l'espagnol.
- **Les chiffres :** `verif` dit l'état de l'API transactionnelle, du
  webhook, de la clé chez Supabase, des réglages et des modèles, ce qui est
  parti dans la journée, et les chiffres d'ensemble des `e1` immédiats par
  version du test A/B (étiquettes `parcours-e1-a` et `parcours-e1-b`,
  jamais par personne ; les essais ont leur étiquette, `essai-immediat`,
  et n'y comptent pas). L'admin compte les `e1` partis tout de suite
  (`e1:immediat` dans `emails_compteurs`). La politique de confidentialité
  dit « peu après » au lieu de « le lendemain ».
- **Part-il pour tout le monde ?** Savoir qu'un `e1` part ne suffit pas :
  `verif` compte aussi les adresses arrivées depuis minuit (heure de Paris ;
  le premier jour, depuis la mise en service, `MISE_EN_SERVICE` dans
  `emails/immediat.mjs`), par langue, celles qui pouvaient recevoir l'`e1`
  tout de suite (actives, laissées à une porte des résultats, dans une
  langue de l'envoi immédiat) et ce qu'il en est advenu : parti tout de
  suite, dans la minute d'attente, ou rien (`bilanArrivees`). Une adresse
  sans rien est dans une évaluation, au-delà du plafond du jour, ou perdue
  en route : la section « le journal de lead-capture » donne, depuis le
  même instant, les raisons que la fonction écrit (jamais `arret` ni
  `deja`), les refus de Brevo et les erreurs, puis les messages du moteur
  des fonctions (démarrages, arrêts, limites), où se verrait une tâche
  coupée avant la fin de sa minute d'attente : un worker vit 150 secondes
  au plus sur l'offre gratuite de Supabase, tâches de fond comprises. Les
  logs se lisent par l'API de gestion (`journaux` de
  `emails/supabase-gestion.mjs`, le point d'entrée de
  `supabase-inventaire.yml`), vingt-quatre heures au plus ; les messages
  ne contiennent jamais d'adresse.

Mise en route : après la fusion, l'action `essai-immediat` de
`brevo-reglages.yml` envoie l'`e1` immédiat de chaque version vers une
adresse `+immediat` (de quoi voir que Brevo accepte la requête, et où
l'e-mail arrive), puis l'action `installer` pose la clé de l'API chez
Supabase (`BREVO_API_KEY`), crée le webhook transactionnel et écrit les
réglages et les modèles : les envois immédiats commencent là. Le lendemain,
`verif`.

### Ce que dit chaque e-mail

Les textes sont dans `emails/textes/<langue>.json`, le gabarit dans
`emails/gabarit.html` : la maquette de Claude Design que Thomas a fait
préparer (ses marqueurs `[[...]]` sont ceux de `contenu.mjs`). Les premiers
essais avaient un gabarit provisoire et des paragraphes ; Thomas : « Y'a trop
de texte ! C'est pas assez marketing avec des bullet points rapide et
tout ! ». D'où, de haut en bas : les deux personnages et leur bulle
(« Coucou Julie ! »), un titre, une phrase (le champ `INTRO`), quatre ou
cinq coches de quelques mots avec l'essentiel en gras, une ligne pour la
façon seul(e), le ticket du prix (le prix habituel barré pendant une
réduction, et à côté le code ou le prix par personne), le bouton, une
petite ligne sous le bouton, la signature de Thomas, trois cartes « À voir
aussi » (langage de l'amour, qui connaît le mieux l'autre, tu préfères) et
la bande Instagram. Thème clair seul : sans règle sombre, Apple Mail garde
les couleurs. Le français tutoie, comme la maquette. Les images sont dans
`public/email/` et servies en `https://quiz-couple.com/email/` (une carte
du tu préfères par langue, son texte étant dans l'image). Les commentaires
du gabarit ne partent pas (`sansCommentaires`), sauf ceux qui s'adressent à
Outlook.

Le pied dit pourquoi la personne reçoit l'e-mail, le nom de l'éditeur
(« Quiz Couple · Visibilitea ») et trois liens : le site, les mentions
légales (l'identité complète du vendeur y est) et la désinscription. Jamais
l'adresse postale (Thomas, 24 octobre 2026 : « c'est mon adresse perso ») :
la loi française demande l'identité de l'expéditeur et un moyen de se
désinscrire (L34-5 du Code des postes et des communications électroniques,
article 20 de la LCEN), et Brevo le seul lien de désinscription. Seule la loi
américaine (CAN-SPAM) veut une adresse postale dans un e-mail commercial ;
si un jour une part des envois anglais part vers les États-Unis, une adresse
de domiciliation ou une boîte postale fera l'affaire.

- `e1` (« 100 questions pour faire le point à deux ») : le titre de la page
  de vente mis à deux (« Faites le point à deux, sans aller chez un pro »),
  une phrase écrite pour la famille du test (`score`, `projet`, `doute` de
  `BILAN_ENTREES`, « general » sinon) qui nomme l'évaluation de couple,
  quatre coches (100 questions sur 12 domaines, chacun répond sur son
  téléphone, des questions qui s'appuient sur plus de trente études, comme
  la page de vente en a le droit, `docs/bilan/RECHERCHE.md`, le rapport qui
  compare et dit de quoi parler en premier), la façon seul(e), le ticket du
  prix (« −20 % en ce moment, déjà appliqué au paiement » : le code ne s'écrit
  plus, il s'applique tout seul), le bouton « Voir comment ça marche », « les
  questions sont gratuites, tu paies à la fin », la signature et un PS : la
  phrase de Thomas en haut du prix de la page de vente (`lp.prix.accroche` de
  `{langue}/bilan.json`, lue à la source).
- `e2` (« Compte commun ou chacun son argent ? ») : une phrase de rappel,
  puis une vraie question des cent, telle que l'évaluation la pose (`arg1`,
  « Votre argent dans le couple, idéalement... », ses quatre réponses en
  carte, lues dans `{langue}/bilan-questions.json`), ce que le rapport en fait
  (même réponse, un accord ; « Tout en commun » contre « Chacun son argent »,
  il explique pourquoi ça compte et donne des questions pour en parler),
  trois coches sur le reste du rapport (sujets décisifs, quatre conversations
  à avoir, comment chacun vit le couple), la façon seul(e), le ticket avec le
  prix par personne (« moins qu'une place de ciné »), le bouton, et la séance
  chez un conseiller conjugal (le chiffre de la page de vente dans chaque
  langue). Les workflows qui envoient (`emails-parcours.yml`,
  `brevo-reglages.yml`) récupèrent donc aussi les dossiers `fr`, `en`, `es`,
  `de` et `it`.
- Le test lui-même n'est jamais nommé : « A couché avec un(e) autre ? » ou
  « Couple toxique » dans une boîte de réception, ce serait indiscret.
- Le prix vient de `coeur.mjs` de l'évaluation, comme sur le site ; la
  réduction n'est écrite que si elle vaut encore le lendemain de l'envoi.
- Les liens mènent à la page de l'évaluation de la langue avec
  `?src=email-e1` ou `email-e2` (et `mode=solo#facons` pour la façon seul(e)) :
  `bilan.js` les lit puis les retire de l'adresse, et l'onglet Évaluation
  compte les visites, les évaluations et les ventes par source. Rien dans le
  lien ne désigne la personne.

Une campagne Brevo par e-mail et par langue ; ce qui change d'une personne à
l'autre passe par deux champs du contact, remplis par Brevo à l'envoi :
`SALUTATION` (« Coucou Julie ! » ou « Coucou ! », dans la bulle) et `INTRO`
(la phrase de sa famille de test). `LANGUE` et `PARCOURS` (le soir du
dernier envoi, qui marque les contacts du parcours) servent au tri chez
Brevo ; la famille du test n'y va pas, elle ne sert pas à l'envoi. Il ne reste dans le HTML envoyé que `{{ contact.SALUTATION }}`,
`{{ contact.INTRO }}` et `{{ unsubscribe }}` ; `verifier` refuse tout autre
marqueur (le langage de modèles de Brevo lit `{{`, `{%` et `{#`).

### Les mots (24 octobre 2026 au soir)

Thomas, le soir du premier envoi : « Est-ce que tu penses que les mails sont
parfaits ? Est-ce que les mots sont bien choisis ? En copywriting, avec des
mots humains pas IA ? ». Ils ne l'étaient pas. Propres, mais écrits comme une
fiche produit, avec les défauts que la section « Tonalité de rédaction » de
CLAUDE.md interdit :

- le tutoiement de la bulle (« Coucou Julie ! », « tu paies ») mélangé au
  vouvoiement du titre et du sujet (« Faites le point sur votre couple »,
  « êtes-vous ») : on écrit désormais « tu » à la personne et « vous deux »
  au couple ;
- des formules toutes faites : « Envie d'aller plus loin ? », « sur la même
  longueur d'onde » (et leurs équivalents dans les quatre autres langues,
  qu'un test refuse maintenant) ;
- les mêmes puces moulées d'un bout à l'autre (« **X**, Y » cinq fois) ;
- un pronom sans antécédent (« Fais-la seul(e) » sans que l'évaluation soit
  nommée) et un accord qui ne suivait pas (« notre test le plus complet »,
  puis « construite ») ;
- un code de réduction écrit dans le ticket alors qu'il s'applique tout seul
  (« dois-je le taper ? ») ;
- rien de concret : aucune question de l'évaluation, aucun exemple de ce que
  dit le rapport, d'où l'exemple de l'e2 ;
- une ligne fausse la plupart du temps (« Déjà commencée ? Elle t'attend là
  où tu t'étais arrêté(e) » : vrai sur le même téléphone seulement, et une
  adresse donnée à une évaluation ne reçoit pas le parcours).

Dans les e-mails de l'évaluation (Resend), la relance citait « Peu de couples
prennent un jour le temps de faire ce point... », une généralité qu'on ne
peut pas prouver : elle dit maintenant « Le plus long est fait, vous avez
répondu tous les deux. Il ne reste que la lecture ! ». Le « rapport prêt » ne
parle plus de « vos deux séries », et la puce du solo dit « Ce que {autre}
répondrait selon vous » (l'allemand disait « ce que tu attends de {autre} »).

### L'onglet Promotions de Gmail

Thomas, le même soir : « c'est relou les mails arrivent dans "promotion" chez
les gens et pas dans la boîte mail ». Ce qu'on sait :

- Gmail ne publie pas ses règles ; il range chaque message pour chaque
  destinataire, d'après l'expéditeur, le contenu, la mise en page, les liens
  et ce que la personne a fait des messages précédents. Un envoi en nombre
  avec des images, un prix, une réduction, plusieurs liens et un lien de
  désinscription part presque toujours dans Promotions. Promotions est dans
  la boîte de réception, ce n'est pas du spam.
- Brevo écrit lui-même qu'il n'a aucune prise sur l'onglet ; il conseille de
  demander aux abonnés d'ajouter l'adresse d'envoi à leurs contacts, ou de
  faire glisser le message dans « Principale » (Gmail propose alors de le
  faire pour les suivants).
- Les annotations de l'onglet Promotions (un badge de réduction, une image
  d'aperçu, en JSON-LD ou en microdonnées) rendent un message plus visible
  dans Promotions, sans inscription selon la documentation de Google (mise à
  jour du 8 septembre 2026), mais « The annotation has no effect on the Gmail
  tab classifier » : elles ne font pas changer d'onglet.
- Ce qui joue pour l'onglet Principal, d'après les guides des outils d'envoi
  (pas de Google) : un message qui ressemble à un message de personne à
  personne, une seule image ou aucune, un seul lien, pas de prix ni de
  réduction, un expéditeur qui porte un prénom, et des réponses. Rien ne le
  garantit.

C'est un choix entre la maquette que Thomas a voulue (« plus marketing »,
donc Promotions) et un e-mail sobre de Thomas, plus personnel. Thomas a
préféré mesurer : c'est le test A/B de la section suivante.

### Le test A/B (25 octobre 2026)

Thomas : « On peut peut-être faire de l'AB test ? Tu envoies 50 % de mail
promo et 50 % de mails sobres, et on regarde d'ici 3 jours les résultats
ok ? ».

- **Les deux versions :** « a », la maquette (`gabarit.html`) ; « b », un
  e-mail sobre signé de Thomas (`sobre.html`, textes `sobre` de
  `emails/textes/<langue>.json`) : du texte noir sur fond blanc, aucune
  image, aucun bouton, un seul lien dans le texte (la page de l'évaluation),
  le prix dit une fois dans une phrase, « Si tu as une question, tu peux
  répondre directement à cet e-mail », et l'expéditeur « Thomas de Quiz
  Couple » (Thomas from, von, di) à la même adresse d'envoi. Le sujet et
  l'aperçu sont les mêmes que ceux de la maquette : seul le corps change, et
  c'est lui qu'on compare. L'e2 sobre garde la question d'exemple (compte
  commun ou chacun son argent) et ce que le rapport en fait.
- **Qui reçoit quoi :** chaque adresse a sa version, tirée de son empreinte
  (`versionDe` dans contenu.mjs : premier octet du SHA-256 de l'adresse en
  minuscules, pair « a », impair « b ») : la moitié à peu près de chaque
  côté (1 009 et 991 sur 2 000 adresses d'essai), la même version pour l'e1
  et l'e2, rien à garder en base. Un e2 dont l'e1 est parti avant le premier
  soir du test (le 24 octobre au soir, cent e1 en maquette) reste en
  maquette (`versionPour` dans parcours.mjs, qui lit la date de l'e1 dans
  `depuis`).
- **Les campagnes :** une par e-mail, par langue et par version, sur sa
  propre liste du soir (« Parcours · e1 · fr · b · 2026-10-25 18:55 ») ;
  le ménage reconnaît les noms avec et sans version.
- **Ce qu'on mesure :** les liens de la version sobre portent leur propre
  source (`?src=email-e1-sobre`, `email-e2-sobre`), comptée par l'onglet
  Évaluation comme les autres (visites de la page, « Commencer »,
  évaluations créées, paiements ouverts, ventes, montant) ; et Brevo donne
  pour chaque campagne ses chiffres d'ensemble (envoyés, remis, ouvertures,
  clics, désinscriptions, plaintes, rebonds). Avec le suivi anonymisé,
  Brevo compte toujours les ouvertures et les clics d'une campagne, sans les
  rattacher à une personne (centre d'aide de Brevo, articles sur le suivi
  anonymisé et sur la recommandation de la CNIL) : on ne lit que ces
  totaux.
- **Le bilan :** section « Le test A/B » de l'action `verif` de
  brevo-reglages.yml (`emails/ab.mjs`) : une ligne par e-mail et par
  version, toutes langues et tous soirs confondus depuis `abDepuis`. Une
  campagne n'est jamais montrée seule : une campagne de trois personnes
  dirait qui a ouvert.
- **Ce qu'on peut en conclure au bout de trois jours :** les soirs du 25,
  26 et 27 octobre font à peu près 275 e1 par version (150, 200, puis 300
  moins les e2 du 27) ; les e2 du 27 vont tous à la cohorte du 24, en
  maquette, et les premiers e2 du test partent le 28. Le 28 au matin, on
  compare donc l'e1 seulement. Les ventes seront trop peu nombreuses pour
  conclure ; les clics et les visites de la page disent une tendance, et
  seul un écart net (du simple au double) se lit à cette taille. Les
  ouvertures sont gonflées par Apple Mail (Brevo les compte à part dans
  `appleMppOpens`) et ne disent pas l'onglet : personne ne peut savoir dans
  quel onglet de Gmail chaque e-mail est arrivé. Les réponses à la version
  sobre arrivent dans infoquizcouple@gmail.com et comptent aussi.
- **L'arrêter :** une PR qui met `ab: false` et la version retenue dans
  `version` (reglages.mjs) ; `verif` écrit alors « arrêté » et garde les
  chiffres du test.

### Le suivi, sans pistage

La recommandation de la CNIL sur les pixels de suivi dans les e-mails
(contrôles depuis juillet 2026) demande un consentement à part pour suivre
les ouvertures et les clics d'une personne ; on ne l'a pas demandé. Rien ne
dépend donc des ouvertures ni des clics :

- **remis, rebonds, plaintes, désinscriptions** : le webhook « marketing »
  de Brevo, et depuis le 29 octobre 2026 le webhook transactionnel pour
  l'`e1` immédiat (fonction `brevo-webhook`, clé dans l'adresse, secret
  `BREVO_WEBHOOK_CLE`), appellent `emails_evenement`. Un rebond dur supprime
  l'adresse (Thomas : « on supprime le mail de la BDD et ça s'arrête
  là ») ; un rebond doux arrête le parcours sans la supprimer (boîte pleine,
  serveur indisponible ce soir-là) ; une plainte ou une désinscription la
  passe en `desinscrit`. Chaque événement a sa colonne dans
  `emails_envois` : l'ordre d'arrivée ne change rien, un événement reçu
  deux fois ne compte qu'une. Brevo réessaie un 429 et abandonne tout autre
  4xx ou 5xx : la fonction répond 429 quand la base ne répond pas.
- **la conversion** : l'adresse dans une évaluation (ce que la personne a
  fait elle-même), et les sources `email-e1` et `email-e2` de l'onglet
  Évaluation.
- **le filet** : chaque soir, les contacts du parcours bloqués chez Brevo
  depuis trois jours passent en `desinscrit`, au cas où le webhook en
  aurait manqué un.
- **le test A/B** : les seuls chiffres d'ouverture et de clic qu'on lit sont
  les totaux de chaque campagne chez Brevo, additionnés par version (section
  précédente) ; rien ne se décide pour une personne d'après ce qu'elle a
  ouvert.

Le réglage de Brevo qui anonymise les ouvertures et les clics des contacts
sans consentement au suivi doit être activé : sans lui, Brevo suit chaque
personne pour son propre tableau de bord, même si nous n'en faisons rien.

### L'envoi du soir

`emails/parcours.mjs`, workflow `emails-parcours.yml`, déclenché par pg_cron
(`emails_lancer`, à 16 h 55 et 17 h 55 UTC : l'un des deux tombe entre
18 h 30 et 19 h 30 à Paris, été comme hiver) ; l'horaire du workflow ne sert
que de secours. Dans l'ordre :

1. le mode (`emails/reglages.mjs` : `arret`, `blanc`, `reel`, changé par une
   PR) et la fenêtre (18 h à 21 h à Paris) ;
2. le passage du jour (`emails_passages`) : un seul par soir, même en
   forçant ;
3. la reprise d'un passage interrompu : une ligne `prepare` sans campagne,
   ou avec une campagne restée brouillon, s'efface et la personne revient
   dans la file ; une campagne partie fait passer ses lignes en `envoye` ;
4. le filet des désinscriptions ;
5. la file (`emails_du_jour`), coupée aux crédits de Brevo (moins dix pour
   les essais), au plafond et à la montée en charge des premiers soirs,
   jamais plus que la retenue quand elle est posée, puis par e-mail et par langue : les lignes
   `prepare`, les contacts et leurs champs, mis dans la liste du soir au
   même appel (Brevo répond 400 à un ajout séparé quand le contact y est
   déjà), la liste relue (seuls ceux qui y sont partent ; Brevo peut mettre
   quelques secondes à montrer un contact qu'il vient d'ajouter, donc on la
   relit cinq secondes puis quinze secondes après si quelqu'un manque ; un
   contact toujours absent est retiré de la liste avant la campagne, puisque
   sa ligne s'efface et qu'il revient dans la file : sinon il recevrait
   l'e-mail deux fois ; plus d'un absent sur dix arrête tout), la campagne,
   l'envoi, les lignes en `envoye`. La
   campagne n'a pas de `tag` : l'offre gratuite le refuse (405). Une adresse que Brevo refuse passe en
   `invalide` ; plus d'un refus sur dix, c'est un problème chez nous ou chez
   Brevo, et le passage s'arrête sans rien marquer ;
6. le ménage chez Brevo : les listes du soir de plus de deux jours, et les
   contacts du parcours que notre base n'a plus en actif (rebond,
   désinscription, purge de `rgpd_menage`). Brevo n'est qu'un tuyau : il ne
   garde que les adresses abonnées.

Le journal ne contient jamais une adresse.

### Mettre en route

1. Fusion de la PR : `emails-base.yml` applique la migration
   `20261024120000_emails_parcours.sql`, `deploy-functions.yml` déploie
   `brevo-webhook`.
2. `brevo-reglages.yml`, action `installer` : champs, dossier, liste
   « Essais », clé du webhook chez Supabase et webhook chez Brevo. Puis
   `verif` : tout doit être « ok ».
3. Action `essai` : les e-mails arrivent dans la boîte donnée, une adresse
   `+variante` par famille de test. On vérifie le rendu, les liens, et que
   « Se désinscrire » marche.
4. Action `blanc` : qui recevrait quoi ce soir, sans rien envoyer.
5. Une PR passe `mode` à `reel`. Fait le 24 octobre 2026 au soir (Thomas :
   « si tu penses que tout est parfait et fonctionnel à 100 %, fonce ») :
   `verif` disait « Tout est prêt » (781 `e1` en attente) et le passage à
   blanc de 18 h 32 prévoyait 100 `e1` ce soir-là (30 en français, 32 en
   anglais, 18 en espagnol, 14 en italien, 6 en allemand).
6. Le lendemain, action `verif` : la section « Les derniers envois » donne
   les comptes de `emails_compteurs` (envoyés, remis, rebonds, plaintes,
   désinscriptions) et l'état des campagnes du parcours chez Brevo. Des
   remises à zéro le lendemain veulent dire que le webhook ne revient pas :
   sans elles, aucun `e2` ne part.

### Les tests

`node --test emails/test/*.test.mjs` (contenu dans les cinq langues, envoi
du soir contre une base et un Brevo en mémoire : blanc, réel, passage unique,
crédits, doublon, refus, reprise, ménage, filet ; modèles, réglages et essai
de l'`e1` immédiat) et
`node --test supabase/functions/_shared/emails/test/*.test.mjs` (lecture des
événements des deux webhooks, requête de l'`e1` immédiat). Les règles de la
migration (qui reçoit quoi, événements, droits ; pour l'`e1` immédiat, chaque
raison de ne pas l'envoyer, le plafond, la version du test A/B identique à
celle de Node, la ligne rendue sur refus, la remise retrouvée par
l'identifiant du message, la file de sept jours) ont été jouées sur un
Postgres 16 local, et lead-capture et brevo-webhook passent `deno check`. `node emails/apercu.mjs
<dossier>` écrit les 160 aperçus (deux e-mails, cinq langues, quatre
familles, avec et sans prénom, en maquette et en version sobre).

## 31 octobre 2026 : le néerlandais, et la panne du 30 octobre

**La panne.** Le néerlandais a rejoint les langues du site le 30 octobre 2026
(`LANGUAGES` de config.js). `emails/contenu.mjs` en tirait ses langues
(`LANGUES = LANGUAGES`) et lisait donc `emails/textes/nl.json`, qui n'existait
pas : l'envoi du soir échouait au chargement (ENOENT). Les deux passages du
30 octobre ont fini en erreur, aucun e1 ni e2 n'est parti ce soir-là, et l'e1
immédiat s'est arrêté dans la nuit, quand les modèles publiés le 29 au soir
(valables 30 heures) ont expiré. Corrigé le 31 octobre (#727) : le parcours ne
prend que les langues du site qui ont leurs textes et leur dossier
(`emails/textes/<langue>.json`, `<langue>/bilan-questions.json`,
`<langue>/bilan.json`), et un test le vérifie. Un passage lancé à la main à
15 h 31 (hors de la fenêtre, il ne fait que republier) a remis l'e1 immédiat
en route ; les adresses arrivées entre-temps passent par la file du soir, qui
garde un e1 sept jours.

**Le néerlandais** (lot 8h de docs/langues/nl/AVANCEMENT.md) : textes
`emails/textes/nl.json` (« je » à la personne, « jullie » au couple, la
relatiecheck, le prix au format néerlandais, la séance chez un
relatietherapeut « al snel 60 euro of meer »), carte « Zou je liever? » avec
le mot « of » (`public/email/voir-tu-preferes-nl.png`), e1 immédiat
(`immediat.langues`), page de désinscription (`regles.mjs`), place dans la
file du soir juste avant l'espagnol, qui reste le dernier, et colonne de
l'onglet Leads. capture.js range désormais une adresse de page /nl/ en `nl`
(en anglais du 31 octobre au matin jusque-là ; celles-là gardent l'anglais).
Une langue ajoutée au site doit aussi entrer dans la liste sparse-checkout
d'emails-parcours.yml et de brevo-reglages.yml : sans son dossier, elle reste
hors du parcours.

## 3 novembre 2026 : la lecture des campagnes, et ce qui ferait ouvrir

Thomas : « regarde côté Brevo ce que donnent les campagnes de mail, regarde
quoi optimiser pour avoir plus d'ouvertures ». La lecture (`verif` de
`brevo-reglages.yml`, 18 h 28 UTC, chiffres d'ensemble des campagnes et des
étiquettes, jamais une personne) :

| | Remis | Ouvertures uniques | Clics uniques |
|---|---|---|---|
| `e1` dans la minute, maquette (API transactionnelle, depuis le 29 octobre) | 290 | 129 (44 %) | 7 (2,4 %) |
| `e1` dans la minute, sobre | 308 | 133 (43 %) | 14 (4,5 %) |
| Toutes les campagnes du soir depuis le 24 octobre | 1 098 | 51 (4,6 %, dont 28 par Apple Mail) | 58 |
| dont Gmail | 883 | 19 (2,2 %) | 1 |
| dont iCloud | 50 | 8 (16 %) | |
| `e2` par campagne (test A/B, maquette puis sobre) | 210 et 147 | 3 et 1 (1,4 % et 0,7 %) | 8 et 7 |

Aujourd'hui, 123 adresses sont arrivées (50 en anglais, 36 en espagnol, 26 en
français, 10 en italien, 1 en allemand) ; 84 `e1` sont partis dans la minute.
Dans la file du soir, 429 `e1` (97 de moins de 48 heures) et 613 `e2`
attendent ; les deux derniers soirs ont envoyé cent `e2` anglais chacun. Sur
la page de l'évaluation, les e-mails ont amené 22 visites, 2 « Commencer »,
1 évaluation, 0 vente.

Ce que ça dit :

- **Le même e-mail, du même expéditeur, sur le même domaine, est ouvert par
  44 % des gens quand il part dans la minute par l'API transactionnelle, et
  par 2 à 5 % quand il part le soir en campagne.** Deux causes, qu'on ne
  peut pas séparer sans essai : le moment (la personne est encore sur le site
  et reconnaît l'expéditeur) et le classement (une campagne tombe dans
  Promotions ou dans les spams chez Gmail, un envoi transactionnel dans la
  boîte de réception). Les deux plaident pour la même chose : ne plus rien
  envoyer en campagne.
- **L'`e2` est l'e-mail qui vend** (la vraie question des cent, le prix, la
  réduction), et c'est celui que personne n'ouvre : il ne part qu'en
  campagne, à cent par soir, et 613 attendent.
- **L'espagnol est perdu :** 36 adresses par jour, aucune n'a l'`e1` dans la
  minute (l'e-mail ne peut pas dire le prix de l'Amérique latine), toutes
  passent en dernier dans la file du soir, et l'`e1` n'y est gardé que sept
  jours : à cent par soir, pris par les `e2`, elles ne reçoivent rien, ou un
  e-mail qu'elles ouvrent à 2 %.
- **Le test A/B :** à ouvertures égales, la version sobre fait deux fois plus
  de clics que la maquette sur l'`e1` immédiat (14 contre 7, sur 300 remis
  chacune). C'est petit (une dizaine de clics d'écart) ; on relit à 500 remis
  par version avant de trancher. En campagne, rien à départager, comme le
  28 octobre.
- **Après l'ouverture, le problème est celui du site :** 22 visites pour 1
  évaluation et 0 vente, dans la proportion des visiteurs qui arrivent par
  Google.

Ce qui ferait ouvrir, par ordre de gain attendu (à décider par Thomas, parce
que chaque point change ce qui part, et que `emails/reglages.mjs` ne bouge
que par une PR) :

1. **Envoyer l'`e2` par l'API transactionnelle, comme l'`e1`.** Dans le
   passage du soir, `envoyerGroupe` créerait pour les `e2` un envoi par
   adresse (`smtp/email`, le corps de `corpsBrevo` qui existe déjà, avec
   l'en-tête `List-Unsubscribe` et l'étiquette `parcours-e2-a|b`) au lieu
   d'une liste et d'une campagne ; le webhook transactionnel retrouve déjà
   un envoi par son identifiant de message. Même budget (le soir, dans les
   300 envois par jour de l'offre gratuite), même fenêtre de 18 à 21 heures,
   même délai de 66 heures après l'`e1` remis. Si les ouvertures de l'`e2`
   passent de 1,4 % à quelques dizaines de pour cent, c'est le classement qui
   faisait tout, et il n'y a plus aucune raison de garder une campagne.
2. **Un `e1` espagnol sans prix, dans la minute.** L'`e1` dit « 100 questions
   pour faire le point à deux » ; le prix n'est que dans le ticket, que le
   gabarit sait omettre (`<!--prix-->`). Un `e1` espagnol sans ticket peut
   partir dans la minute comme les autres (ajouter `es` à
   `immediat.langues` et un modèle sans prix dans `emails_modeles`), et le
   prix se découvre sur la page, qui connaît la zone. Une adresse sur trois
   arrive en espagnol.
3. **Laisser le soir aux `e2` :** c'est déjà le cas de fait, la file sert les
   `e1` de moins de 48 heures (presque tous partis dans la minute), puis les
   `e2`. Avec le point 1, la retenue de cent par soir peut remonter, puisque
   ce ne sont plus des campagnes qui partent.
4. **Ce qui reste à Thomas :** inscrire `mail.quiz-couple.com` dans Google
   Postmaster Tools (c'est le seul endroit qui dit la part rangée en spam chez
   Gmail), et poser SPF et DMARC sur le domaine racine chez le registraire.
5. **Les sujets :** celui de l'`e1` (« 100 questions pour faire le point à
   deux ») et celui de l'`e2` (« Compte commun ou chacun son argent ? ») sont
   bons ; un sujet avec le prénom se testera quand l'`e2` partira en
   transactionnel, pas avant, pour ne mesurer qu'une chose à la fois.

### Mis en place le même soir

Thomas : « Ok pour les mails. J'ai déjà inscrit le site dans la postmaster,
tout est niquel aucun spam. » Postmaster Tools compte les plaintes des
personnes (« signaler comme spam »), pas les e-mails que Gmail range de
lui-même dans Promotions ou dans les spams : un taux de plainte nul dit
qu'on n'agace personne, pas que les campagnes arrivent dans la boîte de
réception. Les points 1 et 2 sont faits, le point 3 attend les chiffres :

1. **L'e2 part par l'API transactionnelle** (`REGLAGES.transactionnel`,
   `envoyerTransactionnel` dans emails/parcours.mjs). Le soir, à la même
   heure, dans le même plafond et la même retenue, une requête par personne
   (`POST /v3/smtp/email`, que Brevo limite à 1 000 requêtes par seconde,
   hors du compteur de 100 par heure des autres points d'entrée) : le HTML
   de la campagne rempli par `corpsBrevo` (bulle, accroche, lien de
   désinscription de lead-capture, en-têtes `List-Unsubscribe`), étiquette
   `parcours-e2-a` ou `parcours-e2-b`, aucun contact, liste ni campagne chez
   Brevo. La ligne d'envoi est écrite « envoye » avant la requête, comme pour
   l'e1 immédiat, puis reçoit l'identifiant du message ; un refus 4xx
   l'efface (une adresse mauvaise passe en invalide), une réponse manquante
   la garde (jamais deux fois le même e-mail), et plus de trois refus ou
   réponses manquantes d'un coup arrêtent le passage, les lignes des
   personnes pas encore servies effacées. Le compteur `e2:transactionnel`
   s'ajoute à `e2:envoye` (l'admin écrit « dont N hors campagne »).
   `20261103120000_emails_transactionnel.sql` (emails-base.yml) : un
   événement du webhook transactionnel qui arrive avant l'identifiant de son
   message se pose sur le dernier envoi hors campagne de l'adresse, et non
   plus sur son e1 immédiat. Les e1 du soir restent en campagne : à la même
   heure et aussi tard, ils disent ce que change le seul mode d'envoi.
2. **L'espagnol a son e1 dans la minute, sans prix** (`LANGUES_SANS_PRIX`
   de contenu.mjs, `es` dans `REGLAGES.immediat.langues`). Ses e-mails, e1
   et e2, maquette et version sobre, n'ont plus ni ticket, ni réduction, ni
   prix par personne : la note de l'e1 (« Las preguntas son gratis: pagas al
   final, una sola vez para los dos. ») prend leur place, et la page de
   l'évaluation montre le prix de la zone du téléphone. Dans la file du
   soir, l'e1 espagnol perd sa priorité 4. Le plafond de 180 e-mails
   immédiats par jour ne change pas : le 3 novembre, 123 adresses sont
   arrivées, dont 36 en espagnol.
3. **La retenue reste à 100** : l'e1 immédiat (180), la retenue (100) et la
   marge (10) font déjà 290 des 300 envois quotidiens de l'offre gratuite.
   Si l'e2 transactionnel s'ouvre comme l'e1 immédiat, l'étape suivante est
   d'envoyer aussi les e1 du soir par l'API et de supprimer les campagnes ;
   pour plus de volume, il faut l'offre payante de Brevo.

Vérifié avant la fusion : les migrations du parcours rejouées dans l'ordre
du workflow sur un Postgres 16 local (la remise d'un e2 arrivée avant son
identifiant se pose sur l'e2, la remise par identifiant aussi, l'espagnol
réservé pour l'envoi immédiat et en priorité 1 dans la file), les 75 tests
de `node --test emails/test/*.test.mjs supabase/functions/_shared/emails/test/*.test.mjs`,
et le rendu des quatre e-mails espagnols à 390 px. L'action « verif » de
brevo-reglages.yml donne les chiffres de l'e2 transactionnel par version
(« Les e-mails transactionnels, en chiffres ») : on les relit après trois
soirs, contre les 1,4 % d'ouvertures de l'e2 en campagne.

## 14 novembre 2026 : le lien de désinscription montrait du code

Une personne a écrit par la page de contact : « Please remove me from your
email listings. The link in the mail is not working. » Le lien en cause est
celui de la désinscription, pas les liens vers le site : tous ceux des e-mails
du parcours (192 aperçus, six langues, deux versions, `e1` et `e2`) mènent à
des pages qui existent.

**Ce qui se passait.** Les e-mails envoyés par l'API transactionnelle (l'`e1`
dans la minute depuis le 29 octobre, l'`e2` depuis le 3 novembre) portent le
lien `…/functions/v1/lead-capture?d=<jeton>&lang=<langue>`. La fonction
désinscrivait bien l'adresse, puis répondait une page HTML. Mais Supabase ne
sert pas de HTML sur son domaine : « GET requests that return text/html will
be rewritten to text/plain » (documentation des Edge Functions, pages Limits
et HTTP methods). La personne voyait le code de la page, et a cru que rien ne
s'était passé. Le désabonnement en un clic des messageries (POST, RFC 8058)
marchait, lui, puisqu'il n'affiche rien. Les campagnes du soir ont le lien de
Brevo, qui n'était pas touché.

**Ce qui change.** La fonction désinscrit, puis renvoie (303) vers
`https://quiz-couple.com/desinscription/#<langue>-<résultat>`, une page
statique du site (`public/desinscription/index.html`, en noindex) : « ok »,
« deja », « invalide » (lien mal formé, tronqué, ou adresse déjà effacée) et
« erreur » (la base n'a pas répondu), dans les six langues. Les deux derniers
ne promettent rien : ils donnent la page de contact pour se faire retirer à
la main. Les liens déjà envoyés passent par la même fonction : ils marchent
aussi. « Évaluation de couple · santé » vérifie la redirection et la page.

**Retirer une adresse à la main.** L'onglet Leads de l'admin cherche une
adresse (abonnés et e-mails du parcours partis, évaluations, liste d'attente
des célibataires, e-book) et la retire de tout ce qui peut lui écrire sans
qu'elle le demande : désinscrite du parcours (la synchro du soir l'efface chez
Brevo), rappels et reprises de ses évaluations coupés (jamais le lien d'un
rapport payé), adresse effacée de la liste d'attente. Une adresse désinscrite
est effacée trois mois après, comme le dit la politique de confidentialité.

## 22 novembre 2026 : ce que rapportent les e-mails, et ce qui change

Thomas : « Est ce que nos mails fonctionnent ? Ça ramène des gens et du
chiffre ? », puis, sur les quatre changements proposés : « Oui vas-y ». Lu
le 22 novembre par `bilan-chiffres.yml` (30 jours) et l'action `verif` de
`brevo-reglages.yml`.

### Les chiffres

- **Ils arrivent.** Sur 30 jours, 5 544 `e1` envoyés (4 109 dans la minute)
  et 5 242 remis, 1 515 `e2` envoyés et 1 507 remis. 3 désinscriptions, et
  de une plainte (les comptes de la base) à trois (les envois et Brevo). Les
  rebonds durs (176) viennent d'adresses mal tapées à la
  porte des résultats ; ils effacent l'adresse.
- **Seul l'`e1` dans la minute est lu.** Brevo compte 18,5 % d'ouvertures
  pour la maquette et 18,8 % pour la version sobre (avec les ouvertures
  automatiques d'Apple Mail : un peu moins en vrai). Les `e1` du soir, en
  campagne, font 2 à 5 % (25 vues pour 1 367 remis chez Gmail). L'`e2`, parti
  par l'API transactionnelle depuis le 3 novembre : 1 150 remis, 10
  ouvertures, 3 clics. Et il ne partait qu'en anglais : la file du soir sert
  l'anglais d'abord et la retenue laisse partir 100 e-mails par soir, si bien
  que 3 048 `e2` d'autres langues attendaient sans jamais partir.
- **Ce que la page de l'évaluation en a vu.** Depuis le 25 octobre (le test
  A/B) : `email-e1` 45 visites, 5 « Commencer », 4 évaluations, aucune vente ;
  `email-e1-sobre` 133 visites, 14 « Commencer », 6 évaluations (5 seul(e)),
  une page de paiement ouverte, une vente (le point, 4,90 €) ; `email-e2`
  2 visites ; `email-e2-sobre` aucune. Sur le mois, l'évaluation a fait 22
  ventes et 141,38 € : les e-mails du parcours en ont amené 4,90 €.
- **Le test A/B est tranché.** Ouvertures égales, mais la version sobre fait
  128 clics contre 53 sur l'`e1` dans la minute, 133 visites de l'évaluation
  contre 45, et la seule vente.

### Ce qui change

- **La version sobre pour tout le monde** : `ab: false`, `version: 'b'`
  (emails/reglages.mjs). L'e1 dans la minute la prend dès que la base relit
  ses réglages (passage du soir, ou action « installer »).
- **L'`e2` est arrêté** : `types: ['e1']`. Envoyer chaque soir des e-mails
  que personne n'ouvre abîme la réputation du domaine chez Gmail, dont l'`e1`
  et les e-mails du livre (Noël, Saint-Valentin) ont besoin. Chaque passage
  du soir écrit la liste sous la clé « parcours » de `emails_reglages`, et la
  file du soir ne prend plus que ces e-mails
  (`20261122120000_emails_sans_e2.sql`, `emails_types_parcours()`) ; l'envoi
  du soir écarte aussi un `e2` qui arriverait quand même (`ecartes` dans le
  bilan du passage). `emails_file` dit `e2_arrete`, que l'admin et `verif`
  affichent (« e2 arrêté »). La mécanique de l'`e2` reste, avec ses tests :
  on le remet par une PR (`types: ['e1', 'e2']`).
- **Le livre en PS de l'`e1` sobre** (`psLivre` et `lienLivre` de
  emails/contenu.mjs, textes `sobre.livre` des six fichiers) : dans les
  langues où le livre est en vente (`LIVRE` de config.js, le français et
  l'anglais), à la place de la phrase de la page de vente. Le titre vient de
  l'édition (`livre.titre` de `<langue>/livre.json`), le lien mène à la page
  du livre avec `?src=email-e1`, que la mesure de la page compte (livre.js,
  `depuisUnEmail`, puis retiré de l'adresse) et que l'onglet Livre de l'admin
  écrit « E-mail de bienvenue ». Jamais un lien vers Amazon ni le nom
  d'Amazon dans l'e-mail : le règlement des Partenaires n'accepte pas les
  liens de Partenaire dans un e-mail de ce genre, ni ses marques. La phrase
  parle du cadeau de Noël tant que la page du livre en parle le lendemain
  (`livreNoelActif` le lendemain du passage : jusqu'au passage du 23
  décembre), d'un cadeau tout court ensuite. Une langue ajoutée au livre
  prend son PS d'elle-même : les textes des quatre autres langues sont déjà
  écrits.
- **La politique de confidentialité** ne dit plus « un second trois jours
  plus tard » (`privacy.emailsItems`, six langues), ni le rappel et la
  reprise de l'évaluation (`privacy.bilanItems`, voir la section du même jour
  de docs/bilan/CONCEPTION.md).

Vérification : `node --test emails/test/*.test.mjs` (78 tests, dont le PS du
livre, l'`e2` arrêté et les réglages du jour), la file du soir sur un
Postgres en mémoire (PGlite, `scratchpad/pglite/sql-e2.mjs` de la session :
les migrations du parcours dans l'ordre d'emails-base.yml, l'`e2` présent
avant et absent après, la clé rejouée, `e2_arrete`), et la page du livre
ouverte depuis le lien de l'e-mail dans Chromium
(`scratchpad/mails22/livre-src.mjs` : source comptée, adresse nettoyée, une
valeur inconnue ignorée).

### À relire

Les clics vers la page du livre (`email-e1` dans l'onglet Livre), et
l'ouverture de l'`e1` dans `verif`. Si les ouvertures du soir ne remontent
pas, les `e1` du soir peuvent passer par l'API transactionnelle comme l'`e2`
l'a fait (`transactionnel`), mais l'`e1` dans la minute en couvre déjà
presque tous.

## 30 novembre 2026 : les ouvertures ne se comptent plus, les clics si

Thomas : « Ça dit quoi les campagnes mail ? Ça fonctionne ? ». Lu le
30 novembre par l'action `verif` de `brevo-reglages.yml`, `bilan-chiffres.yml`
(30 jours) et `livre-chiffres.yml`.

### Les chiffres

- **Les e-mails arrivent.** L'`e1` dans la minute : 95 % remis chaque jour,
  aucune plainte depuis le 22 novembre, 3 à 14 rebonds par jour (des
  adresses mal tapées). Les désinscriptions se comptent sur les doigts d'une
  main (2 le 25 novembre, 1 le 26).
- **Les ouvertures ont décroché le 24 novembre, pas les clics.** Jour par
  jour (`verif`, étape « L'e1 dans la minute, jour par jour », ajoutée ce
  jour-là) :

  | Jours | Remis par jour | Ouvertures | Clics |
  |---|---|---|---|
  | du 3 au 22 novembre (maquette et sobre) | 172 | 14,2 % | 4,8 % (8,3 par jour) |
  | 23 novembre (sobre pour tous) | 184 | 10,9 % | 5,4 % (10) |
  | du 24 au 30 novembre (sobre) | 170 | 4,4 % (2 à 6 % selon le jour) | 5,6 % (9,6 par jour) |

  Les visites venues de l'e-mail suivent les clics : sur la page de
  l'évaluation, environ 9 par jour depuis le 22 novembre (77 en un peu plus
  de huit jours, source `email-e1-sobre`), contre 6 avant (178 du 25 octobre
  au 22 novembre, les deux versions). Si les e-mails étaient partis dans les
  spams, les clics et les visites seraient tombés avec les ouvertures. C'est
  le comptage des ouvertures qui a changé : l'image de suivi n'est plus
  chargée, ou n'est plus comptée, pour une bonne partie des lecteurs (chez
  Gmail ou chez Brevo ; rien n'a changé de notre côté le 24 novembre, le
  dernier changement des e-mails datant du 22). Un e-mail se juge donc sur
  ses clics et sur les visites de sa source, jamais sur son taux d'ouverture
  seul.
- **Les `e1` du soir, en campagne, ne marchent pas.** Depuis le 24 octobre :
  2 172 remis, 133 vues (dont 64 ouvertures automatiques d'Apple Mail), 81
  clics, la plupart les premiers soirs ; chez Gmail, 30 vues pour 1 731
  remis. Du 23 au 29 novembre, environ 270 remis, une vingtaine de vues
  (pour moitié automatiques) et 4 clics. Ils partaient pour les adresses que
  l'envoi immédiat n'avait pas prises, le plafond de 180 par jour étant
  atteint : 441 en huit soirs, 55 par soir en moyenne et jusqu'à 100, le
  lendemain soir, souvent près d'un jour après l'adresse laissée.
- **Ce que ça rapporte.** Sur 30 jours, l'évaluation a fait 28 ventes et
  164,94 € ; les e-mails en ont amené une (le point, 4,90 €, le 21
  novembre), et aucune depuis le 22 novembre (77 visites, 12 « Commencer »,
  6 évaluations). Le PS du livre (français et anglais) : 8 visites de la
  page du livre et un clic vers Amazon en huit jours, sur 737 visites et 21
  clics de la page en tout depuis le 14 novembre.

### Ce qui change

- **L'`e1` part dans la minute pour presque tout le monde** :
  `immediat.parJour` passe de 180 à 270 et la retenue du soir de 100 à 20
  (270 + 20 + la marge de 10 = 300, l'offre gratuite de Brevo). Le même
  nombre d'e-mails part, au moment où la personne l'attend et par l'API
  transactionnelle, plutôt qu'un soir plus tard en campagne. Le soir ne sert
  plus qu'aux quelques adresses de trop d'un jour chargé. La base relit le
  plafond au passage du soir ; l'action « installer » l'écrit tout de suite.
- **`verif` écrit l'`e1` dans la minute jour par jour** (`statsParJour` de
  emails/brevo.mjs, `/smtp/statistics/reports` de Brevo, maquette et sobre
  réunies), parce que les cumuls depuis le 29 octobre cachaient le
  décrochage du 24 novembre.

### À savoir pour Noël

Seul l'e-mail qui arrive juste après le test est lu. Une campagne envoyée à
toute la base partirait par le canal des `e1` du soir, que Gmail range dans
les spams (huit adresses sur dix sont chez Gmail), et l'`e2`, parti trois
jours après l'adresse par l'API transactionnelle du 3 au 22 novembre, n'était
ouvert que par une personne sur cent (1 150 remis, 10 ouvertures, 3 clics).
Un e-mail de Noël à toute la base toucherait donc peu de monde, et l'offre
gratuite de Brevo (300 envois par jour, que l'`e1` occupe déjà presque
entière) ne permettrait de l'envoyer que par petits lots. Pour le livre, le
PS de l'`e1` dans la minute (français et anglais) reste le moment qui marche.

## 14 décembre 2026 : le japonais, et la loi japonaise sur les e-mails publicitaires

Le japonais est ouvert depuis le 9 décembre 2026, et une adresse laissée à la
porte des résultats d'une page /ja/ est rangée en japonais depuis le lot 8g.
Mais sans `emails/textes/ja.json`, le parcours ne la prenait pas : une
trentaine d'adresses japonaises attendaient, sans aucun e-mail. Le lot 11 de
docs/langues/ja/AVANCEMENT.md les fait entrer dans le parcours.

- **Les textes** : `emails/textes/ja.json`, les mêmes clés que les autres
  langues, en です・ます, 「さくらさん、こんにちは！」, l'évaluation sous son
  nom japonais (「ふたりの関係診断」, le point 「ひとりで受ける関係診断」), le
  prix au format japonais (€7.90, `ja-JP` dans `formatPrix`), le billet de
  cinéma des e-mails de l'évaluation (vérifié au lot 8f) et, pour la note de
  l'`e2`, la séance de la FPIC, 9 900 yens les 90 minutes à deux, lue à la
  source pour l'article japonais sur le prix du 夫婦カウンセリング. Signé
  「Quiz Couple　トマ」 dans la maquette, 「トマ」 dans la version sobre, la
  seule envoyée. Pas de livre en japonais : le PS de l'`e1` reste la phrase
  de la page de vente.
- **Le nom d'expéditeur reste en lettres latines** (« Quiz Couple (Thomas) ») :
  Brevo ne dit nulle part qu'il accepte un nom en japonais (une réponse de son
  forum dit qu'il refuse les caractères spéciaux), et un refus arrêterait tout
  le passage du soir, toutes langues comprises (`envoyerGroupe`, une langue
  après l'autre).
- **La loi** : le 特定電子メール法 vaut aussi pour un e-mail envoyé de
  l'étranger qui arrive au Japon (dépliant du ministère des Affaires
  intérieures et de l'Agence de la consommation, p. 1). L'article 4 et les
  articles 7 et 9 de son règlement d'application, relus dans la ligne
  directrice d'août 2011 (p. 24 à 27), demandent dans l'e-mail même le nom
  officiel de l'expéditeur, jamais une marque ni le nom d'un site, et le
  lien de désinscription, avec juste à côté la phrase qui dit qu'on peut se
  désinscrire. L'adresse postale et un contact peuvent être sur une page
  liée, à un clic, pourvu qu'on le voie. D'où le pied japonais :
  「送信者：Thomas Owaller（フランスの個人事業。屋号：Visibilitea）」, la forme de
  la page 特商法, le lien 「配信停止の手続きはこちら」, et
  「運営者情報（住所・お問い合わせ先）」, qui mène à /ja/unei-sha-joho/ (adresse
  et e-mail de contact). Le pied des autres langues ne change pas. Le
  consentement : la case de la porte (「Quiz Coupleからのアドバイスやお知らせ」)
  et la politique de confidentialité, liée sous la case, qui annonce
  l'e-mail présentant l'évaluation ; la ligne directrice (p. 3 et 4) demande
  qu'on sache, en donnant son accord, que des e-mails publicitaires
  arriveront et de qui, et admet qu'une lettre d'information commerciale
  porte aussi des annonces sans que l'accord le précise. Le registre de l'accord (`consent_at`, `source`) est gardé
  tant que l'adresse est inscrite et trois mois après la désinscription ; la
  loi demande un mois après le dernier e-mail.
- **Le reste** : la carte 「究極の選択」 avec « VS » dans la bulle, comme le jeu
  du site (`public/email/voir-tu-preferes-ja.png`), l'`e1` dans la minute
  (`immediat.langues`), aucune espace entre deux phrases japonaises dans la
  version sobre, la file du soir (le japonais juste avant l'espagnol, qui reste
  le dernier, et dans la liste de repli des langues), la colonne JA par
  source de l'onglet Leads (`get_abonnes_tableau`), le dossier `ja/` dans les
  listes sparse-checkout d'emails-parcours.yml et de brevo-reglages.yml.
  `lead-capture`, la page de désinscription et `capture.js` connaissaient déjà
  le japonais (lot 8g).
- **À la fusion** : le premier passage du soir réécrit les réglages et les
  modèles de l'envoi immédiat. Une adresse japonaise reçoit ensuite son `e1`
  dans la minute ; celles des sept derniers jours le reçoivent ce soir-là, en
  campagne.

Les e-mails envoyés par Resend (l'évaluation, le thème astral) suivent la même
règle en japonais, le même jour : leur pied commun disait « Quiz Couple ·
Visibilitea · quiz-couple.com », le seul 屋号, que la note de la p. 27 de la
ligne directrice ne compte pas comme le nom de l'expéditeur. `editeurDe(lang)`
de `supabase/functions/_shared/emails/carte.mjs` y met en japonais le nom
officiel et le lien 運営者情報, dans le HTML et dans le texte brut ; les autres
langues gardent leur ligne.

## 18 décembre 2026 : la porte des résultats retirée

Thomas : « retire la récolte d'email des résultats. Je veux augmenter le nb de pages vues et les achats de tests et livre ».

- Ce que la porte coûtait : environ 0,4 page par visite sur les pages où elle se posait (2,40 contre 2,00, relevé `coupure` du workflow « Trafic · chiffres »). Elle floutait aussi l'encart de l'évaluation et celui du livre, posés sous le verdict, jusqu'à ce qu'une adresse soit laissée.
- Ce qu'elle rapportait : l'`e1` dans la minute, seul e-mail du parcours qu'on lit encore, a amené une vente de l'évaluation sur trente jours au 30 novembre, et le PS du livre quelques visites de sa page (section du 30 novembre).
- Ce qui change : `PORTE_EMAIL = false` (config.js). Plus aucune page ne charge capture.js. `lead-capture` reste en place pour les liens de désinscription des e-mails déjà envoyés, et le parcours garde sa liste : l'`e1` du soir part encore aux adresses des sept derniers jours, puis la file se vide.
- À relire dans une semaine : les pages par visite des pages qui avaient la porte (`coupure` au 2026-12-21, premier jour entier en ligne), et ce que deviennent les clics sur l'évaluation et le livre depuis les écrans de résultat.
- Remettre la porte : `PORTE_EMAIL` à true, et les phrases des FAQ qui disaient que l'adresse est demandée une fois (retirées le même jour dans les sept langues, voir CLAUDE.md).
