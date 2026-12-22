// Ce que cues.ts peut exporter. Les scripts (son, contrôle, rendu) ne lisent que ces listes : une seule source.
//   FORMAT, IMAGES (obligatoires) · SFX · CAM · MOTS + PLAN (voix) · TITRES (textes sans voix) · TEXTES (textes posés
//   dans le monde, à lire) · MUSIQUE · CARTE + FIN_MUSIQUE (vidéo sur un morceau) · COUVERTURE (image de vignette)

/** [image (fractions permises), son, gain dB, position gauche −1 … droite +1, ancrage].
 * 0 dB = aussi fort que la voix. Ancrage : 'debut' (clic, pop), 'pic' (whoosh calé sur la vitesse maximale), 'fin' (montée). */
export type Bruit = [image: number, son: string, gain: number, pan?: number, ancre?: 'debut' | 'pic' | 'fin'];

/** Fond sonore synthétisé (scripts/ambiances.py) : [nom, de, a (images), gain dB sous la voix]. */
export type Ambiance = [nom: string, de: number, a: number, gain: number];

/** Fichier dans assets/musiques. role 'fond' : baissée sous la voix. 'premier' : la musique mène, les bruitages dessous. */
export type Musique = { fichier: string; debut?: number; role: 'fond' | 'premier' };

/** Texte à lire posé dans le décor : entièrement écrit à l'image `de`, sorti (ou caché) à l'image `a`. */
export type Texte = { t: string; de: number; a: number };

/** a : entrée, z : début de sortie (images). « | » : retour à la ligne. petit : ligne d'introduction au-dessus. */
export type Titre = { a: number; z: number; t: string; petit?: string; accent?: string; taille?: number; haut?: number };
export const ECART = 2.6; // images entre deux mots d'un titre
export const POSE = 10;
const nb = (s = '') => s.replace(/\|/g, ' ').split(/\s+/).filter(Boolean).length;
/** Image où un titre est entièrement écrit. */
export const titreEcrit = (l: Titre) => l.a + (nb(l.t) + nb(l.petit) - 1) * ECART + POSE;
