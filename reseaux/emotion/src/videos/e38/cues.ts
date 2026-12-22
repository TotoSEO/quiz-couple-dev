import type { Ambiance, Bruit } from '../../lib/types';
import { tourner, voyage } from '../../nuit/tournage';
import data from './mots.json';

export const FORMAT = '9:16' as const;
export const { V, M, E, MOTS, PLAN, T_FIN, IMAGES } = tourner(data, "a ring|a plan|one Tuesday|crying with laughter|wearing her shoe|forgot the plan|on her chin|She said yes|when you're ready|on a Tuesday", { max: 54 });
export const X = { poche: 0, theatre: 2600, cuisine: 5400, oubli: 7900, menton: 9900, oui: 11800, vide: 14000, mardi: 16400 };
export const T = { mois: M('in his pocket'), plan: M('He had a plan'), plage: M('The beach'), soleil: M('The sunset'), violon: M('A guy with'), mardi: M('And then one'), assise: M('she was sitting'), rit: M('crying with'), chien: M('because the dog'), oubli: M('And he forgot'), oubli2: M('He forgot the'), oubli3: M('He forgot everything'), menton: M('She had'), oui: M('She said yes'), avant: M('before he'), grands: M('Big moments'), viennent: M('They come on') };
export const CAM = voyage([
  { t: 0, a: { x: X.poche, y: -400, ry: -7, zoom: 1.3 }, vers: { x: X.poche + 30, y: -440, ry: 2, zoom: 1.08 } },
  { t: T.plan, a: { x: X.theatre, y: -520, ry: 6, zoom: 0.9 }, vers: { ry: -2, zoom: 1.02 } },
  { t: T.mardi, a: { x: X.cuisine - 60, y: -420, ry: -6, zoom: 1.06 }, via: [[T.chien - 6, { x: X.cuisine - 20, y: -380, ry: 0, zoom: 1.16 }]], vers: { x: X.cuisine + 60, y: -330, ry: 3, zoom: 1.42 } },
  { t: T.oubli, a: { x: X.oubli, y: -470, ry: 6, zoom: 1.0 }, vers: { ry: -2, zoom: 1.12 } },
  { t: T.menton, a: { x: X.menton, y: -540, ry: -5, zoom: 1.5 }, d: 22, vers: { ry: 1, zoom: 1.66 } },
  { t: T.oui, a: { x: X.oui, y: -430, ry: 6, zoom: 1.1 }, vers: { ry: -1, zoom: 1.24 } },
  { t: T.grands, a: { x: X.vide, y: -500, ry: -6, zoom: 0.9 }, vers: { ry: 2, zoom: 1.0 } },
  { t: T.viennent, a: { x: X.mardi, y: -400, ry: 6, zoom: 1.08 }, vers: { ry: 0, zoom: 1.24 } },
], T_FIN);
export const SFX: Bruit[] = [[T.plage - 2, 'tampon', -25], [T.soleil - 2, 'tampon', -25], [T.violon - 2, 'tampon', -25], [T.oubli + 8, 'souffle', -25], [T.oubli2 + 6, 'souffle', -26], [T.avant - 20, 's_sparkle', -26], [T.grands + 14, 'm_click', -23]];
export const AMB: Ambiance[] = [['ville', 0, T.plan, -26], ['piece', T.plan - 4, T.mardi, -28], ['eau', T.mardi - 4, T.oubli, -29], ['vent', T.oubli - 4, T.menton, -24], ['piece', T.menton - 4, T.grands, -27], ['vent', T.grands - 4, T.viennent, -27], ['grillons', T.viennent - 4, IMAGES - 40, -25]];
export const COUVERTURE = 20;
