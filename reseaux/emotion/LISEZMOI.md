# Les reels émotionnels de Quiz Couple

> **Version refusée par Thomas le 22 décembre 2026 au soir, à refaire** (« la police fait trop IA », « la colorimétrie est pas
> belle », « j'aime pas du tout le style 3D », personnages de travers, voix qui chuchote). Rien n'est parti : les posts sont
> retirés, la grille est fermée (migration `20261222200000`). Ce qui suit décrit cette première version.

Depuis le 22 décembre 2026, le compte Instagram anglais ne publie plus que ça (Thomas : « des réels inspiration/emotionnel [...]
Des vidéos animées, des musiques émotionnelles »). Soixante vidéos de 27 à 39 s, `e01` à `e60`, deux par jour du 23 décembre
2026 au 21 janvier 2027, vers 13 h et vers 21 h 30 (heure de Paris).

**La forme**, la même pour toutes : thème sombre, voix d'homme calme, le texte écrit mot à mot avec la voix, puis une carte de
fin de deux secondes sans voix, « Test your relationship / quiz-couple.com ». **Le décor, jamais le même** : chaque scène est
dessinée pour la phrase qu'elle accompagne, et un décor ne se recopie pas d'une vidéo à l'autre.

**D'où vient quoi**

| Dossier | Contenu |
|---|---|
| `atelier/scripts-1.txt` à `-3.txt` | les 60 scripts, avec les indications de jeu entre crochets |
| `atelier/publication.mjs` | l'ordre des 60 reels, la chanson, la légende, la demande et les hashtags de chacun |
| `atelier/sons.json` | les chansons, trouvées dans Instagram sous forme de « sons originaux », avec leur volume sous la voix |
| `assets/voix/<id>/` | la prise ElevenLabs (voix `z6zqEwo6ZfPIjLgH6K2P`, modèle `eleven_v4`) et le minutage de ses mots |
| `src/nuit/` | la bibliothèque : personnages (`perso`), mains en gros plan (`mains`), pièces, objets (`objets` à `objets10`), dehors, ambiances |
| `src/videos/<id>/` | la vidéo : `cues.ts` (les instants, la caméra, les sons), `index.tsx` (l'image) |
| `posts/` | un fichier par post, écrit par `outils/posts.mjs`, lu par la synchro (`reseaux/automates`) |

**Ajouter ou reprendre une vidéo**

```bash
node outils/lignes.mjs e61 "mot accentué|autre accent"   # comment la voix se découpe à l'écran
bash outils/lot.sh e61                                    # types, lignes lisibles, repères dans l'ordre, planche de 24 images
node scripts/v.mjs images e61 0,45,90                     # quelques images précises
echo e61 >> .travail/file.txt && bash outils/ouvrier.sh & # le rendu de contrôle, en arrière-plan
node outils/posts.mjs                                     # réécrit les posts (à refaire après chaque changement d'une vidéo)
```

Ce qui a coûté des reprises : une phrase dite deux fois dans un script donne à `M('...')` l'image de la première (`M('...', 2)`
pour la seconde ; `outils/ordre.mjs` le signale) ; un plan couché dans la même scène qu'un personnage le fait disparaître (les
sols vont dans `sol` de `Lieu`) ; rien ne passe derrière le texte (au-dessus de y = -700 environ, à un zoom de 1,1) ; une bulle se
pose entre les têtes, jamais dessus.

**La chaîne** : `social-rendu.yml` range les posts en base toutes les heures et fabrique la vidéo 48 h avant sa publication
(`rendreEmotion` : voix, son, image, contrôle, planches gardées dans le workflow) ; `publication.mjs` la publie sur Instagram avec
sa chanson (un identifiant refusé fait essayer les `secours`) et sur la Page Facebook, sans musique. Pas de story pour ces reels.

---

# Le projet Remotion (celui du skill)

Motion design en Remotion : monde 3D en CSS, texte mot à mot, bruitages, mixage et contrôles. Une seule commande :

```bash
node scripts/v.mjs            # liste des commandes
node scripts/v.mjs nouvelle ma-video            # depuis exemple-voix (ou : nouvelle ma-video exemple-rythme)
node scripts/v.mjs voix estimer ma-video        # minutage provisoire d'après script.txt
node scripts/v.mjs verif ma-video               # types, lecture, bruitages
node scripts/v.mjs planche ma-video             # toute la vidéo en 24 images, sans rendu
node scripts/v.mjs images ma-video 0,45,90 --reperes
node scripts/v.mjs son ma-video && node scripts/v.mjs rendu ma-video
node scripts/v.mjs controle ma-video && node scripts/v.mjs revue ma-video
node scripts/v.mjs refaire ma-video 250-300     # seulement ces images
node scripts/v.mjs remuxer ma-video             # seulement le son
node scripts/v.mjs couverture ma-video
```

Planches et images : `.travail/`. Vidéos : `out/`. Chrome : celui de Remotion, ou `REMOTION_CHROME=/chemin`.

## La marque

`src/lib/theme.ts` : couleurs (`C`), nom, ligne, adresse et bouton (`MARQUE`), couleurs du texte selon le fond (`TT`).
Polices : remplacer `public/polices/titre.woff2` et `texte.woff2`.

## Une vidéo = un dossier

`src/videos/<id>/`

| Fichier | Rôle |
|---|---|
| `script.txt` | texte dit, avec les balises de jeu entre crochets |
| `mots.json` | minutage mot à mot (écrit par `v voix`) |
| `voix.json` | prises, pauses, mots affichés autrement (écrit par `v voix importer`, modifiable) |
| `carte.json` | tempo du morceau (écrit par `v tempo`), pour une vidéo sur la musique |
| `cues.ts` | **tous les instants** : aucun numéro d'image ailleurs |
| `index.tsx` | l'image, exporte `Video` |

### Ce que `cues.ts` exporte (types : `src/lib/types.ts`)

| Export | Contenu |
|---|---|
| `FORMAT`, `IMAGES` | obligatoires : `'9:16'`, `'4:5'`, `'1:1'` ou `'16:9'` ; durée en images |
| `MOTS`, `PLAN` | mots et lignes de la voix |
| `TITRES` | grands textes non dits : `{ a, z, t, petit, accent }` |
| `TEXTES` | textes à lire posés dans le décor : `{ t, de, a }`, pour le contrôle de lecture |
| `CAM` | piste de caméra (flou, whooshes automatiques) |
| `SFX` | bruitages `[image, son, gain, position, ancrage]` |
| `MUSIQUE`, `CARTE`, `FIN_MUSIQUE` | musique, tempo, image du dernier coup |
| `COUVERTURE` | image de la vignette |

### S'accrocher aux mots

```ts
const V = voix(data);
V.M('PERSONNE')          // image où le mot commence (erreur claire s'il n'est pas dit)
V.M('avis', 2)           // deuxième occurrence
V.E("jusqu'au bout")     // image où la suite de mots finit
planLignes(V.MOTS, lignes(V, [
  ['Pourquoi PERSONNE ne regarde', 'PERSONNE'],          // texte de la ligne, mot en couleur
  ["votre vidéo jusqu'au bout ?", 'bout ?', { garde: 6 }], // garde : images tenues après le dernier mot
]))
```

`lignes` découpe la voix **dans l'ordre et sans trou** ; on peut s'arrêter avant la fin (la carte de fin prend le relais).

## La bibliothèque `src/lib/`

| Module | Contient |
|---|---|
| `motion.ts` | `ease`, `RESSORT`, `prog` (0 → 1), `fenetre` (0 → 1 → 0), `ressort`, `balance`, `bosse`, `mix`, `borne`, `hasard`, `flotte` |
| `camera.ts` | `creerCamera(format, départ).vers().fouet().coupe().secousse()`, `.a(f)`, `.vitesse(f)` ; `projette`, `retardTexte` |
| `moteur.tsx` | `Scene`, `Plan`, `Svg`, `Bloc`, `FlouBouge`, `Ciel`, `Brume`, `Sol`, `quadrillage`, `Boite`, `Ombre`, `face`, `useFormat` |
| `mots.ts`, `Phrase.tsx` | repères des mots, phrase écrite avec la voix |
| `titres.tsx` | grands textes sans voix |
| `rythme.ts` | `rythme(carte)` : `R.F(temps)` image, `R.f(temps)` instant exact, `R.T`, `R.grille` ; `pulse`, `compte` |
| `transitions.tsx` | `Volet`, `Iris`, `miseAuPoint` |
| `effets.tsx` | `Grain`, `Vignette`, `VoileTexte`, `Eclair`, `TraitsVitesse`, `Eclats`, `Onde`, `Confettis`, `Claque`, `Glitch` |
| `ui.tsx` | `Telephone`, `Carte`, `Bouton`, `Curseur`, `Compteur`, `Frappe`, `finFrappe` |
| `forme.ts` | `morph`, `fusion`, `division` entre tracés SVG |
| `Fin.tsx`, `Cadre.tsx` | carte de fin ; son et repères des zones cachées |

## Une scène minimale

```tsx
export const Video: React.FC<PropsCadre> = (p) => {
  const f = useCurrentFrame(), cam = CAM.a(f);
  return (
    <Cadre {...p}>
      <FlouBouge id="fb" v={CAM.vitesse(f)}>
        <Ciel cam={cam} haut="#D9D3FF" bas={C.papier} />
        <Scene cam={cam}><Sol cam={cam} x0={-3000} x1={6000} z0={-3000} z1={2000} dessin={quadrillage('#E9E4DA', '#DCD5C8')} /></Scene>
        <Brume cam={cam} couleur={C.papier} />
        <Scene cam={cam}><Plan x={0} y={-500} s={ressort(f, 5)}><Carte w={500} h={700} /></Plan></Scene>
      </FlouBouge>
      <Phrase f={f} MOTS={MOTS} plan={PLAN} theme={() => TT.clair} retard={retardTexte(CAM, f)} />
      <Fin f={f} t={T.fin} url={T.url} />
      <Grain f={f} />
    </Cadre>
  );
};
```

Repère : x à droite, **y vers le bas** (sol à 0, en l'air = négatif), z vers la caméra.

## Licences

Polices : SIL Open Font License (`public/polices/LICENCES.txt`). Bruitages : CC0 (`assets/sons/CREDITS.md`). Remotion est
gratuit pour les particuliers et les petites entreprises, payant au-delà : vérifier remotion.dev/license.
