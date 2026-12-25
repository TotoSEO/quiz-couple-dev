# La refonte de la jouabilité (24 décembre 2026)

Thomas : « Je veux lancer la plus grosse mise à jour du site en terme de
jouabilité [...] chaque page de test / quiz et jeux [...] maximiser le taux de
complétion et encourager à visiter le plus de pages possibles », puis « mesure
dans les 2 prochaines semaines les améliorations ». Il a refusé la mesure
question par question (« Non ») : on n'en ajoute pas.

## Le point de départ (26 novembre au 23 décembre 2026)

`trafic_jour_entonnoir` : visites de la page, commencés, finis. **Le chiffre à
comparer est « finis ÷ visites »**, pas « finis ÷ commencés » : jusqu'à cette
refonte, un « commencé » partait au premier `pointerdown` dans le moteur, donc
aussi au doigt posé dessus pour faire défiler la page (sur le test de couple,
ceux qui « touchent » dans les trois premières secondes finissent à 27 %, les
autres à 45-50 %). Depuis, il part au premier clic ou à la première frappe.

| Groupe | Visites | Finis ÷ visites |
|---|---|---|
| Tests | 135 459 | 40 % |
| Outils | 58 639 | 80 % |
| Jeux à fin | 36 307 | 26 % |
| Quiz | 23 111 | 29 % |

| Page | Visites | Finis ÷ visites | Durée médiane |
|---|---|---|---|
| Test de couple | 43 298 | 28 % | 8,1 min |
| Compatibilité | 13 102 | 34 % | 7,4 |
| Pureté | 10 918 | 34 % | 6,0 |
| Crush | 10 159 | 49 % | 5,9 |
| Quiz coquin | 8 868 | 13 % | 15,8 |
| Qui connaît le mieux | 7 291 | 28 % | 10,0 |
| Suis-je amoureux | 6 953 | 59 % | 4,6 |
| Compatibilité sexuelle | 6 662 | 48 % | 8,8 |
| Tu préfères | 5 858 | 25 % | 10,5 |
| Jalousie | 5 697 | 55 % | 4,6 |
| C'est un 10 mais | 4 901 | 26 % | 7,9 |
| Qui de nous deux | 3 940 | 53 % | 4,1 |
| Quiz marrant | 3 524 | 18 % | 9,7 |
| Questions rapides | 3 217 | 15 % | 7,2 |

## Pourquoi on abandonnait

1. **Le test commençait sous le premier écran.** Sur un téléphone de 390 x 844,
   le moteur était entre 735 et 1 570 px du haut (1 038 pour le test de
   couple), le bouton entre 1 050 et 2 010 px : un titre, un long texte et une
   photo d'abord. Les outils, remontés sous leur titre le 18 novembre, sont
   ceux qu'on finit.
2. **Deux écrans avant la première question** sur les pages à plusieurs modes
   (choisir le mode, puis un second « Commencer »).
3. **Une durée fausse** : « 5 min » partout, quand la médiane va de 2,4 à 16
   minutes. Une enquête plus longue qu'annoncé fait partir les gens
   (Survey Insights, « Do shorter stated survey length... »).
4. **Quarante écrans pour vingt questions** quand on répond à deux.
5. **Rien ne se passe pendant le test** : même écran vingt fois, aucun retour,
   aucun résultat avant la fin.
6. **La carte bougeait à chaque question** : elle se recentrait dans l'écran
   selon sa hauteur.

## Ce que disent les recherches

- Le gros des départs se fait dans les quinze premières questions
  (SurveyMonkey, 100 000 enquêtes) ; 89 % de finition à 10 questions contre
  79 % à 40.
- Une barre de progression qui avance vite au début réduit les abandons, une
  barre lente au début les augmente (Villar, Callegaro et Yang, 32
  expériences) ; une barre régulière ne change rien.
- Couper en étapes fait commencer plus de monde (panel LISS).
- Sur téléphone, le plus court est le moins abandonné (Couper et Mavletova).

## Les règles de la refonte

- Le titre, puis le test. Le texte et la photo viennent après.
- Un seul écran de départ, un seul geste pour arriver à la première question.
- La vraie durée, lue dans les médianes.
- À deux, une seule fois chaque question : chacun pose sa réponse sur le même
  écran, joueur 1 à gauche, joueur 2 à droite.
- Dix questions, un premier résultat, puis on continue si on veut plus précis,
  et deux autres tests à portée de doigt.
- « On ne sait pas » partout, et cette réponse ne compte ni pour ni contre.
- Pas de premier résultat rassurant sur un test qui pose des questions de
  sécurité tant qu'elles n'ont pas été posées.

## Ce qui a changé, moteur par moteur

Tous les moteurs passent par les mêmes écrans, écrits une fois dans le socle
de `static-site/js/quiz-engine-core.js` : `ecranDepart` et `ecranModes`,
`ecranQuestion`, `ecranEtape`. Un nouveau moteur s'en sert, il n'en écrit pas
d'autres.

| Page | Avant | Depuis |
|---|---|---|
| Tests à deux (couple, compatibilité, points communs, couple sain, parentalité, emménager, sexuelle, âme sœur, charge mentale, qui aime le plus, quiz fun) | Chaque question deux fois, l'un puis l'autre : 40 écrans | Une fois, chacun sa colonne de bulles : 20 écrans. Retoucher sa bulle retire sa réponse, et « On ne sait pas » est une ligne de plus |
| Quiz coquin | Trois écrans et deux passages de téléphone par question, 15,8 min | Une question, un écran : on devine, on répond, les deux bulles se dévoilent |
| Qui connaît le mieux | Valider à la main, écran entre chaque tour | Le score monte à côté des prénoms ; une version seul(e) qui rend la liste des questions à poser à l'autre |
| Tu préfères | Moteur à part, 15 ou 30 dilemmes choisis au départ | `PreferesGame` : à deux, ou seul(e) avec un défi à envoyer |
| Quiz marrant, quiz gênant, premier rendez-vous | « Question suivante » vingt fois | On note chaque question d'un geste ; le résultat donne le taux de fou rire et les meilleures |
| C'est un 10 mais | Deux tours et une grille de onze notes | Deux curseurs sur la même carte |
| Quiz ado | Moteur à part (`quiz-ado-multiplayer.js`, supprimé) | `DuoMatchQuiz`, comme les autres |
| Vrai ou faux | Écran de réponse séparé | La réponse et l'explication sur la même carte, et la série de bonnes réponses |
| Jalousie | Deux onglets, deux moteurs | Un seul moteur, deux touches au départ |
| Pureté | Des réglages, puis « Commencer » | Seul(e) ou à deux, une touche, et la première question |

**Dix questions, puis un premier résultat** (`premierResultat`) : le vrai écran
de résultat, calculé sur les réponses données, avec une bande en tête
(« Premier résultat, après 10 questions », « Continuer ») et le même bouton en
grand sous le verdict. À la moitié d'un test de dix-huit à vingt-quatre
questions, toutes les douze au-delà (`etapesDe`) ; la barre de progression est
celle de la manche, elle avance donc deux fois plus vite. Les questions qui
pèsent le plus passent d'abord (`lourdesDAbord`), pour que ce résultat veuille
dire quelque chose. Un test qui garde ses questions de sécurité pour la fin
n'en a pas (`sansEtape`).

**Moins de texte au lancement** (Thomas, le même soir : « y'a beaucoup de
texte au lancement ! genre beaucoup, beaucoup trop ») : une phrase
(`promesses.<route>` de common.json, sept langues), deux ou trois pastilles
(nombre de questions, vraie durée), les prénoms s'il en faut, le bouton. Un
mode tient en deux mots et une ligne. Une explication ne va jamais sur l'écran
de départ : la première question montre comment on joue.

## Les questions et leurs poids (24 et 25 décembre 2026)

Chaque test a été relu question par question : la question se comprend-elle,
une réponse manque-t-elle, le poids suit-il l'importance ?

- **Compatibilité** : les vingt questions valaient la même chose. Elles pèsent
  de 1 à 5 (`COMPAT_BAREME.compatibilite`) : vouloir des enfants compte cinq
  fois plus que la façon de fêter un anniversaire. Deux réponses voisines
  valent une part du point (matrices de proximité), et le résultat montre
  quatre thèmes (vos projets, vos valeurs, votre lien, votre quotidien), le
  plus solide, le plus fragile avec le test qui va avec, et les désaccords qui
  pèsent le plus. Six verdicts, `PALIERS_COMPAT`, calés sur des réponses au
  hasard (49 %) et sur des couples proches (80 % et plus).
- **Compatibilité sexuelle, parentalité, emménager** : une table `poids` par
  question dans le chargeur.
- **Mariage** : garder un compte à soi, partager les dépenses en deux ou être
  d'accord pour ne pas avoir d'enfant perdait des points. Ces réponses valent
  maintenant le maximum (option `v` d'une fiche de `SOLO_BAREME` : la valeur de
  chaque réponse, dans l'ordre du fichier, quand elles ne vont pas de la
  meilleure à la pire).
- **Divorce** : « on a tout essayé, sans résultat » pèse plus que « on n'a rien
  essayé » ; avoir des enfants, se faire suivre ou non ne sont plus notés, les
  trois questions sont parties.
- **Confiance** : le droit à un jardin secret vaut autant que le téléphone
  partagé, et trois questions de détail passent au poids le plus bas.
- **Jalousie** : voir le téléphone allumé sans chercher ne rend plus jaloux.
- **Quiz amoureux** : les douze premières questions n'étaient pas les mêmes en
  anglais, en espagnol, en allemand et en italien (une banque plus ancienne,
  qui se notait au lieu de se comparer). Les sept langues ont les mêmes.
- **Âme sœur** : une histoire trop récente pour avoir traversé une épreuve
  n'est plus pénalisée (`n` dans la fiche).
- **Nouvelle relation** : la moitié des célibataires n'ont jamais été en
  couple, et neuf questions parlaient d'un ex. « Je n'ai pas d'ex » passe la
  question (`pretRelation.nsp`).
- Les réponses au masculin seulement (« je suis content de le voir », « seul,
  c'est là que je me sens le mieux ») sont réécrites en français, en espagnol
  et en italien.

## La première nuit, et la correction du 25 décembre 2026

La refonte est en ligne depuis le 25 décembre à 2 h 10 (heure de Paris). Entre
2 h 10 et 11 h 10, comparé aux mêmes heures du 18 au 24 décembre :

| | Avant | Première nuit |
|---|---|---|
| Visites qui voient un écran de résultat | 34 à 37 % | 27 % |
| Suis-je amoureux, finis ÷ commencés | 70 % | 41 % (9 sur 22) |
| Crush | 57 % | 38 % (10 sur 26) |
| Jalousie | 60 % | 39 % (13 sur 33) |
| Tu préfères | 29 % | 9 % (4 sur 44) |
| Test de couple | 37 % | 34 % (39 sur 115) |
| Compatibilité sexuelle | 59 % | 59 % (22 sur 37) |
| Test de couple, une autre page ouverte ensuite | 37 % | 49 % |
| Outils (calculatrice, date de naissance), non touchés | 93 à 96 % | 97 à 99 % |

La cause : le premier résultat était un écran à part (`ecranEtape`), avec le
score, le verdict, « Continuer », « Voir mon résultat » et deux autres tests. On
y lisait son score et on s'en allait, sans voir les conseils, la suite, les avis
ni l'évaluation. Les tests à deux et ceux sans étape ne perdaient presque rien.

Depuis le 25 décembre en début d'après-midi, le premier résultat **est**
l'écran de résultat, en entier. `photoDe` garde l'état du moteur avant
`arrete(n)`, et « Continuer » le remet : la partie reprend à la question
suivante, l'adresse perd son `?resultat`. `poserLaReprise` ajoute la bande et le
bouton au moment où `dispositionResultat` assemble l'écran.

**Ce que ça change dans les chiffres** : un « fini » est désormais quelqu'un qui
a atteint un résultat, dix questions au moins, et non plus toutes les questions.
Une partie poursuivie jusqu'au bout compte un seul « fini » mais deux vues de
résultat. Pour juger la refonte, on compare donc la part des visites qui voient
un résultat, la part de celles qui ouvrent une autre page après avoir commencé
un test, et les pages chargées par visite (sans les écrans de résultat).

## Vérifier

Les outils sont dans `scratchpad/jeu/` de la session : `partie.mjs` joue une
partie entière et dit le score, le verdict, les textes vides et ce qui déborde ;
`lot.sh <langue> <L> <H> <thème>` joue toutes les pages à questions ;
`deb.mjs` photographie les écrans de départ, `res.mjs` un résultat entier.
`scratchpad/etape/verif.mjs <L> <H> <thème> <langue> [routes]` joue chaque test
deux fois avec les mêmes réponses, avec le premier résultat puis « Continuer »,
et sans s'arrêter : le résultat final doit être le même, mot pour mot.
