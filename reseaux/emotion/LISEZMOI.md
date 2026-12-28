# Les reels émotionnels de Quiz Couple

**Arrêtés le 28 décembre 2026** (Thomas : « Les publi insta ne marchent pas laisse tomber ») : la grille est fermée et le compte en
pause (`supabase/migrations/20261228090000_arret_instagram_quiz_couple.sql`). Tout ce qui suit reste en place pour une reprise : une
migration qui rouvre la grille et remet `actif` à vrai, `MELANGE_DEFAUT`, un jeton Meta renouvelé dans l'admin (celui d'avant expire le
7 janvier 2027), et de nouvelles dates dans `atelier/publication.mjs` (`outils/posts.mjs` réécrit les posts).

Le compte Instagram anglais ne publie plus que ça depuis le 22 décembre 2026, deux reels par jour, vers 13 h et vers 21 h 30 (heure
de Paris). La première version (60 vidéos en 3D, une voix qui chuchote) a été refusée par Thomas le 22 décembre 2026 au soir et
annulée avant d'être publiée ; elle est dans l'historique de git.

**La forme**, validée par Thomas sur `r01` et `r02` :

- de **vraies vidéos filmées** (Mixkit), recadrées en 9:16, **au ralenti** sur les moments d'émotion, avec une **couleur
  nostalgique** (`fabrique/couleur.py` : ambre, violette, crepuscule, petrole, rouille), du grain, un halo, un peu de poussière ;
- une **accroche de dix mots au plus**, dite et écrite en grand, sur une rafale de plans avec un coup sur chacun, puis un silence
  net. Trois sortes d'accroches : l'affirmation choc, la question (« When was the last time… »), l'ordre ;
- la voix de **James** (ElevenLabs, `jtE6dbPUTt2kchN89Uej`, modèle `eleven_v4`, stabilité 0.9, similarité 0.85), avec
  `[deep voice] [slow, certain, commanding]` en tête du texte. Elle ne monte jamais : des phrases courtes, chacune finie par un
  point (même une question), jamais une phrase coupée en deux par une virgule, jamais de majuscules pour insister, jamais
  `[softly]` ;
- sur une phrase forte, l'image se coupe : **fond noir, le texte seul, centré**, deux ou trois secondes, avec un son ;
- deux secondes de fin, sans voix : « test your relationship / quiz-couple.com ».

**La musique** est une chanson d'Instagram, attachée à la publication (`atelier/sons.json` : des extraits mis en ligne par d'autres
comptes, que l'API accepte ; `reseaux/automates/essai-sons.mjs` le vérifie sans rien publier). Elle commence au début de l'extrait.
**Sur le reel publié, Instagram écrit « Original audio · quiz_couple_official » et pas le nom de la chanson** : l'extrait mêlé à notre
voix devient un son à nous (relevé sur le premier reel, le 22 décembre 2026 ; un morceau de la bibliothèque ouverte aux applis, lui,
garde son nom, mais ces chansons n'y sont pas). La chanson s'entend bien : dans la vidéo diffusée, ce qui s'ajoute à notre fichier est
le chant de Tom Odell, 9 à 12 dB sous la voix au volume 24.

**Le volume se règle extrait par extrait** (23 décembre 2026) : chaque compte met le sien en ligne à sa force. À 24 pour tous, « Past
Lives » (r03) ne s'entendait presque pas sous la voix, son extrait étant 11 dB plus faible que les deux premiers, et « Young and
Beautiful » l'aurait couverte. `atelier/niveaux.json` garde le niveau de chacun, seconde par seconde, et `outils/posts.mjs` en tire le
volume qui amène la chanson à -26 dB (`volumeSon`, `reseaux/automates/lib/emotion.mjs`), en écartant un extrait trop faible ou qui
commence dans le silence. Une chanson ajoutée à `sons.json` se mesure d'abord : « Run workflow » sur « Réseaux · chercher des
chansons », case « mesure » (et « autres » pour voir les extraits que la liste n'a pas), puis ses niveaux se recopient.
Contrôler un reel publié, c'est retirer notre fichier de la vidéo diffusée et comparer le reste à ces niveaux.

Jamais de musique dans le fichier, jamais de piano à la place : si aucune version de la chanson ne passe, le reel ne part pas. Ni
story ni Facebook, dont les API ne posent pas de chanson. L'API d'Instagram n'a pas de brouillon.

| Dossier | Contenu |
|---|---|
| `atelier/scenes/<id>.mjs` | le découpage écrit à la main : la couleur, les phrases telles qu'elles sont dites et les clips de chaque scène |
| `reels/<id>.json` | le montage que `outils/monter.mjs` en tire : les clips (numéro Mixkit, instant, cadrage), les plans et les textes à leurs instants, le son |
| `voix/<id>.mp3`, `.mots.json` | la prise ElevenLabs et l'instant de chaque mot |
| `atelier/publication.mjs` | l'ordre des reels, la chanson, la légende, la demande et les hashtags de chacun |
| `atelier/sons.json`, `atelier/niveaux.json` | les chansons et leurs extraits, et le niveau mesuré de chaque extrait, d'où vient son volume |
| `fabrique/` | `rendre.mjs` (tout, dans l'ordre), `plans.py` (cadrage, lumière, couleur, ralenti RIFE), `son.py` (mixage), `couleur.py` |
| `src/Film.tsx` | l'image, en Remotion : accroche, textes, écrans noirs, pellicule, carte de fin |
| `posts/` | un fichier par post, écrit par `outils/posts.mjs`, lu par la synchro (`reseaux/automates`) |

```bash
pip install --require-hashes --no-deps -r fabrique/requirements.txt   # dans un environnement à part, puis PYTHON=<son python>
npm ci && CHROMIUM=<navigateur> node fabrique/rendre.mjs r01           # out/r01.mp4 et out/r01.jpg, contrôle compris
ETAPES=son,assembler node fabrique/rendre.mjs r01                      # une partie seulement
node outils/monter.mjs r19                                            # le montage d'après la scène et les mots (la syntaxe est en tête du fichier)
CHROMIUM=<navigateur> node outils/apercu.mjs r19 r20                   # out/<id>-apercu.jpg : une image par plan, dix secondes par reel
node outils/posts.mjs                                                 # réécrit les posts (à refaire après chaque changement)
```

**Relire un reel** : chaque plan dit la même chose que sa phrase, aucun visage coupé, aucune ligne qui dépasse, et la voix qui
descend à la fin de chaque phrase (une prise qui monte se coupe ou se refait). Un mot dont l'instant est faux dans `.mots.json`
donne un texte trop court : l'énergie de la voix (ffmpeg) dit où il est.

**Les clips et les bruitages Mixkit ne se mettent jamais dans le dépôt** : leur licence permet l'usage commercial et les réseaux
sociaux, pas de les redistribuer seuls. Ils se téléchargent au rendu. Écartés : les scènes où quelqu'un est frappé ou bousculé
(42244, 42248, 42253, 42260, 42267 ; dans 42256, de 2 à 3,2 s ; dans 4512, après 7,6 s ; dans 4522, de 1,7 à 5 s).

**La chaîne** : `social-rendu.yml` range les posts en base toutes les heures et fabrique le reel 48 h avant sa publication ;
`publication.mjs` le publie avec sa chanson, un extrait refusé laissant la place au suivant (`secours`).
