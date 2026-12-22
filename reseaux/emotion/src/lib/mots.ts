// Minutage mot à mot de la voix (mots.json, écrit par scripts/voix.py). Toute l'animation s'accroche à ces mots :
// si la voix change, tout se recale. Fichier sans React : lu aussi par les scripts de son et de contrôle.
import { FPS } from './formats';

export type Mot = { t: string; s: number; e: number; i: number; f: number; fe: number };
type Data = { duree: number; mots: { t: string; s: number; e: number }[] };

export const norme = (s: string) => s.toLowerCase().replace(/’/g, "'").replace(/[ \u00A0\u202F?!:;.,…«»"]/g, '').trim();

export const voix = (data: Data) => {
  const MOTS: Mot[] = data.mots.map((m, i) => ({ ...m, i, f: Math.round(m.s * FPS), fe: Math.round(m.e * FPS) }));
  /** Indice du premier mot d'une suite de mots (n-ième occurrence). Échoue si elle n'est pas dite : jamais de repère deviné. */
  const at = (phrase: string, n = 1): number => {
    const veut = phrase.split(/\s+/).map(norme).filter(Boolean);
    let k = 0;
    for (let i = 0; i + veut.length <= MOTS.length; i++) if (veut.every((w, j) => norme(MOTS[i + j].t) === w || (j === veut.length - 1 && norme(MOTS[i + j].t).startsWith(w + "'"))) && ++k === n) return i;
    throw new Error(`Repère introuvable dans la voix : « ${phrase} » n° ${n}`);
  };
  return {
    MOTS,
    at,
    /** Image où commence la suite de mots. */
    M: (phrase: string, n = 1) => MOTS[at(phrase, n)].f,
    /** Image où finit la suite de mots. */
    E: (phrase: string, n = 1) => MOTS[at(phrase, n) + phrase.split(/\s+/).filter((w) => norme(w)).length - 1].fe,
    FIN: MOTS[MOTS.length - 1].fe,
  };
};

/**
 * Une ligne à l'écran : de, a = indices du premier et du dernier mot. accent : indices des mots en couleur.
 * garde : images tenues après le dernier mot (pour vider l'écran avant la ligne suivante). cite : met la ligne entre « ».
 */
export type Ligne = { de: number; a: number; accent?: number[]; garde?: number; haut?: number; taille?: number; cite?: boolean };
export type LignePlan = Ligne & { debut: number; fin: number };

/** Écrit les lignes par leur texte : lignes(V, [['Première ligne,', 'mot accentué'], ['deuxième ligne.']]) */
export const lignes = (V: ReturnType<typeof voix>, textes: (string | [string, string?, Partial<Ligne>?])[]): Ligne[] => {
  let i = 0;
  return textes.map((q) => {
    const [texte, accent, plus] = typeof q === 'string' ? [q] : q;
    const mots = texte.split(/\s+/).filter((w) => norme(w));
    mots.forEach((w, j) => {
      const dit = V.MOTS[i + j]?.t ?? '(fin)';
      if (norme(dit) !== norme(w)) throw new Error(`Ligne « ${texte} » : « ${w} » attendu, la voix dit « ${dit} » (mot ${i + j}).`);
    });
    const l: Ligne = { de: i, a: i + mots.length - 1, ...plus };
    if (accent) {
      const c = accent.split(/\s+/).map(norme);
      const k = mots.findIndex((_, j) => c.every((w, n) => norme(mots[j + n] ?? '') === w));
      if (k < 0) throw new Error(`Ligne « ${texte} » : accent « ${accent} » introuvable.`);
      l.accent = c.map((_, n) => l.de + k + n);
    }
    i += mots.length;
    return l;
  });
};

export const AVANCE = 3; // un mot apparaît 3 images avant d'être dit : l'œil et l'oreille tombent ensemble
export const ENTREE = 7;
export const SORTIE = 6;
const TENUE = 12; // images où une ligne reste entière et nette avant de sortir (la suivante attend)

export const planLignes = (MOTS: Mot[], ls: Ligne[]): LignePlan[] => {
  let libre = -Infinity;
  return ls.map((l, k) => {
    const debut = Math.max(MOTS[l.de].f - AVANCE, libre);
    const dite = MOTS[l.a].fe;
    const nette = Math.max(MOTS[l.a].f - AVANCE, debut) + ENTREE;
    const suite = ls[k + 1];
    let fin = Infinity;
    if (suite) {
      const s = MOTS[suite.de].f - AVANCE;
      fin = Math.max(s - SORTIE - 1, nette + TENUE);
      if (s - dite > 75) fin = Math.min(fin, Math.max(dite + 45, nette + TENUE)); // long silence : l'écran se vide
    }
    if (l.garde !== undefined) fin = Math.min(fin, Math.max(dite + l.garde, nette + TENUE));
    libre = fin + SORTIE + 1;
    return { ...l, debut, fin };
  });
};
