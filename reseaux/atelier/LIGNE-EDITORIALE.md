# Ligne éditoriale du compte Instagram anglais

> **Arrêté le 21 décembre 2026.** Le compte Instagram anglais ne publie plus que les reels émotionnels de `reseaux/emotion/`
> (voir son `LISEZMOI.md`). Ce document décrit les formats d'avant, gardés pour mémoire ; plus rien n'en part.

Ce document dit de quoi parle le compte, pour qui, et ce que chaque type de
post doit faire. Il reprend les choix de Thomas (octobre 2026) ; la routine
« atelier » le relit avant d'écrire.

## Le compte

- **En anglais pour être compris partout**, pas pour viser les États-Unis : un
  Espagnol, un Français ou un Allemand doit le comprendre. Anglais simple,
  phrases courtes, pas d'argot local, pas de référence culturelle d'un seul
  pays.
- **Jamais d'actualité.** Tout est intemporel. Les seules fêtes du calendrier
  sont Noël et le Nouvel An (universelles), plus tard la Saint-Valentin.
  Aucune fête américaine (Thanksgiving, Halloween, Fête des pères US...).
- **Toujours des gens en couple.** Deux publics : les 13-17 ans (mignons,
  « cucul la praline », mais jamais infantilisés : pas de langage bébé, pas
  de « little » condescendant, pas de leçon) et les 18-25 ans. Tout ce qui
  sort doit pouvoir être vu par un ado.
- **Que du dessin.** Les deux mascottes, des décors au trait, des fleurs au
  trait. Jamais de photo.
- **Jamais de score affiché.** Dans les jeux, c'est la personne qui compte
  ses réponses et l'écrit en commentaire.

## Les personnages

La mascotte **rose est la fille** (elle porte un petit nœud rose), la
**violette est le garçon**. Les scénarios suivent les gestes qu'on attend
de chacun dans un couple classique : c'est le violet qui offre les fleurs,
qui tend le bouquet ou qui apparaît derrière les vases. Les gestes neutres
(tendre une tasse, partager des frites, faire la vaisselle) vont à l'un ou à
l'autre. C'est le genre de détail qui se voit tout de suite.

**Elles sont dessinées, pas plates.** Un trait d'encre épais et un peu
tremblé, qui vit d'une image à l'autre, des aplats, un reflet et des joues
estompés comme à l'aérographe, un grain de papier sur toute l'image. Les
décors sont au même trait. C'est le style des petits dessins qui marchent
sur Instagram (voir `REFERENCES.md`), pas celui d'une icône vectorielle.

**Elles ont des humeurs, et on les varie.** Mignonne (yeux fermés de
bonheur, petite bouche de chat, grosses joues), triste (sourcils, larmes),
en colère (sourcils froncés, bouche en zigzag, joues rouges), gênée,
fatiguée, suppliante (grands yeux humides), morte de rire, amoureuse,
boudeuse, endormie. Une semaine où elles ne font que sourire est une semaine
ratée : l'expression est le contenu. Poses `mignon`, `triste`, `colere`,
`gene`, `fatigue`, `supplie`, `rire` et gestes `pleure`, `fache`, `mignon`.

**Elles sont sur tous les posts.** Dans les animations et les jeux en
grand ; sur les phrases tendres, les posts et chaque page de carrousel en
petit (le duo serré l'un contre l'autre, posé par le gabarit, la routine n'a
rien à faire). Dans un mini message, le personnage est **en grand**, au
centre, et parle à la personne qui regarde.

**On anime dès qu'on peut.** Un câlin commence par les deux qui arrivent
chacun de son côté de l'écran ; une scène au lit qui change de moment de la
journée passe par un écran noir, la lumière change et les deux reviennent
dans le lit. Une image qui ne bouge pas est un reel qu'on fait défiler.

## La semaine type (heure de Paris)

**Vingt et un reels par semaine depuis le 23 novembre 2026** : les huit du
soir (et du samedi midi) ne bougent pas, et les matins comme les midis, sauf
le samedi midi, passent au nouveau jeu « What would he/she choose? »
(catégorie `choisirait`, voir plus bas), treize reels de plus par semaine.
Thomas, le 23 novembre 2026 : « faire un max de réels en plus de ceux
programmés [...] on spam ça ». Ces treize-là sont écrits d'avance jusqu'au
31 mars 2027 par une fabrique, sans Claude (`choisirait/fabrique.mjs`), et
vivent sur `main` dans `reseaux/atelier/choisirait/posts/`, que la synchro
lit à côté de la branche de l'atelier.

| | Matin | Midi | Après-midi (16 h-18 h) |
|---|---|---|---|
| Lundi | Choisirait | Choisirait | Tu préfères |
| Mardi | Choisirait | Choisirait | Connais-tu |
| Mercredi | Choisirait | Choisirait | Tu préfères |
| Jeudi | Choisirait | Choisirait | Tu préfères |
| Vendredi | Choisirait | Choisirait | Connais-tu |
| Samedi | Choisirait | Tu préfères | Bonhomme bâton |
| Dimanche | Choisirait | Choisirait | Tu préfères |

La story du jour reprend désormais le reel du matin, un « choisirait » :
c'est le format fait pour être envoyé. La migration
`20261123090000_choisirait_matins_midis.sql` porte cette grille dans le
réglage `melange` (la même que `MELANGE_DEFAUT`).

### La grille du 26 octobre au 22 novembre 2026

Huit reels par semaine, et rien d'autre. Thomas,
ce jour-là : il ne reprend sans doute pas l'abonnement Claude, « il faut
préparer une grande quantité de posts [...] publier un peu moins pour
préparer une mise en ligne automatisée sans plus aucune intervention de
Claude pendant plus de 5 mois, à raison de 8 posts par semaine ». Aux vues à
sept jours du 7 au 19 octobre, seuls les reels sont distribués : dilemmes
« Tu préfères » 1 462 vues médianes (52 186 pour « Date night edition »,
1 483 envois), « Connais-tu » 357 (2 694 le 19 octobre, 115 envois),
bonhomme bâton 1 221 ; phrase tendre 192, « He's a 10 but » 170, carrousel
126, BD 64. Le réglage `melange` de Supabase porte cette grille (la même
que `MELANGE_DEFAUT`, lib/calendrier.mjs, et que la migration
`20261026190000`) ; un créneau à `null` est fermé : la synchro y retient
tout post, l'entretien ne le compte ni à remplir ni dans la réserve.

| | Matin | Midi | Après-midi (16 h-18 h) |
|---|---|---|---|
| Lundi | fermé | fermé | Tu préfères |
| Mardi | fermé | fermé | Connais-tu |
| Mercredi | fermé | fermé | Tu préfères |
| Jeudi | fermé | fermé | Tu préfères |
| Vendredi | fermé | fermé | Connais-tu |
| Samedi | fermé | Tu préfères | Bonhomme bâton |
| Dimanche | fermé | fermé | Tu préfères |

Par semaine : 5 « Tu préfères » (une édition de dilemmes par reel), 2
« Connais-tu ton partenaire ? », 1 reel du bonhomme bâton. Chaque jour, une
**story** reprend le premier reel que la grille ouvre (le soir, le samedi
midi). Les formats image (BD, carrousel de questions, « He's a 10 but... »,
phrase tendre) sont retirés de la grille comme les animations des mascottes
l'avaient été le 16 octobre 2026 : la synchro retient un post qui les porte,
`controler.mjs` refuse d'en écrire un. Un fichier retiré de la branche
retire son post du planning (annulé par la synchro, dix fichiers au moins
sur la branche) ; un fichier qui revient le fait revivre.

Les fêtes : la veille et la nuit de Noël, le 31 décembre et la nuit du
Nouvel An, l'histoire de bâton datée prend la place du reel du jour (les
`exception` de `saison.sujets`).

La grille d'avant, pour mémoire : du 16 au 26 octobre 2026, trois posts par
jour (bâton tous les matins, sept « Tu préfères », trois « Connais-tu »,
une BD, un carrousel, un « He's a 10 but... », une phrase tendre).

## Les catégories

Chaque post porte une `categorie`, qui impose son gabarit.

### `pov` : animation avec les mascottes (gabarit `pov`)

**Retirée de la grille le 16 octobre 2026 au soir** (voir « La semaine
type ») : plus aucun POV, mini ni phrase à finir ne part, la synchro les
retient. Ce qui suit reste pour mémoire, et pour le vocabulaire des scènes
dessinées (BD, couvertures de carrousel).

Humour de couple (« POV: he says he's not hungry »), moments
tendres, et mini messages faits comme les petits chats d'Instagram (un
personnage, un geste vers la personne qui regarde, une phrase qui s'écrit
mot à mot : « I saw these flowers... and thought of you »).

Dans une animation, le partenaire est « he » ou « she », selon la mascotte
qui agit (le violet est le garçon, la rose la fille), jamais « they »,
« their » ni « them » : titre, bulles, textes à l'écran et légende (« Tag
your partner », pas « Tag them »). Règle de Thomas du 7 octobre 2026. Les
idées de la banque, écrites avec « they », se transposent au moment
d'écrire le post. Les jeux gardent « their » et « they », forme naturelle
d'un quiz en anglais.

Quatre piliers dans la banque (`pilier` du sujet) : `humour`, `tendre`,
`mini` (un personnage en grand qui parle à la personne qui regarde :
« thinking of u rn », « this is your sign to text them rn ») et
`participatif` (une phrase à finir : « finish the sentence: my partner
always ___ », la réponse se donne en commentaire). Et des mécaniques
reprises des formats qui marchent en 2026 (voir `REFERENCES.md`) :
l'échelle de réaction (le visage monte à chaque palier, le plus fort en
dernier), les routines (« once a day / once a week / once a month », un
plan par palier), le faux échange de messages (des bulles qui alternent,
la chute dans la dernière), le contraste (« us: one is always cold, one is
always hot ») et les retrouvailles (« after 5 minutes apart vs after 5 days
apart »). Chaque mécanique vient avec ses sujets dans la banque.

- **L'accroche est dans la première seconde** : les personnages sont dans
  l'image dès la première image et bougent tout de suite. Jamais d'image
  vide au début.
- Une seule idée, 10 à 15 secondes (jamais moins de 10), 1 à 5 plans. Une
  chute à la fin, dans l'image (réaction, rire, cœurs, câlin), jamais dans
  une phrase qui la commente (voir « La chute, et ce qui sonne machine »).
- **Très simple et minimaliste** : un décor, deux personnages au plus, un
  ou deux objets. Les références de Thomas marchent parce qu'elles sont
  simples.
- **Une situation, pas un dialogue** (Thomas, 7 octobre 2026, après le reel
  « we need to talk » : enfantin, blague pas drôle). Le titre pose la
  situation que tout couple reconnaît, les corps la jouent, l'image fait la
  chute. Au plus une bulle par plan et deux par reel, et la plupart des
  animations n'en ont aucune ; jamais de gag qui ne marche qu'en lisant,
  jamais de jeu de mots, jamais de fausse frayeur. Les comptes qui marchent
  n'ont pas de dialogue : une petite vérité du quotidien, grossie par les
  expressions et le temps qui passe (« 10 PM », « 40 min later »).
- **Des décors qui changent** : quinze dans le studio, dont, depuis le
  7 octobre 2026, la forêt, la rue, le café, la plage, l'intérieur d'une
  voiture et la salle de cinéma, chacun avec son ambiance sonore (oiseaux,
  circulation, brouhaha, vagues, moteur, projecteur). Jamais le même décor
  deux animations de suite ; deux des trois animations de la semaine au
  moins hors de la maison (quatre sur dix jusqu'au 16 octobre 2026).
- Le titre « POV: ... » en haut, ou un message mot à mot, rarement les deux.
- La mention quiz-couple.com est dans l'image ; **la légende ne renvoie
  jamais vers le site.**
- Musique : rien dans la recette, le son tendance est posé à la publication
  (voir « Le son »).

### `coquin` : l'animation coquine de la semaine (gabarit `pov`)

**Retirée de la grille le 16 octobre 2026 au soir**, avec les autres
animations des mascottes ; le vendredi soir est un reel de dilemmes.

Toujours un clin d'œil, jamais rien de montré : la couette qui bouge, une
chaussette ou un oreiller qui s'envole, des cœurs, des joues rouges, un clin
d'œil. Aucun mot sur le corps, aucune nudité, rien qu'un ado ne puisse voir.
Instagram ne recommande pas aux non-abonnés ce qu'il juge suggestif : plus
c'est appuyé, moins c'est vu.

### `statique` : reel statique (gabarit `pov`, un seul plan)

**Retirée de la grille le 16 octobre 2026 au soir**, avec les autres
animations des mascottes ; les midis du jeudi et du dimanche sont des reels
de dilemmes.

Les deux mascottes dans une pose tendre (câlin, banc au coucher du soleil,
sous la couette, dans le canapé), une phrase courte qui s'écrit mot à mot
(« i love u forever <3 »). Un seul plan et une seule
idée, mais qui bouge : pour un câlin, les deux arrivent chacun d'un bord de
l'écran, se rejoignent au milieu et s'enlacent, puis les cœurs montent.
10 à 12 secondes.

### `connais-tu` : Connais-tu ton partenaire ? (gabarit `connais-tu`)

Huit questions simples sur l'autre (« What's your partner's favorite
color? », « Their birthday? »), cinq secondes chacune. La
première question dit « your partner's », les suivantes « their ». Pas de
réponse affichée : la fin dit « How many did you get? Comment your score! ».
Les mascottes ouvrent le reel en grand et bougent dès la première image.
La légende peut renvoyer vers le site (« More quizzes: link in bio »).

**Chaque quiz a une édition, et l'édition est sur la couverture** : c'est
l'étiquette au-dessus de l'accroche (« Food edition », « Hard edition »,
« Impossible edition », « Childhood edition »), vingt-deux signes au plus.
Les comptes de quiz qui marchent vivent de ça : on sait ce qu'on va avoir,
et on cherche les autres éditions. Les éditions « Hard » et « Impossible »
sont faites pour faire rater, et donc commenter.

**« Who's more likely to... ? », le quiz qui se joue à deux en se montrant
du doigt** (sujets marqués `mode: pointe`). Même gabarit, l'accroche « Who's
more likely to...? », la consigne « Point at your partner. No talking! »,
huit situations qui commencent par « ...to » (« ...to fall asleep during a
movie? »), et la fin demande « Who got pointed at the most? Comment it! ».
La vidéo ne donne jamais la réponse : c'est le couple qui rit.

### `tu-preferes` : Tu préfères (gabarit `tu-preferes`)

Le format du compte depuis le 16 octobre 2026 : sept reels par semaine, un
par jour (quatre midis, trois soirs). C'est le seul qui a marché sur les
dix premiers jours : le reel « Date night edition » du 13 octobre 2026 a
fait 30 000 vues quand tout le reste plafonnait au millier. Ce qui a joué,
et qu'on garde : un jeu que tout le monde connaît déjà (would you rather,
pas besoin d'expliquer la règle), une **édition nommée sur la couverture**
qui promet un moment précis (« Date night edition »), six dilemmes auxquels
un couple répond en une seconde, les deux choix aussi tentants l'un que
l'autre, et une légende qui donne une raison de garder le reel (« Save this
for your next date night »).

Six dilemmes de couple, courts (30 signes visés, 45 au plus), cinq secondes
chacun. L'étiquette (`etiquette`) est l'édition : le `theme` du sujet, en
vingt-deux signes au plus (« Lazy Sunday edition », « Road trip edition »,
« Bedtime edition »). L'accroche garde les mots que les gens cherchent
(« Would you rather: date night? », « Would you rather: road trip? »), la
consigne dit le nombre de dilemmes et les secondes, et la fin : « Did you
pick the same? Comment your A and B! ». Les éditions de la banque alternent
les moments à vivre à deux (date night, lazy Sunday, rainy day, weekend
away, movie night...), les habitudes et les petits choix du quotidien
(breakfast, bedtime, chores, phone, texting...) et, de temps en temps, un
jeu pur (hard mode, impossible, silly, time travel). Légende : un détail
vrai (« 6 dilemmas, 5 seconds each. ») puis un appel : « Save this for your
next date night » ou « Save this for later » quand l'édition est un moment
à vivre, « Comment your A and B » sinon, jamais le même appel deux jours de
suite sur les dilemmes. Renvoi vers le site possible, comme les jeux.
108 éditions dans la banque (`tu-preferes`), dont celles de Noël et du
Nouvel An, réservées à leur date.

### `choisirait` : What would he/she choose? (gabarit `choisirait`)

Le jeu du 23 novembre 2026, l'idée de Thomas : « Une personne en couple tombe
sur le réel, et le réel montre [...] "qu'est-ce qu'il choisirait" parmi 3
propositions à chaque fois [...] le but c'est que la fille réponde à la place
du garçon, puis qu'il lui partage sur insta en mode : pour moi tu prends
AAC ». Tous les matins et tous les midis sauf le samedi.

Le reel : **l'accroche montre tout de suite qu'on va choisir des photos**
(23 novembre 2026, Thomas : « l'intro est trop flat, trop basique. On
comprend pas dès le début que la personne va devoir choisir des images et
c'est ça qui fait rester ») : dès la première image, un mur penché des neuf
photos du reel défile derrière une carte, chaque photo avec sa lettre comme
dans le jeu, à 70 % d'opacité (Thomas, le même jour : sinon « ça fait pâté
moche ») ; la carte porte l'édition en pastille (« Dream life edition »,
« Food edition »...), « What would he choose? » avec « he » (ou « she ») en
couleur, une consigne qui dit le geste (« Pick A, B or C for him, then send
it to him! », « Choose the photo he would pick. 3 rounds! »...) et les trois
lettres A, B, C qui sautent l'une après l'autre ; dessous, celui qui devine
fait coucou et l'autre réfléchit sous un « ? » (la couverture du reel est
prise à 1,9 s, quand la carte, les trois lettres et le « ? » sont là). Puis **trois questions de
trois photos** (« Which car would he pick? » : Porsche 911, Lamborghini
Huracán, Mercedes-AMG C63 S), chaque photo marquée A, B ou C avec son nom ;
une fois les photos arrivées, **1,6 seconde pour les regarder** (les lettres
s'allument l'une après l'autre, le chrono reste plein et pâle) avant les
quatre secondes du chrono : jusqu'au 23 novembre 2026, le chrono partait
juste après la dernière photo et Thomas trouvait que le temps filait trop
vite. La mascotte réfléchit à côté (le violet quand on devine pour lui, la
rose pour elle), puis la fin : « Now send it to him. Did you guess right? »
et « Send this to him ». Le reel dure 28 secondes. Un reel sur deux est
pour lui (c'est elle qui devine), un sur deux pour elle, en alternance
(Thomas, le 23 novembre 2026 : « Il faut faire les deux hein ! » ; un sur
trois pour elle jusque-là) ; les consignes, les fins et les légendes
tournent dans chaque série (`rangPour` de la fabrique).

**Les photos** : 446 options en 49 familles (voitures, motos, chiens, chats,
vacances, villes, desserts, pizzas, petits-déjeuners, bars, montres,
baskets, bagues, demandes en mariage, sports, consoles, Noël, Nouvel An,
Saint-Valentin, hiver...), des photos réelles tirées de Wikimedia Commons et
d'Openverse, recadrées en 1000 x 354 en WebP dans
`reseaux/studio/public/choisirait/<famille>/<id>.webp` ; la source, la
licence et l'auteur de chacune sont dans `choisirait/sources.json`. Une
photo s'affiche telle quelle dans sa case (840 x 299, le même format), avec
un rapprochement de 4 % au plus depuis le centre : jusqu'au 23 novembre
2026, elle s'approchait de 12 % en dérivant de côté, et coupait des têtes de
chiens et des toits de voitures. Ce jour-là, chaque photo a été revue à la
taille de sa case, avec la pastille de la lettre et du nom par-dessus (elle
cache le bas à gauche) ; 94 ont été recoupées depuis leur original en
1280 px, et leur `cadrage` est noté dans `sources.json` : un nombre de 0
(la bande du haut) à 1 (celle du bas), `[cx, cy, z]` (le centre du cadre en
fractions de l'image et un zoom), ou `contenir` (la photo entière sur un
fond flouté, pour un objet en hauteur : un cornet, une trompette). Les
familles, leurs questions (à lui, à elle) et leurs options sont dans
`choisirait/banque.json`. Les chaussures ne se posent que pour elle.

**Les éditions** (dans `choisirait/fabrique.mjs`) : Dream life, Food, Sweet
tooth, Date night (poids double), Travel, Pet lovers, Car lovers, Morning
(le matin seulement), Weekend, Game night, Style, Wedding, Adventure,
Hobbies, Luxury, Drinks, Cozy night in, Dream home, et celles de saison :
Winter (20 novembre au 28 février), Christmas (1er au 25 décembre), New
Year's (26 décembre au 1er janvier), Valentine's (1er au 14 février) et
Spring (mars). Jamais la même édition dans quatre reels de suite, les
familles et les photos les moins vues d'abord, jamais deux fois le même trio.

**La légende** : l'édition, une phrase qui dit de deviner d'abord (dix
phrases qui tournent), puis « Send this to him » ; hashtags #couplequiz,
#boyfriendquiz ou #girlfriendquiz, #thisorthat, celui de l'édition,
#quizcouple. Les deux premiers reels reprennent mot pour mot les exemples de
Thomas (la voiture, le chien, les vacances ; puis le gâteau).

**La fabrique** écrit un post par créneau, avec une graine fixe :

```bash
node reseaux/atelier/choisirait/fabrique.mjs --du 2026-11-23 --au 2027-03-31           # le bilan, sans rien écrire
node reseaux/atelier/choisirait/fabrique.mjs --du 2026-11-23 --au 2027-03-31 --ecrire  # les posts et la banque de sujets
node reseaux/automates/controler.mjs reseaux/atelier/choisirait/posts/*.json
```

Pour aller au-delà du 31 mars 2027 : relancer avec `--du 2027-04-01 --au
<date>` (un `--du` différent change le tirage, les fichiers déjà écrits pour
les jours d'avant ne bougent pas). Pour ajouter une photo : son WebP en
1000 x 354 sous `studio/public/choisirait/<famille>/`, son option dans
`banque.json`, puis la fabrique pour les jours qui restent. Le contrôle
d'une recette est `automates/lib/choisirait.mjs` (trois questions de 42
signes au plus qui finissent par « ? » et parlent de lui ou d'elle, trois
photos par question, des libellés de 22 signes au plus, chaque photo
présente dans le studio et jamais deux fois dans le même reel).

### `phrase` : phrase tendre (gabarit `citation`)

**Retirée de la grille le 26 octobre 2026** (192 vues à sept jours : un format image n'est pas distribué). Gardée pour les posts déjà publiés.

Une phrase écrite par nous (jamais une citation d'auteur), police plume,
fleurs au trait. Quatre lignes au plus. Une phrase qu'une personne écrirait
vraiment à l'autre, avec un détail dedans (« I love how you say my name
when you're half asleep. », « You get my jokes. Nobody gets my jokes. »),
pas une maxime sur l'amour (« Being loved by you feels like being
understood. ») : la banque a été réécrite dans ce sens le 9 octobre 2026. Le son tendance du moment lui va
rarement : la recette peut demander une recherche douce à la place
(`"son": {"recherche": "soft piano"}`).

### `carrousel` : le carrousel de questions du jeudi soir (gabarit `carrousel`)

**Retirée de la grille le 26 octobre 2026** (126 vues à sept jours). Gardée pour les posts déjà publiés.

Dix pages : une couverture avec l'**étiquette de l'édition** (« For
tonight », « Deep talk », « Firsts », « Never have I ever »...) et
l'accroche (« 8 questions for you two »), huit pages numérotées avec une
question chacune (90 signes au plus, en anglais simple, à la deuxième
personne ou en « we »), et une page finale (« Want more questions for
tonight? », bouton « Link in bio »). Les mascottes sont sur la couverture et
la page finale (une petite scène dessinée, ou le duo), et en tout petit
dans le coin de chaque page. C'est le format qui fait le plus
d'enregistrements : la légende dit « Save this for your next date night »,
et peut renvoyer vers le site. Pas de musique (un carrousel d'images n'en
a pas par l'API). Treize éditions dans la banque (`carrousel`).

### `dix-mais` : le « He's a 10 but... » du samedi soir (gabarit `carrousel`)

**Retirée de la grille le 26 octobre 2026** (170 vues à sept jours). Gardée pour les posts déjà publiés.

Le jeu « C'est un 10 mais... » du site, en carrousel (idée de Thomas, 12
octobre 2026). « He's a 10 but... » est une tendance qu'on retrouve partout
en anglais : quelqu'un est parfait, mais il a une manie, et chacun dit ce
qu'il en reste sur dix. Dix pages : une couverture (« He's a 10 but... » ou
« She's a 10 but... », l'édition et « Is he still a 10? »), huit cartes avec
un grand « 10 » et la suite de la phrase (« but he replies "ok" to your
three-paragraph text »), et une page finale qui demande la note (« What's he
now, out of 10? ») et renvoie au jeu complet du site.

Les huit cartes vont du plus léger au plus grave : des petites manies qu'on
pardonne en riant (il applaudit à l'atterrissage, elle dort avec un ours
plus grand que lui), puis ce qui agace, puis un vrai drapeau rouge en
dernier (il fouille son téléphone pendant qu'elle dort). Ce dernier
carrousel de la semaine est fait pour faire commenter : chacun donne son
chiffre, et les avis se partagent sur les cartes du milieu. « He » et
« she » une semaine sur deux, le 10 est le violet ou la rose. Les mascottes
sont sur la couverture et la page finale (le 10 fait un clin d'œil, puis
rougit, pris en faute) et en petit dans le coin de chaque carte. Pas de
musique. Légende : la règle du jeu, puis « Comment your number ». Seize
éditions dans la banque (`dix-mais`), plus une de Noël et une du Nouvel An.

### `bd` : la bande dessinée en quatre cases du mardi soir (gabarit `bd`)

**Retirée de la grille le 26 octobre 2026** (64 vues à sept jours). Gardée pour les posts déjà publiés.

Le format des planches à quatre cases qui tournent sur Instagram (Amity
Comics et les comptes du même genre, montrés par Thomas le 8 octobre 2026) :
une situation de couple en quatre images, les mêmes deux personnages d'une
case à l'autre, une ou deux répliques courtes par case en haut, et la
chute dans la dernière case. Le studio dessine chaque case comme une scène
d'animation figée (mêmes décors, poses, gestes et objets), bordée d'un trait
d'encre, en grille 2 x 2 sur un post 4:5. La même recette peut sortir en
carrousel, une case par page en grand (`"sortie": "carrousel"`) : on
garde le post pour l'instant, le carrousel servira si le format marche.

Ce qui fait une bonne planche : une situation que tout le monde reconnaît
(elle est malade, il la rassure, il l'embrasse quand même, les deux malades
au lit), montrée plus que dite ; la case 3 est souvent sans texte, c'est
l'image qui fait rire ; la dernière réplique a le dernier mot (« told
u. »). Textes en minuscules façon message, 40 signes au plus, cinq
répliques au plus sur la planche. Les mascottes sont dans chaque case,
jamais en petit dans un coin. Ni musique ni son : c'est une image. Légende
sans renvoi vers le site, comme les animations (un appel à identifier ou à
envoyer à l'autre). Hashtags : `#couplecomics`, `#relationshipcomics`,
`#couplegoals`, `#quizcouple`. Quatorze planches dans la banque (`bd`).

### `baton` : le bonhomme bâton, « me in my dreams with u » (gabarit `baton`)

Le format qui a percé (idée de Thomas, 15 octobre 2026 : un seul reel avait
décollé, « la stratégie c'est de poster un maximum... mais si on peut
maximiser cette statistique c'est mieux »). Un héros au corps de traits et à
la tête ronde qui bouge comme un ninja, l'autre personnage, et une vraie
petite histoire de couple en 15 à 40 s : au trait noir sur papier blanc,
seuls les éléments qui comptent sont en couleur (le bandana violet du
garçon, le nœud rose de la fille, la lame bleue, le diamant, l'or de la
bague, la lune, les cœurs). Rien à voir avec la DA des mascottes : c'est un
format à part, le seul du compte sans elles. Le titre « me in my dreams
with u » est à l'écran du début à la fin (sauf la promesse, qui a le sien).

Ce que ça raconte (Thomas, 16 octobre 2026 : « la personne rêve ! Elle fait
des choses qui normalement sont pas possibles, comme avec le dragon... faut
pas faire des trucs banals ») : un rêve, où l'impossible arrive pour l'autre
ou avec l'autre, avec une vraie chute. Ce qui fait un bon reel : une
ouverture où on les voit ensemble, un incident (le dragon l'emporte, elle
regarde passer les oiseaux et soupire, des bandits déboulent, il dit non au
chien, elle rêve d'une bague, le nuage les arrose, elle montre la lune), le
très gros plan sur le visage du héros qui décide, puis l'exploit **au
ralenti**, avec les zooms, les rémanences, les lignes de vitesse, et une fin
qui surprend (des ailes lui poussent à elle aussi, le malaise devant les
chiens, la demande un genou à terre, assis sur la lune). Neuf trames se
relaient (voir CONSIGNES.md, « Le bonhomme bâton ») : le dragon (la seule
avec l'épée), les ailes, les bandits au karaté, les chiens, le diamant,
l'étoile, le nuage shooté, la lune au lasso, et la promesse, la seule qui
finit mal pour rire : « je décrocherai la lune pour toi », elle ne le croit
pas, il le fait, et la lune arrive vraiment. Le héros (« me ») est un garçon
ou une fille, presque une fois sur deux : la fille garde son nœud rose et
sa queue de cheval, le garçon son bandana, quel que soit le rôle. Pas de
texte à l'écran en dehors du titre et des deux bulles de la promesse, pas de
voix : des bruitages, et la musique connue qui va avec l'histoire (voir « Le
son »). Légende sans renvoi vers le site ; hashtags `#stickman`,
`#stickfigure`, `#animation`, `#couplegoals`, `#quizcouple`. Un reel
chaque matin depuis le 16 octobre 2026 au soir (Thomas : « on lance ces
animations à raison de une par jour ») ; soixante-trois histoires dans la
banque (`baton`), sept par trame, les neuf trames à tour de rôle et jamais
le même décor d'ouverture deux jours de suite : à ce rythme une trame
revient tous les neuf jours, et c'est le décor, le moment, le héros et la
musique qui font la différence d'un reel à l'autre.

### `post`

Gabarit prêt (post 4:5 avec une scène dessinée), hors de la semaine type
tant que Thomas ne l'y a pas mis.

## La story du matin

Chaque jour, le premier reel que la grille ouvre (le « choisirait » du matin
depuis le 23 novembre 2026, le reel du soir du 27 octobre au 22 novembre)
repart **en story** juste après sa publication : même vidéo, 24 heures, sans légende ni son ajouté. C'est une
deuxième surface pour le même travail, et c'est l'automate qui s'en occupe
(`publierStories` dans `publication.mjs`) : la routine n'a rien à écrire.
Un reel de plus de 60 secondes ne peut pas devenir une story ; le matin
étant un bonhomme bâton de 40 s au plus (une animation de 10 à 15 secondes
les autres matins jusqu'au 16 octobre 2026), ça ne se produit pas.

## Le son

**Les reels sont rendus sans musique et publiés avec un son tendance de la
bibliothèque Instagram.** C'est la musique qui fait percer un post : au
moment de publier, l'automate lit les tendances du moment (Audio API de
Meta, connexion Facebook), écarte les sons déjà posés sur le compte, prend
un son au moins aussi long que le reel et l'attache ; le reel apparaît sous
ce son comme n'importe quel reel fait dans l'appli. Le fichier ne porte que
ses bruitages, doux et variés (pas, sauts, bulles, cœurs, couette, et depuis
le 7 octobre 2026 les réactions des mascottes : pleurs, rires, cris,
ronflements, soupirs, bisous, plus le bruit de fond du décor : oiseaux,
grillons, vagues, rue, café, moteur, projecteur), qui restent audibles sous
la musique.

La routine ne choisit pas le son. Elle peut seulement, pour un post qui le
demande (une phrase tendre, une scène coquine), remplacer les tendances
par une recherche : `"son": {"recherche": "soft piano"}`. Le morceau part
du début, c'est l'API qui veut ça. Si l'API ne répond pas, le reel part
avec ses bruitages plutôt que de manquer son créneau.

Le bonhomme bâton fait exception (Thomas, 16 octobre 2026 : « pour ces
vidéos là il faudra trouver des musiques qui sont en rapport avec
l'animation, genre là pour le dragon et tout ça sera une musique action /
aventure... idéalement des sons connus ! ») : chaque sujet de la banque
porte un titre connu qui va avec l'histoire (« He's a Pirate » pour le
dragon, « Kung Fu Fighting » pour les bandits, « Who Let the Dogs Out »
pour les chiens, « Fly Me to the Moon » pour les ailes, « Diamonds » pour
la quête), écrit dans `son.recherche`, et `son.ambiance` donne l'ambiance
de la trame (`epique` pour le dragon, les bandits et le diamant, `drole`
pour les chiens, le nuage et la promesse, `tendre` pour les ailes, l'étoile
et la lune), où la publication cherche si le titre n'est pas dans la
bibliothèque Instagram.

La bibliothèque de 55 morceaux libres de droits (Mixkit et FreePD) reste
dans le studio en cinq ambiances (`leger`, `doux`, `sensuel`, `jeu`,
`fetes`) : une recette qui porte `"ambiance"` reçoit un morceau mixé dans
la vidéo au rendu, et alors pas de son Instagram par-dessus. On ne s'en
sert pas sans raison.

## La chute, et ce qui sonne machine

Thomas, le 9 octobre 2026, sur les premiers posts des deux comptes : « les
chutes sont vraiment nulles, elles sont pas naturelles, c'est de l'humour
à l'IA, pas humain ». Ce qui les trahissait se repère, et `controler.mjs`
le refuse depuis (`reseaux/automates/lib/style.mjs`, à la porte de
l'atelier, pas dans la synchro) :

- **La chute est dans l'image, jamais dans une phrase qui la commente.**
  Un humain poste l'image et s'arrête. « That's love. », « He knew
  better. », « Every single time. », « And that's okay. », « Plot twist »,
  « Spoiler » : c'est le narrateur qui explique la blague, et c'est
  interdit, dans un texte à l'écran comme dans une légende. Si un texte
  accompagne la dernière image, c'est un détail vrai (« 3 AM », « 1 hour
  later », « 48 photos later ») ou ce que le personnage dit pour de vrai
  (« ...sorry »), jamais un bilan.
- **La légende ajoute un détail vrai, ou se tait.** « It's 3am. »,
  « Every night since 2023. », « 1 hour of 'I don't know, you pick.' We
  got pizza. » Elle ne répète pas le texte de l'image (« Would you rather,
  date night edition » sous un reel qui dit « Would you rather: date
  night? »), elle ne le résume pas (« Cold feet in bed: the ultimate test
  of love. »), elle n'explique pas entre parenthèses. L'appel seul est une
  légende.
- **L'appel est un de la liste, tel quel** (`APPELS` dans `lib/style.mjs`) :
  « Send this to your partner », « Send this to him », « Send this to
  her », « Send this with no context », « Tag your partner », « Tag him »,
  « Tag her », « Comment your score », « Comment your A and B », « Finish
  it in the comments », « Which one are you? », « Save this for your next
  date night », « Save this for later ». Jamais un appel inventé en
  « who » (« Tag your partner who always says it », « Tag your partner
  with ice feet ») : personne n'écrit ça.
- **Un « <3 » par post au plus**, jamais à la fin d'un texte de reel
  (« ...sorry <3 » devient « ...sorry »).
- **Pas de texte entier entre parenthèses**, pas de triade (« Sunset, the
  sea, and you. »), pas trois phrases de trois mots à la suite, pas de
  maxime sur l'amour à la place d'une phrase qu'une personne écrirait
  (« You're the reason I believe in slow, gentle love. » est devenu « You
  never rushed me. I noticed. »).
- **Deux tests avant de garder une ligne.** À l'oral : est-ce que quelqu'un
  dirait ça à voix haute, comme ça ? L'ami : est-ce que tu enverrais ce
  post à ta personne sans avoir un peu honte ? Si l'un des deux dit non,
  on coupe la phrase et on garde l'image.
- **Piocher dans les vraies répliques** : `REFERENCES.md`, partie « Les
  vraies répliques », des phrases écrites par des gens en couple, à
  reprendre telles quelles ou à transposer. On s'en sert comme d'une
  oreille : le ton juste, c'est celui-là.

## Légendes et hashtags

Instagram lit la légende et le texte à l'écran comme un moteur de
recherche, et ce sont les envois et les enregistrements qui font la portée
d'un reel. La légende sert donc à deux choses : dire de quoi il s'agit avec
les mots que les gens tapent, et donner envie d'un geste précis.

- **Première ligne : un détail vrai**, ou rien (« It's 3am. », « Every
  night since 2023. », « 6 dilemmas, 5 seconds each. »), avec un mot-clé
  quand il vient naturellement (« couple quiz », « boyfriend »,
  « girlfriend », « my partner », « relationship », « date night », « would
  you rather »). Jamais le texte de l'image répété ni résumé, jamais une
  phrase qui commente la scène ; l'appel seul est une légende (voir « La
  chute, et ce qui sonne machine »).
- **Un appel, et un seul, choisi pour le geste qu'on veut** :
  - envoyer, pour les animations, les minis et les phrases tendres :
    « Send this to your partner », « Send this to him », « Send this to
    her », « Send this with no context », « Tag your partner », « Tag
    him », « Tag her » ;
  - commenter, pour les jeux et les phrases à finir : « Comment your
    score! », « Comment your A and B! », « Finish it in the comments »,
    « Who got pointed at the most? », « Which one are you? » ;
  - enregistrer, de temps en temps, pour ce qui se garde : « Save this for
    your next date night », « Save this for later » (dilemmes, questions) ;
    les jeux et les carrousels peuvent finir par « More quizzes: link in
    bio » sur sa propre ligne.
  La liste entière est `APPELS` dans `reseaux/automates/lib/style.mjs`, et
  un appel qui n'y est pas est refusé : jamais d'appel inventé (« Tag your
  partner who always says it »). Les trois posts d'une même journée ne
  portent pas tous le même appel.
- **3 à 5 hashtags, précis**, par catégorie, `#quizcouple` dans le lot :
  - animations, coquin, statique : `#couplegoals`, `#relationshiphumor`,
    `#couplecomedy`, `#cuteanimation`, `#quizcouple` ;
  - minis et phrases à finir : `#couplequestions`, `#relationshipgoals`,
    `#couplegoals`, `#quizcouple` ;
  - connais-tu : `#couplequiz`, `#howwelldoyouknowyourpartner`,
    `#boyfriendquiz`, `#girlfriendquiz`, `#quizcouple` ;
  - who's more likely : `#whosmorelikely`, `#couplequiz`,
    `#couplechallenge`, `#quizcouple` ;
  - tu préfères : `#wouldyourather`, `#couplequestions`, `#couplequiz`,
    `#quizcouple` ;
  - phrases tendres : `#lovequotes`, `#relationshipquotes`,
    `#couplegoals`, `#quizcouple` ;
  - « He's a 10 but... » : `#hesa10but` (ou `#shesa10but`), `#redflags`,
    `#couplequiz`, `#quizcouple` ;
  - bonhomme bâton : `#stickman`, `#stickfigure`, `#animation`,
    `#couplegoals`, `#quizcouple`.
- Pas de tiret cadratin, pas de « really », « actually », « in short » dans
  un titre, pas de formules d'IA (triades, renversements, chutes travaillées).

## Les sujets

`sujets.json` : 51 thèmes de « Connais-tu » (dont 8 « Who's more likely? »
et 3 éditions difficiles), 108 éditions de « Tu préfères » (28 au départ,
80 ajoutées le 16 octobre 2026 au soir pour sept reels par semaine : des
moments à vivre à deux, des habitudes du quotidien, un peu de jeu pur), 28
phrases, 173 animations, 15 coquines et 28 statiques qui ne servent plus
depuis le 16 octobre 2026 au soir (gardées dans le fichier), 16 carrousels
« He's a 10 but... » (12 octobre 2026), 63 histoires de bonhomme bâton
(16 octobre 2026 : 27 le matin, trois par trame de rêve, puis 63 le soir
même pour un reel par jour, sept par trame, les trames à tour de rôle,
jamais le même décor d'ouverture deux jours de suite, le héros fille presque
une fois sur deux, chacune avec sa musique), plus 20 sujets datés de Noël et
du Nouvel An (dont cinq bonhommes bâton, un par matin daté : le chiot de
Noël, la bague de la veille de Noël, l'étoile de Noël, le nuage du
31 décembre et l'envol du Nouvel An ; et sept reels de dilemmes ou de
« Connais-tu » qui réservent une édition de la banque à leur date :
Christmas edition, Winter edition, Christmas gifts, Christmas night, New
Year edition, New Year's Day, et les éditions de Noël et du Nouvel An des
« Connais-tu »). La routine prend le premier sujet libre de la
catégorie et écrit son id dans le champ `sujet` du post ; un sujet déjà
utilisé dans `posts/` n'est jamais repris. Les sujets datés passent avant
la banque, à leur date et à leur créneau.

## Ce qu'on regarde dans les statistiques

Ce que les dix premiers jours ont appris (7 au 16 octobre 2026) : toutes
les animations des mascottes sont restées sous le millier de vues, quel que
soit le pilier, le décor ou l'heure ; le reel de dilemmes « Date night
edition » a fait 30 000 vues. Un format que les gens connaissent déjà et
auquel ils peuvent jouer tout de suite avec leur partenaire bat une
animation originale qu'il faut regarder jusqu'au bout pour comprendre.
C'est ce qui a fait la grille du 16 octobre au soir, et la règle pour la
suite : on mesure par format, et c'est le format qui marche qu'on
multiplie.

Les relevés à J+7 de l'admin (`statistiques_j7` dans l'état lu par la
routine) servent à deux choses :

- choisir un peu plus souvent les piliers, les éditions et les mécaniques
  qui font le plus d'envois et d'enregistrements (ce sont les deux signaux
  qui comptent pour la portée, avant les j'aime) ;
- surveiller la portée par post. Trois reels par jour, c'est plus que ce
  que les guides conseillent à un compte qui démarre ; si la portée par post
  baisse nettement après deux semaines, on passe à deux par jour, et c'est
  Thomas qui décide.
