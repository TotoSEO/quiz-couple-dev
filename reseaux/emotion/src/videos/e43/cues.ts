import type { Ambiance, Bruit } from '../../lib/types';
import { tourner, voyage } from '../../nuit/tournage';
import data from './mots.json';

export const FORMAT = '9:16' as const;
export const { V, M, E, MOTS, PLAN, T_FIN, IMAGES } = tourner(data, "always cold|always hot|right now|an hour|in the shower|Never|to show up|to breathe|sings in the car|your other half|forgot to pack|still freezing", { max: 52 });
export const X = { lit: 0, parle: 2300, resto: 4500, gens: 7000, pluie: 9400, ponton: 11800, mere: 14100, auto: 16300, valises: 18700, pieds: 20900 };
export const T = { lui: M("He's always"), parle: M('She needs to'), heure: M('He needs'), tot: M("She's early"), douche: M('He says'), dessous: M('in the shower'), gens: M('Everybody said'), jamais: M('Never'), appris: M('But she taught'), souffle: M('And he taught'), mere: M("She's the reason"), auto: M("He's the reason"), moitie: M("Maybe you weren't"), valise: M('someone to bring'), oui: M('And yes') };
export const CAM = voyage([
  { t: 0, a: { x: X.lit, y: -400, ry: -7, zoom: 1.12 }, vers: { ry: 3, zoom: 1.24 } },
  { t: T.parle, a: { x: X.parle, y: -420, ry: 6, zoom: 1.06 }, vers: { ry: -2, zoom: 1.16 } },
  { t: T.tot, a: { x: X.resto - 20, y: -430, ry: -6, zoom: 1.12 }, via: [[T.douche, { x: X.resto + 60, ry: 0, zoom: 1.0 }]], vers: { x: X.resto + 120, ry: 4, zoom: 1.04 } },
  { t: T.gens, a: { x: X.gens, y: -430, ry: 5, zoom: 1.02 }, vers: { ry: -2, zoom: 1.12 } },
  { t: T.appris, a: { x: X.pluie, y: -430, ry: -6, zoom: 1.08 }, vers: { ry: 1, zoom: 1.18 } },
  { t: T.souffle, a: { x: X.ponton, y: -330, ry: 6, zoom: 1.1 }, vers: { ry: -1, zoom: 1.22 } },
  { t: T.mere, a: { x: X.mere, y: -430, ry: -5, zoom: 1.02 }, vers: { ry: 2, zoom: 1.1 } },
  { t: T.auto, a: { x: X.auto, y: -400, ry: 5, zoom: 1.0 }, vers: { ry: -1, zoom: 1.08 } },
  { t: T.moitie, a: { x: X.valises, y: -330, ry: -5, zoom: 0.96 }, vers: { ry: 1, zoom: 1.06 } },
  { t: T.oui, a: { x: X.pieds, y: -330, ry: 5, zoom: 1.04 }, vers: { ry: 0, zoom: 1.2 } },
], T_FIN);
export const SFX: Bruit[] = [[T.parle + 6, 'p_pop01', -29], [T.douche - 2, 'v_vibrate', -24], [T.dessous + 2, 's_sparkle', -31], [T.jamais, 'tampon', -20], [T.mere + 6, 'tic', -24], [T.auto + 6, 'p_pop01', -30], [T.valise + 14, 'thump_lo', -23], [T.oui + 14, 'w_little3', -26]];
export const AMB: Ambiance[] = [['vent', 0, T.parle, -27], ['horloge', T.parle - 4, T.tot, -25], ['foule', T.tot - 4, T.douche + 20, -25], ['eau', T.douche + 10, T.gens, -23], ['foule', T.gens - 4, T.appris, -24], ['pluie', T.appris - 4, T.souffle, -22], ['mer', T.souffle - 4, T.mere, -22], ['piece', T.mere - 4, T.auto, -28], ['route', T.auto - 4, T.moitie, -23], ['piece', T.moitie - 4, IMAGES - 40, -28]];
export const COUVERTURE = 60;
