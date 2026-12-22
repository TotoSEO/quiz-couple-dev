// Formats, distance focale et zones sûres. Aucune dépendance : lisible aussi par les scripts.
//
// 9:16 : marges mesurées sur le gabarit officiel « In-Feed Standard » de TikTok Ads (720 × 1280, ramené à
// 1080 × 1920 : haut 240, bas 660, côtés 120, colonne des boutons 180 de plus à partir de y = 840), élargies aux
// valeurs couramment données pour Reels (14 % en haut, 35 % en bas). Une légende de 4 lignes ou un encart produit
// remonte encore le bas (jusqu'à ≈ 1 010 px) : garder l'essentiel au-dessus de y = 900 si la vidéo sera sponsorisée.
export type FormatId = '9:16' | '4:5' | '1:1' | '16:9';
export type Format = {
  id: FormatId;
  L: number;
  H: number;
  cx: number;
  cy: number;
  /** Distance focale (px) : plus petite = perspective plus marquée. */
  focale: number;
  /** Marges où ne rien poser d'important. */
  marge: { haut: number; bas: number; cote: number };
  /** Colonne des boutons du réseau : px de plus à droite, à partir de cette ordonnée. */
  colonne?: { largeur: number; y: number };
  /** Bloc de texte principal : même marge des deux côtés, sinon le texte paraît décentré. */
  texte: { haut: number; marge: number };
};

const f = (id: FormatId, L: number, H: number, focale: number, marge: Format['marge'], texte: Format['texte'], colonne?: Format['colonne']): Format => ({
  id, L, H, cx: L / 2, cy: H / 2, focale, marge, texte, colonne,
});

export const FORMATS: Record<FormatId, Format> = {
  '9:16': f('9:16', 1080, 1920, 1600, { haut: 270, bas: 672, cote: 120 }, { haut: 290, marge: 150 }, { largeur: 180, y: 840 }),
  '4:5': f('4:5', 1080, 1350, 1500, { haut: 80, bas: 80, cote: 80 }, { haut: 100, marge: 110 }),
  '1:1': f('1:1', 1080, 1080, 1400, { haut: 70, bas: 70, cote: 70 }, { haut: 80, marge: 100 }),
  '16:9': f('16:9', 1920, 1080, 2000, { haut: 60, bas: 110, cote: 100 }, { haut: 80, marge: 240 }),
};

export const FPS = 30;
export const formatDe = (L: number, H: number): Format =>
  Object.values(FORMATS).find((x) => x.L === L && x.H === H) ?? { ...FORMATS['9:16'], L, H, cx: L / 2, cy: H / 2 };
