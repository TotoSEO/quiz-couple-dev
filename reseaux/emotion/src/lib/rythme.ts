// Vidéo calée sur un morceau : tout s'écrit en temps musicaux, convertis ici en images. Si le morceau change, seule la
// carte (carte.json, écrite par scripts/tempo.py) change : image et bruitages suivent.
import { FPS } from './formats';

/** offset : instant (s) du temps 0 dans la vidéo. debut : seconde du fichier posée sur l'image 0. beats : si tempo variable. */
export type Carte = { titre: string; bpm: number; offset: number; debut?: number; beats?: number[]; musique?: string; source?: string };

export const rythme = (c: Carte) => {
  const T = 60 / c.bpm;
  const bs = c.beats && c.beats.length > 1 ? c.beats : null;
  const t = (b: number) => {
    if (!bs) return c.offset + b * T;
    if (b <= 0) return bs[0] + b * T;
    if (b >= bs.length - 1) return bs[bs.length - 1] + (b - bs.length + 1) * T;
    const i = Math.floor(b);
    return bs[i] + (bs[i + 1] - bs[i]) * (b - i);
  };
  const f = (b: number) => t(b) * FPS;
  /** Image la plus proche du temps b : c'est là que tombe le coup à l'écran. */
  const F = (b: number) => Math.round(f(b));
  return {
    ...c, t, f, F,
    /** Durée d'un temps, en images. */
    T: T * FPS,
    /** Images des temps a, a + pas… < z. */
    grille: (a: number, z: number, pas = 1) => {
      const out: number[] = [];
      for (let b = a; b < z - 1e-6; b += pas) out.push(F(b));
      return out;
    },
  };
};
export type Rythme = ReturnType<typeof rythme>;

/** Impulsion : 1 sur l'image du coup, puis retombe. À doser (échelle × 1,02 à 1,06) : tout ce qui pulse fatigue. */
export const pulse = (f: number, coups: number[], chute = 4) => {
  let k = 0;
  for (const c of coups) if (f >= c) k = Math.max(k, Math.exp(-(f - c) / chute));
  return k;
};
/** Nombre de coups déjà passés. */
export const compte = (f: number, coups: number[]) => coups.reduce((n, c) => n + (f >= c ? 1 : 0), 0);
