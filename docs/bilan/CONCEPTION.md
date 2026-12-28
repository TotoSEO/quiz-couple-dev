# L'évaluation de couple : conception

(« Bilan de couple » jusqu'au 19 octobre 2026 ; le code, la table `bilans`,
les fonctions `bilan*` et les clés des JSON gardent ce mot.)

Octobre 2026. Thomas cherchait un revenu en plus de la publicité (environ
200 € par mois pour 150 000 visites, 200 000 parties lancées et 90 000
finies). L'affiliation ne donne rien (aucune vente Affilae, deux ventes
Amazon par mois). Il ne veut ni e-mailing ni affiche à imprimer, et il a
écarté l'idée d'un rapport payant sur un test de vingt questions : « PERSONNE
ne paierait pour avoir une synthèse d'un test de 20 questions fait en 3
minutes. Il faut rechercher un besoin, une volonté profonde ».

Ce document dit ce qu'on vend, pourquoi quelqu'un paierait, et chaque choix
qui a été fait pour que rien ne soit laissé au hasard.

## Le besoin

Les tests gratuits du site répondent à une curiosité (« est-ce qu'on est
compatibles ? »). Le bilan répond à autre chose : **savoir si on veut la même
vie**, sans avoir à poser soi-même les questions qui fâchent. Les enfants,
l'argent, où on vivra, la religion, ce qu'on appelle tromper, ce que chacun
pense faire à la maison. La plupart des couples découvrent leurs écarts sur
ces sujets trop tard, quand une décision tombe (emménager, acheter, se
marier, faire un enfant), et souvent en pleine dispute.

Ce qui existe déjà le confirme :

- **PREPARE/ENRICH** (États-Unis, depuis les années 1980) : environ 35 $ par
  couple, chacun répond de son côté pendant 30 à 45 minutes, douze échelles
  (communication, conflits, rôles, sexualité, finances, croyances,
  enfants...). Il est passé par un conseiller, et des millions de couples
  l'ont fait avant de se marier.
- **Gottman Relationship Checkup** : 39 $ par couple, plus de 300 questions,
  une à deux heures chacun, avec l'amitié, l'intimité, les conflits, les
  valeurs, la confiance, les enfants, les tâches, l'argent.
- **IFOP 2020** (causes de rupture citées par les Français) : le manque de
  communication à 68 %, des envies sexuelles différentes à 66 % ; l'argent
  revient dans environ une rupture sur cinq.

Des couples paient donc déjà 35 à 40 $ pour ça. Rien de tel n'existe en
français pour le grand public, sans conseiller, sur téléphone.

## Ce qu'on vend

**Un bilan de couple complet, à faire chacun de son côté.** Chacun répond sur
son téléphone, sans voir les réponses de l'autre, à une centaine de questions
concrètes (25 à 30 minutes), rangées en douze domaines de la vie et appuyées
sur la recherche en psychologie du couple (`docs/bilan/RECHERCHE.md`). Quand
les deux ont fini, le rapport met les deux séries face à face : où vous êtes
d'accord, où vous ne l'êtes pas, ce qui est non négociable pour l'un ou
l'autre, ce que chacun pense faire à la maison, les attitudes de dispute qui
usent un couple, comment chacun vit le couple en ce moment, et par quoi
commencer pour en parler. Le rapport est un PDF d'une trentaine de pages,
envoyé par e-mail, et la même version en ligne sur la page du bilan.

Pourquoi c'est autre chose que les 60 tests gratuits :

1. **Deux séries de réponses, données chacun de son côté.** Personne ne
   répond « pour faire plaisir » quand l'autre regarde l'écran. Aucun test
   gratuit du site ne fait ça hors du mode à distance, et aucun ne compare
   des souhaits de vie.
2. **Des questions concrètes, pas des traits de personnalité.** « Combien
   d'enfants ? », « compte commun ou pas ? », « Noël chez qui ? », « coucher
   avec quelqu'un d'autre, c'est tromper ; et un flirt par messages ? ».
3. **Le non négociable.** Sur les questions qui engagent une vie (enfants,
   lieu de vie, mariage, religion transmise, fidélité...), chacun peut
   marquer « c'est non négociable pour moi ». Un écart sur une question
   marquée ainsi devient un point bloquant, et le rapport le dit en premier.
4. **Un rapport qui sert après coup** : pour chaque écart, les deux réponses,
   pourquoi ce sujet compte, deux questions pour en parler et ce qu'il vaut
   mieux éviter de dire. Et un plan : vos quatre prochaines conversations.

## Les douze domaines

L'ordre suit une logique de confiance : on commence par le quotidien (facile,
on se chauffe), on va vers les projets, puis vers ce qui touche le plus
(confiance, intimité), et on finit par l'état du couple.

| # | Domaine | Ce qu'il mesure | Pourquoi il est là |
|---|---|---|---|
| 1 | Le quotidien à la maison | tâches, charge mentale, rangement, rythme, week-ends, animal | première source de disputes au jour le jour ; l'écart de perception sur « qui fait quoi » est la règle plutôt que l'exception |
| 2 | Le temps à deux et le temps pour soi | temps à deux, temps seul, écrans, sorties, vacances, attentions | besoin d'espace contre besoin de fusion, souvent mal dit |
| 3 | Famille et amis | belle-famille, fêtes, amis, soirées sans l'autre, parent âgé | Noël chez qui, la mère qui critique, les amis de l'un que l'autre ne supporte pas |
| 4 | Le travail et les ambitions | place du travail, soirs et week-ends, reconversion, argent gagné, écart de salaire | un projet pro qui change la vie de l'autre (horaires, déménagement) |
| 5 | L'argent | compte commun, partage des dépenses, gros achats, épargne, aide aux familles | sujet tabou, et une des premières causes de dispute |
| 6 | Où et comment vivre | emménager, ville ou campagne, devenir propriétaires, déménager pour l'autre, l'étranger | les décisions qui ne se coupent pas en deux |
| 7 | Les enfants | en vouloir, quand, combien, éducation, partage, grands-parents, famille recomposée | l'écart le plus définitif qui soit |
| 8 | Les valeurs | religion, transmission, mariage, écologie, ce qui compte le plus, honnêteté, politique | ce qu'on transmet, ce qu'on défend |
| 9 | La communication et les disputes | dire ce qui dérange, façon de se disputer, premier pas, ton | la façon de se disputer pèse plus que les sujets de dispute |
| 10 | La confiance et la fidélité | téléphone, ce qui est tromper, les ex, jalousie, couple libre, pardon | des définitions de la fidélité différentes sans jamais l'avoir dit |
| 11 | L'intimité et la tendresse | rythme, tendresse, en parler, initiative, nouveauté, se sentir désiré(e) | deux causes de rupture sur trois selon l'IFOP touchent ici |
| 12 | Comment vous allez | bonheur, écoute, soutien, admiration, disputes, avenir, « si c'était à refaire » | pas un accord, un état : la météo du couple aujourd'hui |

## Les décisions

### Peut-on retirer des domaines qui ne nous concernent pas ?

**Non, on ne retire aucun domaine. Mais les questions s'adaptent à la
situation du couple.**

Retirer « les enfants » parce qu'on n'en veut pas fausserait exactement ce
qu'on cherche : si l'un répond « je n'en veux pas » et l'autre « j'en veux,
c'est sûr », c'est l'écart le plus important de tout le bilan. Le couple qui
décoche le domaine ne le découvrirait jamais. Le principe est donc de garder
les **souhaits** et d'adapter les **faits**.

Six questions décrivent la situation du couple : vivez-vous ensemble,
mariés ou pacsés, enfants ensemble, enfants d'une autre relation,
propriétaires, animal (jusqu'au 25 octobre 2026, une septième demandait
depuis combien de temps, sans rien changer aux questions ni au rapport, et
les sept étaient posées à la création ; depuis, chacune vient juste avant le
premier domaine qui en a besoin, voir « La situation au fil des domaines »).
Elles changent les questions posées, jamais les domaines :

- un couple qui ne vit pas ensemble n'a pas « qui fait les tâches ? » mais
  « si vous viviez ensemble demain, qui ferait quoi ? », et a « vivre
  ensemble, quand ? » ;
- un couple qui a déjà des enfants n'a pas « en voulez-vous ? » mais « un
  autre enfant ? » ;
- un couple propriétaire n'a pas « devenir propriétaires ? » mais « ce
  logement vous convient-il pour les années à venir ? » ;
- les questions sur la famille recomposée ne viennent que si l'un a des
  enfants d'avant ;
- « mariage ou PACS ? » ne vient qu'à un couple qui n'est ni l'un ni l'autre.

Les deux partenaires voient la situation et peuvent la corriger tant
qu'aucun n'a fini.

### D'une traite ou en plusieurs fois ?

**En plusieurs fois, sans rien perdre.** Une centaine de questions, c'est 25
à 30 minutes : beaucoup les feront d'un coup le soir, d'autres en trois pauses
dans les transports.

- Chaque réponse est enregistrée sur le serveur au moment où on la donne.
- Chacun a son **lien personnel** (le lien contient une clé secrète). Sur le
  même appareil, la page retrouve toute seule les bilans en cours ; sur un
  autre, on rouvre son lien. Le lien est montré au départ, avec un bouton
  pour le copier.
- On avance domaine par domaine, dans l'ordre. Chaque domaine annonce son
  nombre de questions et sa durée, et une pause est proposée entre deux
  domaines.
- On peut revenir sur ses réponses tant que l'autre n'a pas fini. Quand les
  deux ont fini, le bilan est figé : le rapport ne change plus.
- Chacun voit où en est l'autre (« Léa : 34 questions sur 86 »), sans jamais
  voir ses réponses avant la fin.

### Sur un seul téléphone ?

Possible, mais ce n'est pas l'idée. La page propose d'abord d'envoyer son
lien à l'autre (message, copie, QR code). Si les deux répondent sur le même
téléphone, les deux bilans en cours apparaissent sur l'accueil de la page, un
par personne, et chacun reprend le sien.

### Rien de gratuit : le résultat, c'est le rapport

Thomas, 18 octobre 2026 : « ce test ne doit avoir aucun "résultat gratuit".
Si tu veux avoir les résultats, tu payes. Point barre. » La première version
donnait un résumé gratuit (accord, météo, barres, un écart en entier) ; il
est retiré partout, du serveur (`resultat` répond 402 tant que ce n'est pas
payé, sans aucun chiffre) jusqu'aux textes.

**Répondre est gratuit, et le prix est annoncé avant la première question.**
Pas de mur surprise après 25 minutes : ce serait la pratique commerciale
trompeuse que la DGCCRF sanctionne, et ça ruinerait la confiance. La page de
vente, l'écran de départ et l'invitation disent la même chose : questions
gratuites, rapport à 9,90 € pour vous deux, à la fin.

**On paie dès qu'on a fini ses propres réponses**, sans attendre l'autre :
c'est le moment où l'envie de savoir est la plus forte, et celui qui a fini
le premier est souvent celui qui a lancé le bilan. Il peut indiquer
l'adresse e-mail où recevoir le PDF. L'écran d'après lui dit que le rapport
est réglé, qu'il partira dès que l'autre aura fini, et lui donne un bouton
pour relancer son partenaire. Celui qui rejoint un bilan déjà payé le lit
sur son invitation (« X a déjà réglé le rapport pour vous deux »). Si
personne n'a payé quand les deux ont fini, l'offre s'affiche aux deux.

Ce que contient le rapport, dans l'ordre :

- la synthèse : l'alignement (à quel point vous voulez la même vie) et le
  climat du couple, les accords, les écarts, les points bloquants ;
- la carte des douze domaines ;
- vos quatre prochaines conversations, dans l'ordre, chacune avec les deux
  réponses, pourquoi le sujet compte, des questions pour en parler et ce
  qu'il vaut mieux éviter de dire ;
- les points bloquants et les non négociables de chacun ;
- le climat question par question ;
- les signaux de vigilance dans les disputes (critique, mépris, défense,
  fermeture, et la réparation) ;
- qui fait quoi à la maison, vu par chacun ;
- chaque domaine en détail ;
- et après : comment s'en servir, où trouver de l'aide.

### Le prix

**9,90 € par couple.** Une seule constante (`PRIX_CENTIMES` dans
`supabase/functions/_shared/bilan/coeur.mjs`).

- PREPARE/ENRICH et Gottman sont à 35 et 39 $ ; on est le quart, sans
  conseiller.
- 3,99 € (piste de départ de Thomas) dit « petit test ». Pour 25 minutes
  chacun et un rapport de plusieurs pages, ça dévalue le produit, et Stripe
  prend 0,25 € + 1,5 % par paiement : 8 % du prix à 3,99 €, 4 % à 9,90 €.
- 9,90 € pour deux, c'est 4,95 € chacun, le prix d'une place de cinéma
  réduite ; et le paiement arrive après 25 minutes investies, au moment où
  la curiosité est la plus forte.

Ordre de grandeur, à confirmer par les chiffres : 150 000 visites, 90 000
parties finies par mois. Si 1 % des personnes qui finissent un test de couple
voient l'encart et lancent un bilan (quelques centaines), que la moitié des
partenaires rejoignent et finissent, et qu'un tiers des couples qui ont fini
paient, on est entre 50 et 150 ventes par mois, 500 à 1 500 €.

### Pas de garantie « satisfait ou remboursé »

Elle a existé un jour (quatorze jours, sur simple message). Thomas l'a
retirée le 19 octobre 2026 : « si jamais une personne n'est pas satisfaite du
test, bah c'est trop tard ». `GARANTIE_JOURS = 0` dans coeur.mjs ; les textes du
paiement et de Stripe ont été retirés, seul `lp.prix.garantie` (page de
vente) reste et ne s'affiche qu'avec une valeur en jours. Ce qui reste, c'est la loi : la rétractation
jusqu'à la fourniture du rapport, la garantie légale de conformité après.

À garder en tête, côté commerce : un client mécontent qui ne peut pas être
remboursé peut ouvrir un litige auprès de sa banque. Un litige perdu coûte le
prix du rapport plus des frais Stripe, et un taux de litiges élevé met le
compte Stripe en danger. Rembourser à la main un cas qui s'envenime (Stripe >
Paiements > Rembourser) reste possible, et souvent moins cher. Le droit
protège Thomas ; il n'oblige pas à aller au bout d'un conflit à 9,90 €.

### Ce qui protège Thomas, et ce qui manque encore

Relu le 19 octobre 2026 (Thomas : « soit sûr que niveau paiement on ne peut
pas se retourner contre moi »). Ce qui est en place :

- **La rétractation prend fin à la fourniture du rapport**, pas avant, pas
  après (L221-28 13° du Code de la consommation, article 16 m de la directive
  2011/83). Trois conditions, toutes remplies : l'acheteur demande
  expressément la fourniture immédiate, il reconnaît perdre son droit (la
  case cochée avant de payer, `paywall.renonciation`, enregistrée avec
  l'heure dans `renonciation_le`), et il en reçoit la confirmation sur un
  support durable (la ligne `legal` de l'e-mail qui apporte le rapport, avec
  le lien des CGV, L221-13). « Fourni » est défini : envoyé par e-mail ou mis
  à disposition sur la page, le premier des deux (CGV, article 5).
- **Après, aucun remboursement n'est dû**, et les CGV disent qu'un résultat
  qui déplaît n'est pas un défaut (article 6). Reste la garantie légale de
  conformité des contenus numériques (L224-25-12 et suivants) : un fichier
  qui ne s'ouvre pas, un rapport incomplet ou qui ne correspond pas à sa
  description. On ne peut pas y renoncer ; on la traite en refabriquant le
  rapport, et c'est tout à notre avantage de le dire.
- **La nature du service** (article 7) : un outil d'information et de
  discussion, aucun professionnel, ni diagnostic ni avis médical,
  psychologique, juridique ou financier, aucune garantie de résultat, et les
  décisions de la vraie vie relèvent de la seule responsabilité des
  personnes. C'est la clause que Thomas demandait (« je ne suis pas
  responsable d'une prise de décision dans la vraie vie »). Elle est écrite
  comme une description du service, pas comme une exclusion de notre
  responsabilité : une clause qui supprimerait le droit à réparation du
  consommateur pour nos propres manquements est abusive de plein droit
  (R212-1 6°) et ne tiendrait pas devant un juge. Même règle dans les
  mentions légales (section 6), pour les tests gratuits.
- **Le reste** : majeurs seulement (case à la création et CGV), prix TTC
  avec « TVA non applicable, art. 293 B du CGI » (page, Stripe, CGV, e-mail),
  conditions datées (la version en ligne au paiement s'applique), vendeur
  identifié (Visibilitea, SIRET, adresse) sur les trois pages légales et en
  dernière page du PDF du rapport (le pied des e-mails ne porte que le nom et
  le site depuis le 20 octobre 2026, à la demande de Thomas : la confirmation
  de L221-13 reste complète par la pièce jointe), droits
  RGPD complets dans la confidentialité (limitation, retrait, réclamation à
  la CNIL), consentement explicite pour les données sensibles (article 9),
  traces : `a_consent` / `b_consent`, `renonciation_le`, `envois`.

Ce qui manque, et que seul Thomas peut fournir :

- **Un médiateur de la consommation.** Tout professionnel qui vend à des
  consommateurs doit en désigner un et le nommer dans ses CGV et sur son
  site (L612-1 et L616-1 ; amende administrative jusqu'à 3 000 € pour une
  personne physique). Thomas a choisi de ne pas en prendre pour l'instant ;
  la section « Réclamations et médiation » des CGV s'écrit sans (`pSans`).
  Le jour où il en prend un (une adhésion annuelle auprès d'un médiateur
  référencé par la CECMC, liste sur economie.gouv.fr), il suffit de remplir
  `VENDEUR.mediateur` (`nom`, `site`) dans config.js : la section s'écrit
  avec son nom dans les cinq langues. La plateforme européenne de règlement
  en ligne des litiges a fermé le 20 juillet 2025 : plus aucun lien à
  afficher de ce côté-là.
- **Un numéro de téléphone.** La LCEN (article 6-III) et l'information
  précontractuelle (L221-5 et R221-1) le demandent. `VENDEUR.telephone`,
  vide pour l'instant ; rempli, il s'affiche dans les mentions légales, la
  confidentialité et les CGV.

### Les liens perdus

19 octobre 2026, Thomas : « si quelqu'un ferme l'onglet par erreur et qu'il
n'a pas eu le temps de copier son lien, on fait comment ? Il faut une
solution ! » Trois étages :

1. **Le même appareil** : la page retient chaque évaluation ouverte
   (`qc-bilans` dans localStorage) et propose « Reprendre » en revenant sur
   la page. Un onglet fermé n'y change rien, sauf en navigation privée.
2. **L'adresse e-mail, demandée à la création et à l'acceptation de
   l'invitation** (obligatoire depuis le 20 octobre 2026, Thomas : « le PDF
   doit s'envoyer directement par mail, pas sur demande », « ne met plus
   l'email en facultatif dans le formulaire de démarrage ») : `creer` et
   `consentir` la refusent absente ou mal formée (400 `email`), elle devient
   l'adresse du rapport (`a_email`, `b_email`), et c'est par elle que
   « retrouver » marche pour tout le monde. Rien ne part à la création : le
   plan Resend fait cent envois par jour, à garder pour les rapports. Le
   champ dit ce qu'elle sert : « Le rapport PDF sera envoyé à cette
   adresse ». « Recevoir mon lien par e-mail » reste à la demande, sur
   l'écran d'invitation et sur l'écran de pause (`blocLien`, bilan.js), à
   l'adresse gardée ou à une autre, sans jamais remplacer celle du rapport :
   sinon « retrouver » par la première adresse ne trouverait plus rien.
3. **« Retrouver mon évaluation »** (`blocRetrouver` : accueil de
   l'application, première étape de la création, lien d'invitation déjà
   utilisé) : on donne l'adresse seule. L'action `retrouver` cherche les
   évaluations qui la portent (adresse du rapport de A ou de B, ou du reçu
   Stripe, `trouverParEmail`, égalité stricte sur l'adresse en minuscules,
   jamais `ilike` : un `_` serait un joker), remplace le jeton de chaque rôle
   concerné (la base ne garde que des empreintes SHA-256, l'ancien lien ne
   peut pas être relu : il meurt, celui du partenaire reste) et envoie tout
   en un e-mail (`messageLien`, cinq langues). Sans évaluation, un e-mail le
   dit aussi : la réponse de la page est la même dans les deux cas, personne
   ne peut sonder une adresse. Limites, en mémoire de l'instance : cinq
   envois par heure et par évaluation (`lien`), cinq demandes par heure et
   par IP, une par adresse toutes les dix minutes (`retrouver`). Index de la
   migration `20261020120000_bilan_retrouver.sql`.

## Ce que montre le rapport, et comment c'est calculé

Toute la logique est dans `supabase/functions/_shared/bilan/coeur.mjs`, le
même fichier pour le serveur, la page et la fabrique des PDF. Le rapport
lui-même est écrit une seule fois, dans `rapport.mjs` (le gabarit, servi au
site en `/js/bilan-rapport.js`) et `rapport.css` (sa feuille, en
`/css/bilan-rapport.css`) : la page l'affiche, la fabrique l'imprime.

**Quatre types de questions :**

- `echelle` : des réponses rangées d'un bout à l'autre (« le plus tôt
  possible » ... « pas forcément un objectif »). Proximité = 1 - écart / (n -
  1). Même réponse : accord ; une case d'écart : proches ; deux ou plus :
  écart.
- `choix` : des réponses sans ordre (« ville, campagne, étranger »). Même
  réponse : accord ; deux réponses déclarées voisines (`proches`) : proches ;
  sinon écart. `miroir` relit la réponse de l'autre à l'envers quand elle
  parle de soi (« chez ma famille » chez l'un est « chez la famille de mon
  partenaire » chez l'autre).
- `qui` : qui s'en occupe, sur cinq cases de « surtout moi » à « surtout
  l'autre ». La réponse de l'autre est retournée avant la comparaison. Si
  les deux disent « moi », le rapport le classe en « chacun pense en faire
  plus ». Si les deux sont d'accord que c'est surtout l'un, le rapport le
  note aussi (un accord sur un déséquilibre reste un déséquilibre).
- `etat` : comment on vit les choses en ce moment (« heureux, plutôt
  heureux, pas vraiment, pas du tout »). Ce n'est pas un accord : ces
  questions font la météo, et un écart de deux cases entre les deux est
  signalé (« vous ne le vivez pas pareil »).

**Les scores :** chaque domaine a la moyenne des proximités de ses
questions, les questions décisives comptant double. Le score global est la
moyenne des onze domaines (la météo à part). Une case d'écart compte encore
deux tiers d'accord, si bien que des réponses tirées au hasard donnent 57 %
en moyenne, et un couple qui répond pareil quatre fois sur dix et à une case
près quatre fois sur dix autour de 81 %. Les verdicts : 90 et plus, sur la
même longueur d'onde ; 82 à 90, très proches ; 74 à 82, proches avec des
sujets à creuser ; 65 à 74, des différences à apprivoiser ; en dessous, deux
façons de voir la vie.

**Les priorités :** un écart sur une question décisive avec un non
négociable vaut 100, une question décisive 30, l'écart lui-même jusqu'à 50,
« chacun pense en faire plus » 15. Les quatre prochaines conversations sont
les quatre premiers écarts, un par domaine au plus.

## Le rapport PDF

« Le PDF est le rapport, il doit être parfaitement UX, design, sans aucun bug
de génération » (Thomas). Il est fabriqué par `bilan/fabrique.mjs`, dans
Chrome, par le workflow `bilan-rapport.yml` :

1. Dès qu'un bilan payé est fini des deux côtés, un déclencheur de la base
   le passe « à faire » et lance le workflow (le même jeton GitHub que
   l'horloge des réseaux sociaux) ; pg_cron relance toutes les dix minutes
   tant qu'il en reste un.
2. Le document : le gabarit partagé, les polices du rapport embarquées
   (Fraunces et Inter, `public/fonts/bilan/`), les mots longs coupés à
   l'avance selon la langue (`bilan/cesure.mjs`, motifs de césure de
   chaque langue), A4, numéros de page.
3. Deux contrôles avant tout envoi : dans la page, aucun texte ne sort de sa
   boîte ni n'en chevauche un autre (`bilan/mise-en-page.mjs`) ; dans le PDF
   produit, aucun mot hors des marges (`bilan/controle-pdf.mjs`). Un rapport
   qui échoue n'est jamais envoyé : il passe « en erreur » (admin, et
   workflow en échec, donc e-mail de GitHub).
4. Le PDF part dans l'espace privé `bilan-rapports`, puis la fonction `bilan`
   l'envoie par Resend (pièce jointe) à l'acheteur (adresse du reçu Stripe)
   et aux adresses données par chacun au départ, sans que personne n'ait
   rien à demander : l'écran du rapport et l'attente payée disent à quelles
   adresses il est parti ou partira (`blocEmail`, bilan.js), et « le
   recevoir à une autre adresse » reste replié (action `email`, qui remplace
   sa propre adresse et renvoie le PDF s'il est prêt). Sur la page,
   « Télécharger le PDF » passe par un lien signé valable dix minutes.

Trente rapports d'exemple (cinq langues, six cas dont des prénoms de trente
signes en allemand, un couple d'accord sur rien, une évaluation seul(e) et
une autre à larges zones d'ombre) passent les mêmes contrôles à chaque
changement du gabarit ou des textes (`bilan-controle.yml`, `node
bilan/exemples.mjs <dossier>`). Les aperçus de la page de vente sont de
vraies pages de ce gabarit (`node bilan/apercus.mjs`, dans `public/bilan/`,
240 px, illisibles exprès).

## Confidentialité et sécurité

- **Pas de compte.** Un bilan est une ligne en base ; chacun y accède par sa
  clé (128 bits au hasard, dans la partie `#` du lien, que le navigateur
  n'envoie jamais à un serveur). La base n'en garde que l'empreinte
  SHA-256. Une adresse e-mail seulement si on veut recevoir le PDF.
- La table n'est lisible par personne d'autre que la fonction serveur
  `bilan` (aucun droit pour la clé publique, RLS sans règle). Le stockage
  des PDF est privé.
- Chacun ne lit que ses propres réponses tant que les deux n'ont pas fini
  et que le rapport n'est pas payé. Le rapport payé renvoie les deux séries
  aux deux partenaires.
- Données sensibles au sens du RGPD (vie sexuelle, convictions religieuses,
  opinions politiques, article 9) : **consentement explicite de chacun**
  pour ses propres réponses, case à cocher non pré-cochée, avec la phrase
  « mon ou ma partenaire verra mes réponses dans le rapport ».
- Réservé aux majeurs (case à cocher).
- Durée de conservation : un bilan non payé disparaît 60 jours après la
  dernière réponse, un bilan payé 6 mois après le paiement, PDF et adresses
  compris. Bouton « Supprimer notre bilan » dans le rapport, pour chacun
  des deux, effet immédiat.
- **Violences :** le bilan montre à chacun les réponses de l'autre. La page
  le dit et ajoute que si l'on a peur de son ou sa partenaire, ce bilan
  n'est pas fait pour ça, avec le numéro d'écoute de chaque pays (3919 en
  France). Aucune question du bilan ne porte sur des violences : le
  Gottman Checkup garde ces réponses pour le seul conseiller, nous n'avons
  pas de conseiller. Les tests d'emprise, de manipulation et d'infidélité
  ne renvoient jamais vers le bilan.

## Le paiement

Stripe Checkout (page de paiement hébergée par Stripe : carte, Apple Pay,
Google Pay selon ce qui est activé dans le tableau de bord). Pas de
bibliothèque, deux appels HTTP.

1. L'offre s'affiche dès qu'on a fini ses propres réponses. Le bouton
   « Débloquer notre rapport » demande d'abord de cocher : « Je demande à
   recevoir le rapport dès qu'il est prêt et je reconnais perdre mon droit
   de rétractation une fois le rapport fourni » (article L221-28 13° du Code
   de la consommation, contenu numérique). Tant que le rapport n'a pas été
   fourni (le partenaire n'a pas fini), la rétractation reste possible et
   remboursée en entier : les CGV le disent.
2. La fonction `bilan` crée la session Stripe (9,90 €, nom du produit dans la
   langue de la page, adresse e-mail préremplie si on l'a donnée, mention
   « TVA non applicable, art. 293 B du CGI ») et renvoie son adresse.
3. Après le paiement, Stripe ramène sur la page avec le numéro de session ;
   la page demande à la fonction de vérifier le paiement auprès de Stripe.
4. En parallèle, Stripe appelle la fonction `bilan-stripe` (webhook signé) :
   `checkout.session.completed` et `checkout.session.async_payment_succeeded`
   marquent le bilan payé même si la personne a fermé l'onglet ;
   `charge.refunded` note un remboursement pour l'admin.

## La page de vente

`templates/pages/bilan-couple.ejs`, styles propres dans
`css/pages/bilanCouple.css` (mis en ligne par le gabarit de base, styles.css
n'y est pour rien), textes `lp` de `{lang}/bilan.json`. Elle est écrite pour
quelqu'un qui arrive d'un test du site, pas pour Google. Dans l'ordre : la
promesse (« Voulez-vous la même vie, tous les deux ? ») avec deux vraies
pages du rapport ; quatre chiffres ; pour qui ; à quoi ressemble le rapport,
page par page ; la différence avec un test qu'une IA ferait passer ; la
recherche ; six vraies questions, telles qu'on les voit ; comment ça se
passe ; le prix, avec ce qu'il contient et la garantie ; la confidentialité ;
les questions fréquentes ; un dernier appel. Dès qu'on clique sur
« Commencer », la page de vente s'efface et l'application prend toute la
place (`body.bilan-focus`), avec un bouton pour revenir.

Ce qu'elle peut dire de la recherche, et ce qu'elle ne doit jamais dire
(« validé scientifiquement », une prédiction), est dans
`docs/bilan/RECHERCHE.md`.

## Les entrées depuis le site

Le site est la source des visites de la page : `BILAN_ENTREES`
(`build/config.js`) liste les dix-neuf tests qui y renvoient, chacun avec un
groupe de texte (`score` après un test fait à deux, `projet` avant une grande
étape, `doute` quand on se pose des questions) et un identifiant.

- **Sous le verdict** (`encartBilan`, quiz-engine-core.js) : une carte de
  nuit, une vraie page du rapport, un titre et un texte selon le groupe,
  trois points, « Découvrir le bilan », et le prix. Elle prend la place des
  produits affiliés sur ces pages : un seul encart sous le verdict.
- **En bas de page**, au-dessus des cartes « À faire ensuite »
  (related-tests.ejs) : la même carte, en plus large.
- **Le menu, l'accueil et le pied de page** : le bilan en tête des tests de
  couple.

Chaque lien porte sa source (`?src=resultat-<id>`, `bas-<id>`, `menu`,
`accueil`, `pied`), gardée pour la visite et comptée avec chaque étape.

## Ce qu'il faut de Thomas avant d'ouvrir

Tant que ce n'est pas fait, `BILAN_OUVERT` reste à `false` dans
`static-site/build/config.js` : la page existe mais n'est pas indexée, aucun
lien du site n'y mène, et les écrans de résultat des tests n'en parlent pas.

1. **L'adresse du vendeur** dans `VENDEUR.adresse` (config.js). Le nom
   (Visibilitea, entreprise individuelle de Thomas Owaller) et le SIRET y
   sont déjà. Pas de médiateur de la consommation, par choix de Thomas.
2. **Resend** pour l'envoi du PDF : secret `RESEND_API_KEY`, domaine
   quiz-couple.com vérifié.
3. **Stripe** : secrets `STRIPE_SECRET_KEY` et `STRIPE_WEBHOOK_SECRET`,
   webhook avec les trois événements, reçus activés.
4. Lancer le workflow « Évaluation de couple · santé » (`bilan-sante.yml`,
   « Run workflow ») : il dit si les trois secrets sont posés et si les
   fonctions répondent, sans rien créer.
5. Passer `BILAN_OUVERT` à `true`.

Le mode d'emploi détaillé est dans `docs/bilan/STRIPE.md`.

## Mesure

L'onglet Bilan de l'admin lit tout par `get_bilan_tableau` (via
`admin-stats`), sur 7, 30, 90 jours ou un an :

- les visites de la page de vente (comptées par la page elle-même, ni les
  robots ni les passages de Thomas), les clics sur « Commencer », les bilans
  démarrés, les ventes, le chiffre d'affaires, les remboursements, et la
  conversion (ventes rapportées aux visites) ;
- les ventes jour par jour ;
- l'entonnoir : visite, « Commencer », bilan créé, premier fini, partenaire
  qui rejoint, partenaire qui finit, paiement ouvert, payé ;
- les douze domaines : combien y sont entrés, combien les ont finis, et où
  s'arrêtent ceux qui n'ont plus rien fait depuis 24 heures ;
- les sources, avec leurs ventes : quel test envoie des acheteurs ;
- les délais (temps de réponse, temps pour que le partenaire rejoigne) et
  l'état des PDF, erreurs comprises ;
- les rapports payés dont le partenaire n'a pas fini, à relancer ou à
  rembourser.

L'entonnoir se lit de haut en bas : si l'on clique peu sur « Commencer »,
c'est la page de vente ; si les partenaires ne rejoignent pas, c'est
l'invitation ; s'ils rejoignent sans finir, c'est la longueur (et le tableau
des domaines dit où) ; s'ils finissent sans payer, c'est l'offre ou le prix.

## Version 3 (19 octobre 2026)

Thomas, après avoir relu la v2 : l'axe marketing devient **« L'évaluation de
couple »** (au lieu d'un psychologue, un test avancé construit sur la
recherche, qui donne un vrai état des lieux), les questions et le barème
doivent être parfaits et impartiaux, le rapport « manque d'une touche WOW…
on dirait juste un document Word », la page de vente n'est « pas assez
transactionnelle », il faut « obligatoirement » pouvoir tout faire seul(e)
« quand ça va mal dans un couple ou que l'un est fermé à la discussion », et
le maillage depuis le reste du site est « sûrement le travail le plus
important… on ne va pas compter sur le SEO pour vendre ».

### Le nom

« Évaluation de couple » partout où le public lit : titre, menu, encarts,
rapport, e-mails, CGV, confidentialité, et le slug `/evaluation-de-couple/`
(Relationship assessment, Evaluación de pareja, Beziehungsanalyse,
Valutazione di coppia). Le code garde « bilan » : table `bilans`, fonctions
`bilan` et `bilan-stripe`, clés `bilan*` des JSON, onglet de l'admin,
`BILAN_OUVERT`, `BILAN_ENTREES`. Renommer tout ça n'aurait rien apporté à
personne et aurait cassé les liens déjà envoyés.

### Le poids des questions

Chaque question porte un poids de 1 à 3 (`poids` dans
`{lang}/bilan-questions.json`, lu par `coeur.mjs`). Le poids dit à quel point
un désaccord sur ce sujet pèse sur une vie à deux d'après la recherche :
vouloir ou non des enfants, la fidélité, l'argent qu'on cache valent 3 ; qui
sort les poubelles vaut 1. Le détail et la justification, question par
question, sont dans RECHERCHE.md (section « Le poids des questions »). Le
score d'un domaine est la moyenne pondérée des proximités ; le rapport
marque les sujets de poids 3 « Sujet décisif » et la synthèse de fin compte
le « socle » : la part des sujets décisifs sur lesquels les deux sont
d'accord.

### Cent questions, exactement

Thomas : « il en faut 100, c'est symbolique ». La v2 en posait de 97 à 101
selon la situation, et 90 à qui ne voulait pas d'enfant. Désormais chaque
question à condition a sa jumelle dans l'autre cas, et les sept questions
qui disparaissent quand on répond « Non » à « Avoir des enfants » sont
remplacées par sept questions sur la vie sans enfants (si l'autre change
d'avis, la question des proches, le projet à la place, les enfants des
autres, vieillir sans enfants, prendre soin autrement, ce qu'on laisse). Le
détail est dans RECHERCHE.md (« Cent questions pour tout le monde ») ; la
page de vente, les encarts et l'application disent « 100 questions ».

### Des réponses sans bonne réponse

Aucune option ne doit se lire comme la bonne ou la mauvaise réponse, ni
comme un choix noir ou blanc. Les questions dont une réponse sonnait comme
un aveu (con1, con5, con6, tra6, arg8) ont été réécrites en cinq langues :
chaque option décrit une façon de faire qu'un couple heureux peut avoir. La
règle est écrite dans RECHERCHE.md (« Des réponses sans bonne réponse »)
pour toute question ajoutée.

### Le mode seul(e)

Le besoin : quand ça va mal, c'est souvent une seule personne qui cherche, et
l'autre ne veut pas répondre à cent questions. Refuser de la servir, c'est
perdre la personne qui a le plus envie d'un état des lieux.

Comment : sur l'écran de création, le choix « À deux » ou « Seul(e) »
(`mode`, cartes avec les mascottes). En solo, une seule personne (A) répond
deux fois à chaque question : ce qu'elle pense, puis ce que son ou sa
partenaire répondrait d'après elle, avec une option « Je ne sais pas »
(`INCONNU = -1`). L'énoncé de la seconde phase est la question telle que
l'autre la lirait (accordée au genre du partenaire, le prénom de A à la place
de « votre partenaire ») ; les questions « qui de vous deux » passent par
`quiPercu`, formulées dans le cadre du partenaire. Les réponses de A vont
dans `a_reponses`, ses perceptions dans `a_percu` (colonnes `mode` et
`a_percu`, migration `20261019120000_evaluation_solo.sql`). Pas d'invitation,
pas de second lien, rien n'est envoyé au partenaire ; l'offre s'affiche dès
que A a fini. Même prix : le rapport a la même longueur et le même travail.

Ce que le rapport dit : il compare la réponse de A à l'idée qu'A se fait de
l'autre, sujet par sujet, écrit « selon vous » partout où il parle du
partenaire (`rapport.solo.*` de bilan.json), et ajoute un chapitre « Zones
d'ombre » : les sujets où A a répondu « je ne sais pas », rangés par domaine,
avec une bande (large, quelques, peu) et la consigne de les poser en vrai.
Il ne prétend jamais connaître le partenaire : un accord en solo est « vous
pensez être d'accord », pas « vous êtes d'accord ». Si un jour le partenaire
veut répondre, une évaluation à deux remplace les suppositions par ses
réponses (c'est écrit sur la page de vente).

Données : les perceptions sont sous le seul lien de A, effacées avec le reste
(60 jours sans paiement, six mois après). La confidentialité et les CGV
disent en cinq langues que le partenaire n'est ni contacté ni informé.

### Le rapport, version 2 du gabarit

`VERSION_RAPPORT = 2` dans `rapport.mjs`. Ce qui a changé pour la « touche
WOW » : des chapitres numérotés, chacun ouvert par une page pleine d'une
couleur différente (numéro géant, titre, une phrase d'ouverture, signature ;
`chapitre()`, `.rap-ouv--<teinte>`, page CSS nommée `chapitre` à marges
nulles dans document.mjs pour que la couleur aille jusqu'au bord) ; des
bandeaux de domaine colorés par bande avec le score en grand ; un radar des
douze domaines sur la synthèse ; et une synthèse de fin, différente de celle
du début : anneau de répartition accords / proches / écarts, socle des sujets
décisifs, forces et chantiers en deux colonnes, feuille de route. Palette
dataviz validée (accord `#2a8e62`, proche `#dca11c`, écart `#c43d3f`, avec
des variantes plus sombres pour le texte, et une étiquette sur chaque part :
jamais la couleur seule). Les aperçus de la page de vente sont des pages
réelles du rapport d'exemple (`bilan/apercus.mjs` : couverture, synthèse,
carte, conversation, climat, domaine, fin). Les trente rapports d'exemple
(six cas, dont solo et solo à larges zones d'ombre, cinq langues) passent
les deux contrôles de mise en page. Cette version du gabarit a vécu un jour :
voir « Le rapport, version 3 du gabarit » plus bas.

### La page de vente, version transactionnelle

Hero sombre avec le radar du rapport animé en CSS et les deux mascottes,
deux boutons (à deux, seul·e) ; chiffres ; ruban ; les deux façons de faire
face à face (`#facons`) ; le rapport page par page dans le curseur de
l'accueil ; la frise des étapes ; les douze domaines ; une démonstration de
trois vraies questions où l'on répond et où l'on voit ce que le rapport en
fait ; pour qui ; le comparatif avec un test gratuit et une IA ; la
recherche ; le prix ; la confiance ; la FAQ ; une barre d'appel collée en bas
sur téléphone, cachée tant que le hero ou le dernier appel sont à l'écran
(`bilan-lp.js`). `?mode=solo` préselectionne le mode seul(e) et `#facons`
amène dessus : c'est le lien que posent tous les seconds boutons du site.

### Le maillage

Thomas : « surement le travail le plus important ». Le bouton « Évaluer son
couple » est le premier élément du menu mobile et, sur ordinateur, à gauche
de l'onglet Tests ; l'accueil a un lien « Nouveau » sous les boutons du hero
et une section sous le ruban ; l'encart sous le verdict et la bannière du bas
ont deux boutons (le second en mode seul(e)) et des textes par groupe
(`score`, `projet`, `doute`, `jeu`, `questions`) ; `BILAN_ENTREES` couvre
presque tous les tests de couple, les jeux et la page des questions ; chaque
article de blog finit par la bannière, sauf ceux qui parlent d'emprise, de
manipulation, de violence ou d'infidélité (`entreeArticle`, generate.js) : on
ne vend pas une évaluation à deux à quelqu'un qui lit ça. Chaque lien porte
sa source (`?src=`), lue dans l'onglet de l'admin, qui compte aussi à part
les évaluations créées et payées seul(e).

### Sécurité, relue pour la v3

Ce qui a été vérifié : les jetons restent dans le fragment de l'adresse
(jamais envoyés au serveur dans l'URL, gardés en empreinte) ; chaque action
du serveur contrôle le mode, les identifiants de questions et les valeurs
(une perception vaut une option de la question ou `-1`), les tailles (bornes
de la base recréées avec les nouvelles colonnes) ; aucun chiffre ne sort
avant paiement, en solo comme à deux ; la limite par adresse IP sur la
création ; le rapport n'est fabriqué que par la clé de service ; le PDF est
servi par lien signé de dix minutes ; les prénoms et textes libres passent
par `esc()` dans l'application et le rapport ; le webhook Stripe vérifie la
signature. Le mode seul(e) n'ouvre aucune porte nouvelle : il n'y a qu'un
lien, celui de A.

## 20 octobre 2026 : le PDF refait, l'e-mail obligatoire, le consentement court

Thomas, après avoir joué tout le flux et payé : « tout fonctionne
parfaitement », puis trois demandes.

### Le rapport, version 3 du gabarit

« J'ai pu voir le PDF à quoi il ressemble et mec... ça ne va pas !! C'est
pas assez clair, les informations sont trop mal étalées et indiquées ! Y'a
pas assez de séparation entre les questions, les réponses, les choix qui ont
été faits. [...] je veux un document qui claque ! La personne paye 10 euros
pour ce document il doit être parfait esthétiquement ! pas un truc flat comme
actuellement. Et aussi ya des parties qui sont à cheval entre deux pages,
arrange ça pour que ça soit toujours parfaitement lisible, et sans créer trop
de blanc / vide. »

`VERSION_RAPPORT = 3`. Ce qui a changé, et pourquoi :

- **L'ouverture d'un chapitre** n'est plus une page pleine : c'est un grand
  bloc de couleur (numéro géant, titre, une phrase, 52 mm au moins) en haut
  de la première page du chapitre, suivi tout de suite de l'intro et du
  contenu. Une page pleine par chapitre laissait la suivante à moitié vide
  dix fois par rapport (46 pages pour le couple d'exemple, 35 depuis). Le
  bloc est insécable et reste avec ce qui le suit ; la page nommée
  `chapitre` de document.mjs n'existe plus, seule la couverture va jusqu'au
  bord.
- **La carte de question** sépare enfin les trois choses : un **bandeau de
  verdict** en couleur pleine (vert foncé Accord, ocre Réponses proches,
  rouge foncé Écart, avec les étiquettes Point bloquant, À trancher, Sujet
  décisif, et le domaine à droite), le sujet (avec son numéro en pastille
  pour une conversation), **la question en citation** (italique, filet à
  gauche), **les deux réponses** dans deux boîtes à en-tête de la couleur de
  la personne (son prénom en blanc sur rose ou violet, la réponse en gras
  dessous), puis **le guide** dans un encart gris sur deux colonnes
  (pourquoi ça compte à gauche ; pour en parler et à éviter à droite),
  chaque titre avec son point de couleur.
- **Les accords d'un domaine** (et « ce qui vous rassemble ») sont des
  cases cochées sur deux colonnes, le sujet en gras et la réponse commune
  dessous, au lieu d'une liste à puces.
- **Les cartes basses** (climat, qui fait quoi, et « comment vous le vivez »
  dans un domaine) vont par deux quand elles n'ont pas de guide ; celles qui
  en ont un passent d'abord, en pleine largeur. La carte des domaines met ses
  onze barres sur deux colonnes : elle tient sur une page.
- **Les aplats sont pleins**, sans dégradé (couverture, bandeaux de domaine) :
  Thomas, sur les tuiles du menu, « pas de gradient / fade, ça fait trop
  IA ».
- **La pagination** : tout bloc qui ne doit pas se couper porte
  `break-inside: avoid` (cartes, cases, tuiles, étapes de la feuille de
  route, bloc des non négociables) ; l'en-tête d'un domaine (bandeau, phrase,
  titre des accords et les accords jusqu'à six) est un seul bloc insécable :
  jamais un bandeau en bas de page et sa phrase en haut de la suivante. Les
  chaînes `break-after: avoid` ont été retirées de l'intro et de l'en-tête :
  Chrome, pour les respecter, coupait un paragraphe de deux lignes en deux.
  Le blanc qui reste est celui d'une carte qui ne tient plus en bas de page
  (50 à 110 mm), le prix d'une carte jamais coupée.
- Les trente rapports d'exemple passent les deux contrôles ; les aperçus de
  la page de vente sont refaits.

### L'e-mail obligatoire et le PDF qui part tout seul

« Le PDF doit s'envoyer directement par mail, pas sur demande. Et du coup
préciser quand la personne rentre son adresse mail que le pdf lui sera envoyé
à cette adresse, donc ne met plus l'email en facultatif dans le formulaire de
démarrage. » Détail dans « Les liens perdus » (point 2) et « Le rapport PDF »
(point 4) : adresse obligatoire à la création et à l'acceptation de
l'invitation, aucun e-mail à la création, le PDF envoyé par la fabrique à
toutes les adresses connues, et un écran qui dit où il est parti au lieu de
le demander. Le dernier point de la liste du paywall ne promet plus « une
trentaine de pages », mais « le rapport complet en PDF, envoyé par e-mail
dès qu'il est prêt ».

### Le consentement, au plus court

« Y'a une case à cocher je consens à ce que quiz couple enregistre les
réponses, sexuelle, amitié, bref, ça peut être mal interprété et devenir un
point bloquant, donc essaye de mettre le strict minimum genre Je consens à ce
que mes réponses soient enregistrées UNIQUEMENT dans le but de fournir le
rapport d'évaluation. » La case dit exactement ça, dans les cinq langues
(`creation.consentement`, la même en solo). L'information que l'article 9 du
RGPD demande pour un consentement explicite et éclairé n'a pas disparu, elle
est passée dans la note sous la case (`creation.accordAide`) : les réponses,
« y compris sur les sujets intimes », ne servent qu'à ce rapport, où le
partenaire les verra en face des siennes (en solo : que la personne seule
verra, avec ce qu'elle imagine des réponses de l'autre), la durée de garde,
la suppression à tout moment. La case reste une action explicite et distincte
de la case « 18 ans ou plus ».

## 20 octobre 2026 au soir : la réduction LOVE20

Thomas : « j'ai créé un bon de réduction de 20% avec le code LOVE20 [...]
Met le en avant sur la page, genre en ce moment -20% sur le test, puis le
prix de base barré avec le nouveau prix à côté. Sur la LP, mais aussi à la
fin du test ».

- **Une seule source** : `PROMO_CODE`, `PROMO_STRIPE`, `PROMO_POURCENT` et
  `PROMO_FIN` dans `coeur.mjs`, lus par la fonction (paiement) et par le
  générateur du site (affichage). Le prix réduit est
  `PRIX_CENTIMES - arrondi(PRIX_CENTIMES × pourcentage)`, 7,92 € pour
  9,90 €, comme Stripe le calcule.
- **Le code est appliqué d'office** (`discounts` à la création de la
  session Checkout) plutôt que laissé à taper : afficher 7,92 € puis
  demander un code au moment de payer ferait perdre des ventes. Stripe
  refuse `discounts` et `allow_promotion_codes` ensemble : le champ des
  codes ne revient que sans réduction en cours.
- **Jamais de vente bloquée par la réduction** : si Stripe refuse le code,
  la session est recréée au prix plein, et la sonde de `bilan-sante.yml`
  échoue pour le dire.
- **Ce qui s'affiche** : une pastille en aplat jaune (« -20 % en ce
  moment », `promoBilan` de common.json), le prix habituel barré devant le
  prix réduit (avec « Prix habituel : » et « Prix réduit : » pour les
  lecteurs d'écran), sur la page de vente (au-dessus des boutons du haut de
  page, dans le bloc du prix avec « Code LOVE20 appliqué automatiquement au
  paiement », dans la barre collée sur téléphone), dans l'offre de fin
  d'évaluation (seulement si le serveur confirme qu'il applique la
  réduction, `etat.promo`), dans l'encart sous le verdict des tests, la
  carte sous le moteur, la bannière du bas des pages et la section de
  l'accueil. Les textes courts (« Questions gratuites · 7,92 € pour le
  rapport ») gardent le seul prix réduit, pour ne pas barrer trois fois le
  même prix dans un écran. Les CGV gardent le prix habituel et disent
  qu'une réduction peut être affichée puis appliquée au paiement.
- **Le droit** : le prix barré doit être le plus bas pratiqué dans les
  trente jours avant la réduction (L112-1-1 du Code de la consommation) ;
  9,90 € l'est. Une réduction « en ce moment » qui ne finit jamais finit
  par devenir le vrai prix : mieux vaut lui donner une fin (`PROMO_FIN`).


## 21 octobre 2026 : la conversion

Thomas, devant l'onglet Bilan de l'admin : 478 visites de la page, 222 clics
sur « Commencer », 82 évaluations créées, 27 premiers au bout de leurs
réponses, 16 partenaires venus, 11 au bout, 4 pages de paiement ouvertes et
une vente, la sienne (son essai de Stripe). « Aucune vente… le taux de
conversion est trop faible. »

### Ce que disent les chiffres

- Les quatre pages de paiement ouvertes sont deux passages de la sonde de
  `bilan-sante.yml` (une évaluation fictive menée jusqu'à Stripe), l'essai de
  Thomas et une seule vraie personne. Sur environ 24 vraies personnes au
  bout des cent questions, une seule a cliqué sur le bouton de paiement : la
  fuite est là, pas dans les questions.
- Sur un téléphone de 390 px, l'écran de fin montrait un titre, un aperçu
  fictif illisible (l'image de la page de vente), huit puces, le prix, un
  champ e-mail et la case de renonciation : le bouton était à 1 990 px du
  haut. Rien ne disait ce que **leurs** réponses donnaient.
- À deux, le premier qui finit lit « on attend l'autre » sous une offre
  complète, et personne ne le prévient quand l'autre a fini : il ne revient
  pas.
- « 222 clics » compte des clics, pas des personnes ; le premier domaine
  perd un peu plus d'un tiers de ceux qui l'ouvrent, ce qui reste à suivre.

### Ce qui a changé

- **L'écran « rapport prêt »** (`offre(etat, pret, tete)` dans bilan.js) :
  dans le premier écran d'un téléphone de 844 px, « Léa et Tom, votre
  rapport est prêt », trois tuiles (accords, réponses proches, écarts) aux
  couleurs du rapport, en aplats, la ligne « dont N écarts sur des sujets
  décisifs », une phrase qui dit ce que le rapport en fait, le prix (réduit
  et barré quand la réduction court), la case de renonciation en petit et
  le bouton. Dessous, une seconde carte : la couverture à leurs prénoms, le
  sommaire des dix chapitres, « le recevoir à une autre adresse » replié et
  les CGV. L'exemple fictif et les huit puces sont partis. Mesuré : bouton
  à 741 px du haut à deux, 761 seul(e), 826 en allemand (bouton sur deux
  lignes) ; sur 664 px (barre de Safari ouverte), le prix et la case sont à
  l'écran, le bouton juste dessous.
- **Les chiffres, sans le contenu** : Thomas a choisi de montrer des
  comptes tirés de leurs vraies réponses plutôt qu'un sujet en clair.
  `apercuDe` (serveur.mjs) ne rend que des nombres (accords, proches,
  écarts, sujets décisifs, en solo les « je ne sais pas », le nombre de
  questions et de conversations), dans la réponse 402 de `resultat` : jamais
  une question, un domaine ni une réponse. Le principe « aucun résultat
  gratuit » tient : savoir qu'on a 47 écarts ne dit pas lesquels.
- **L'attente à deux** : l'offre est repliée sous une ligne « Débloquer le
  rapport dès maintenant » avec le prix, et une phrase dit « on vous écrit à
  … dès que Tom a fini : vous pouvez fermer cette page ».
- **Deux e-mails, et pas plus** (Thomas : un seul rappel) :
  - « Tom a fini : votre rapport est prêt », au premier, au moment où le
    second finit (`avertirPret`, appelé par `repondre`), seulement si le
    rapport n'est pas déjà payé ;
  - un rappel, 24 heures après que le rapport est prêt, s'il n'est toujours
    pas débloqué (`relancer`, `RELANCE_APRES_H`), aux deux en duo, à la
    personne seule en solo, qui dit que c'est le seul.
  Ni l'un ni l'autre ne contient quoi que ce soit du rapport (la règle en
  tête de courriel.mjs) : le prix, ce que le rapport contient en général, un
  lien. Le lien porte un jeton à lui (`jetons_mail`, quatre au plus) : on ne
  peut pas réécrire le jeton principal sans couper le lien gardé sur le
  téléphone, la base n'en gardant que l'empreinte. Chaque e-mail a « ne plus
  recevoir de message sur cette évaluation » (`&arret=1`, action `rappels`),
  qui coupe aussi ce qui n'est pas encore parti.
- **Le consentement à ces e-mails** : ce sont des messages sur le service
  acheté ou en cours, pas de la prospection, mais ils doivent être annoncés.
  La phrase sous le champ e-mail de la création et de l'invitation les
  annonce (`creation.emailAide`, `solo.creation.emailAide`), la page envoie
  alors `rappel: true` et la base le garde (`a_rappel`, `b_rappel`). Les
  évaluations créées avant n'ont pas vu la phrase : elles ne reçoivent ni
  l'un ni l'autre. La politique de confidentialité les décrit
  (`privacy.bilanItems`, cinq langues, mise à jour du 21 octobre 2026).
- **Le plafond** : le plan Resend fait cent envois par jour, partagés avec
  les rapports payés. Les deux e-mails comptent dans `bilan_compteurs`
  (`pret_envoye`, `relance_envoye`) et s'arrêtent à quarante par jour
  (`RAPPELS_PAR_JOUR`) ; au-delà, le rapport prêt n'est pas annoncé (la
  personne le voit en revenant) et le rappel attend le passage suivant.
- **L'horloge du rappel** : pg_cron (`bilan-relance`, à 17 et 47 de chaque
  heure) appelle `bilan_lancer_relance()`, qui ne lance le workflow
  `bilan-relance.yml` que si `bilan_relances_dues()` compte au moins un
  rappel dû ; le workflow appelle l'action interne `relancer` avec la clé de
  service (`bilan/relance.mjs`), qui revérifie chaque évaluation, en traite
  25 au plus par passage et pose `relance_le` même quand l'envoi échoue,
  pour ne jamais relancer deux fois. Le « schedule » du workflow (toutes les
  six heures) sert de secours. Migration
  `20261021120000_bilan_rappels.sql`, appliquée par `bilan-base.yml`.

### Ce qu'il faut regarder ensuite

Le taux qui compte est « pages de paiement ouvertes / personnes au bout »,
en retirant les sondes (une évaluation « sonde » par passage de
`bilan-sante.yml`). Trois jours de chiffres avant de toucher autre chose :
si les pages de paiement s'ouvrent sans paiement, la fuite est passée chez
Stripe (prix, moyens de paiement) ; si elles ne s'ouvrent toujours pas, le
prochain levier est l'aperçu lui-même (un domaine nommé, par exemple).

## 21 octobre 2026 : le départ en un écran

Le même jour, Thomas devant l'entonnoir : « Seulement 1 personne sur 3
remplit le formulaire jusqu'au bout pour démarrer l'évaluation. Sans compter
que sur 85 qui ont commencé seulement 11 sont allés tous les deux jusqu'au
bout. D'ailleurs comment cette stat prend en compte les gens qui répondent
seul ? » Il a choisi de mesurer chaque étape et d'alléger le départ en même
temps.

### Ce que les chiffres ne disaient pas

- « Clic sur Commencer » comptait chaque clic : quelqu'un qui revenait sur
  la page de vente ou recliquait comptait plusieurs fois. 240 clics, ce
  n'était pas 240 personnes.
- « Le premier a fini » comptait aussi les évaluations seul(e), alors que
  « le partenaire a rejoint » et « le partenaire a fini » ne concernent que
  les évaluations à deux : 11 était à rapporter aux évaluations à deux, pas
  aux 85.
- Entre le clic et la création, trois écrans (prénoms et adresse, sept
  questions de situation, deux cases) et aucun compte : impossible de dire
  où les gens partaient.

### Ce qui a changé

- **Un seul écran de départ** : la façon de faire, les deux prénoms et
  leurs genres, les deux cases (18 ans, consentement), la note RGPD, le prix
  et le numéro d'aide. Plus d'adresse ni de situation à cet endroit.
- **La situation, posée comme les premières questions** : une par écran,
  avec le même dessin qu'une question, « 1 sur 7 », hors du compte des cent.
  Elle est enregistrée d'un coup à la septième réponse ; le serveur refuse
  des réponses tant qu'elle manque, parce que les questions posées en
  dépendent. Celui qui arrive après (le partenaire, ou soi-même sur un autre
  téléphone) la relit avant sa première question et peut la corriger :
  l'écran d'acceptation de l'invitation n'a donc plus que le prénom, le
  genre et les deux cases.
- **L'adresse e-mail à la fin de ses propres questions**, juste avant
  l'offre : toujours obligatoire (le serveur ne marque pas « fini » sans
  elle), le PDF y part toujours tout seul, et la phrase sous le champ
  annonce l'e-mail « rapport prêt » et le rappel, comme avant. On la donne
  au moment où elle sert, après avoir vu ce qu'on a fait, au lieu de la
  donner avant d'avoir vu une seule question.
- **Ce qu'on perd** : une personne qui part au milieu des questions sans
  avoir donné d'adresse ne peut plus retrouver son évaluation par e-mail
  depuis un autre appareil. Sur le même téléphone, la page la garde ; et
  « Recevoir mon lien par e-mail » reste proposé sur l'écran d'invitation et
  sur la pause.

### La mesure

Chaque écran est compté une fois par visite par la page (action `vue`) :
le clic sur « Commencer », l'écran de départ, ses erreurs par cause
(prénoms manquants, cases pas cochées), l'écran d'invitation du partenaire,
la première question de situation, l'écran de l'adresse (par rôle), l'offre
« rapport prêt », l'attente à deux, et le clic sur « Débloquer » sans la case
cochée. La base compte la situation donnée, la première réponse de chacun et
le reste comme avant. Pour une évaluation seul(e), chaque compte a son
double `_solo` ; à deux = total - seul(e). L'entonnoir de l'admin a deux
colonnes, À deux et Seul(e), qui ne lisent que les jours depuis le
21 octobre 2026.

### Ce qu'il faut regarder ensuite

Trois jours de chiffres, puis : la part des départs vus qui deviennent des
évaluations (le formulaire), la part des créées qui donnent leur situation
(à deux, le créateur peut partir envoyer le lien et ne jamais revenir), la
part de ceux qui voient l'écran de l'adresse et finissent (si elle tombe,
l'adresse à la fin coûte des personnes), et les clics sans la case cochée
(si beaucoup, la case de renonciation bloque le paiement).

## 22 octobre 2026 : l'invitation et la promesse

Les chiffres d'un jour et demi de nouveau départ, lus par Thomas :

- **À deux, l'invitation perd presque tout** : 25 évaluations créées, la
  situation donnée sur 7 seulement. Sur un téléphone, « Commencer mes
  réponses » était à 992 px du haut, sous le lien personnel ; le premier
  écran montrait « Copier le lien » en bouton principal. Le créateur
  envoyait le lien et partait, comme s'il fallait attendre l'autre. Le
  bouton est maintenant dans le premier écran, en gros, sous une phrase qui
  dit qu'on n'a pas à attendre.
- **Le premier domaine filtre** : 107 personnes ont répondu à au moins une
  question du quotidien, 66 l'ont fini, et presque tous ceux-là vont au
  bout des cent. On ne touche à rien ici pour l'instant.
- **À l'offre, personne ne clique** : cinq écrans « rapport prêt » vus
  depuis le 21 octobre, aucune page de paiement ouverte, et aucun clic sur
  « Débloquer » sans la case. La case n'est donc pas le frein : on ne tente
  même pas. C'est la décision de payer qui manque, et l'échantillon reste
  petit (cinq personnes).
- **Les cases du départ** : 33 visites ont buté sur les cases, dont 24 en
  seul(e). Une partie du public du site a moins de 18 ans ; l'erreur dit
  désormais quelle case manque, pour savoir si c'est l'âge.

Ce qui a changé : le bouton de l'invitation, la phrase de Thomas en
citation avant le prix de la page de vente et dans la phrase sous les
chiffres de l'écran « rapport prêt », la cause des cases, et la ligne
« Situation ouverte » dans l'entonnoir. Restent à trancher par Thomas : un
aperçu d'un vrai résultat sur l'écran « rapport prêt » (le domaine où le
couple diverge le plus, par exemple), qui irait plus loin que les seuls
comptes, et le prix.

## 22 octobre 2026 : le radar avant le paiement

Thomas accepte de montrer une partie du résultat avant le paiement, « mais
vraiment rien, genre juste la synthèse tu vois, le graphique araignée ».
L'écran « rapport prêt » commence donc par le radar des domaines de la
synthèse : le même dessin que dans le rapport, la forme de leur accord
domaine par domaine, avec la légende des trois bandes. Ni chiffre par
domaine, ni question, ni réponse : le serveur envoie l'identifiant, le
score et la bande de chaque domaine, rien de plus.

C'est le premier résultat personnel avant le paiement, et le plus visuel.
Les comptes (accords, réponses proches, écarts) restent dessous. Le bouton
de paiement passe sous le premier écran d'un téléphone (vers 1 080 px) :
le radar d'abord, le prix ensuite.

## 22 octobre 2026 : le rapport par un lien, plus en pièce jointe

L'analyse d'impact (`docs/rgpd/AIPD-evaluation.md`, risque 3) relevait que
le PDF partait en pièce jointe par Resend, aux États-Unis, et restait ensuite
dans les boîtes de réception, hors de portée de l'effacement à six mois.
Thomas : « ok met un lien de téléchargement ».

- **L'e-mail du rapport** (`messageRapport`, courriel.mjs) dit que le rapport
  est prêt, porte un bouton « Télécharger le rapport (PDF) » et un lien « Le
  lire en ligne », précise que le lien est personnel, valable six mois, à ne
  pas transférer, et garde la demande de fourniture immédiate et la
  reconnaissance de la perte du droit de rétractation (L221-13). Plus aucune
  pièce jointe : `envoyer` sait encore en porter une, plus personne ne lui
  en donne.
- **Un lien par adresse** : `envoyerA` tire un jeton de `jetons_mail` au rôle
  de l'adresse (`destinatairesRoles` : a, b, et l'adresse du reçu Stripe au
  rôle de celui qui a payé). Le lien du téléphone reste intact, et un
  e-mail transféré n'ouvre que le rôle de la personne qui l'a reçu.
  `JETONS_MAIL_MAX` passe à `ENVOIS_MAX + 2` : huit envois du rapport, le
  « prêt » et le rappel, sans qu'un lien de rapport tombe.
- **La page** lit `&pdf=1` : le rapport s'affiche, et le téléchargement du PDF
  part une seule fois (`pdfDemande`), par le même lien signé de dix minutes
  que le bouton.
- **Les textes** : « le lien du PDF » partout où le site promettait le PDF par
  e-mail (cinq langues), CGV (le rapport est fourni quand part l'e-mail qui
  donne son lien de téléchargement, ou quand il s'affiche sur la page, le
  premier des deux ; le droit de rétractation prend fin à cet instant, comme
  avant), politique de confidentialité (Resend ne transporte plus le
  rapport), registre et analyse d'impact (risque 3 ramené à faible).


## 23 octobre 2026 : la relecture du premier rapport vendu

La première vente est arrivée le 23 octobre 2026. Thomas a transmis le
rapport une seule fois, pour une relecture : « je veux que tu analyses le
rapport qui leur a été envoyé pour t'assurer à 100% qu'il n'y a pas eu
d'erreurs ou d'incohérences dans les résultats. Si c'est le cas, améliore
pour les prochains ». Le rapport n'est gardé nulle part, et rien de ce qu'il
contenait (prénoms, réponses) n'est écrit ici, dans les tests ou dans les
commits.

**Les calculs étaient justes** : l'alignement (moyenne des douze domaines),
le ressenti de chacun (moyenne pondérée des questions de ressenti), les
comptes d'accords, de réponses proches et d'écarts (avec les vingt questions
de ressenti, ils font bien les cent questions), les questions miroir et la
bande de chaque domaine. **La présentation, elle, prêtait à confusion à dix
endroits**, d'où `VERSION_RAPPORT = 4` :

- **La question citée sur une carte** était celle qu'avait lue la première
  personne, avec le prénom de la seconde (« quand X sort sans vous »), et la
  réponse de la seconde était posée dessous : elle semblait répondre à une
  question sur elle-même. À deux, le rapport cite une version sans prénom
  (`qNeutre` dans `{lang}/bilan-questions.json`, dix questions : « l'autre »,
  « your partner », « tu pareja », « dein Partner oder deine Partnerin »,
  « il tuo partner »). En solo, la question garde le prénom, comme la
  personne l'a lue.
- **La réponse commune d'un accord** était, elle aussi, celle de la première
  personne (« Je défends X tout de suite ») : `reponseCommune` écrit la
  version sans prénom (`oNeutre`), et pour une question miroir (« dans ma
  famille » d'un côté, « dans la famille de X » de l'autre) la case qui dit
  de quelle famille il s'agit, avec le bon prénom. Quand les deux genres
  diffèrent, la forme neutre (« sûr(e) »).
- **« Vous êtes d'accord : c'est surtout X »** (une question « qui fait
  quoi » où les deux disent la même chose) arrivait sous « Vos
  différences », avec un bandeau « Accord » : ces cartes passent avec les
  accords, avant le titre des différences. La phrase ne dit plus « qui s'en
  occupe », qui ne collait pas à toutes les questions (« qui fait le premier
  pas »). En solo : « Vous pensez être d'accord ».
- **La carte des domaines** annonçait « du plus accordé au plus discuté » et
  suivait l'ordre des domaines : elle est triée.
- **Les trois parts de la fin** (accords, proches, écarts) étaient arrondies
  une à une et pouvaient faire 101 % : `partsCent` (méthode du plus fort
  reste) les fait toujours tomber sur cent, et le centre de l'anneau reprend
  la première.
- **La couverture** disait « 100 questions comparées », alors que vingt
  d'entre elles sont des questions de ressenti, qui ne se comparent pas :
  « 100 questions ».
- **Le texte d'un domaine** vient de l'accord des réponses, et pouvait dire
  que tout allait bien juste au-dessus d'une carte de ressenti au plus bas.
  Quand l'un des deux vit mal un domaine (ressenti sous 50 %), une phrase
  suit le texte et renvoie au détail (`texteDomaine`, `domaines.climatBas`,
  « Côté ressenti, au moins l'un de vous vit mal cette partie de la
  relation en ce moment ») ; pour les disputes, dont le ressenti vient des
  signaux de vigilance, `signauxBas` renvoie au chapitre des signaux (« Dans
  les faits, certaines habitudes de dispute... »). La synthèse de fin a la
  version courte, sans renvoi, et le solo sa variante (« ou vous pensez que
  votre partenaire la vit mal »). Les deux phrases se lisent après un texte
  positif comme après un texte négatif.
- **Les cases d'accord** ne portaient pas l'étiquette « Sujet décisif » que
  promet la page « Comment lire ce rapport » : les huit cases de « Ce qui
  vous rassemble » se lisaient comme les sujets décisifs, et le socle de la
  fin (« 7/8 ») semblait les contredire. Elles la portent, à côté de « Non
  négociable pour X ».
- **Les cartes de ressenti** d'un domaine mettent les écarts (« Vous ne le
  vivez pas pareil ») avant les « À surveiller ».
- **L'anglais** disait tantôt « deal-breaker », tantôt « non-negotiable »
  pour la même chose : « non-negotiable » partout.

Laissé tel quel : dans le chapitre du climat, les jauges par domaine vont de
0 à 100 % (le mieux à droite) et les échelles de chaque question ont le mieux
à gauche ; chacune est expliquée par la phrase juste au-dessus, et chaque
carte écrit la réponse de chacun en toutes lettres.

Les tests de `bilan/test/rapport.test.mjs` gardent chaque point, sur les
couples inventés des exemples : aucune carte à deux ne cite un prénom dans
sa question, les versions neutres existent dans les cinq langues, les parts
font cent, la carte est triée, aucune carte « Accord » sous « Vos
différences », la phrase du ressenti apparaît quand il le faut et seulement
alors, l'étiquette suit le poids. Les trente rapports d'exemple passent les
deux contrôles de mise en page.

## 24 octobre 2026 : la reprise, et des e-mails qui vendent

Thomas, en décrivant le parcours e-mail : « si la personne a commencé
l'évaluation mais ne l'a pas finie, un autre mail. Si elle l'a finie mais pas
payé, un mail convaincant : -20 %, X € par personne, comparé à un prix du
quotidien ». Puis, devant les premiers essais : « Y'a trop de texte ! C'est
pas assez marketing avec des bullet points rapide et tout ! ».

**Ce qui part, et à qui.** Le parcours e-mail de Brevo (docs/emailing)
s'arrête dès que l'adresse est dans une évaluation : c'est la fonction
`bilan` qui écrit ensuite, par Resend.

| E-mail | Quand | À qui |
|---|---|---|
| Rapport prêt | quand le second finit ses réponses | le premier, à deux |
| Rappel | 24 heures après, s'il n'est pas débloqué | chacun |
| Reprise « moi » | 48 heures sans rien de neuf, réponses pas finies | qui a donné son adresse par « Recevoir mon lien par e-mail » |
| Reprise « autre » | 48 heures sans rien de neuf, l'autre pas fini | qui a fini, à deux |

Chaque e-mail part une seule fois par personne, jamais après le paiement ni
après « ne plus recevoir », et seulement à une adresse donnée sous une phrase
qui l'annonce : les évaluations d'avant le 24 octobre ne reçoivent pas de
reprise. La reprise ne part que dans les 30 jours de la création.

**Pourquoi la reprise « autre » compte le plus.** Depuis le 21 octobre,
l'adresse est demandée à la fin de ses propres questions : quelqu'un qui
s'arrête en route n'a, en général, pas d'adresse. En revanche, à deux, celle
qui a fini attend l'autre ; si l'autre traîne, c'est elle qu'on prévient, avec
un bouton vers sa page, qui envoie un petit message ou renvoie l'invitation.
Sur un autre appareil, la page n'a pas le lien d'invitation de la création
(il n'est gardé que dans le navigateur, la base n'en a que l'empreinte) :
« Renvoyer l'invitation » en demande un nouveau (action `inviter`), et l'ancien
ne marche plus.

**La forme.** La maquette des e-mails du parcours, sans les encarts « À voir
aussi » ni Instagram : les deux personnages et leur bulle, un titre, une
phrase, des coches sur ce que le rapport contient en général (jamais un
chiffre du rapport), le ticket du prix (barré pendant une réduction, et à
deux « Soit 3,96 € chacun : moins qu'une place de ciné »), le bouton, et en
note la séance chez un conseiller conjugal (le chiffre de la page de vente
dans chaque langue). Le rappel met en citation « Le plus long est fait, vous
avez répondu tous les deux. Il ne reste que la lecture ! » (jusqu'au
24 octobre 2026 au soir, la phrase de l'écran « rapport prêt », « Peu de
couples prennent un jour le temps de faire ce point... », une généralité
qu'on ne peut pas prouver) et son sujet dit la réduction en cours. La reprise « moi » montre la barre de
progression, les minutes restantes (comptées comme la page de vente, 25 à
30 minutes pour cent questions, le double seul(e)) et rappelle que les
questions sont gratuites.

**La mesure.** Rien ne vient d'un pistage : l'onglet Évaluation de l'admin
lit les dates de la base (`rappels` de `get_bilan_tableau`) et montre, pour
les évaluations créées sur la période, combien de chaque e-mail sont partis
et ce que les gens ont fait ensuite : payé après le « prêt » ou le rappel,
fini ses réponses après la reprise « moi », l'autre a fini après la reprise
« autre ». La variante d'une reprise se lit à la date : réponses pas finies à
l'envoi, c'était « moi ».

## 24 octobre 2026 au soir : tous les e-mails dans la même carte

Thomas, devant les e-mails du parcours partis le premier soir : « tu peux
redesigner comme pour les mails marketing les mails d'envois de pdf et tout
aussi ? comme ça on uniformise les mails ».

Tous les e-mails envoyés par Resend passent désormais par la même carte,
`supabase/functions/_shared/emails/carte.mjs`, la maquette des e-mails du
parcours Brevo sans les encarts « À voir aussi » ni Instagram : les deux
personnages et leur bulle (« Bonjour Léa ! », ou « Bonjour ! » sans prénom),
un titre, une phrase, des coches courtes, le bouton, la signature, le pied.
C'était déjà le cas du « prêt », du rappel et de la reprise ; ce sont aussi :

- **le lien du rapport** : « Votre rapport est prêt », une phrase, trois
  coches pour bien le lire (chacun de son côté puis ensemble, commencer par
  « Vos quatre prochaines conversations », le lien est personnel et marche
  six mois), le bouton du PDF et, dessous, « Le lire en ligne » ; la note de
  confidentialité en pastille ; « une question ? répondez à ce message » sous
  la signature ; dans le pied, la confirmation de la renonciation à la
  rétractation, mot pour mot celle d'avant, avec le lien des CGV cliquable
  (L221-13). Le nombre de pages ne s'écrit plus, comme partout depuis le
  23 octobre. La bulle porte le prénom de la personne qui reçoit l'e-mail ;
- **le lien personnel** (« Recevoir mon lien par e-mail », « Retrouver mon
  évaluation ») : un lien, avec l'adresse en clair sous le bouton pour la
  recopier sur un autre appareil ; plusieurs, une petite carte par évaluation
  avec son nom, son bouton et son adresse ; aucun, un e-mail qui dit les deux
  pistes (une autre adresse, ou la page restée ouverte sur le téléphone) et
  mène à la page de l'évaluation ;
- **la confirmation de l'e-book** (ebook-verify), qui avait encore son
  bouton en dégradé.

Les e-mails transactionnels (rapport, lien, e-book) n'ont pas de lien « ne
plus recevoir » : ils ne partent qu'une fois, à la demande ou à la livraison.
Le texte brut suit le même ordre, bulle comprise. Aperçus : un script
d'aperçus par variante et par langue, relus dans Chromium à 390 et 1 100 px.

## 24 octobre 2026 : retirer une vente de test

Thomas : « Dans mon admin y'a écrit 3 pdf générés, 3 ventes et tout mais la
première vente c'était moi c'était un test donc tu peux retirer tout ça stp
pour pas que ça fausse le reste ».

L'onglet Évaluation lit deux choses : les compteurs du jour
(`bilan_compteurs`, écrits par le déclencheur `bilans_compte` et par la
fonction `bilan`, sans identifiant d'évaluation) et les lignes de `bilans`
(PDF, délais, modes, attente, e-mails). Retirer un test, c'est donc effacer sa
ligne et son PDF, et décompter ce qu'il a compté, chaque compteur au jour où
il l'a été : créée, rejointe, finie, premier et second fini, paiement ouvert,
payée (avec son montant), remboursée, rapport prêt, envois du rapport,
« rapport prêt », rappel et reprise. La situation, la première réponse et
les domaines n'ont pas de date dans la ligne : on ne les décompte que si
toute l'évaluation tient dans une journée. Les visites de la page ne sont
rattachées à aucune évaluation et restent.

L'outil est `bilan/retrait-test.mjs`, lancé par `bilan-retrait.yml` :
`lister` (les ventes, sans prénom ni adresse ; avec des empreintes SHA-256
d'adresses, il signale celles faites avec elles, sans que l'adresse passe par
le workflow), `essai` (ce qui serait retiré, sans rien toucher), `retirer`.

## 25 octobre 2026 : ce que disent les cinq premiers jours

Thomas : « est-ce que tu arrives à accéder aux données de l'onglet évaluation
pour analyser ? ». Les chiffres sont lus par le workflow `bilan-chiffres.yml`
(`bilan/chiffres.mjs`, sans le mot de passe de l'admin), le 25 octobre au
matin, sur les évaluations créées depuis l'ouverture du 20 octobre.

| Étape | Nombre |
|---|---|
| Visites de la page | 1 899 |
| Clics sur « Commencer » | 620 |
| Évaluations créées | 291 (156 à deux, 135 seul(e)) |
| À deux, le partenaire a rejoint | 53 sur 156 |
| Réponses finies | environ 28 couples, une dizaine de seul(e)s |
| Pages de paiement ouvertes | 7 |
| Ventes | 3 (7,92 € chacune) |

- **Qui achète :** les trois ventes sont des couples à deux, en anglais, qui
  font l'évaluation côte à côte : le partenaire rejoint en une minute
  (médiane), chacun finit en une vingtaine de minutes (médianes de 22 et 19
  minutes), et ils paient une fois que les deux ont fini, jamais avant
  (`payes_avant_fin` à zéro). Environ un couple sur dix qui finit paie ; les
  trois ventes ont suivi l'e-mail « rapport prêt » (16 envoyés), aucune le
  rappel du lendemain (12 envoyés).
- **Où ça casse :** au début. Sur 205 personnes arrêtées depuis plus de
  24 heures, 78 l'ont fait dans les sept questions de situation et 91 dans le
  premier domaine, « quotidien » (fini par 134 personnes sur 214 qui y sont
  entrées) ; chaque domaine suivant est fini à 92-100 %.
- **Seul(e) :** 135 évaluations, une dizaine finies, aucune vente : deux
  réponses par question, soit 200, c'est trop long.
- **Le départ :** 40 % de ceux qui voient l'écran de départ repartent sans
  créer d'évaluation ; 169 erreurs affichées en cinq jours, dont 103 pour
  l'une des deux cases (53 l'âge, 50 le consentement) et 33 pour les prénoms.
- **Les e-mails du parcours :** 100 partis le 24 au soir, 97 remis, aucune
  plainte, aucune désinscription, aucune visite de la page par leur lien le
  lendemain matin.

Thomas a validé les quatre propositions (« Ok pour tout ») :

1. **Une seule case au départ** (fait le 25 octobre 2026) : « J'ai 18 ans ou
   plus et je consens à ce que mes réponses soient enregistrées, uniquement
   dans le but de fournir le rapport d'évaluation », à la création, en solo
   et à l'acceptation de l'invitation, cause `accord` quand elle manque.
   L'âge reste 18 ans : c'est un achat, avec des questions sur l'intimité,
   et les CGV réservent l'évaluation aux majeurs (les 15 ans de la porte
   e-mail sont l'âge du consentement seul aux e-mails, une autre règle).
2. **« Une vingtaine de minutes »** (fait le 25 octobre 2026) au lieu de
   « 25 à 30 minutes », « 25 minutes » ou « 30 minutes » partout où la page
   et l'invitation donnent la durée, phrase de Thomas comprise (« 20 minutes
   chacun et quelques euros… ») ; l'e-mail de reprise compte 0,2 minute par
   question restante (0,4 en solo).
3. **Alléger le début** (fait le 25 octobre 2026) : chaque question de
   situation juste avant le domaine qui en a besoin, et le temps à deux en
   premier domaine ; détail dans la section qui suit.
4. **Raccourcir le seul :** ne demander ce que l'autre répondrait que pour
   les sujets décisifs.

### La situation au fil des domaines (25 octobre 2026)

- **L'ordre de passage** (`ORDRE` de coeur.mjs) commence par le temps à deux
  et le temps pour soi : ses neuf questions ne dépendent d'aucune situation
  et parlent de ce qu'on aime faire ensemble, là où le quotidien commençait
  par les tâches ménagères. Le rapport, l'admin et le PDF gardent l'ordre de
  `DOMAINES` ; l'entonnoir de l'onglet Évaluation range les domaines dans
  l'ordre de passage.
- **Chaque clé de situation est posée une fois, juste avant le premier
  domaine qui en a besoin** (`DOMAINE_DE_CLE`, calculé d'après les `si` des
  questions) : vivre ensemble et l'animal avant le quotidien, propriétaires
  avant le logement, les deux questions d'enfants avant les enfants, mariés
  ou pacsés avant les valeurs. Une clé dont un domaine dépend et qui
  manquerait encore y est aussi posée (`clesAvant`). Les écrans gardent le
  dessin d'une question, avec le titre du domaine, et ne comptent pas dans
  les cent.
- **Le total vaut 100 dès la première question** : une clé pas encore
  donnée compte avec sa valeur par défaut (`SITUATION_DEFAUT`), et chaque
  combinaison donne cent questions. Le serveur accepte des réponses sans
  situation, fusionne les clés reçues avec celles déjà là (`situation`,
  `situationPartielle`) et ne marque fini qu'avec la situation complète.
- **À deux**, celui qui arrive à un domaine dont l'autre a déjà donné la clé
  la voit choisie, avec « Cette réponse a déjà été donnée : changez-la si
  elle n'est pas juste. » La page reprend la situation de chaque réponse
  enregistrée et relit l'état à l'intro d'un domaine qui pose une clé (une
  lecture, quatre au plus par personne). Une fois que l'un des deux a fini,
  la situation est figée, et l'autre n'a plus rien à confirmer : le
  récapitulatif « telle que X l'a décrite », montré au partenaire avant sa
  première question, a disparu.
- **Seul(e), et dans une évaluation commencée avant ce jour**, une clé connue
  n'est jamais redemandée. Une évaluation de l'ancien ordre reprend au
  temps à deux, puis saute ce qui est déjà répondu.
- **La mesure** : « Situation ouverte » est compté au premier écran de
  situation de l'évaluation (une fois par évaluation), « Situation
  commencée » à la première clé reçue par la base ; les deux viennent
  désormais après la première réponse dans l'entonnoir.

## 25 octobre 2026 : les célibataires de l'évaluation seul(e)

Thomas, devant les 135 évaluations seul(e) sans une vente : « les gens qui
font le test seul, c'est qui ces gens ? Car nous on est parti du principe que
c'était des gens en couple dont le partenaire n'avait pas envie de faire le
test ou n'est pas là ». Personne ne le savait : le départ ne demandait rien.
Sa décision, le même jour : « On mesure la part de célibataires pour voir si
ça vaut le coup de créer un test payant pour les célibataires », leur dire
qu'il n'y a pas encore d'évaluation pour eux, leur demander ce qui les
intéresserait, et garder l'adresse de ceux qui veulent être prévenus.

- **La question** : au départ seul(e), « Où en êtes-vous ? » (En couple,
  C'est compliqué, Célibataire ; `C.STATUTS_SOLO`), avant les prénoms. Le
  formulaire n'apparaît qu'avec « En couple » ou « C'est compliqué » ; à
  deux, rien ne change. Chaque réponse est comptée une fois par visite
  (`compterVue('statut_solo', { cle })`, action `vue`, sans second compte
  `_solo`, la question n'existant qu'en solo), et l'admin en montre la
  répartition.
- **Un célibataire ne crée pas d'évaluation.** La page lui dit que celle-ci
  compare ce que vivent deux personnes, qu'une évaluation pour célibataires
  est en préparation et qu'on aimerait la construire avec lui, puis lui
  demande ce qui l'intéresserait le plus parmi huit sujets
  (`C.SUJETS_CELIB` : savoir où il en est, ce qui se répète dans ses
  histoires, le genre de personne qui lui correspond, ce qui le bloque pour
  rencontrer quelqu'un, mieux faire des rencontres, tourner la page après
  une rupture, savoir ce qu'il veut, reprendre confiance), une autre idée en
  texte libre, et l'adresse où le prévenir, facultative, avec sa case
  (« J'ai 15 ans ou plus et j'accepte de recevoir un e-mail de Quiz Couple le
  jour où l'évaluation pour célibataires sera prête »). Le merci propose les
  quatre tests célibataires du site, gratuits.
- **Le stockage** : action `celib` de la fonction `bilan`, table
  `bilan_celib` (migration `20261025140000_bilan_celib.sql`, appliquée par
  `bilan-base.yml`), fermée à la clé publique, une ligne par réponse et une
  seule par adresse (la dernière réponse remplace la précédente). Dix
  réponses par heure et par connexion, quatre cents par jour en tout. Rien
  n'est envoyé aujourd'hui.
- **L'adresse ne sert qu'à cet e-mail-là** : elle ne va ni dans `abonnes` ni
  dans le parcours de Brevo, dont la case parle d'autre chose. Le jour où
  l'évaluation pour célibataires sort, on écrit l'export (clé de service
  seulement) et on pose `notifie_le` après l'envoi ; `rgpd_menage()` efface
  l'adresse trente jours après, et toute la réponse un an après la dernière
  (politique de confidentialité, `privacy.bilanItems`, et registre).
- **Ce qu'on lira** : l'onglet Évaluation, panneau « Seul(e) : où en
  sont-ils ? » (`get_bilan_celib` par admin-stats) : la part de chaque
  réponse, le classement des sujets, les autres idées, le nombre d'adresses
  en liste d'attente. Ce qui décide d'une évaluation pour célibataires : la
  part de célibataires parmi ceux qui choisissent seul(e), et combien
  laissent leur adresse. Elle devra être autre chose que les tests
  célibataires gratuits du site, sinon elle n'a pas d'intérêt ; un sujet
  que personne ne coche peut aussi dire quel test gratuit retirer.

## 25 octobre 2026 : l'évaluation seul(e), en couple, raccourcie

La quatrième proposition du matin, validée avec les trois autres (« Ok pour
tout »), et la demande de Thomas le même jour : « améliore l'évaluation je
suis en couple mais je la fais seul ». En solo, chaque question demandait
deux réponses, la sienne puis celle qu'on prête à l'autre : deux cents
écrans. Sur 135 évaluations seul(e), une dizaine étaient allées au bout, et
les arrêts se groupaient dans le premier domaine, là où l'écran « selon
vous » apparaît pour la première fois.

- **La règle** (`C.percuDemande`) : dans chaque domaine, les sujets décisifs,
  puis les questions qui pèsent le plus, dans l'ordre du domaine, jusqu'à
  trois (`PERCU_PAR_DOMAINE`). Selon la situation, 34 à 38 perceptions au
  lieu de 100, soit 134 à 138 écrans au lieu de 200 (136 dans la situation
  par défaut). Toutes les questions décisives restent demandées, dans toutes
  les situations (test sur les 96 situations et les réponses à enf1).
- **Les autres options regardées** : les seuls sujets décisifs (8 à 13
  perceptions, 108 à 113 écrans, mais sept domaines sans aucune comparaison
  dans certaines situations), les questions de poids 3 (115 à 120 écrans).
  Trois par domaine garde une comparaison partout, radar compris.
- **Le parcours** : la page ne montre « Et selon vous, que répondrait X ? »
  que sur ces questions (`percuDemandee`), y compris en revenant en arrière.
  `progression` et `complet` n'attendent la perception que là. Une
  évaluation commencée avant garde ses perceptions, toutes comparées, et ne
  demande ensuite que celles qui manquent parmi les nouvelles.
- **Le rapport garde tous ses chapitres**, et aucune réponse ne disparaît :
  une réponse sans perception est rangée dans son domaine, sous « Vos autres
  réponses », sans comparaison ; les « qui s'en occupe » restent au chapitre
  des rôles avec le seul repère de la personne ; une question d'état compte
  dans son climat et ses signaux (le climat prêté à l'autre ne compte que
  les questions où on l'a imaginé(e)). La part d'ombre se calcule sur les
  perceptions demandées, la couverture compte toujours cent questions.
  Le rapport d'exemple seul(e) passe de 34 à 28 pages ; `solo-ombre` garde
  une perception partout, pour vérifier les évaluations d'avant.
- **Le départ dit ce que le seul apporte** (`apportSolo`) : le regard sur
  les douze domaines, là où on pense être d'accord avec l'autre sur les
  sujets qui comptent le plus, et ses zones d'ombre ; cent questions,
  environ 25 minutes, avec la pause possible. Les textes qui disaient
  « puis à la place de l'autre » partout (carte du mode seul(e), page de
  vente, FAQ, aperçu de l'écran « rapport prêt », « Comment lire ce
  rapport », zones d'ombre, rôles) disent « sur les sujets qui comptent le
  plus ». La FAQ ne parle plus de « sept questions au début » (six, posées
  au fil des domaines depuis le matin).
- **Ce qu'il faut regarder ensuite** : la part de seul(e)s qui vont au bout,
  dans l'entonnoir de l'onglet Évaluation (colonne Seul(e)), et les arrêts
  par domaine.

## 25 octobre 2026 : l'écran « rapport prêt » revu

Thomas, devant l'onglet Évaluation : « 39 personnes ont vu l'écran "rapport
prêt" (en couple), mais seulement 3 ont payé », et l'idée du prix « divisé
par deux en colonne […] vu que c'est un couple ».

### Ce que disent les chiffres

Du 21 au 25 octobre 2026 : 47 écrans « rapport prêt » vus (8 seul(e), 39 à
deux, chaque partenaire comptant une fois), 4 pages de paiement ouvertes,
3 ventes, 4 clics sur « Débloquer » sans la case cochée. Stripe convertit 3
pages sur 4 : on s'arrête avant le clic, sur l'écran lui-même. Les e-mails
ne rattrapent pas : 16 « votre rapport est prêt » envoyés pour 3 ventes, 13
rappels pour aucune.

### Ce qui freinait, en se mettant à leur place

- **La curiosité était satisfaite** : le radar et les trois tuiles donnent
  une réponse (« 72 accords, 8 écarts, ça va »), et rien ne disait ce qui
  manquait encore.
- **On ne voyait pas ce qu'on achetait** : le sommaire était dans la carte
  du dessous ; la première ne montrait qu'un prix.
- **Le prix sans repère** : 7,92 € sans rien à côté, ni par personne, ni
  face à une séance chez un conseiller.
- **La confiance** : une ligne grise pour Stripe, aucun moyen de paiement
  dessiné, rien sur ce qui se passe après le paiement.
- **Le bouton loin** : vers 1 080 px, sous le radar, exprès depuis le
  22 octobre.
- **Un défaut en solo** : le prix disait « pour vous deux » et le bouton
  « Débloquer notre rapport ».

### Ce qui a changé

- **L'accroche** (`paywall.accroche`) : à deux, « Vous n'avez pas encore vu
  ce que X a répondu. » C'est vrai pour tout le monde, chacun répond de son
  côté, et c'est ce que le rapport apporte de plus que le radar. Seul(e) :
  « Le rapport vous dit où vous en êtes avec X, et par où commencer. »
- **Ce que contient le rapport, chiffré** (`blocPoints`, `paywall.points`) :
  les réponses de l'autre à côté des siennes, « Pour vos 8 écarts : pourquoi
  ça compte, et comment en parler sans vous disputer », « Vos 4 prochaines
  conversations », le climat et qui fait quoi (à deux), les zones d'ombre
  (seul(e)), le PDF à garder. Seulement les comptes de l'aperçu, jamais un
  contenu, comme depuis le 21 octobre.
- **Le prix partagé** (`blocPrix`) : à deux, les deux personnages, leur
  prénom et leur moitié en grand (3,96 € + 3,96 €), « Moins qu'une place de
  ciné par personne. », puis le total sous un trait, la réduction et « Un
  seul paiement débloque le rapport pour vous deux, sans abonnement. » (la
  phrase d'avant, « X n'aura rien à payer », contredisait la colonne de X).
  La moitié vient du prix affiché par la page (`CFG.prixCentimes`), pour que
  les deux colonnes fassent toujours le total écrit dessous. Dessous, la
  séance chez un conseiller (50 à 90 €, la même phrase que les e-mails).
- **La confiance sous le bouton** (`blocConfiance`) : le cadenas, « Paiement
  sécurisé par Stripe », les cinq moyens de paiement de la page de vente
  (`CFG.paiements`, dessinés par le gabarit, dégradé de la CB renommé) et
  « Le rapport s'ouvre ici dès le paiement, pour vous deux, et le lien du PDF
  part par e-mail. » (pas sur l'offre repliée de l'attente, où ce serait
  faux).
- **La barre collée** (`barreColle`, `surveillerColle`) : « Votre rapport »,
  le prix barré et le nouveau, et « Débloquer », tant que le bloc d'achat
  n'est pas à l'écran ; un appui y descend (le bouton de paiement est alors
  dans l'écran, même sur 360 x 640). Elle ne paie pas elle-même : la case de
  la renonciation se coche avant. Bande en bas sur téléphone, pastille
  flottante sur ordinateur.
- **Le solo** : « 7,92 € » et « Débloquer mon rapport · 7,92 € ».
- **Ce qui n'a pas bougé** : le radar d'abord, la case et son texte mot pour
  mot (l'e-mail du rapport la reprend), le sommaire dans la carte du
  dessous, aucun résultat de plus avant le paiement.

Le bouton est maintenant vers 1 630 px sur un téléphone de 390 x 844 (1 410
en solo), la barre le remplace dans le premier écran. Vérification :
`scratchpad/pret/paiement.mjs <lang> <largeur> <hauteur> <theme> duo|solo`
(barre, descente, case manquante, page de paiement) et
`scratchpad/pret/attente.mjs` (l'offre repliée), contre le site construit
et la fonction en mémoire.

### Ce qu'il faut regarder ensuite

Les pages de paiement ouvertes rapportées aux écrans « rapport prêt » vus,
à deux et seul(e), dans l'entonnoir de l'onglet Évaluation, sur une semaine
au moins. Avant : 4 sur 47.

### Laissé à Thomas

- **La case de la renonciation** : son texte fait peur (« je reconnais
  perdre mon droit de rétractation »), mais il reprend L221-28 13° et l'e-mail
  du rapport le répète mot pour mot. Une phrase au-dessus qui dit pourquoi
  elle est là (« le rapport vous est fourni tout de suite après le
  paiement ») est possible sans toucher au texte.
- **Une vraie date de fin de la réduction** (`PROMO_FIN`) : « jusqu'au
  31 octobre » pousse à payer maintenant, à condition que ce soit vrai.
- **Nommer les domaines des écarts** (« dont l'argent et les enfants ») :
  plus de curiosité, mais c'est un morceau du résultat, au-delà de « juste
  la synthèse ».

## 25 octobre 2026 : la page indexée sur « bilan de couple »

Thomas, en regardant les volumes de recherche : « ya 40 volume de recherche
sur "bilan de couple pdf" », puis « On va tenter la P1 sur bilan de couple et
bilan de couple PDF ». La page était en noindex dans les cinq langues depuis
le 22 octobre, parce qu'elle se vendait par le maillage du site.

- **La page française seule est indexée** (`bilanIndexe` dans generate.js),
  et seulement ouverte : « index, follow », sans hreflang puisque aucune
  traduction n'est indexée, dans `sitemap-fr.xml`. Les quatre autres langues
  restent en noindex et hors des sitemaps, comme Thomas l'avait demandé le
  22 octobre : la demande du jour porte sur des mots français.
- **Le title** : « Bilan de couple à faire en ligne | PDF résultats
  immédiats », les mots de Thomas. La description : « Faites votre bilan de
  couple en ligne : 100 questions, à deux ou seul(e), sur douze domaines de la
  vie à deux. Résultats immédiats, en ligne et en PDF. » Le H1 ne change pas
  (« Faites le point sur votre couple, sans aller chez un pro »).
- **« Que trouve-t-on dans le bilan ? »** à la place de « … dans le
  rapport ? ».
- **Deux sections de texte** après « Vos réponses restent entre vous », en
  français seulement : « Qu'est-ce qu'un bilan de couple ? » (ce que c'est en
  général, puis le nôtre, avec la vraie question sur l'argent et ses quatre
  réponses, et le PDF) et « À quoi ça sert d'évaluer sa relation ? » (parler
  des sujets avant qu'ils ne fâchent, ce qu'on ne sait pas l'un de l'autre,
  les moments qui s'y prêtent, et le seul(e)). Aucun lien vers une autre page
  dans ces textes : la page vend, et un lien sortant ne l'aide pas à se
  classer.
- **Ce qui aiderait ensuite** : des liens vers la page depuis les articles et
  les pages du site qui parlent déjà de faire le point sur son couple, avec
  une ancre trouvée dans leur texte (« faire le bilan », « faire le point
  sur votre couple ») ; demander l'indexation de la page dans la Search
  Console ; suivre « bilan de couple » et « bilan de couple pdf » dans
  Performances.

### Le soir même : les cinq langues

Thomas : « trouve les alternatives dans les autres langues pour bilan de
couple pdf ! les 5 langues doivent être en ligne ! ». La page est indexée
dans les cinq langues quand l'évaluation est ouverte, avec son hreflang
complet et dans les cinq sitemaps.

Chaque langue vise ses propres mots, choisis sur le sens de « bilan de
couple » et sur les noms des offres comparables (le Couple Checkup de
PREPARE/ENRICH, le Relationship Checkup de Gottman, les « Beziehungscheck »
des cabinets allemands), sans prendre ceux d'une autre page du site : le
test de couple vise déjà « Partnertest » et « Beziehungstest » en allemand,
et « compatibilité » dans les autres langues. Aucun volume n'a pu être
mesuré depuis une session de travail, Thomas peut les vérifier dans son outil.

| Langue | Mot visé | Title |
|---|---|---|
| fr | bilan de couple | Bilan de couple à faire en ligne \| PDF résultats immédiats |
| en | relationship assessment | Relationship Assessment Online \| Instant Results + PDF |
| es | evaluación de pareja | Evaluación de pareja online \| Resultados al instante y PDF |
| de | Beziehungscheck | Beziehungscheck online \| Ergebnis sofort, auch als PDF |
| it | bilancio di coppia | Bilancio di coppia online \| Risultati subito e in PDF |

Le H2 du curseur reprend le mot de chaque langue, et les deux sections
existent dans les cinq langues, écrites dans chacune plutôt que traduites mot
à mot. Au passage, deux réponses anglaises de la question sur l'argent, que la
section cite, sont devenues « Separate money, we split the bills » et
« Separate money, case by case » (« Each our own money » ne se dit pas).

## 25 octobre 2026 au soir : l'adresse au départ, pour la reprise

Thomas : « je viens de capter mais en fait on a pas de campagne mail pour les
gens qui ont commencé le bilan mais qui ne sont pas allés au bout ? Il
faudrait faire en sorte que les gens qui commencent le bilan doivent rentrer
leur mail, comme ça s'ils ne finissent pas on peut les retarget non ? ou alors
c'est déjà le cas ».

### Ce qui existait, et pourquoi rien n'est parti

L'e-mail de reprise existe depuis le 24 octobre (`messageReprise` : 48 heures
sans rien de neuf, une seule fois par personne, la variante « moi » à qui n'a
pas fini, celle du tout début sous deux réponses). Il ne part qu'à une adresse
donnée sous la phrase qui l'annonce (`a_reprise`, `b_reprise`). Or depuis le
21 octobre l'adresse se donnait à la fin de ses propres questions, où il n'y
a plus rien à reprendre : seuls ceux qui avaient tapé leur adresse dans
« Recevoir mon lien par e-mail » pouvaient la recevoir. L'export du
25 octobre à 13 h disait `reprises_moi : 0`.

Sur le même export, depuis le 21 octobre : près de 230 évaluations créées,
39 finies par leur créateur, donc 190 arrêtées sans adresse. Les arrêts :
85 dans les écrans de situation, 94 dans le premier domaine (alors « le
quotidien »), 14 dans « le temps à deux », le reste éparpillé. Près de neuf
arrêts sur dix tombent dans les premières minutes.

### Pourquoi au départ, et pas après le premier domaine

- **Une adresse demandée après le premier domaine** aurait manqué près de
  neuf arrêts sur dix.
- **Ce que le champ coûte** : le 20 octobre, l'adresse était obligatoire à la
  création (et le départ avait plus d'écrans), et 19 créateurs ont fini pour
  172 clics sur « Commencer » (11 %, alors que les clics étaient comptés à
  chaque clic ce jour-là, la vraie part était donc plus haute). Du 22 au
  25 octobre, sans adresse au départ : 29 pour 345 (8,4 %). Le champ retirait
  surtout des curieux qui ne seraient pas allés au bout. Les nombres sont
  petits, mais rien ne dit qu'il coûte des évaluations finies.
- **L'adresse est obligatoire de toute façon** pour recevoir le rapport :
  quiconque finit la donne.

### Ce qui a changé

- Le champ de l'adresse est sur l'écran de départ (à deux, et seul(e) en
  couple), sous les prénoms et les genres, avant la case, et sur l'écran de
  l'invitation du partenaire. Il est obligatoire. La phrase dessous
  (`creation.emailAideDepart`, `solo.creation.emailAideDepart`) dit tous les
  e-mails qui partiront : le lien du rapport, le « prêt », une fois si l'on
  s'arrête en route ou si l'autre tarde, une fois si le rapport attend encore
  le lendemain, et que l'adresse ne sert à rien d'autre.
- La page envoie `email`, `rappel: true` et `reprise: true` à `creer` et à
  `consentir` ; le serveur pose `a_reprise` ou `b_reprise`.
- Un domaine mal tapé (gmial.com, hotmial.com…) se corrige d'un geste, avec
  la table de la porte des résultats (capture.js).
- L'écran de l'adresse à la fin ne sert plus qu'à une évaluation créée sans
  adresse, par une page ouverte avant la mise en ligne.
- **Les plafonds d'envoi** : jusque-là, la reprise partageait avec le « prêt »
  et le rappel un plafond de quarante e-mails par jour. Avec une quarantaine
  de reprises attendues chaque jour, elle l'aurait vidé dès le matin, et le
  « prêt » du soir, l'e-mail qui vend (3 ventes pour 16 envoyés), ne serait
  pas parti. La reprise a désormais son plafond à elle (`REPRISES_PAR_JOUR`,
  quarante) et passe après tout le reste : plus aucune dès que l'évaluation a
  envoyé soixante e-mails dans la journée, tous genres confondus
  (`ENVOIS_AVANT_RESERVE`), pour que le plan Resend (cent par jour) garde
  toujours la place du lien d'un rapport payé. Des compteurs illisibles la
  retiennent jusqu'au passage suivant. Les plus récentes partent d'abord :
  quand le plafond en retient, ce sont les plus anciennes qui attendent, et
  une reprise ne part jamais des jours après sa date.
- Dans l'admin, les erreurs du départ comptent l'adresse vide (`email`) et mal
  écrite (`email_faux`), et la ligne « écran de l'adresse » a quitté
  l'entonnoir (son compte, qui ne concerne plus que les anciennes
  évaluations, est écrit dessous).

### Ce qu'il faut regarder

- Dans l'onglet Évaluation, la part des écrans de départ qui deviennent une
  évaluation (55 à 60 % avant), les erreurs `email` et `email_faux`, et
  surtout les créateurs qui finissent, rapportés aux clics sur « Commencer ».
- Sous « Délais, rapports PDF et e-mails » : les reprises envoyées
  (`reprises_moi`), celles qui ont été suivies d'une évaluation finie ou
  payée.
- Si le champ coûte trop au départ (moins d'évaluations créées et moins de
  créateurs au bout pour autant de clics), le repli est l'adresse demandée
  après le premier domaine, pour sauvegarder sa progression.

## 27 octobre 2026 : à deux au même moment, le prix de l'Amérique latine, le seul(e) en retrait

Thomas : « ça fait 48h qu'il n'y a eu aucune conversion, alors que dimanche on
était presque à 8000 visites en une journée, et hier 6500 ! 14500 visites,
aucune vente ! et en plus de ça le mailing a démarré, c'est pas normal de
vendre si peu. Trouve des insights, des choses à améliorer », puis « ok
vas-y » sur les quatre propositions.

### Ce que disaient les chiffres

Lus par `bilan-chiffres.yml` (`analyse` de `bilan/chiffres.mjs`, découpage
par langue, façon de faire, source et étape d'arrêt ajouté ce jour-là),
depuis le lancement du 19 octobre :

| Langue | Visites du site (7 jours) | Évaluations créées | Allées au bout | Page de paiement ouverte | Ventes |
|---|---|---|---|---|---|
| Espagnol | 10 000 | 188 | 27 | 2 | 0 |
| Anglais | 9 730 | 120 | 13 | 3 | 3 |
| Français | 12 530 | 56 | 6 | 0 | 0 |
| Italien et allemand | 6 270 | 6 | 0 | 0 | 0 |

- En anglais, trois couples sur les six allés au bout à deux ont payé : la
  page de paiement fonctionne.
- L'espagnol fait la moitié des évaluations, sans une vente : vingt-deux
  couples au bout, deux pages de paiement ouvertes. D'après la Search
  Console, sept visiteurs hispanophones sur dix viennent d'Amérique latine,
  où 7,92 € pèse lourd (environ 170 pesos mexicains, payés en euros).
- Le partenaire arrive dans l'heure ou jamais : sur 204 évaluations à deux,
  62 partenaires ont rejoint, tous moins d'une heure après la création. Les
  trois couples qui ont payé ont tout fait d'une traite. L'écran
  d'invitation disait pourtant « Pas besoin d'attendre X : chacun avance de
  son côté », et le QR code était caché derrière un petit bouton.
- Le seul(e) ne vend pas : 166 évaluations, 14 au bout, aucune page de
  paiement ouverte.

### Ce qui a changé

- **À deux, au même moment** : l'écran d'invitation commence par « X est à
  côté de vous ? », le QR code en grand dès l'arrivée (sa place réservée,
  blanc dans les deux thèmes, plus petit et sans les personnages sous
  700 px de haut pour garder « Commencer » dans le premier écran), puis
  « Commencez en même temps que X » et le bouton ; « X n'est pas avec
  vous ? » et le lien à envoyer viennent ensuite. Le code encode le lien
  d'invitation avec `q=1` : l'arrivée par le code est comptée à part
  (`invitation_vue`, clé `qr`). La page de vente (sous-titre, chiffre
  « 20 min », étapes 1 et 2, la façon « À deux ») et le départ
  (`creation.modeDuoAide`) disent « ensemble, chacun sur son téléphone ».
- **Le prix de l'Amérique latine** : 3,98 € au lieu de 7,92 € sur l'écran
  « rapport prêt » et sur l'offre de l'attente, quand le fuseau horaire du
  téléphone est en Amérique latine (`PRIX_REGIONS`, `zoneDuFuseau` et
  `zoneValide` de coeur.mjs ; États-Unis, Canada, Porto Rico, Guyana,
  Suriname, Guyane française et Malouines exclus). 3,98 € plutôt que 3,99 €,
  pour que les deux moitiés de l'écran (1,99 € chacun) fassent le total.
  La page envoie `zone` à chaque appel ; le serveur ne retient qu'une zone
  connue, tant que rien n'est payé, et rend `region` avec le prix. La page
  affiche la pastille « Precio para Latinoamérica » (« Prix Amérique
  latine », `paywall.region`), 7,92 € barré et le nouveau prix, dans le
  bloc du prix, le bouton, la barre collée et l'offre repliée. La page de
  paiement est créée à ce montant, sans réduction ni champ des codes, avec
  `zone` en métadonnée ; une session au prix d'une région compte
  `paiement_region`, et l'écran « rapport prêt » vu à ce prix `offre_vue`
  avec la clé de la zone. Le prix n'est montré qu'à la fin : la page de
  vente, le départ et les e-mails gardent 7,92 € (un abonné a une langue,
  pas de pays). Les CGV disent qu'un prix différent peut s'appliquer selon
  la région de l'appareil, affiché avant le paiement. L'admin peut ouvrir
  la page Stripe à ce prix (« Amérique latine » dans l'aperçu).
- **Le seul(e) en retrait** : la carte sous le moteur, l'encart sous le
  verdict, la bannière du bas et la section de l'accueil n'ont plus qu'un
  bouton, vers la page de vente, et leurs textes disent « à deux, chacun sur
  son téléphone ». Le seul(e) reste sur la page de vente (« Votre partenaire
  ne veut pas participer ? Faites-la seul(e) ») et dans le choix du départ.
- **Les e-mails aux anglophones d'abord** : la file du soir range par langue
  (anglais, français, italien, allemand, espagnol), voir
  docs/emailing/CONCEPTION.md.

### Ce qu'il faut regarder

`bilan-chiffres.yml` écrit depuis ce jour-là l'entonnoir avant et après la
mise en ligne (vers midi UTC), par langue et par façon de faire, les ventes
au prix d'une région (`paiement_montant` à 398) et les comptes du jour :
`invitation_vue` avec et sans la clé `qr`, `offre_vue:latam`,
`paiement_region:latam`.

- La part des évaluations à deux dont le partenaire rejoint (30 % avant),
  et la part des arrivées par le QR code.
- En espagnol, les pages de paiement ouvertes et les ventes à 3,98 €.
- Si le QR code ne prend pas (presque aucune arrivée `qr`), revenir au lien
  d'abord ; si la part des partenaires qui rejoignent ne bouge pas, c'est
  la promesse « à deux au même moment » qui ne passe pas.

### Laissé à Thomas

- **Adaptive Pricing** (Stripe) : la page de paiement affiche alors le prix
  dans la monnaie du client (pesos, réais…), ce qui rassure plus qu'un
  montant en euros ; le client paie 2 à 4 % dans le taux de change. Voir
  STRIPE.md, « Ensuite ».

## 27 octobre 2026 au soir : l'adresse redevient facultative au départ

Thomas : « je me demande : est-ce qu'on n'aurait pas arrêté d'avoir des
conversions depuis que tu as mis en place le système de synthèse gratuite ?
J'ai l'impression qu'on ne fait plus de vente depuis ce jour-là ».

### Ce que disent les dates

Lues par `bilan-retrait.yml` (`lister`) et par `bilan-chiffres.yml`, qui écrit
depuis ce jour-là une ligne par évaluation allée au bout (`completesDansLOrdre`).

- Le radar est en ligne depuis le 22 octobre à 15 h 36. Les trois ventes sont
  arrivées après lui : le 23 à 23 h 48, le 24 à 18 h 19 et le 25 à 3 h 54
  (heure de Paris). Avant le radar, aucune vente. Ce n'est donc pas lui.
- Seuls les couples anglophones allés au bout à deux paient : un avant le
  radar (sans vente), quatre du 23 à 14 h au 25 à 4 h (trois ventes), un seul
  depuis la dernière vente, le 27 à 5 h 42, sans page de paiement ouverte.
  Tous les autres couples allés au bout depuis sont hispanophones, français
  ou en seul(e), et aucun de ces groupes n'a jamais payé.
- Depuis le 25 octobre à 19 h, l'adresse était obligatoire au départ. La part
  des écrans de départ qui deviennent une évaluation est tombée de 58 % et
  60 % (23 et 24 octobre) à 29 % (26 octobre) et 35 % (27 octobre jusqu'à
  18 h), alors que les visites de la page n'avaient pas baissé (449 le 26) ;
  les couples allés au bout sont passés de 6 à 8 par jour à 3 à 5. La part de
  ceux qui finissent, parmi ceux qui créent une évaluation, n'a pas bougé :
  le champ retirait du monde sans retenir de meilleurs couples.
- Une part de hasard : avec trois ventes en une semaine, deux jours et demi
  sans vente arrivent environ une fois sur trois sans aucun changement.

### Ce qui a changé

- Au départ et sur l'acceptation de l'invitation, le champ dit « Votre e-mail
  (facultatif) » (`creation.emailFacultatif`) et sa phrase dit qu'on la
  demandera à la fin. Une adresse mal écrite est toujours refusée.
- Sans adresse, l'écran de la fin de ses propres questions la demande,
  obligatoire, comme du 21 au 25 octobre : le « prêt », qui a amené les
  ventes, part toujours à tous ceux qui finissent.
- La reprise ne part qu'à qui a donné son adresse au départ. Pour compenser
  la moitié des évaluations perdues, il aurait fallu qu'elle ramène un
  abandon sur cinq ; les e-mails de ce genre en ramènent plutôt un sur dix
  ou vingt.

### Ce qu'il faut regarder

Dans la série jour par jour de `bilan-chiffres.yml`, la part des écrans de
départ (`departs`) qui deviennent une évaluation (`crees`), à comparer aux
58-60 % des 23 et 24 octobre, et la liste des évaluations allées au bout :
combien de couples anglophones, et ce qui a suivi.

## 2 novembre 2026 : plus d'adresse au départ, et « chacun à son rythme »

Thomas : « Je n'ai eu aucune vente depuis 4 jours alors qu'avant j'en avais
une au moins tous les deux jours », puis « Oui vas-y » sur les deux
changements ci-dessous.

### Ce que disaient les chiffres

Lus par `bilan-chiffres.yml`, qui écrit depuis ce jour-là les créations à deux
et les visites jour par jour et par langue (`duoParJour`, `visitesParJour`).

- Rien n'était cassé : la sonde de `bilan-sante.yml` ouvrait la page Stripe à
  7,92 € avec LOVE20, et le parcours entier passait dans Chromium.
- Cinq ventes du 23 au 28 octobre (quatre en anglais, une en français), puis
  aucune du 29 octobre au 1er novembre. Sur ces quatre jours, sept évaluations
  finies à deux (deux anglaises, deux françaises, trois espagnoles) : avec les
  taux habituels (une anglaise sur deux paie, une française sur sept, aucune
  espagnole), on en attendait à peu près une, et zéro arrive environ une fois
  sur cinq.
- Moins d'entrées : les visites du test de couple anglais sont passées d'environ
  1 090 par jour à la mi-octobre à 710, et celles de la page de l'évaluation en
  anglais de 114 à 86 par jour ; le test de couple a reculé sur Google sur
  « compatibility test » (de la 1,7e place à la 3e ou 4e). Les couples anglais
  qui commencent l'évaluation sont passés de 10 à 5 ou 6 par jour.
- L'écran de départ : 58 à 60 % des écrans de départ devenaient une évaluation
  les 23 et 24 octobre, puis 29 à 37 % chaque jour depuis l'arrivée du champ
  e-mail (25 octobre au soir), facultatif compris (37 %, 32 %, 37 %, 36 % et
  30 % du 28 octobre au 1er novembre), dans toutes les langues. Le champ et son
  paragraphe sur les e-mails à venir coûtaient, pas l'obligation. Et la reprise
  qu'il permettait n'a rien rapporté : 102 e-mails de reprise envoyés, aucune
  personne revenue finir, aucune vente.
- « Au même moment » sur la page de vente (27 octobre) : depuis, 19 % des
  visites de la page cliquent sur « Commencer » au lieu de 25 %, et la part des
  évaluations créées qui vont au bout n'a pas bougé (14 %). Le message retirait
  des départs sans faire finir plus de couples.

### Ce qui a changé

- Plus de champ e-mail au départ ni sur l'acceptation de l'invitation (`creation`
  et `rejoindre` dans bilan.js ; textes `creation.emailFacultatif` et
  `emailAideDepart` retirés des six langues). L'adresse se demande à la fin de
  ses propres questions (`ecranEmail`), obligatoire, comme du 21 au 25 octobre :
  le « prêt » part toujours à tous ceux qui finissent. La reprise ne part plus
  qu'aux évaluations qui ont une adresse (celles créées du 25 octobre au
  2 novembre, et « Recevoir mon lien par e-mail »).
- « Chacun sur son téléphone, à son rythme » revient sur la page de vente
  (`lp.sousTitre`, le chiffre, la deuxième étape, la façon « à deux »), sur
  l'écran de départ (`creation.modeDuoAide`), sur la section de l'accueil
  (`evaluation.texte` de home.json), dans la bannière du bas et dans la carte
  sous le moteur, dans les six langues. L'écran d'invitation, qui vient après
  la création, garde le QR code en premier et « Commencez en même temps que X ».

### Ce qu'il faut regarder

Dans `bilan-chiffres.yml` : la part des écrans de départ (`departs`) qui
deviennent une évaluation (`crees`), à comparer aux 58-60 % des 23 et
24 octobre et aux 29-37 % d'après ; la part des visites qui cliquent sur
« Commencer » (`ctas` sur `vues`), à comparer aux 25 % d'avant le 27 octobre ;
les créations à deux en anglais par jour (`À deux, jour par jour`).

## 4 novembre 2026 : « Le point sur ma relation », le seul(e) refait

Thomas : « Je crois qu'il est grand temps de faire une refonte de
l'évaluation solo. On a 18 personnes qui sont allées jusqu'au bout et qui n'ont
pas cliqué sur le lien Stripe, là où pour le duo on a un bien meilleur taux de
conversion. Réfléchis, comment est-ce qu'on peut repositionner le test à faire
seul ? », puis, sur les trois propositions ci-dessous : « Oui fais ça c'est
parfait. N'oublie rien, fais-toi un plan parfait, tout doit être niquel. »

### Ce que disaient les chiffres (30 jours, onglet Évaluation)

- **Seul(e)** : 236 évaluations créées, 21 personnes au bout de leurs réponses
  (9 %), 18 écrans « rapport prêt » vus, aucune page Stripe ouverte, aucune
  vente. La page de paiement marchait (`scratchpad/pret/paiement.mjs solo`).
- **À deux** : 364 évaluations créées, 78 créateurs au bout (21 %), 50 couples
  au bout, 9 pages Stripe ouvertes, 7 ventes.
- **« Où en êtes-vous ? »** au départ seul(e) : en couple 186 (70 %), c'est
  compliqué 32 (12 %), célibataire 49 (18 %). Côté célibataires, 10 réponses au
  sondage, une adresse, et en tête « Savoir quel genre de personne me
  correspond » (7 sur 10).

### Pourquoi le seul(e) ne se vendait pas

- **Rien à découvrir.** À deux, on paie pour voir ce que l'autre a répondu. Seul(e),
  la personne connaît ses réponses et ce qu'elle a imaginé pour l'autre : le
  rapport lui rendait, rangé autrement, ce qu'elle venait de dire.
- **Trop long** : 136 écrans, environ 25 minutes, une personne sur onze au bout.
- **Même prix et même rapport que l'évaluation à deux**, pour un produit qui ne
  compare rien.
- **Ce n'est pas le même besoin.** Celui ou celle qui la fait seul(e) a souvent un
  partenaire qui refuse, n'ose pas proposer, ou se demande s'il faut rester. Il
  ou elle veut y voir clair sur sa propre relation, savoir si ce qu'il ou elle
  vit est normal, et savoir quoi faire, pas une comparaison.

### Les trois décisions

1. Le seul(e) devient un autre produit, **« Le point sur ma relation »** (My
   Relationship Check-Up, Mi relación, en claro, Wo steht meine Beziehung?, Il
   punto sulla mia relazione, Waar staat mijn relatie?) : 50 questions sur ce
   que la personne vit, environ 12 minutes, et un rapport neuf (son état, ses
   signaux, ses besoins, sa façon d'aimer, ce qui la retient, un plan pour en
   parler), avec un aperçu gratuit qui donne envie de lire la suite.
2. **4,90 €**, 1,99 € en Amérique latine, sans réduction ni prix barré : ce prix
   n'a jamais été pratiqué, un prix barré devrait être le plus bas des trente
   jours d'avant (L112-1-1 du Code de la consommation). L'évaluation à deux
   garde 9,90 € et LOVE20.
3. **Les célibataires** : pas de produit tout de suite. Une carte « Le bilan
   célibataire arrive bientôt » à la fin des tests célibataires, avec la liste
   d'attente, mesure la demande et dit dans quelle situation sont ceux qui la
   veulent (jamais en couple, rupture récente, histoires qui se répètent).

### Le questionnaire : 50 questions, neuf parties

Le prénom et le genre des deux, puis la case de l'accord, sur l'écran de départ
(comme avant). Les questions disent « vous » à la personne et le prénom de
l'autre (`{autre}`), jamais un pronom pour lui ou elle : rien à accorder au
genre de l'autre. Aucune question à condition : 50 pour tout le monde, le total
affiché ne bouge pas. Les identifiants commencent par `p` et la lettre de la
partie, aucun ne croise ceux de l'évaluation à deux. Chaque question a quatre
réponses rangées du mieux au moins bien (`0` à `3`), sauf les choix multiples
(`plusieurs`, gardés en un entier de bits) et les questions de départ.

| Partie | Questions | Ce qu'elle mesure |
|---|---|---|
| Départ (3) | `pd1` pourquoi seul(e) (six motifs), `pd2` ce que vous voulez savoir en premier (où j'en suis, ce qui ne va pas, rester ou partir, comment en parler), `pd3` depuis combien de temps | le motif et la priorité changent l'ordre du rapport ; comptés dans l'admin |
| Comment vous allez (7) | heureux(se), écouté(e), soutenu(e), apprécié(e), libre d'être soi, la réaction de l'autre à une bonne nouvelle (Gable), l'admiration | l'indice de climat |
| Vos besoins (8) | `pb0` les quatre choses qui comptent le plus (dix au choix), puis tendresse, désir, temps à deux, liberté, projets, confiance, rire | les besoins comblés ou non, ceux qui comptent marqués |
| Vos disputes (7) | fréquence, reproches à la personne, mépris, défense, fermeture (les quatre cavaliers de Gottman), réconciliation, dire ce qui dérange | l'indice des disputes et ses signaux |
| Votre sécurité (6) | peur de sa réaction, contrôle, humiliation, isolement, violences ou menaces, relations sexuelles forcées ; « je préfère ne pas répondre » possible sur les quatre dernières | l'alerte (voir plus bas) |
| Qui fait quoi (4) | l'organisation concrète, penser à tout, le premier pas après une dispute, et comment le partage est vécu | l'équilibre |
| Votre façon d'aimer (6) | trois phrases d'anxiété et trois d'évitement (une à l'envers), écrites pour cette relation | le style d'attachement |
| Ce qui vous retient (6) | se voir dans dix ans, l'idée de partir, ce qui serait perdu (investissement), sans l'autre seriez-vous plus ou moins heureux(se) (alternatives), vouloir que ça dure, `pv6` ce qui vous retient le plus (jusqu'à trois) | le profil d'engagement (Rusbult) |
| Pour en parler (3) | sa réaction quand on aborde un sujet sensible, en avoir déjà parlé, le sujet à aborder en premier | le plan |

### Les calculs (`analyserPoint` dans coeur.mjs)

- **Climat** : la moyenne des sept questions de « Comment vous allez », de 0 à 100.
- **Besoins** : dix besoins (écoute, soutien, reconnaissance, tendresse, désir,
  temps à deux, liberté, projets, confiance, rire), chacun lu sur sa question ;
  comblé (réponses 0 et 1), à moitié (2), pas comblé (3). Un besoin coché dans
  `pb0` qui n'est pas comblé (2 ou 3) est un **besoin important en manque**.
- **Disputes** : un indice de 0 à 100 et des signaux nommés : reproches à la
  personne, mépris (dès « parfois » : c'est le signal le plus lourd de
  Gottman), défense (« souvent »), fermeture, réconciliation difficile, garder
  pour soi, disputes fréquentes.
- **Sécurité** : vigilance dès « parfois » pour la peur, le contrôle et
  l'isolement, dès « rarement » pour l'humiliation ; **alerte** dès « une fois »
  pour les violences ou menaces et pour les relations sexuelles forcées, pour
  la peur « souvent », ou pour deux signaux de vigilance ensemble (le contrôle
  qui s'installe). « Je préfère ne pas répondre » ne compte ni pour ni contre,
  et le rapport le dit doucement, avec les numéros.
- **État** : en cas d'alerte, « Votre sécurité d'abord », quoi que disent les
  autres chiffres (la proposition parlait de « à protéger », qui se lit aussi
  « une relation à préserver » : le nom est changé). Sinon un indice général
  (45 % climat, 30 % disputes, 25 % besoins comblés) et les signaux lourds
  donnent « épanouie », « solide, avec des tensions » ou « fragile ».
- **Attachement** : anxiété et évitement de 0 à 1, seuil à la moitié : sécure,
  anxieux, évitant, craintif (Bartholomew et Horowitz 1991, Fraley 2011 pour
  les phrases propres à une relation). Le rapport dit que ce n'est pas une
  étiquette pour la vie.
- **Engagement** (Rusbult) : satisfaction (le climat), investissement,
  alternatives et engagement donnent « engagé(e), et bien », « retenu(e) par ce
  que vous avez construit », « partagé(e) » ou « en train de prendre de la
  distance ». Jamais un verdict : le rapport pose les questions, la personne
  répond.
- **Plan** : trois sujets de conversation tirés d'une réserve d'une vingtaine,
  classés par gravité, les besoins cochés et le sujet choisi en `pp3` en
  premier, jamais deux de la même famille ; pour chacun, pourquoi c'est
  important, la première phrase pour l'ouvrir, ce qu'il vaut mieux éviter, avec
  une variante selon la réaction de l'autre (`pp1`) et ce qui a déjà été essayé
  (`pp2`). Sans rien à réparer, des sujets d'entretien (rituels, projets,
  nouveauté). En cas d'alerte, pas de conversation à préparer avec l'autre sur
  ces sujets : trois choses à faire pour soi (en parler à quelqu'un de
  confiance, appeler la ligne d'écoute, ne pas aborder seul(e) ce qui fait peur).

### Le rapport (`rapportPointHtml`, rapport-point.mjs)

Le même système que le rapport à deux (ouvertures de chapitre en couleur,
cartes, aplats, insécables, PDF contrôlé par mise-en-page.mjs et
controle-pdf.mjs) :

1. la couverture (prénom, « avec {autre} », date, état) ;
2. « Votre sécurité d'abord », seulement en cas d'alerte ou de réponses
   refusées à la sécurité : ce qui a été répondu, sans jugement, pourquoi ça
   compte, les numéros du pays, « ce n'est pas de votre faute » ;
3. l'essentiel : l'état, le climat, les signaux, les besoins en manque, le
   style d'attachement, le profil d'engagement et les trois sujets ;
4. comment vous allez ; 5. vos besoins ; 6. vos disputes (avec les antidotes de
   Gottman) ; 7. qui fait quoi ; 8. votre façon d'aimer (le plan à deux axes) ;
9. ce qui vous retient (la balance, le profil, les questions à se poser) ;
10. votre plan (trois conversations) ; 11. « Et à deux ? » : l'évaluation à deux,
   adaptée au motif (jamais en cas d'alerte) ; 12. la méthode et les sources.

L'ordre suit la priorité : « rester ou partir » remonte « Ce qui vous retient »
juste après l'essentiel, « comment en parler » remonte le plan, « ce qui ne va
pas » remonte les disputes et les besoins.

### L'écran « rapport prêt » (aperçu gratuit)

Le serveur ne rend avant paiement que des chiffres (`apercuPoint`) : l'état, le
climat, le nombre de signaux, le nombre de besoins importants en manque, le
style d'attachement, l'alerte. Jamais une question, une réponse ni le nom d'un
signal. L'écran montre l'état en grand, les quatre tuiles, puis ce qui reste à
lire, verrouillé (le profil d'engagement, le nom des signaux, les trois
conversations et leur première phrase). En cas d'alerte, le bloc sécurité et
les numéros viennent en premier, gratuits, et la barre collée ne s'affiche pas.

### Les célibataires : la carte « bientôt »

`js/celib-bientot.js` sur les pages de la famille des tests célibataires
(`FAMILLES_NAV.celib`) : à l'écran de résultat, une carte dit que le bilan
célibataire arrive, demande la situation (jamais en couple, rupture de moins
d'un an, histoires qui se répètent, autre) et les sujets du sondage
(`C.SUJETS_CELIB`), puis, si on le veut, l'adresse où prévenir. Même action
`celib`, avec la page d'origine (`src`) et la situation, rangées dans
`bilan_celib`. Les vues et les clics de la carte sont comptés par page.

### La mesure

- `bilans.formule` (`point`, ou rien pour une évaluation d'avant), migration
  `20261104120000_evaluation_point.sql` : `bilan_compte()` ajoute les
  événements `cree_point`, `commence_point`, `fini_point`,
  `paiement_ouvert_point`, `paye_point` à ceux du seul(e) ; la page envoie
  `formule` à `vue` (`depart_point`, `offre_vue_point`...) ; le serveur compte
  le motif (`point_motif`), la priorité (`point_priorite`), l'état, le style
  d'attachement et l'alerte à la fin (`point_etat`, `point_attachement`,
  `point_securite`), et les parties entrées et finies (`point_partie_entree`,
  `point_partie_finie`). `get_bilan_point(p_jours)` les rend à l'admin, avec la
  carte célibataire par page.
- À regarder : la part des départs qui finissent (9 % avant, on vise 40 %), puis
  rapport prêt → page Stripe → vente ; les motifs et les états ; les clics sur
  la carte célibataire et leurs situations.

### Ce qui ne change pas

L'évaluation à deux, son rapport, son prix. Une évaluation seul(e) commencée
avant (sans formule) se finit et se paie comme avant, à son ancien prix, jusqu'à
son effacement (60 jours sans paiement) : le code de l'ancien seul(e) reste.

### Ce qui a été construit, et comment le vérifier

- **Le cœur** (`coeur.mjs`) : `POINT_PARTIES` et `POINT_ORDRE` (50 questions),
  `valideReponsesPoint`, `completPoint`, `progressionPoint`, `partiesPoint`,
  `analyserPoint`, `apercuPoint` (les chiffres gratuits), `chapitresPoint`
  (l'ordre des chapitres selon la priorité, « Votre sécurité d'abord » en tête
  en cas d'alerte), `PRIX_POINT_CENTIMES` et le prix de l'Amérique latine.
- **Le serveur** (`serveur.mjs`) : `formule: 'point'` à la création (seul(e)
  seulement), la situation refusée, les réponses du point, l'aperçu dans la
  réponse 402 de `resultat`, le paiement à 4,90 € sans réduction, les e-mails
  du point (`textesPoint` de `courriel.mjs`, six langues). Dès qu'une réponse
  de sécurité donne l'alerte ou la vigilance, ou que la personne préfère ne
  pas répondre, `rappels_off` est posé : plus de relance ni de reprise, parce
  qu'un sujet qui dit « le point sur votre relation » peut être lu par la
  personne dont on a peur ; le lien du rapport payé et le lien personnel
  partent toujours, puisqu'elle les demande.
- **Le rapport** (`rapport-point.mjs`, styles `.rpt-*` de `rapport.css`,
  servi en `/js/bilan-rapport-point.js`) : dans le PDF, les chapitres se
  suivent au lieu de commencer chacun sur une page neuve (l'ouverture en
  couleur et l'introduction restent ensemble, `.rpt-tete`) : une page par
  chapitre laissait des demi-pages vides, 11 à 14 pages au lieu de 20. Les
  prénoms passent par des marqueurs posés avant la césure, sinon un prénom
  long se coupait. Les textes sont `{lang}/bilan-point.json` (questions et
  rapport) et `app.point` de `{lang}/bilan.json` (l'application), servis en
  `/js/data/bilan-point-<lang>.json`.
- **L'application** (`bilan.js`) : le départ seul(e) en couple crée un point
  (`FORMULE`), les questions une par une (`questionPoint` : choix multiples
  avec leur plafond, « je préfère ne pas répondre », une note de sécurité sur
  les six questions de la partie), l'écran de l'adresse à la fin, l'écran
  « prêt » du point (`aDebloquerPoint`), puis le rapport à l'écran. Une
  évaluation seul(e) commencée avant garde l'ancien parcours et son prix.
- **La carte des célibataires** (`js/celib-bientot.js`, styles `.qc-celib*`
  de `styles.css`, textes `app.celib.carte`) : sous le verdict des seize
  tests célibataires, après les produits ; repliée, elle n'a que la
  situation à choisir, qui ouvre les sujets, l'idée et l'adresse. Vue et
  clic comptés une fois par page et par onglet, en requêtes simples, jamais
  pour le propriétaire, les robots ni les navigateurs pilotés ; plus de carte
  pendant trente jours après une réponse ; pas de carte sous le premier
  verdict de « dois-je me remettre avec mon ex » (peur et violence).
- **L'admin** (onglet Évaluation) : le panneau « Le point sur ma relation »
  (entonnoir, parties, réponses du départ, ce que dit le rapport), la carte
  des tests célibataires page par page, la provenance et la situation des
  réponses du sondage, l'aperçu Stripe du point ; l'export, `bilan/chiffres.mjs`
  et le retrait d'une vente de test connaissent le point ; la sonde de
  `bilan-sante.yml` joue aussi une vente du point (4,90 € attendus).
- **Vérifié le 4 novembre 2026** : les tests du serveur et du rapport ; les 24
  rapports d'exemple du point (six langues, quatre cas) passent les deux
  contrôles de mise en page ; dans Chromium contre le site construit et la
  fonction en mémoire, le parcours entier dans les six langues
  (`scratchpad/point/app.mjs <lang> <largeur> <hauteur> <theme>
  bien|tensions|fragile|secu|ancien [fuseau]`, 1,99 € avec
  `America/Mexico_City`), la carte des célibataires sur huit tests et six
  langues (`scratchpad/celib/essai.mjs <lang> <largeur> <hauteur> <theme>
  [pages]`), l'admin avec des données factices (`scratchpad/admin/essai.mjs`,
  `ELEMENTS` pour capturer un panneau) et la sonde contre la fonction en
  mémoire servie en HTTP.

## 4 novembre 2026 au soir : le point mis en avant, et la cohérence du site

Thomas, après la mise en ligne du point : « Merge et lance la santé de
l'évaluation. Vérifie aussi les mails et que tout est cohérent sur la page
d'un point de vue marketing / copywriting avec ce nouveau test, que les
encarts sur le site notamment à la fin des tests et sur la home sont bien
cohérent, que du coup le test solo est mis en avant sur les pages de tests à
faire seul les plus propices, etc ».

### La santé

`bilan-sante.yml` (run 41862010937, sur le code publié) : secrets posés
(Stripe, webhook, Resend), fonction `bilan` joignable, vente à deux jouée
jusqu'à la page Stripe à 7,92 € (LOVE20 appliqué), point joué jusqu'à la page
Stripe à 4,90 €, webhook qui refuse un événement sans signature, porte e-mail
joignable, page de vente publiée et ouverte. Les deux évaluations de la sonde
ont été supprimées ; elles restent dans les compteurs du jour.

### Où le point remplace l'évaluation à deux

L'encart sous le verdict et la bannière du bas proposaient l'évaluation à
deux partout, avec un seul bouton depuis le 27 octobre. Sur un test qu'on
fait seul(e) parce qu'on doute (est-ce la fin, je l'aime encore, confiance,
jalousie, toxique, red flag...), demander à l'autre de répondre à cent
questions est le pas le plus dur à faire ; le point est fait pour ça. Il les
remplace donc sur dix-sept tests (`formule: 'point'` dans `BILAN_ENTREES`) :
fin de couple, divorce, confiance, amour ou habitude, je l'aime encore,
toxique, red flag, a-t-il oublié son ex, jalousie, amour ou attachement,
m'aime-t-il encore (et à distance), dépendance affective, est-ce le bon, a
couché avec un(e) autre, style d'attachement, relation karmique. Les tests
qui se jouent à deux (couple sain, relation à distance, charge mentale) et
tous les tests à score, de projet, les jeux et les questions gardent
l'évaluation à deux.

Les articles suivent la même règle (`ARTICLES_POINT` dans generate.js, par
identifiant interne) : femme malheureuse en couple, arrêter ou continuer,
le copain qui ne fait pas d'effort, ce qu'on n'accepte pas dans un couple,
le manque de communication, comment savoir si c'est le bon, les cinq
articles sur la dépendance affective, les trois sur l'attachement, la peur
de l'engagement, la crise de couple, la thérapie seul(e), le conjoint qui
refuse la thérapie, « il ne veut pas se marier », la relation à distance qui
s'essouffle et y mettre fin.

L'encart du point garde un lien discret vers l'évaluation à deux, sous le
prix (« Plutôt à deux, chacun sur son téléphone ? Voir l'évaluation de
couple »), avec la même source : qui préfère le faire à deux n'a pas à le
chercher.

### Le chemin du clic

Le bouton du point mène à `/evaluation-de-couple/#point`. À l'arrivée,
`demarrer()` de bilan.js retire l'ancre de l'adresse, compte la page, puis
ouvre tout de suite le départ seul(e) (« Où en êtes-vous ? », le point pour
qui est en couple ou dans une situation compliquée, le sondage pour qui est
célibataire), comme le bouton « Faire le point seul(e) » de la page : la
carte qui vient d'être lue décrit déjà le point et son prix, repasser par la
page de vente, qui commence par l'évaluation à deux, brouillait le message.
Le retour arrière montre la page de vente. Le clic est compté comme celui de
la page (`cta`, `cta_solo`) avec la source de l'encart, et le point créé
garde cette source.

### Les autres endroits

- **L'accueil** : sous le bouton de la section de l'évaluation, la phrase de
  la page de vente (« Votre partenaire ne veut pas participer ? Faites le
  point seul(e) ») et le prix du point, vers `#point` (source
  `accueil-point`). Le bouton à deux reste le seul gros bouton.
- **La page de vente** : déjà au nom du point (les deux façons, le prix, la
  FAQ, le dernier appel) ; l'avertissement « si vous avez peur de votre
  partenaire, faites-la seul(e) » renvoyait à l'ancien seul(e), il dit
  désormais « ne la faites pas à deux : faites le point seul(e), ou rien du
  tout », dans les six langues.
- **Les articles** : les deux articles programmés du cocon thérapie qui
  décrivaient l'ancien seul(e) (« cent questions… ce que tu penses qu'il
  répondrait ») décrivent le point (cinquante questions sur ce qu'on vit,
  trois sujets à aborder avec une façon de commencer), lien `#point` compris.
- **Les e-mails** : la ligne seul(e) des e-mails du parcours parle du point
  (« Fais le point seul(e) sur ta relation : 50 questions sur ce que tu vis,
  et un rapport rien que pour toi »), sans prix ; elle mène à la section des
  deux façons de la page de vente. Les e-mails du point (lien perdu, rappel,
  reprise, rapport) ne nomment plus l'évaluation à deux nulle part : sujet,
  bouton, pied et lien d'arrêt au nom du point.
- **L'admin** : `get_bilan_point` rend les sources (clics seul(e), points
  créés, finis, pages Stripe, ventes, revenu), tableau « D'où ils viennent »
  du panneau du point. C'est là qu'on lira si les encarts des tests vendent.

### Vérifié

Les tests du serveur (94), des e-mails (75) et du rapport (44) ; dans
Chromium contre le site construit et la fonction en mémoire, dans les six
langues, en clair et en sombre, sur téléphone et sur ordinateur
(`scratchpad/encart/essai.mjs <lang> <largeur> <hauteur> <theme>`) : la
bannière du point sur deux tests, le test joué jusqu'au résultat, l'encart,
le clic jusqu'au départ du point et le point créé avec la source de
l'encart, l'encart à deux du couple sain, la ligne de l'accueil, la bannière
d'un article.

## 4 novembre 2026, plus tard : les deux offres au même rang

Thomas, sur le haut de la page de vente : « Met les deux prix du coup, En
couple et Seul. Seul est maintenant à part entière de l'évaluation, il faut
bien le mettre en avant », et sur l'accueil : « le bloc "Voulez-vous la même
vie, tous les deux ?" change par "Faites le point sur votre relation sans aller
chez un pro" et met un deuxième bouton "Faire l'évaluation seul" ».

### La page de vente

- **Le haut de page** : sous le titre, deux cartes côte à côte dès 320 px,
  « À deux » et « Seul(e) ». Chacune a ses personnages (les deux, ou la rose
  seule), une ligne qui dit comment ça se passe (« Chacun répond sur son
  téléphone », « Sans votre partenaire »), son prix et un bouton
  « Commencer ». La carte entière est le bouton (`data-bilan-commencer`,
  que bilan.js écoute déjà) : rien ne change dans l'application ni dans la
  mesure (`cta`, `cta_solo`). La réduction ne touche que la carte à deux : le
  prix habituel barré au-dessus du prix réduit, et la pastille sur le bord
  haut de la carte (« -20 % » seul sous 400 px, la pastille entière ne tenant
  pas dans une carte de 135 à 150 px). « À deux » plutôt que « en couple » :
  qui fait le point seul(e) est en couple aussi.
- **La phrase du haut** parle des deux : « 20 minutes chacun sur votre
  téléphone, ou 12 minutes seul(e), et un rapport qui vous montre où vous en
  êtes et de quoi il faut parler. »
- **Le bloc du prix** garde « Un seul prix, pour vous deux » et le prix à
  deux ; le point, son prix et son bouton passent sous le bouton à deux, et
  la ligne « Seul(e) ? Le point sur ma relation, 4,90 € » sort de la liste
  de ce qui est compris.
- **Le dernier appel** a les deux mêmes cartes, et la barre collée sur
  téléphone deux boutons, chacun son prix (« À deux · 7,92 € », « Seul(e) ·
  4,90 € »), qui ouvrent directement le bon départ (avant, un seul bouton
  « Commencer » passait par l'accueil de l'application).
- **Partis** : le lien « Votre partenaire ne veut pas participer ? Faites le
  point seul(e) » (trois fois sur la page), qui faisait du seul(e) un
  repli, et la ligne de la réduction au-dessus de l'ancien bouton.

Le premier écran : les deux boutons sont dedans sur un téléphone de 390 x 844
dans les six langues (bas des cartes entre 697 et 733 px), et sur un 360 x 740
(le haut de page s'y resserre un peu ; l'allemand, au titre le plus long,
passait 26 px dessous).

### L'accueil

Le bloc sous le ruban s'appelle « Faites le point sur votre relation sans
aller chez un pro » (les mots de Thomas ; « relation » couvre aussi qui est
seul(e) ou dans une histoire compliquée), puis : une phrase sur ce que c'est,
« Il y a deux façons de faire : », les deux formules en cartes avec leur prix
(à deux en rose, avec la réduction ; seul(e) en violet), deux boutons
(« Faire l'évaluation à deux », source `accueil` ; « Faire l'évaluation
seul(e) », `#point`, source `accueil-point`, qui ouvre tout de suite le départ
du point), « Les questions sont gratuites : vous ne payez qu'à la fin, pour le
rapport. », et les deux rapports en aperçu (le point derrière la synthèse).
Les autres langues tutoient ou vouvoient comme leurs pages (« Haz balance de
tu relación », « Zieh Bilanz über deine Beziehung », « Fai il punto sulla tua
relazione », « Kijk waar je relatie staat »).

### Vérifié

`scratchpad/offres/essai.mjs` dans les six langues, à 390 x 844, 360 x 740
(sombre) et 1 280 x 860 : chaque carte ouvre son départ et le clic est compté,
le bloc du prix et le dernier appel, la barre collée (deux boutons de même
hauteur), l'accueil jusqu'au point créé avec la source `accueil-point`, aucune
erreur dans la console. `scratchpad/encart/essai.mjs` (les encarts du point)
passe toujours, son contrôle de l'accueil suit le nouveau bouton.

## 10 novembre 2026 : trente jours de chiffres, le prix fixe et le bouton unique

Thomas : « Je trouve que les ventes sont encore trop basses pour le trafic que
fait le site. Si on pouvait faire ne serait-ce que 50 ventes par mois ça serait
incroyable », puis « Je suis d'accord avec tout ce que tu as dit » sur les
propositions ci-dessous.

### Ce que disaient les chiffres

Lus par `bilan-chiffres.yml` (30 jours) et `bilan-retrait.yml` (`lister`).

- **9 ventes** du 23 octobre au 10 novembre, toutes à deux : 6 à 7,92 €, 3 au
  prix Amérique latine (3,98 €, toutes depuis le 3 novembre), 59,46 € en tout,
  soit environ 15 par mois.
- **La vente se fait sur le moment, les deux ensemble** : sept couples sur
  neuf ont payé moins de 30 minutes après la création, les deux autres en
  moins de deux heures ; le partenaire arrive en une minute (médiane), et 97 %
  des partenaires qui viennent arrivent dans l'heure. Rien ne rattrape les
  autres : 58 rappels et 130 e-mails de reprise, aucune vente ; les 3 600
  e-mails Brevo ont amené 80 visites de la page, une évaluation, aucune vente.
- **La page de vente à deux cartes de prix** (4 novembre au soir) : les
  visites de la page n'ont pas bougé (378 puis 385 par jour), mais les clics
  sur « Commencer » sont passés de 23 % à 8 % des visites, les évaluations à
  deux créées de 22,4 à 11,5 par jour et les couples allés au bout de 4,1 à
  2,5 par jour (du 21 octobre au 4 novembre, puis du 5 au 9 novembre sans le
  6). Les cartes marchaient (vérifié sur le site en ligne, chaque partie de la
  carte, cinq langues) : le premier écran avait l'air d'une grille de tarifs
  (« 7,92 €, payé une fois », « 4,90 € », Stripe, les logos des cartes).
- **Le seul(e) n'a jamais vendu** : 262 évaluations seul(e) en 30 jours
  (l'ancienne formule et le point), 24 au bout, aucune vente ; le point
  depuis le 4 novembre : 24 commencés, 3 finis, aucune page Stripe.
- **Où l'on perd les couples** (environ 420 évaluations à deux) : la moitié
  des créateurs ne répond à aucune question ; sept évaluations sur dix n'ont
  jamais de partenaire ; ceux qui commencent lâchent surtout dans les deux
  premiers domaines (31 % puis 23 %), presque plus personne ensuite ; depuis
  le 27 octobre, 30 % des couples allés au bout ouvrent la page Stripe et
  trois sur quatre de ceux qui l'ouvrent paient (22 % des couples au bout).
- **Par langue** : anglais 5 couples payés sur 13 au bout ; espagnol 3 sur 15
  depuis le prix de l'Amérique latine (0 sur 22 avant) ; français 1 sur 10 ;
  italien et allemand, 19 évaluations et aucune au bout.
- **Les sources** des ventes : la section de l'accueil (3), la carte sous le
  test de couple (2), les visites directes (2), le menu (1), le pied de page
  (1). La barre « -20 % » sous le menu : 1 356 visites de la page, 33
  évaluations, un couple au bout, aucune vente. L'encart sous le résultat du
  test de couple : 94 visites pour environ 12 000 résultats vus, à 1 000 px
  sous le score, après la porte e-mail.
- Le 6 novembre, 11 départs à deux et aucune évaluation créée, sans changement
  de code ce jour-là ; tout est revenu le 7 (les journaux de Supabase ne
  remontent qu'à 24 heures). À surveiller.

### Ce qui a changé ce jour-là

- **Le prix** : 7,90 € pour les deux (3,95 € chacun), sans prix barré ni
  pastille ; la barre sous le menu, qui ne s'affiche que pendant une
  réduction, est partie avec elle. LOVE20 s'appliquait à tout le monde depuis
  le 20 octobre et sans fin : c'était le prix pratiqué. Un « Black Friday à
  -15 % » sur 9,90 € (proposé par Thomas) aurait donné 8,42 €, plus cher que
  ce prix, présenté comme une réduction (article L112-1-1 : une réduction se
  calcule depuis le prix le plus bas des trente jours d'avant). Pas de baisse
  à 6,60 € : trois personnes sur quatre qui ouvrent la page Stripe paient, le
  prix ne bloque pas en premier ; pas de hausse à 8,99 € tant que le parcours
  change (8,99 ne se coupe d'ailleurs pas en deux). L'Amérique latine garde
  3,98 €, le point 4,90 €. La page de paiement n'a plus de champ des codes
  quand il n'y a pas de réduction (`champCodes`, serveur.mjs), et la sonde de
  `bilan-sante.yml` vérifie que Stripe demande 7,90 €.
- **Le haut de la page de vente** : un seul gros bouton à deux (« Commencer
  l'évaluation »), dessous « Les questions sont gratuites : vous ne payez qu'à
  la fin, si vous voulez le rapport (7,90 € pour vous deux) » (`lp.departNote`)
  et le point en lien avec son prix (`lp.departSolo`) ; le dernier appel
  pareil ; la barre collée sur téléphone : « Évaluation de couple · 7,90 € » et
  un bouton (`lp.colle`). Les deux façons restent côte à côte plus bas
  (`#facons`) et dans le bloc du prix ; l'accueil garde ses deux boutons.

### Ce qu'il faut regarder

Dans `bilan-chiffres.yml`, jour par jour : la part des visites de la page qui
cliquent (`ctas` sur `vues`, 23 % avant le 4 novembre, 8 % après), les
évaluations à deux créées et les couples au bout (`deux_finis`), puis la part
des couples au bout qui paient. Les trois changements suivants (une vraie
différence offerte sur l'écran « rapport prêt », la carte sous le score du
test de couple avec les prénoms remplis, l'évaluation sur un seul téléphone)
viennent chacun avec sa date dans les sections qui suivent.

### La question offerte (le même jour)

Sur l'écran « rapport prêt », à deux : après le radar et les trois tuiles, une
carte « Un extrait de votre rapport » montre la question où les deux sont le
plus loin l'un de l'autre, avec la réponse de chacun (la sienne d'abord), puis
« C'est une question sur 100. Les autres sont dans le rapport, chacune avec vos
deux réponses. » ; l'accroche de ce que contient le rapport devient « Il vous
reste 99 réponses de X à découvrir. » La question vient de `extraitDe`
(serveur.mjs) : l'écart de plus haute priorité du rapport, sinon des réponses
proches, sinon un accord sur ce qui pèse le plus, et jamais la confiance,
l'intimité, les disputes, le climat ni une question marquée sensible, pour
qu'aucune réponse ne mette quelqu'un en danger ni ne gêne ; seulement une
question d'échelle ou de choix, qui se lit telle quelle. Rien de plus ne quitte
le serveur avant le paiement.

À regarder : la part des couples allés au bout qui ouvrent la page de paiement
(30 % depuis le 27 octobre), et la part de ceux-là qui paient (75 %).


### La carte sous le score (le même jour)

Sur le test de couple (à deux et « seul(e) ou à deux »), la compatibilité, les
points communs et le quiz amoureux, c'est-à-dire les tests à deux du groupe
`score` de `BILAN_ENTREES` que fait tourner `DuoMatchQuiz`, l'encart de
l'évaluation ne vient plus après tout le résultat : une carte courte
(`carteBilanScore`, quiz-engine-core.js, classe `.qr-bilan--score`) se pose
juste après le bloc du score, avec leur score, leurs prénoms et le nombre de
questions (« Léa et Tom, vous avez eu 75 % sur 20 questions. L'évaluation de
couple en pose 100. »), la phrase de Thomas, une phrase sur ce qu'on y fait,
le bouton « Faire l'évaluation à deux » et le prix. Sans prénoms (le mode
seul(e) ou à deux, ou les champs laissés vides et remplacés par « Joueur 1 »),
la phrase dit « Vous avez eu… ». La porte e-mail garde sa place sous le titre
du verdict, et la carte reste nette après elle (`HORS_PORTE` de capture.js),
comme l'encart du bas avant elle. Source : `score-<id>` (« Sous le score »
dans l'onglet Évaluation).

Au clic, les deux prénoms et les genres sont gardés une demi-heure sur
l'appareil (`qc-bilan-prenoms`, localStorage, rien n'est envoyé), et le
départ de l'évaluation les reprend une fois puis les efface (`prenomsDuTest`,
bilan.js) : celui qui tenait le téléphone devient « vous », et à distance
c'est le téléphone de chacun qui décide. Le bouton mène à la page de vente,
qui dit ce qu'est l'évaluation avant le départ.

À regarder : les visites de la page venues de `score-*` (94 venues de l'encart
en trente jours avant ce jour-là, sur environ 12 000 résultats du test de
couple), puis les évaluations créées et payées de cette source.

### Un seul téléphone, chacun son tour (le même jour)

Sept évaluations à deux sur dix n'avaient jamais de partenaire, et la vente se
fait quand les deux sont ensemble. L'écran d'invitation propose, sous
« Commencer mes réponses », « Un seul téléphone pour vous deux ? » et le bouton
« Chacun son tour sur ce téléphone » (tant que l'autre n'a pas accepté). Un
écran dit comment ça se passe (une partie chacun, une quarantaine de minutes à
deux), puis le créateur répond à la première partie ; à la fin de chaque partie,
l'écran du relais (« À Julien de répondre ! ») attend que les réponses soient
enregistrées avant de laisser passer le téléphone, et l'autre accepte
l'invitation sur place au premier relais (son prénom, déjà écrit, son genre et
sa case), puis répond à la même partie. Ainsi de suite jusqu'à la fin : chacun
donne son adresse à la fin de ses propres réponses, et l'écran « rapport prêt »
arrive sur le téléphone. Aucune réponse de l'autre ne s'affiche jamais ; chaque
tour commence sur une session neuve.

Les deux évaluations restent sur l'appareil, une entrée par rôle dans
`qc-bilans`, avec `unTel` et `pos` (le rang dans `C.ORDRE` de la partie que la
personne va commencer). Une partie revient à celui des deux qui en est au même
point ou en retard (`tourDeLAutre`), et la partie par laquelle une session
commence ne repasse jamais le téléphone (`sansRelais`). Si quelqu'un recharge la
page, la liste de l'appareil propose les deux, et l'écran d'attente a un bouton
« Passer le téléphone à Julien ». Rien ne change côté serveur, sauf deux
comptes : `un_telephone` (le choix) et `invitation_vue` avec la clé `tel`
(l'acceptation sur place), lus par `bilan-chiffres.yml`.

À deux sur deux téléphones aussi, l'intro de chaque partie dit où en est
l'autre (« Julien en est à 34 réponses sur 100. », ou « a fini ses réponses »),
d'après la dernière réponse enregistrée.

À regarder : `un_telephone` et `invitation_vue:tel` jour par jour, puis la part
des évaluations à deux qui vont au bout.

## 12 novembre 2026 : LOVE20 arrêté chez Stripe

Thomas : « oui désactive love 20 ». Depuis le 10 novembre, le site
n'appliquait plus le code et la page de paiement n'avait plus de champ des
codes : personne ne pouvait s'en servir. Il restait pourtant actif chez Stripe,
sans date de fin, et le fichier du prix le déclarait encore.

- **Le site ne le déclare plus.** `PROMO_CODE` et `PROMO_STRIPE` sont vides
  dans `coeur.mjs`. Sans identifiant de code, il n'y a de réduction ni sur le
  site ni sur la page de paiement, quel que soit `PROMO_POURCENT` : un
  pourcentage remis par erreur ne peut plus afficher un prix que Stripe
  refuserait. Rien ne change à l'écran, la réduction étant arrêtée depuis le
  10 novembre.
- **Le code est arrêté chez Stripe**, sans passer par son tableau de bord,
  injoignable depuis une session de travail. La clé Stripe ne vit que dans la
  fonction `bilan` : une action interne `code_promo` (clé de service, comme
  `relancer`) lit un code de promotion, l'arrête ou le rouvre, et le workflow
  « Évaluation de couple · code de promotion » (`bilan-code-promo.yml`,
  `bilan/code-promo.mjs`, à la main) l'appelle. L'action n'accepte qu'un
  identifiant `promo_...` et un booléen, refuse d'arrêter le code d'une
  réduction en cours (le site afficherait un prix que Stripe refuse), ne rend
  jamais le nombre d'utilisations et retire la clé et le compte d'un message
  d'erreur de Stripe : le dépôt est public, les journaux de ses workflows
  aussi.
- **Ce qui a été lancé**, sur `promo_1UShjWCqyRKQqXWFyb4ADMbH` : `lire`
  (« LOVE20 : actif », sans date de fin), `desactiver` (« actif avant, arrêté
  maintenant », 15 h 03 UTC), `lire` de nouveau (« arrêté »), puis
  « Évaluation de couple · santé » : la page de paiement demande 7,90 € à
  deux et 4,90 € pour le point, le webhook refuse un événement non signé. Le
  coupon (`love20`) reste dans Stripe, sans code qui s'en serve, et le code
  peut être rouvert par `reactiver` tant que le coupon est valide.
- **La sonde n'écrit plus l'adresse de la page de paiement** dans le journal
  du contrôle de santé, seulement son hôte. Elle ne coupait que la forme
  `/c/pay/`, et Stripe écrit aussi `/g/pay/` : l'adresse entière de la page
  de la sonde sortait dans un journal public. Rien d'exploitable (l'évaluation
  de la sonde est supprimée dans la seconde, un paiement fait là ne
  débloquerait rien), mais ce n'était pas voulu.

Une prochaine réduction prend un nouveau code, créé dans Stripe, avec une date
de fin, et se calcule depuis 7,90 € (section du 10 novembre). Le Black Friday
attend toujours la réponse de Thomas.

## 13 novembre 2026 : trois jours après, et trois compteurs sur l'offre

Le suivi programmé des changements du 10 novembre, lu par
`bilan-chiffres.yml` (7 jours) le 13 à 11 h (heure de Paris). Les changements
étaient en ligne le 10 vers 17 h.

### Ce qui a bougé

| | 7 au 9 novembre | 11 et 12 novembre |
|---|---|---|
| Visites de la page par jour | 357, 444, 368 | 338, 281 |
| Clics sur « Commencer » (part des visites) | 8 %, 9 %, 10 % | 51 %, 53 % |
| Évaluations à deux créées par jour | 11, 12, 13 | 74, 68 |
| Partenaires arrivés par jour | 4, 5, 4 | 19, 17 |
| Couples allés au bout par jour | 2, 4, 1 | 6, 5 |
| Points (seul) créés et finis par jour | 1 à 9 créés, 0 ou 1 fini | 25 et 23 créés, 10 et 8 finis |
| Arrivées par le QR code par jour | 0 ou 1 | 13, 13 |

Avant le 4 novembre, 23 % des visites cliquaient, 22 évaluations à deux
étaient créées par jour et 4 couples allaient au bout. Les visites de la page
ont un peu baissé avec la fin de la barre de la réduction, qui en amenait une
quarantaine par jour.

- **La carte sous le score** : 63 visites de la page en moins de trois jours
  (une vingtaine par jour, contre 3 pour l'ancien encart), 21 évaluations,
  4 couples et une personne seule au bout, aucune vente.
- **Un seul téléphone** : choisi 22 fois du 10 au 12 (6, 9, 7), et 9
  partenaires ont accepté sur place. Aucun choix compté le 13 au matin pour
  28 évaluations à deux, alors que 3 acceptations sur place l'étaient : à
  relire au prochain relevé (le code n'a pas changé depuis le 10).
- Les arrêts n'ont pas changé de place : sur 326 évaluations créées en sept
  jours, 164 s'arrêtent dans la première partie.

### Ce qui n'a pas bougé

- **Les ventes** : 2 du 10 au soir au 13 au matin (7,90 € chacune), contre une
  tous les deux jours avant. L'une a été payée le 10 au soir par un couple
  allé au bout ; l'autre le 13 par quelqu'un dont le partenaire n'avait pas
  encore accepté l'invitation (l'offre repliée de l'écran d'attente).
  11 ventes et 75,26 € depuis l'ouverture.
- **L'écran « rapport prêt »** : sur les 19 couples allés au bout depuis le
  10 au soir, un seul a ouvert la page de paiement (30 % du 27 octobre au
  10 novembre). Par vue de l'offre, l'écart est plus faible : 4 pages de
  paiement ouvertes pour 42 offres vues à deux (9,5 %), contre 14 pour 110 du
  23 octobre au 9 novembre (12,7 %), parce que des ouvertures viennent
  d'évaluations plus anciennes.
- **Par langue, en sept jours** : aucun des 9 couples français allés au bout
  n'a ouvert la page de paiement ; en espagnol, 3 des 13 couples au bout l'ont
  ouverte et 2 ont payé ; en anglais, 5 couples au bout, 2 pages ouvertes et
  2 ventes, dont celle payée avant que le partenaire réponde.
- **Le point** : 28 finis du 10 au 13 novembre, la page de paiement ouverte
  pour la première fois (3 ouvertures le 12, une seule évaluation dans la
  liste), aucune vente.

### Ce qu'on en retient

« Les questions sont gratuites » et le bouton unique font commencer cinq fois
plus de monde qu'avec les deux cartes de prix, et trois fois plus qu'en
octobre. Ces personnes vont au bout un peu moins souvent (8 % des
évaluations à deux créées, 18 % avant) et, pour l'instant, n'achètent pas
plus. Dix-neuf couples ne suffisent pas pour dire si la question offerte, le
prix sans réduction ou simplement ce public plus large font baisser la part
qui ouvre la page de paiement. Ce n'est pas une panne : l'écran « rapport
prêt » et le paiement ont été rejoués le 13 sur le site construit (français,
espagnol, anglais), la barre collée, le bloc d'achat, la case et la
redirection vers Stripe marchent.

Le haut de la page de vente ne change pas.

### Trois compteurs de plus

Thomas : « ok pour les compteurs ». On savait qu'une offre était vue
(`offre_vue`), qu'on avait appuyé sans la case (`case_manquante`) et qu'une
page de paiement était ouverte, rien entre les deux. Trois comptes, une fois
par visite, sans rien changer à l'écran :

- `achat_vu` : le bouton de paiement est arrivé à l'écran (aux six dixièmes
  au moins). Sur un téléphone, il est sous le radar, les tuiles, la question
  offerte et ce que contient le rapport.
- `colle_clic` : l'appui sur la barre collée, qui descend au bloc d'achat.
- `case_cochee` : la case de la renonciation cochée.

Avec `_solo` pour le seul(e) et `_point` pour le point, comme les autres
étapes ; la clé `attente` pour l'offre repliée de l'écran d'attente (celle de
la vente du 13). `bilan-chiffres.yml` écrit « L'offre, jour par jour » : les
offres vues, le bouton vu, la barre, la case cochée, l'appui sans la case, la
page de paiement, à deux puis seul(e).

À lire le 20 novembre (suivi programmé) : sur cent offres vues, combien voient
le bouton, combien cochent la case, combien ouvrent la page de paiement. Si
peu de gens voient le bouton, l'écran est trop long avant le prix ; s'ils le
voient sans cocher, c'est le prix ou l'envie ; s'ils cochent sans ouvrir,
c'est le bouton ou la case. Une réduction datée du Black Friday, calculée
depuis 7,90 €, attend la réponse de Thomas.

## 17 novembre 2026 : une semaine après, d'où viennent les démarrages et les ventes

Thomas : « Les démarrages de l'évaluation ont explosé depuis le 10 novembre et
je fais presque 2 ventes par jour en continu ! » Lu par `bilan-chiffres.yml`
(30 jours) le 17 novembre à 21 h 30, heure de Paris. Le 10, jour du
changement, et le 17, en cours, sont laissés de côté dans le tableau.

### Les démarrages : la même page, deux fois plus de clics

| Par jour | 23 octobre au 4 novembre | 5 au 9 novembre (deux cartes de prix) | 11 au 16 novembre |
|---|---|---|---|
| Visites de la page | 389 | 366 | 347 |
| Part des visites qui clique sur « Commencer » | 22 % | 8 % | 52 % |
| Évaluations à deux créées | 23 | 9 | 75 |
| Évaluations seul(e) créées | 13 | 4 | 25 |
| Partenaires arrivés | 6,6 | 3,2 | 23 |
| Couples allés au bout | 2,9 | 1,8 | 10 |
| Évaluations seul(e) finies | 1,2 | 0,4 | 8,5 |
| Ventes | 0,5 | 0,4 | 1 |

- Le trafic de la page n'a pas bougé. C'est le haut de page du 10 novembre
  qui fait la différence : un seul gros bouton et « Les questions sont
  gratuites : vous ne payez qu'à la fin, si vous voulez le rapport (7,90 €
  pour vous deux) ». Une visite sur deux clique. C'est deux fois plus qu'en
  octobre, quand le haut de page montrait le prix barré et la réduction, et
  six fois plus qu'avec les deux cartes de prix. Sur l'écran de départ, 55 %
  créent ensuite leur évaluation, contre 43 % avant : les prénoms déjà
  remplis y sont peut-être pour quelque chose.
- Les sources n'ont pas changé. Sur les 68 couples allés au bout du 10 au
  soir au 17, l'accueil en amène 36 (la section et le bouton du hero), le
  menu 17 et la carte sous le score 6, sans vente.
- Après le clic, les taux sont ceux d'avant. Un partenaire arrive pour 30 %
  des évaluations à deux, et 13 % des évaluations à deux finissent avec les
  deux séries de réponses. Le 13 novembre, la lecture à trois jours donnait
  8 % parce que les fins arrivent après les créations.
- Un seul téléphone : choisi 79 fois depuis le 10, et 28 partenaires ont
  accepté sur place, 17 % des partenaires arrivés. Par le QR code : 77, soit
  47 %.

### Les ventes : le volume, le paiement avant l'autre et le point

Neuf ventes du 10 novembre au soir au 17 à 21 h 30 (57,26 €). C'est autant
que du 23 octobre au 10 novembre (59,46 €), en deux fois et demie moins de
temps, et sept sont tombées du 14 au 17 :

- 5 couples allés au bout : 2 en français, 1 en espagnol à 7,90 € et 2 en
  espagnol au prix de l'Amérique latine (3,98 €) ;
- 2 créateurs anglais qui ont payé avant que leur partenaire ouvre
  l'invitation, sur l'offre repliée de l'écran d'attente, les 13 et
  14 novembre : les deux premiers depuis l'ouverture ;
- 2 « Le point sur ma relation », en anglais le 14 et en italien le 17 : les
  deux premières ventes du point, pour 58 points finis depuis le 11.

La part des couples au bout qui paient a baissé : 5 sur 68 (7 %), contre 9 sur
48 (19 %) du 23 octobre au 10 novembre, et 12 % ouvrent la page de paiement
(23 % avant). Comme les couples au bout sont presque quatre fois plus
nombreux, les ventes montent quand même. Les trois compteurs du 13 novembre
disent où l'on s'arrête. À deux, du 14 au 17 novembre : 102 offres vues, le
bouton de paiement à l'écran 94 fois, la case cochée 12 fois, 7 appuis sans la
case, 9 pages de paiement ouvertes et 5 ventes. On voit le prix et on repart,
la longueur de l'écran n'y est pour rien. Un public venu parce que les
questions sont gratuites paie moins souvent. La question offerte et la fin de
la réduction ont pu jouer aussi, et ces chiffres ne permettent pas de les
séparer.

### À surveiller

- Les deux ventes payées avant que le partenaire ouvre l'invitation n'ont pas
  de rapport (`rapports` : 16 prêts, 2 sans rapport), puisqu'il demande les
  réponses des deux. Tant qu'il n'est ni envoyé ni affiché, il n'est pas
  fourni au sens des CGV et la rétractation reste possible : si le partenaire
  ne vient jamais, une demande de remboursement est probable. L'e-mail de
  reprise « autre » (le partenaire n'a pas fini ou n'a pas ouvert
  l'invitation) est parti 45 fois en trente jours, et aucune de ces
  évaluations n'est allée au bout ensuite.
- Le prochain levier est en bas de l'entonnoir, un changement à la fois. La
  réduction datée du Black Friday, calculée depuis 7,90 €, attend toujours la
  réponse de Thomas : elle dirait si le prix bloque.

## 19 novembre 2026 : un seul téléphone refait, et le départ allégé

Thomas a fait l'évaluation à deux sur son téléphone, puis : « le truc à deux
sur le même téléphone est complètement pas optimisé et bug, il n'a pas son
propre système de fonctionnement [...] Refait donc tout ça !!! », et
« propose leur de choisir le mode de formulaire : La même question chacun son
tour, et quand les deux ont répondu ça passe à la suivante, ou y'en a un qui
fait les 100 de son côté, et quand c'est fini c'est à l'autre », avec, à la
fin, « Envoyez ce lien si X veut le faire sur son téléphone directement ».

### Ce qui n'allait pas

- Le mode d'un seul téléphone était caché sous « Commencer mes réponses », sur
  l'écran d'invitation : un couple assis côte à côte qui ne le voyait pas
  répondait « chacun sur son téléphone » sur un seul.
- « Qui fait quoi » proposait « Surtout moi » et le prénom de l'autre : sur un
  téléphone qu'on se passe, « moi » ne dit pas qui.
- L'écran de l'adresse disait « une fois si X tarde à finir » à deux personnes
  assises ensemble, puis l'attente disait « X n'a pas encore ouvert
  l'invitation » sans moyen de lui passer le téléphone.
- Le départ : une case « 18 ans ou plus » et trois paragraphes de texte légal
  sur une page transactionnelle (Thomas : « ya un pavé de texte pareil »).

### Ce qui a changé

- **Le départ à deux demande comment ils vont répondre** : chacun sur son
  téléphone (l'invitation, comme avant) ou ensemble sur celui-ci. Rien n'est
  choisi d'avance. L'accord tient en une case et une ligne, la durée de garde
  est repliée, le prix tient en une ligne sous le bouton.
- **Ensemble sur un téléphone, deux façons** :
  - *La même question, chacun son tour* : les deux évaluations avancent
    ensemble, chaque question à l'un puis à l'autre, et celui qui vient de
    répondre ouvre la suivante : chacun répond à deux questions d'affilée, et
    le téléphone change de main deux fois moins souvent. Le bandeau « À
    Julien de répondre ! » arrive quand la main change (450 ms où les
    réponses restent sourdes, comme les tests du site). La situation est demandée une fois pour les
    deux. À la fin, les deux adresses sur un écran, puis « rapport prêt ».
    Aucun e-mail « rapport prêt » ne part à des gens qui sont devant
    (`ensemble: true` envoyé à `repondre`) ; le rappel du lendemain part une
    fois par boîte, jamais la reprise. En pause, ils peuvent continuer chacun
    sur son téléphone : celui qui part scanne son lien personnel.
  - *Chacun ses 100 questions* : l'un répond à tout, puis « À Julien
    maintenant ! » : il prend le téléphone, ou scanne le code qui ouvre sa
    partie sur son téléphone.
- « Qui fait quoi » se répond aux deux prénoms, dans le même ordre pour les
  deux (« Surtout Camille » ... « Surtout Julien ») ; la valeur enregistrée ne
  change pas.
- L'écran d'attente propose de passer le téléphone à l'autre dès qu'il peut
  répondre ici, y compris quand « chacun sur son téléphone » avait été choisi.

### Pourquoi 18 ans, et pas moins

Thomas a demandé pourquoi la case dit 18 ans. Les questions vont jusqu'à
l'intimité, les réponses sont des données sensibles qui demandent un
consentement explicite (article 9 du RGPD), le rapport est un contrat payant
que les CGV réservent aux majeurs, et l'analyse d'impact a été écrite pour des
adultes. Descendre à 15 ou 16 ans demanderait de réécrire les CGV, la
politique de confidentialité et l'analyse d'impact, et de retirer les
questions sur l'intimité. Ce qui freinait, c'était plutôt la longueur et
l'allure de la case : elle tient maintenant en une phrase.

### À regarder

- `depart_erreur` clé `tel` (le choix oublié) ;
- `un_telephone` clés `question` et `suite`, et `invitation_vue` clé `tel`,
  jour par jour (`bilan-chiffres.yml`) ;
- la part des évaluations à deux qui vont au bout, et la part de ces couples
  qui paient.

## 20 novembre 2026 : dix jours après le 10, et la nuit du 19

Lu par `bilan-chiffres.yml` (10 jours) le 20 novembre à 10 h, heure de
Paris, avec la lecture par tranches de trois heures ajoutée ce jour-là.

### Du 11 au 18 novembre, par jour

- La page de l'évaluation : environ 340 visites, une sur deux clique sur
  « Commencer » (51 % en moyenne, 46 à 55 %).
- Environ 70 évaluations à deux créées et 10 couples au bout (le relevé du
  13 en lisait 5 à 6 : les fins arrivent après les créations).
- Le point : 8 finis.
- Dix ventes (61,24 €) : 8 à deux, dont 2 payées avant que le partenaire
  ouvre l'invitation, et 2 points.
- Sur les 92 couples allés au bout du 11 novembre au 20 au matin, 10 ont
  ouvert la page de paiement (11 %) et 6 ont payé (7 %) : 8 % en espagnol (39 couples), 10 %
  en français (31), aucun en anglais (16 couples, une page ouverte). Avant
  le 10 novembre, 19 % des couples au bout payaient.
- À deux, du 13 au 19 : 160 offres vues, le bouton de paiement à l'écran
  136 fois, la case cochée 16 fois, 13 pages de paiement ouvertes, 8 ventes.

### Un seul téléphone, les dix-huit premières heures

Du 19 à 15 h au 20 à 9 h : « ensemble sur ce téléphone » choisi 32 fois (6 à
15 par jour avant), 25 fois « la même question chacun son tour » et 7 fois
« chacun ses 100 questions » ; 27 partenaires ont accepté sur place (2 à 11
par jour avant) ; le choix oublié au départ (`tel`) 5 fois. 11 couples au
bout dans ces dix-huit heures, dans la moyenne. Trop tôt pour dire si l'une
des deux façons finit mieux que l'autre.

### La nuit du 19 : aucune fin pendant seize heures

Aucune évaluation, à deux ni point, n'est allée au bout le 19 entre 1 h et
17 h 35, heure de Paris, contre 6 à 17 sur la même plage les autres jours.
Les créations étaient normales (31 à deux et 11 points de minuit à 15 h)
mais presque personne ne finissait : des évaluations à deux créées de minuit
à 9 h, un couple au bout sur 21 (6 sur 22 la nuit d'avant, 6 sur 29 la nuit
d'après). Ce qui a été vérifié :

- la fonction `bilan` n'a renvoyé que des 200 (et quelques 402, 403, 404
  ordinaires) à partir de 10 h 14, heure de Paris ; les journaux d'avant
  étaient déjà effacés (24 heures sur le plan gratuit) ;
- les écritures de l'évaluation dans la base (`/rest/v1/bilans`) n'ont eu
  aucune erreur ; les 146 erreurs 500 et les 166 délais dépassés des
  journaux viennent des compteurs publics des pages, la nuit suivante, entre
  3 h et 6 h ;
- les styles mis en ligne le 18 à 22 h 46 (PR 840) ne touchent aucune classe
  de l'évaluation ;
- la version du site en ligne cette nuit-là, construite et rejouée dans
  Chromium avec la fonction de la même version en mémoire, va au bout à deux
  (deux téléphones) et en point, en français, en espagnol et en anglais.

Aucune panne trouvée. Depuis 17 h 35 le 19, les fins sont revenues au
rythme habituel. Si une telle nuit revient, lire tout de suite
`supabase-inventaire.yml` (la fonction `bilan` heure par heure et par code,
en tête des journaux) avant que les journaux s'effacent.

## 24 novembre 2026 : cinq jours après le même téléphone

Lu par `bilan-chiffres.yml` (7 jours) le 24 novembre à 9 h, heure de Paris.

### Un seul téléphone

- Du 20 au 23 novembre, « ensemble sur ce téléphone » est choisi 34 à 48
  fois par jour, « la même question chacun son tour » quatre fois sur cinq
  (135 fois, contre 33 pour « chacun ses 100 questions »). 27 à 39
  partenaires acceptent sur place chaque jour (2 à 11 avant le 19).
- Évaluations à deux créées du 17 au 24 novembre : 587. Un partenaire est
  arrivé dans 306 d'entre elles (52 %, 30 % au relevé du 17), et 89 couples
  sont allés au bout (15 %, 13 % au relevé du 17). Il y a donc beaucoup plus
  de partenaires, mais à peine plus de couples au bout : 29 % des partenaires
  arrivés finissent, contre 43 % avant.
- Par jour de création, du 20 au 23 : 97, 87, 93 et 101 évaluations à deux,
  et 10, 15, 13 et 15 couples au bout (environ 70 et 10 par jour du 11 au
  18).
- Le choix oublié au départ (`tel`) : 29 erreurs en sept jours, contre 199
  pour la case et 81 pour les prénoms.

### Les fins, heure par heure

Aucune nuit comme celle du 19. Depuis, les plus longs trous sans aucune fin
font 7 heures et tombent dans les heures creuses (le 21 de 7 h à 14 h, le 22
de 5 h à 12 h 40). Dans les dernières vingt-quatre heures, aucun ne dépasse
4 heures : le relevé de la fonction par `supabase-inventaire.yml` n'était pas
nécessaire.

### Le paiement

- Couples créés depuis le 17 et allés au bout : 89. 11 ont ouvert la page
  de paiement (12 %) et 5 ont payé (6 %). Par langue : espagnol 40 couples,
  5 pages, 2 ventes ; français 22, 3 et 2 ; anglais 17, 1 et 1 ; italien 7,
  aucune page ; allemand 3, 2 pages, aucune vente. Au relevé du 20 : 92
  couples, 11 % et 7 %.
- Le point : 57 au bout, 3 pages de paiement, 3 ventes.
- L'offre à deux du 20 au 23 : 110 offres vues, le bouton à l'écran 99 fois,
  la case cochée 13 fois, 9 pages de paiement ouvertes. Ce sont les mêmes
  proportions qu'au relevé du 17 (92 boutons vus et 12 cases cochées pour
  100 offres).
- Sept ventes payées du 18 au 23 novembre, pour 45,38 €, dont 2 points.

Rien n'a été changé. Répondre sur un seul téléphone amène plus de
partenaires, pas encore plus de couples au bout, et c'est toujours devant
l'offre qu'on s'arrête.

## 22 novembre 2026 : le rappel du lendemain et la reprise arrêtés

Thomas : « Est ce que nos mails fonctionnent ? Ça ramène des gens et du
chiffre ? », puis « Oui vas-y ». Lu par `bilan-chiffres.yml` (30 jours, les
évaluations créées depuis le 23 octobre), bloc `rappels` de
`get_bilan_tableau`, qui ne lit que les dates de la base.

- **« Votre rapport est prêt »** : 140 envoyés, et 16 de ces évaluations ont
  été payées ensuite, sur 22 ventes dans le mois. C'est l'e-mail qui compte :
  il prévient la première personne quand la seconde a fini. On ne sait pas
  combien de ces ventes il a déclenchées, le couple étant souvent encore
  devant l'écran. Il reste.
- **Le rappel du lendemain** (rapport prêt, pas débloqué) : 174 envoyés,
  aucun suivi d'un paiement.
- **La reprise** : 122 « vos questions vous attendent », dont aucune n'a été
  suivie de réponses finies, et 59 « l'autre n'a pas fini », suivies d'un seul
  partenaire revenu finir ; aucun paiement après une reprise. Depuis le
  2 novembre 2026, l'adresse ne se demande plus au départ : la reprise « moi »
  ne pouvait presque plus partir (6 en dix jours).

**Ce qui change.** La fonction bilan n'envoie plus le rappel ni la reprise
(`RELANCES_ACTIVES` et `REPRISES_ACTIVES` de serveur.mjs, à faux ;
`creerServeur` les prend en options, et les tests de la mécanique les
rallument) : `relancer` répond `{ relances: 0, reprises: 0, arretes: true }`
sans rien envoyer ni marquer. `bilan_relances_dues()` ne compte plus rien
(`20261122130000_bilan_sans_rappel.sql`, appliquée par bilan-base.yml en
dernier) : la tâche pg_cron ne lance plus `bilan-relance.yml`, dont l'horaire
de secours est retiré, et l'onglet Évaluation ne montre plus d'envois dus. Le
« prêt », le lien du rapport, « Recevoir mon lien » et « Retrouver mon
évaluation » partent comme avant. Les phrases sous le champ de l'adresse ne
promettent plus de rappel (`creation.emailAide`, `fin.aideTel`,
`fin.paireAide`, `solo.creation.emailAide`, `lien.aide`), ni la politique de
confidentialité (`privacy.bilanItems`), dans les six langues, ni le registre
(docs/rgpd/REGISTRE.md). La page envoie toujours `rappel: true` (le « prêt »
en dépend) et `reprise: true`, qui ne sert plus.

**Les remettre** : les deux valeurs de serveur.mjs à vrai, le corps de
`bilan_relances_dues()` de `20261024140000_bilan_reprise.sql` dans une
nouvelle migration, l'horaire de secours de `bilan-relance.yml`, et les
phrases.

Vérification : `node --test supabase/functions/_shared/bilan/test/*.test.mjs`
(104 tests, dont le serveur monté comme la fonction, qui n'envoie rien),
`cd bilan && npm test` (45), et l'évaluation rejouée contre le site construit
et la fonction en mémoire (`scratchpad/rejeu/rejeu.mjs` de la session : à
deux en français et en néerlandais, chacun sur son téléphone, jusqu'à l'offre
des deux côtés ; le point en anglais).

## 29 novembre 2026 : la version 5 du rapport, ce que les réponses racontent

Un client, après avoir payé l'évaluation à deux : « Le rapport il est pas très
détaillé hein, et la version à 7 balles 90 c'est un peu du vol un prix
pareil ». Thomas : « Le but du rapport c'est pas uniquement de répondre à des
questions et voir ce que l'autre a répondu, il faut que ça soit plus
poussé ! »

### Ce qui n'allait pas

Le rapport de la version 4 mettait les deux réponses face à face, question par
question, avec pour chaque écart un guide écrit d'avance pour cette question.
Rien ne reliait deux réponses entre elles : il disait « vous n'avez pas
répondu pareil », jamais ce que cela disait du couple. Les 27 à 47 pages des
rapports d'exemple étaient surtout des cartes de comparaison ; ce qui
interprétait tenait dans le texte de chaque domaine et dans les quatre
conversations. Le client avait raison : il avait payé pour une lecture, il a
reçu un tableau.

### Ce qui a changé

`VERSION_RAPPORT = 5`. Le calcul est dans `coeur.mjs` (`profilsDe`,
`traitsDe`, `dynamiquesDe`, `planDe`, `lireCouple`), le gabarit dans
`rapport.mjs` et `rapport.css`, les textes dans la partie `analyse` de
`{lang}/bilan-questions.json` (six langues). Ce sur quoi s'appuie chaque
cercle et chaque exercice : RECHERCHE.md, section « La lecture du couple ».

- **« Votre bilan en clair »** (chapitre 1, à deux seulement) : une lettre aux
  deux prénoms, deux pages environ. Le tableau en une phrase (accords, réponses
  voisines), ce que ça veut dire, les sujets qui engagent une vie, le climat de
  chacun, puis « Ce qui vous porte » (la première force, le domaine le plus
  accordé, les accords sur les sujets décisifs), « Ce qui demande votre
  attention » (trois cercles au plus, le domaine le plus éloigné, le plus grand
  écart sur un sujet décisif avec les deux réponses), « Ce qui vous distingue »
  (les axes où les deux sont loin, avec le trait de chacun) et « Par où
  commencer » (l'exercice de la première semaine et la première
  conversation). Elle finit sur « Ce rapport ne dit pas ce que vous allez
  devenir ».
- **« Vos deux profils »** : dix axes faits de deux à six réponses chacun
  (`PROFILS`), la place de chacun sur la ligne et une phrase selon l'écart
  (pareil à gauche, au milieu ou à droite, nuance, loin), avec le renvoi au
  cercle qui en parle ; « Chacun, d'après ses réponses », quatre traits au plus
  pour chacun ; « Le mode d'emploi de chacun », six réponses que l'autre gagne
  à connaître par cœur, avec un conseil pour les deux qui touchent aux disputes.
- **« Votre façon de fonctionner à deux »** : neuf forces et dix-sept cercles
  possibles, repérés en lisant les réponses ensemble (l'un insiste, l'autre
  recule ; le quotidien qui repose sur l'un ; le désir qui n'a pas le même
  rythme ; la question de l'avenir ; être là au quotidien ; revenir l'un vers
  l'autre ; l'argent ; la place des familles...). Chaque cercle nomme les deux
  personnes par leur rôle, montre les réponses qui l'ont fait sortir, dit ce
  qui se passe souvent, trois pistes pour en sortir et une question à se poser
  l'un à l'autre. Les quatre premiers sont détaillés, les autres listés.
- **« Votre plan sur quatre semaines »** : un exercice par semaine, choisi
  d'abord par les cercles, puis par les attitudes de dispute qui reviennent,
  puis par les envies dites (plus de temps à deux, plus de nouveauté), puis
  pour entretenir ce qui va ; quinze exercices écrits pas à pas, chacun avec
  « Pourquoi pour vous » et la conversation de la semaine ; « Et après » à
  trois et six mois.
- **Ailleurs** : chaque domaine a « Ce qui ressort » (l'accord le plus solide,
  le plus grand écart, le cercle qui en parle) ; le chapitre des rôles résume
  le partage d'après chacun ; chaque conversation a « Pour ouvrir » (qui
  commence, avec les deux réponses) et la règle d'écoute ; chaque écart sur un
  sujet décisif dit s'il se tranche (`SANS_MILIEU`) ou se négocie ; la
  synthèse de fin devient « Ce qu'il faut retenir », sans la feuille de route
  (le plan la remplace). L'en-tête de la lettre accorde la conjonction devant
  le second prénom (« Pablo e Inés », « Luca ed Elena »).
- **La page de vente** : le curseur montre la couverture, la lettre, la
  synthèse, les profils, la façon de fonctionner, une conversation, le climat,
  un domaine et le plan (la carte et la fin restent faites pour l'accueil et
  les encarts) ; l'introduction, la réponse « Pourquoi faut-il payer » de la
  FAQ et ce que contient le rapport sur l'écran « prêt » le disent.

Sur les rapports d'exemple, de 35 à 66 pages selon le couple et la langue
(27 à 47 avant), et un tiers à 58 % de texte en plus, en interprétation, pas
en cartes. Le solo d'avant le 4 novembre 2026 a tout sauf la lettre ; le
point sur ma relation n'a pas changé.

### Ce qui ne change pas

Les questions, les scores, le prix, le paiement. Le rapport se dessine dans le
navigateur à partir des réponses gardées : un client qui rouvre son lien voit
la version 5. Le PDF déjà rangé reste celui de la version 4 tant qu'il n'est
pas refait (la fabrique ne refait que les lignes `a_faire` ou `erreur`, et
envoie alors l'e-mail du lien) : refaire et renvoyer ceux des clients passés
est une décision de Thomas. Une page ouverte avant la mise en ligne garde son
ancien script : sans `C.lireCouple` ou sans la partie `analyse`, le rapport
garde la forme d'avant.

Le même jour : le workflow `bilan-rapport.yml` ne récupérait pas le dossier
`nl` (le PDF d'un rapport payé en néerlandais n'aurait pas trouvé ses
textes) ; il le récupère.

Vérification : `node --test supabase/functions/_shared/bilan/test/*.test.mjs`
(116 tests, dont `lecture.test.mjs` : axes, cercles et rôles sur des couples
construits, plan de quatre exercices différents sur deux cents couples tirés
au hasard, textes de même forme et mêmes variables dans les six langues),
`cd bilan && npm test` (48), `node bilan/exemples.mjs <dossier>` (les
soixante PDF d'exemple des six langues passent les deux contrôles de mise en
page), et une évaluation rejouée de bout en bout contre le site construit et
la fonction en mémoire, payée puis rouverte par le lien personnel sur les
deux téléphones (`scratchpad/rapport5/ecran.mjs` de la session).

## 30 novembre 2026 : le rapport à la charte de Quiz Couple

Thomas, après la planche des rapports dessinés par des designers (les
rapports annuels de Nicholas Felton, Spotify Wrapped 2024, le rapport Gen Z
de Hinge, le rapport annuel 2020 de Mailchimp, Culture Next 2020 de Spotify,
Oatly, IKEA, Pinterest, Apple et le manuel graphique de la NASA) :
« améliore les PDF du bilan et du
thème astral avec un nouveau design INCROYABLE qui donne envie, à la charte
de quiz couple, sans bug, parfait ».

Ce que la planche montrait, et ce qu'on en a gardé :

- **Une couleur par chapitre**, en grand, au début de chaque chapitre : six
  teintes tirées de la charte (rose, violet, nuit, sarcelle, aubergine,
  ambre), toutes à 4,8:1 au moins avec un texte blanc. Dans le PDF, le
  numéro du chapitre revient sur la tranche droite, dans un onglet à sa
  couleur qui descend d'un chapitre à l'autre, comme les onglets de Culture
  Next : on retrouve un chapitre en feuilletant.
- **Les personnages de la marque** sur chaque ouverture, dans une pose qui
  va avec le chapitre, jamais une fête sur un chapitre qui peut porter une
  mauvaise nouvelle, et les yeux en cœur seulement pour un couple qui va
  plutôt bien (alignement de 65 % au moins, climat de 50 % au moins).
- **La voix de la marque dans la typographie** : Fredoka pour les titres,
  comme sur le site ; Playfair Display en italique pour ce qu'on lit comme
  une parole (la question, les pistes pour en parler) ; Inter pour le reste.
- **Un papier** : le crème de la charte sur toute la feuille, des cartes
  blanches posées dessus, et la nuit pour la couverture et la dernière page.

Rien ne change dans le calcul ni dans les textes. Les deux contrôles de
mise en page passent sur les soixante PDF d'exemple ; le contrôle du PDF
sait que le numéro de l'onglet est le seul texte hors des marges.

Le même jour, le thème astral a reçu la même attention pour son
impression : un livret A4 sur le même papier, la couverture et une
dernière page de nuit où les deux personnages regardent la lune.

## 30 novembre 2026 au soir : la version adulte du rapport

Thomas, le soir même, devant le premier PDF : « le pdf du bilan de couple
est toujours aussi moche ! [...] Pourquoi tu fou des cards partout,
pourquoi les textes sont ultra mal organisé au point de perdre la
hiérarchie visuel des informations, pourquoi rien ne paraît clair ? », et
l'envie d'images illustrées quand le rapport parle de l'avenir ou de la
famille. Des maquettes de huit pages A4 ont été faites d'abord
(https://claude.ai/artifact/AWL78UFkbTBmYAVjbdJ98K) ; sa réponse : « c'est
vraiment top Beaucoup mieux ! Je dirai juste que c'est un peu trop
enfantin, rend le plus mature et on est parfait ».

### Ce qui n'allait pas

- **Des cartes partout** : chaque question, chaque accord, chaque conseil
  était une boîte blanche à coins arrondis posée sur le papier. Tout avait
  le même poids, et l'œil ne savait plus où commencer.
- **Une voix trop enfantine** pour un document sur sa vie de couple :
  Fredoka partout dans les titres, les personnages en grand sur chaque
  ouverture, des aplats de couleur vive.

### Ce qui a changé

- **Une typographie de livre** : Fraunces, un romain à empattements, pour
  les titres, les grands chiffres, les questions et les réponses ; Inter
  pour le texte ; Fredoka ne reste que pour la marque, à côté du logo.
  La hiérarchie se lit dans les tailles, les capitales espacées des
  étiquettes et les filets, plus dans des boîtes.
- **Des illustrations au trait** : vingt-huit petits dessins à l'encre aux
  aplats pâles, un pour chaque chapitre (une enveloppe pour la lettre, une
  balance pour « qui fait quoi », une aube pour ce qu'il faut retenir...)
  et un pour chaque domaine (des brosses à dents pour le quotidien, une
  balançoire pour les enfants, un cadenas pour la confiance...).
- **Les personnages, petits et calmes** : seulement sur la couverture, où
  ils se regardent devant une lune au trait d'or, et sur la dernière page,
  de dos, devant la même lune. Les yeux heureux ne vont qu'à un couple qui
  va plutôt bien ; plus aucun cœur dans les yeux.
- **Une palette plus sourde** : l'accord en vert sapin, les réponses
  proches en ocre, l'écart en terre cuite, l'or des couvertures, sur un
  papier ivoire.
- **La fleur des domaines** à la place du radar dans la synthèse : un
  pétale par domaine, d'autant plus long que les réponses se rejoignent.
  L'écran « rapport prêt » garde le radar.
- **Le plan qu'on coche** : chaque semaine a sa case « Fait le », et le
  plan finit, à deux, sur « Notre pacte », trois lignes à remplir et deux
  signatures.

### Ce que la mise en page a demandé

Sur les soixante PDF d'exemple, aucune page ne doit rester presque vide en
milieu de chapitre : « Ce qui vous rassemble » passe avant la fleur (la
fleur et ses deux listes forment un bloc d'une demi-page qui laissait la
première page de la synthèse à moitié vide), les onze lignes de la carte
des domaines tiennent sur leur page, « Qui fait quoi » met trois sujets par
rangée (à deux, le septième passait seul), un cercle de « Votre façon de
fonctionner » peut se couper entre ses parties, et les encadrés de fin de
chapitre emmènent avec eux la fin de ce qui les précède. Il reste des fins
de chapitre courtes, comme dans un livre.

Rien ne change dans le calcul ni dans les textes, sauf les quelques
phrases nouvelles (la légende de la fleur, la phrase de la dernière page,
la case et le pacte du plan), écrites dans les six langues. Les PDF déjà
envoyés restent ceux d'avant.

## 30 novembre 2026 : l'offre personnelle

Thomas : « Est ce que dans les mails qui visent à faire revenir les gens, on
peut pas leur donner un code promo ? Genre un couple fait le test jusqu'à
100 questions, au paiement ils vont pas jusqu'au bout, 6h plus tard ils
reçoivent un mail 15% de réduction à utiliser dans les 48 prochaines heures
sur le test », puis, sur la proposition qui suit : « Oui attention aucun
bug ».

Pourquoi là : depuis le 27 octobre, sept couples sur dix allés au bout
repartaient de l'écran « rapport prêt » sans ouvrir la page de paiement
(section du 10 novembre), et le 17 novembre 7 % des couples au bout payaient.
Le rappel du lendemain, qui redisait seulement que le rapport attendait,
n'avait été suivi d'aucun paiement en 174 envois (section du 22 novembre).
L'offre ajoute ce que le rappel n'avait pas : une raison de payer maintenant.

### Ce qui part, et à qui

- **Un seul e-mail par évaluation**, six heures après que le rapport est
  prêt (les deux ont fini, ou la personne seule ; `OFFRE_APRES_H`), s'il n'est
  toujours pas payé, et jamais après 72 heures (`OFFRE_JUSQUA_H` : un passage
  manqué ne l'envoie pas des jours plus tard). Il propose 15 % de réduction
  pendant 48 heures (`OFFRE_POURCENT`, `OFFRE_HEURES` de coeur.mjs).
- **À qui l'a accepté**, et à personne d'autre : une case à part sous
  l'adresse, à la fin de ses propres questions (« J'accepte de recevoir par
  e-mail les offres de Quiz Couple sur ce rapport », `fin.offres` ; sur
  l'écran des deux adresses d'un seul téléphone, une case pour chacun,
  `fin.paireOffres`). Jamais cochée d'avance. Elle n'annonce aucune
  réduction : on ne doit pas attendre l'offre pour payer. Une réduction
  envoyée à quelqu'un qui n'a pas encore acheté est de la prospection
  commerciale, qui demande un consentement préalable et à part (article
  L34-5 du code des postes et des communications électroniques) ; la date de
  l'accord est gardée (`a_offres`, `b_offres`) comme preuve. La page ne
  montre pas la case quand rien ne pourrait partir : rapport déjà payé, ou
  point sur ma relation dont une réponse de sécurité donne un signal
  (`offresPossibles` de bilan.js, la même règle que le serveur).
- **Le prix** : 6,72 € au lieu de 7,90 € à deux (3,36 € chacun), 4,17 € au
  lieu de 4,90 € pour le point, 3,38 € et 1,69 € en Amérique latine
  (`prixOffre`). L'e-mail ne dit aucun montant, seulement « −15 % » et les
  48 heures : le prix dépend de la zone du téléphone, que l'e-mail ne
  connaît pas. La page montre le prix exact.
- **Rien de plus** : pas pour le thème astral, pas quand un seul des deux a
  fini (le rapport n'existe pas encore), pas après « ne plus recevoir »
  (`rappels_off`), qui retire aussi l'accord.

### Comment c'est fait

- **L'envoi** : `offrir()` de serveur.mjs, appelée par l'action interne
  `relancer`, que lance `bilan-relance.yml`, que lance la base :
  `bilan_relances_dues()` (`20261130120000_bilan_offre.sql`) compte les
  offres dues, et la tâche pg_cron `bilan-relance` (17 et 47 de chaque
  heure) ne lance le workflow que s'il y en a. L'offre est réservée en base
  avant l'envoi (`reserverOffre` : `offre_le` n'est posé que s'il est vide,
  donc jamais deux fois, même avec deux passages en même temps), part à
  chaque adresse qui y a droit (une adresse commune aux deux ne reçoit qu'un
  e-mail), et se ferme sans envoi (`offre_fin` = `offre_le`) quand Resend
  refuse les adresses ; un refus passager rend la réservation pour le
  passage suivant. Son plafond à elle (`OFFRES_PAR_JOUR`, 30 e-mails par
  jour), et rien quand la réserve du jour des e-mails de l'évaluation est
  atteinte : le lien d'un rapport payé passe d'abord.
- **L'e-mail** : `messageOffre` de courriel.mjs, dans la carte commune des
  e-mails, six langues, à deux, seul(e) et le point ; le lien personnel
  (un jeton de `jetons_mail`) et le lien d'arrêt.
- **La page** : pendant les 48 heures, `paiementPour` donne `offre`
  (`pourcent`, `fin`, `restant` en secondes, `avant`) et le prix de l'offre ;
  l'écran « prêt » met la pastille « -15 % · il reste 47 h 59 min » sous son
  titre et dans le bloc du prix, barre le prix sans l'offre, écrit l'heure de
  la fin à l'heure du téléphone, et compte les minutes à partir des secondes
  que donne le serveur (`prixAvecOffre`, `pastilleOffre`, `suivreOffre` ;
  textes `paywall.offre.*`). À la fin, la page se redessine au prix habituel.
- **Le paiement** : la page Stripe est créée au prix de l'offre, sans
  réduction ni champ des codes, avec la métadonnée `offre` ; `marquerPaye`
  pose `paiement_offre`, et le déclencheur `bilans_compte_offre` compte la
  vente (`offre_payee`, avec son montant, par formule), une seule fois.

### Le prix barré, et les réductions pour tous

Le prix barré est le prix habituel, 7,90 € (4,90 € pour le point, le prix de
la région en Amérique latine) : c'est le plus bas des trente jours d'avant
(article L112-1-1 du Code de la consommation), LOVE20 (7,92 €) s'étant
arrêté le 10 novembre. Une réduction pour tous changerait ce prix de
référence pendant trente jours. D'où : aucune offre ne part pendant une
réduction pour tous ni pendant les trente jours qui suivent son dernier jour
(`offresEnPause` de coeur.mjs, `OFFRE_PAUSE_APRES_PROMO_J`), et les offres
dues sont alors fermées sans envoi. Après une réduction, on ne vide donc pas
`PROMO_*` avant ces trente jours. Une offre déjà partie quand une réduction
commence reste valable jusqu'à sa fin ; le moins cher des deux prix
s'applique, jamais les deux ensemble.

### Ce que disent les textes

Les CGV (section 2, six langues), la politique de confidentialité
(`privacy.bilanItems`, l'e-mail de l'offre, la case, la preuve de l'accord
et son retrait), le registre des traitements (traitements 1 et 3) et
l'analyse d'impact.

### Le suivi

Panneau « L'offre −15 % » de l'onglet Évaluation (`get_bilan_offres` par
admin-stats : cases cochées, offres et e-mails partis, écrans « prêt » vus
pendant l'offre, ventes et revenu, par formule), l'export de l'admin
(`bilan_offres`) et `bilan-chiffres.yml` (sans montant). À relire trois
semaines après la mise en ligne : combien cochent la case, combien de
couples paient après l'offre, et si les ventes sans offre baissent (des gens
qui attendraient la réduction).

**L'arrêter** : `OFFRES_ACTIVES` à faux dans serveur.mjs, et, dans une
nouvelle migration, un `bilan_relances_dues()` qui ne compte plus les
offres.

Vérification : `node --test supabase/functions/_shared/bilan/test/*.test.mjs`
(dont `offre.test.mjs`), `scratchpad/pglite/sql-offre.mjs <dépôt>` de la
session (la migration sur un Postgres en mémoire, rejouée deux fois) et
`scratchpad/offre/essai.mjs <dépôt> <port> <duo|sans|latam|point|secu|expire|paire> <lang> <L> <H> <clair|sombre> [captures]`
(le site construit et la fonction en mémoire, avec une horloge qu'on avance :
la case, l'e-mail six heures après, l'écran de l'offre, le paiement à son
prix, la fin au bout de 48 heures sur la page).

## 4 décembre 2026 : l'offre au retour, à 25 %

Thomas, le 4 décembre 2026, après deux jours sans vente : « pas de ventes
depuis 48h, tu as modifié un truc ? », puis, sur la proposition de retirer la
case des offres : « si tu penses que c'est le mieux qu'il y a a faire vasy
mais du coup pour l'envoi de la réduction faut trouver un autre moyen et
d'ailleurs passe à -25% ».

Ce qu'on savait ce jour-là : le paiement marchait (la sonde de
bilan-sante.yml jusqu'à Stripe, et aucun paiement refusé chez Stripe) ; un
trou du même ordre, 57 heures sans vente, avait déjà eu lieu du 22 au
25 novembre ; les e-mails de l'offre n'avaient amené ni visite de la page ni
vente. Et depuis le 30 novembre, la fin des questions montrait une case
« J'accepte de recevoir par e-mail les offres de Quiz Couple sur ce
rapport » juste avant l'écran « rapport prêt » : une case qui parle d'offres,
au moment de payer, peut faire attendre une réduction plutôt que payer. Rien
ne le prouve, mais elle n'apportait rien de mesurable.

### Ce qui change

- **Plus de case.** La fin de ses propres questions et l'écran des deux
  adresses d'un seul téléphone ne parlent plus d'offre. La page n'envoie plus
  `offres` avec l'adresse, si bien que le serveur garde un accord déjà donné.
- **L'offre s'ouvre sur la page, au retour.** Quand quelqu'un revient sur
  l'écran du rapport (action `resultat`) au moins six heures après que le
  rapport est prêt, s'il n'est pas payé, `ouvrirOffre` (serveur.mjs) ouvre
  l'offre pour 48 heures, une seule fois par évaluation, pour les deux. Elle
  est réservée en base comme l'e-mail la réservait (`reserverOffre`,
  `offre_le` posé seulement s'il est vide) : deux téléphones qui reviennent en
  même temps n'en ouvrent qu'une. Pas de borne haute : un couple qui revient
  dix jours plus tard la reçoit aussi. Elle ne s'ouvre jamais pour un point
  dont une réponse de sécurité donne un signal, ou que la personne a préféré
  taire (`pointSansSignal`), ni pendant une réduction pour tous et les
  trente jours qui suivent. « Ne plus recevoir » ne la retient pas : ce
  n'est pas un e-mail.
- **25 %**, arrondi au centime inférieur pour ne jamais faire moins que la
  réduction annoncée : 5,92 € au lieu de 7,90 € à deux (2,96 € chacun),
  3,67 € au lieu de 4,90 € pour le point, 2,98 € (1,49 € chacun) et 1,49 € en
  Amérique latine. La page de paiement est créée à ce montant, sans coupon.
- **Sur l'écran « prêt »**, sous le titre : « Vous revenez sur votre rapport :
  voici une offre rien que pour vous. » (`paywall.offre.retour`, six
  langues), puis la pastille « -25 % · il reste 47 h 59 min », le prix
  habituel barré, le prix de l'offre et l'heure de sa fin. Un onglet resté
  ouvert sur cet écran, où l'on revient une demi-heure plus tard ou plus,
  redemande l'écran au serveur et ne se redessine que si l'offre s'est
  ouverte ou que l'autre a payé entre-temps (`surveillerRetour` de bilan.js).
- **Les accords déjà donnés** (du 30 novembre au 4 décembre) reçoivent
  encore l'e-mail, à 25 % désormais, six heures après le rapport prêt : c'est
  la même offre, ouverte par l'e-mail au lieu du retour.
  `bilan_relances_dues()` ne compte que les offres dues à une case cochée, et
  retombe à zéro d'elle-même en quelques jours.

### Le droit

- **Pas de prospection** : rien n'est envoyé, la page montre un prix à
  quelqu'un qui revient sur son rapport. Pas de consentement à demander.
- **Un prix personnalisé** : la page le propose automatiquement, selon le
  temps passé depuis que le rapport est prêt sans être payé. Les CGV
  (section 2) le disent, avec la règle, dans les six langues, et la page dit
  « une offre rien que pour vous ».
- **Le prix de référence** (L112-1-1) ne change pas : une réduction proposée
  à une personne, et pas annoncée à tous, n'en fait pas le prix le plus bas
  des trente jours. La pause pendant une réduction pour tous et les trente
  jours qui suivent reste, pour que le prix barré de l'offre soit toujours
  le prix habituel.
- La confidentialité (`privacy.bilanItems`), le registre et l'analyse
  d'impact disent l'offre au retour et ce qu'on garde des accords d'avant.

### La mesure

- `offre_ouverte` (clé : duo, solo, point) : les offres ouvertes au retour,
  dans `get_bilan_offres` (migration `20261130120000_bilan_offre.sql`, reprise
  sur place), le panneau « L'offre −25 % » de l'onglet Évaluation (au retour,
  par e-mail) et `bilan-chiffres.yml`.
- `offre_perso_vue` : l'écran « prêt » vu pendant l'offre, une fois par
  visite ; `offre_payee` : les ventes au prix de l'offre, comptées par la base
  avec leur montant.
- À lire dans une semaine, puis dans trois : combien d'offres s'ouvrent (donc
  combien de gens reviennent), combien sont payées, et si les ventes au prix
  habituel dans les six premières heures tiennent.

## 7 décembre 2026 : l'offre au retour, une heure après le rapport prêt

Thomas, le 7 décembre 2026 : « Oui vas-y, passe l'offre à une heure ».

Ce qu'on savait ce jour-là : du 4 décembre au soir au 7 décembre au matin,
`bilan-chiffres.yml` ne comptait aucune `offre_ouverte`. Personne n'était
revenu sur l'écran du rapport six heures ou plus après qu'il était prêt sans
l'avoir payé, alors que l'écran « prêt » avait été vu 26 fois le 5 décembre
et 35 fois le 6 (à deux). Ceux qui voient l'écran le voient en finissant
leurs questions ; ceux qui reviennent le font plus tôt que six heures, ou pas
du tout.

### Ce qui change

- `OFFRE_APRES_H` passe de 6 à 1 (coeur.mjs) : l'offre s'ouvre au premier
  retour sur l'écran du rapport une heure au moins après qu'il est prêt, s'il
  n'est pas payé, avec les mêmes exceptions (le point avec un signal de
  sécurité, une réduction pour tous et les trente jours qui suivent).
- L'e-mail des accords donnés du 30 novembre au 4 décembre garde six heures
  (`OFFRE_MAIL_APRES_H`), la règle que la base suit pour lancer
  `bilan-relance.yml` (`bilan_relances_dues()`) : rien à changer dans la
  base. Une personne qui revient sur la page entre une et six heures ouvre
  l'offre là ; l'e-mail ne part plus pour elle (`offre_le` déjà posé), et
  c'est la même offre (test « l'offre au retour à une heure, avant l'e-mail
  des anciens accords »).
- Un onglet resté ouvert sur l'écran « prêt » redemande l'écran au plus une
  fois par demi-heure (`RETOUR_ONGLET_MS` de bilan.js) : avec une heure, il
  voit l'offre au premier retour sur l'onglet qui suit l'heure, à une
  demi-heure près.
- Les CGV (section 2, six langues, mise à jour du 7 décembre 2026) disent
  « au moins une heure » ; le registre et l'aide de l'admin aussi.

### Ce que ça coûte, et la mesure

Un couple qui aurait payé au prix habituel entre une et six heures paie
désormais le prix de l'offre : passé une heure, presque tout le monde voit
l'offre en revenant, et les ventes au prix habituel sont celles de la
première heure. À lire le 14 décembre : les offres ouvertes par jour
(`bilan-chiffres.yml`), les ventes au prix de l'offre (`offre_payee`) et au
prix habituel, et le revenu de la semaine contre celui de la semaine d'avant
(dans l'admin : les journaux, publics, ne disent aucun montant).

### Le bilan du 14 décembre

Lu dans `bilan_compteurs` et dans `bilans` par le connecteur de Supabase, en
comptes seulement et sans la sonde. Les montants se lisent dans l'admin.

- **L'offre s'ouvre, personne ne l'a payée.** Du 7 au 13 décembre, 8 offres
  se sont ouvertes au retour sur l'écran du rapport, toutes à deux (et une de
  plus le 14), alors qu'aucune ne s'était ouverte du 4 au 7 décembre avec
  six heures. Aucune vente au prix de l'offre (`offre_payee` à 0). Pour les
  5 rapports prêts dans la semaine où l'offre s'est ouverte, personne n'a
  ouvert la page de paiement.
- **Les ventes au prix habituel n'ont pas disparu.** 5 ventes du 7 au
  13 décembre, contre 10 du 30 novembre au 6 décembre. Sur quatre semaines,
  sans autre changement de l'offre : 11, 5, 10 puis 5. La semaine de l'offre
  à une heure vaut celle du 23 au 29 novembre, d'avant toute offre. Moins de
  couples sont allés au bout (97 secondes séries finies, 116 la semaine
  d'avant), et la part de ceux qui paient ne bouge pas : 4 couples sur 80
  dont le rapport est devenu prêt du 7 au 13 décembre (5 %), 7 sur 124 du
  30 novembre au 7 décembre (5,6 %), 11 sur 178 du 16 au 29 novembre (6,2 %).
- **Le moment où l'on paie.** Sur les 18 ventes à deux du 16 novembre au
  7 décembre, 15 se sont faites dans l'heure qui a suivi le rapport prêt, 2
  entre une et six heures, une avant que l'autre ait fini, aucune après six
  heures. L'offre à une heure ne peut donc prendre qu'une vente sur dix
  environ au prix habituel, celle qui se décide entre une et six heures. Il
  n'y en a eu aucune dans sa première semaine.
- **La suite.** L'offre reste à une heure : elle n'a fait perdre aucune vente
  au prix habituel, et aucune vente n'est partie avec la réduction. Elle n'a
  pas non plus ramené d'acheteur. Huit offres ne suffisent pas pour trancher,
  et les semaines de Noël ne ressemblent pas aux autres : on la relit avec
  trois semaines de chiffres.

### Le bilan du 21 décembre

Lu dans `bilan_compteurs` par le connecteur de Supabase, en comptes
seulement et sans la sonde, du 7 au 20 décembre (deux semaines d'offre à une
heure).

- **15 offres ouvertes, aucune payée.** 8 du 7 au 13 décembre, 7 du 14 au
  20, toutes à deux, et une de plus le 21 au matin. `offre_payee` reste à 0
  depuis le 30 novembre, e-mails des anciens accords compris. Les écrans
  « prêt » vus pendant l'offre (`offre_perso_vue`) : 15.
- **L'offre ne fait pas attendre.** Elle n'est annoncée nulle part avant de
  s'ouvrir : un couple ne peut pas savoir qu'elle viendra s'il revient plus
  tard. Les ventes qui baissent ne viennent donc pas d'elle.
- **Les ventes, semaine par semaine** (toutes formules) : 11, 5, 10, 5 puis
  2 du 14 au 20 décembre, les deux à deux. La semaine du 14, les couples
  allés au bout sont aussi nombreux (95 secondes séries finies, 97 la
  semaine d'avant), mais 11 pages de paiement seulement ont été ouvertes,
  dont 8 au prix de l'Amérique latine : 3 en Europe ou ailleurs, 7 la
  semaine d'avant. Le reste de l'entonnoir recule moins (2 393 visites de la
  page, -7 % ; 671 évaluations à deux créées, -14 %), la semaine où la mise à
  jour de Google de décembre a retiré environ 15 % des visites du site.
- **La suite proposée à Thomas :** arrêter l'offre au retour
  (`OFFRE_AU_RETOUR` à faux), qui n'a amené aucune vente en trois semaines,
  la garder dans le code pour un autre essai, et regarder les pages de
  paiement ouvertes hors Amérique latine dans les semaines qui suivent Noël.

### Arrêtée le 21 décembre 2026

Thomas, le 21 décembre 2026 : « Arrêter l'offre ». Fait le jour même :
`OFFRE_AU_RETOUR` et `OFFRES_ACTIVES` à faux dans serveur.mjs (plus aucune
offre ne s'ouvre au retour, et l'e-mail des accords donnés du 30 novembre au
4 décembre ne part plus), `bilan_relances_dues()` qui rend 0
(`20261221100000_bilan_sans_offre.sql`, en dernier dans bilan-base.yml : pg_cron
ne lance plus `bilan-relance.yml`). Une offre déjà ouverte garde son prix
jusqu'à sa fin, comme la page l'avait promis (test « l'offre arrêtée le
21 décembre 2026 »). Les CGV (section 2, sept langues, mise à jour du
21 décembre 2026) et `privacy.bilanItems` en parlent au passé. Le mécanisme
reste dans le code, avec ses tests, qui l'allument (`monter` d'offre.test.mjs) :
pour la remettre, les deux valeurs, le corps de `bilan_relances_dues()` dans une
nouvelle migration, les CGV et la politique de confidentialité.

## 24 décembre 2026 : le bilan célibataire

Thomas, le 23 décembre 2026 : « ce bilan célibataire, il a jamais été créé.
Est-ce qu'il faut qu'on le fasse ? Est-ce qu'on a eu des retours ? [...] si on a
mis en place un système qui permettrait d'intéresser les gens, bah, vas-y,
développe la page et puis la configuration Stripe et tout ce qui va avec [...]
Mais par contre, faut que ça soit vraiment utile, et que ça soit bien réalisé,
du bon contenu ».

### Ce que le sondage a dit

Du 25 octobre au 23 décembre 2026, le départ seul(e) de l'évaluation (section du
25 octobre) puis, depuis le 4 novembre, une carte à l'écran de résultat des tests
célibataires demandaient ce qui intéresserait dans une évaluation pour
célibataires. Lu en comptes seulement (les idées en texte libre n'ont pas été
ouvertes) :

- **1 516 réponses**, 133 adresses laissées pour être prévenu ; la carte a été vue
  16 582 fois et touchée 4 807 fois (29 %), environ 370 vues par jour.
- **Les sujets** : quel genre de personne me correspond 1 008, où j'en suis 832,
  ce qui me bloque 696, reprendre confiance 672, ce que je veux 665, mieux
  rencontrer 604, les histoires qui se répètent 362, tourner la page 313.
- **La situation** : jamais en couple 738, rupture de moins d'un an 255, histoires
  qui se répètent 241, autre 135. La moitié n'a jamais eu d'histoire : aucune
  question ni aucun texte ne suppose le contraire.

### Le produit

Une page de vente et une application à part (`/bilan-celibataire/`, une adresse
par langue, route `bilanCelib`), en tête des tests célibataires du menu.

- **Quarante questions** en sept parties (`CELIB_PARTIES` de coeur.mjs) : le
  départ, ce qu'on veut, le caractère, la façon d'aimer, ce qui freine, la
  confiance en soi, les rencontres. Trois questions acceptent plusieurs réponses
  (type `plusieurs`, un masque de bits). Une dizaine de minutes, pauses et reprise
  comme l'évaluation, le prénom et le genre facultatif au départ, l'adresse à la
  fin.
- **Gratuit** : le nom du profil et trois jauges (la place pour quelqu'un, la
  confiance en soi, les occasions de rencontrer), et le nombre de freins sans
  leur nom (`apercuCelib`). On donne quelque chose de vrai avant de demander de
  payer.
- **Payant, 4,90 €** (1,99 € en Amérique latine, `PRIX_CELIB_CENTIMES`,
  `PRIX_CELIB_REGIONS`), sans réduction ni offre : le rapport, 13 à 16 pages A4,
  sur la page et en PDF (`rapport-celib.mjs`). Dans l'ordre de ce que la personne
  veut savoir en premier (`ORDRES_CELIB`) : l'essentiel, la personne qui lui
  correspond (six traits tirés de son caractère, ce dont elle a besoin avec la
  question à poser, ce qui doit l'arrêter), sa façon d'aimer, ce qu'elle veut et ce
  qui ne colle pas avec, ses freins du plus lourd au plus léger, ce qui se répète,
  la confiance, où rencontrer et quoi écrire, un plan de quatre semaines.
- **Les huit profils** (`analyserCelib`, la première règle qui tient) : un cœur
  encore ailleurs, bien comme ça, prudent, discret, entier, exigeant, prêt sans
  occasions, prêt à aimer. Un frein compte à partir de la troisième réponse ;
  `POIDS_FREINS` range ce qui empêche une histoire de commencer avant ce qui la
  ralentit.
- **Ce que le rapport ne dit pas** : quand on rencontrera quelqu'un, ni qui. Il
  cite l'étude de 2017 qui a montré qu'on ne peut pas le prédire. Aucune
  affirmation sans source, aucun témoignage.

### Dans le code

- Même table `bilans` (`formule = 'celib'`, mode solo), mêmes fonctions, même
  paiement, même fabrique de PDF que le point : `SERIES.celib` porte ce que la
  page et le serveur partagent (`serieDe`). `bilan_compte()` ne compte un bilan
  célibataire que sous ses propres événements (`cree_celib`, `fini_celib`,
  `paye_celib`...), jamais sous ceux de l'évaluation, si bien que l'onglet
  Évaluation ne bouge pas.
- Page : `bilan-celibataire.ejs`, `bilanCelib.css`, `js/bilan.js` (le même script
  que l'évaluation, `data-bilan-produit="celib"`), textes
  `{lang}/bilan-celibataire.json` (page et application) et `{lang}/bilan-celib.json`
  (questions et rapport). Un lien ouvert sur la page de l'autre produit est
  renvoyé vers la sienne (`suiteEtat`).
- La carte : `celib-carte.ejs`, recopiée sous le résultat des tests célibataires
  par `js/celib-carte.js` (sauf sous un verdict de `CELIB_SANS_CARTE`), en bas de
  ces pages et des articles de `ARTICLES_CELIB`, et sur l'accueil. À la question
  « Où en êtes-vous ? » de l'évaluation, « célibataire » mène à la page.
- Admin : onglet Bilan célibataire (`get_bilan_celibataire`, migration
  `20261224120000_bilan_celibataire.sql`), une ligne dans les Revenus globaux,
  « Le bilan célibataire » dans l'aperçu Stripe. `bilan-sante.yml` joue aussi une
  vente du bilan célibataire jusqu'à la page Stripe.
- L'annonce aux adresses du sondage : `bilan-celib-sortie.yml` (à la main,
  en essai par défaut), action `prevenir_celib`, un seul e-mail par
  adresse, cinquante par jour au plus, et plus aucun dès que soixante-dix e-mails
  sont partis dans la journée ; `notifie_le` posé, l'adresse est effacée trente
  jours après. Les 133 personnes ont été prévenues du 24 au 26 décembre 2026, sans
  échec ; l'envoi quotidien est retiré du workflow ce jour-là.

### À regarder

Visites de la page, part qui commence, part qui finit, part de ceux qui finissent
et paient, par entrée (onglet Bilan célibataire). Repère : le point sur ma
relation, au même prix.

## 28 décembre 2026 : le point sur ma relation, sept ventes en novembre, aucune en décembre

Thomas : « En novembre, le bilan de couple seul a fait 7 ventes en quelques
jours. Et depuis, plus rien. Qu'est-ce qui s'est passé ? » Relevé du 13 au
30 novembre puis du 1er au 28 décembre 2026, sans la sonde :

- écrans « rapport prêt » vus : 141, puis 185 ; bouton de paiement à l'écran :
  128, puis 174 (le haut du parcours n'a pas bougé, 145 à 200 points
  commencés et 40 à 56 finis par semaine) ;
- case cochée : 12, puis 9 ; page Stripe ouverte : 9, puis 3 ; payé : 7, puis 0.

Rien n'est en panne : aucune erreur de la fonction dans les journaux relus, les
trois visiteurs de décembre sont repartis de Stripe sans essayer de carte
(compta-paiements.yml), et le parcours rejoué sur le site publié va jusqu'à
Stripe et au rapport. L'offre personnelle ne s'est jamais ouverte pour un
point. L'évaluation à deux a fléchi en même temps (18 ventes pour 424 écrans,
puis 16 pour 660). Quatre des sept acheteurs avaient une carte américaine.
Sept ventes tiennent à neuf pages Stripe ouvertes : trop peu pour désigner une
cause ; à relire le 15 janvier 2027.

Au passage : l'alerte de sécurité de l'écran « prêt » affichait son accord
brut (« {solo|sola|solo/a} ») en espagnol et en italien depuis le 4 novembre ;
elle passe par `C.accorder` avec le genre de la personne.

## 28 décembre 2026 : plus aucun produit à 1,99 €

Thomas, devant une vente du thème astral à 1,99 € : « C'est bcp trop peu je
paye 50 centimes de frais Stripe pour ça, c'est des micro dépenses [...] monte
le prix ».

- **Ce qu'était 1,99 €** : le prix de l'Amérique latine des trois produits à
  4,90 € (le point sur ma relation, le bilan célibataire, le thème astral).
- **Ce qu'il avait donné** : deux ventes, toutes les deux du thème astral. Le
  point, vu 97 fois à ce prix sur l'écran « prêt », n'en a fait aucune. Au même
  endroit, l'évaluation à deux à 3,98 € en a fait douze pour 632 offres vues :
  un prix plus bas n'a pas fait vendre plus.
- **Le nouveau prix : 3,90 €** pour les trois (`PRIX_POINT_REGIONS`,
  `PRIX_CELIB_REGIONS`, `PRIX_REGIONS` de `_shared/astro/serveur.mjs` et
  `prixRegions` de theme-astral.ejs, qu'un test compare). L'évaluation à deux
  reste à 3,98 € là-bas (1,99 € chacun), et rien ne change ailleurs.
- L'affichage du thème astral est parti en ligne avant le montant demandé par
  la fonction, pour que personne ne paie plus que le prix lu.
- **À regarder** : les ventes au prix latino-américain dans les onglets Thème
  astral et Évaluation, au bilan du 15 janvier 2027.
