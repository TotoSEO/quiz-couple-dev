// Règles de mouvement. Durées en images à 30 i/s : apparition 4–8, entrée 10–15, transformation 15–24, changement de
// scène 18–30. Les sorties sont plus courtes que les entrées. Rien n'est linéaire, sauf les dérives lentes.
import { Easing, interpolate, spring } from 'remotion';
import { FPS } from './formats';

export type Courbe = (t: number) => number;
export const ease = {
  out: Easing.bezier(0, 0, 0.3, 1), // entrée : arrive vite, se pose
  in: Easing.bezier(0.4, 0.14, 1, 1), // sortie : part doucement, accélère
  std: Easing.bezier(0.4, 0.14, 0.3, 1), // déplacement d'un point à un autre
  emph: Easing.bezier(0.05, 0.7, 0.1, 1), // entrée marquée
  back: Easing.bezier(0.34, 1.56, 0.64, 1), // léger dépassement
  fouet: (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2), // coup de fouet
  lin: (t: number) => t,
  doux: (t: number) => 0.5 - 0.5 * Math.cos(Math.PI * t), // dérive lente
};

/** Ressorts : vif (interface), rebond (objets joueurs), doux (grands plans), ferme (sans dépassement). */
export const RESSORT = {
  vif: { damping: 16, stiffness: 170, mass: 0.8 },
  rebond: { damping: 10, stiffness: 160, mass: 0.7 },
  doux: { damping: 20, stiffness: 80, mass: 1 },
  ferme: { damping: 200, stiffness: 140, mass: 1 },
};

export const borne = (t: number, a = 0, b = 1) => Math.min(b, Math.max(a, t));
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/** 0 → 1 entre les images debut et debut + duree. */
export const prog = (f: number, debut: number, duree: number, e: Courbe = ease.std) =>
  interpolate(f, [debut, debut + Math.max(0.001, duree)], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: e });

/** Visible de a à b : 0 → 1 → 0 avec entrée et sortie de d images. */
export const fenetre = (f: number, a: number, b: number, d = 8) => Math.min(prog(f, a, d, ease.out), 1 - prog(f, b - d, d, ease.in));

/** Ressort démarrant à debut. Peut dépasser 1 : ne jamais déclencher un évènement sur un seuil de cette valeur. */
export const ressort = (f: number, debut: number, cfg = RESSORT.vif) => (f < debut ? 0 : spring({ frame: f - debut, fps: FPS, config: cfg }));

/** Oscillation amortie : ce qui bouge encore un peu quand l'objet s'est posé. */
export const balance = (f: number, debut: number, amp: number, freq = 0.45, frein = 0.13) =>
  f < debut ? 0 : amp * Math.exp(-(f - debut) * frein) * Math.sin((f - debut) * freq * Math.PI);

/** 0 → 1 → 0 sur la durée. */
export const bosse = (f: number, debut: number, duree: number) => (f < debut || f > debut + duree ? 0 : Math.sin((Math.PI * (f - debut)) / duree));

/** Hasard reproductible (jamais Math.random : deux rendus de la même image doivent être identiques). */
export const hasard = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
export const flotte = (graine: number, f: number) =>
  Math.sin(f * 0.061 + graine * 12.9898) * 0.6 + Math.sin(f * 0.037 + graine * 78.233) * 0.4;
