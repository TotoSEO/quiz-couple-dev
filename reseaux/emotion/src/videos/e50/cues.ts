import type { Ambiance, Bruit } from '../../lib/types';
import { tourner, voyage } from '../../nuit/tournage';
import data from './mots.json';

export const FORMAT = '9:16' as const;
export const { V, M, E, MOTS, PLAN, T_FIN, IMAGES } = tourner(data, "in March|boxes in the hallway|the books|the lamp|very polite|the same photo|His eyes are closed|ketchup|laughed|unpacked one box", { max: 52 });
export const X = { etages: 0, couloir: 2600, porte: 5000, mains: 7300, photo: 9500, rire: 11700, calme: 14000, carton: 16400 };
export const T = { avril: M('By April'), livres: M('She was taking'), lampe: M('He was taking'), poli: M('They were being'), tous: M('And then they both'), photo: M("It's a terrible"), yeux: M('His eyes'), ketchup: M("She's got"), assis: M('And they sat'), rire: M('and laughed'), soir: M("They didn't fix"), peu: M("They didn't even"), carton: M('They just') };
export const CAM = voyage([
  { t: 0, a: { x: X.etages, y: -770, ry: -7, zoom: 0.86 }, vers: { y: -850, ry: 2, zoom: 1.0 } },
  { t: T.avril, a: { x: X.couloir, y: -420, ry: 5, zoom: 0.98 }, vers: { ry: -2, zoom: 1.1 } },
  { t: T.livres, a: { x: X.porte - 40, y: -420, ry: -5, zoom: 0.98 }, via: [[T.poli, { x: X.porte, ry: 0, zoom: 1.04 }]], vers: { ry: 3, zoom: 1.12 } },
  { t: T.tous, a: { x: X.mains, y: -330, ry: 4, zoom: 0.94 }, vers: { ry: -1, zoom: 1.08 } },
  { t: T.photo, a: { x: X.photo, y: -390, ry: -4, zoom: 1.08 }, via: [[T.yeux, { x: X.photo - 90, y: -420, ry: 0, zoom: 1.4 }], [T.ketchup, { x: X.photo + 110, y: -390, zoom: 1.5 }]], vers: { x: X.photo + 60, zoom: 1.24 } },
  { t: T.assis, a: { x: X.rire, y: -390, ry: 5, zoom: 1.06 }, vers: { ry: -2, zoom: 1.2 } },
  { t: T.soir, a: { x: X.calme, y: -430, ry: -4, zoom: 0.86 }, vers: { ry: 2, zoom: 0.98 } },
  { t: T.carton, a: { x: X.carton, y: -360, ry: 5, zoom: 1.02 }, vers: { ry: 0, zoom: 1.18 } },
], T_FIN);
export const SFX: Bruit[] = [[12, 'thump_lo', -25], [T.avril + 10, 'thump_lo', -21], [T.avril + 22, 'thump_lo', -23], [T.poli + 6, 'p_pop01', -30], [T.poli + 18, 'p_pop01', -31], [T.photo, 'photo', -23], [T.yeux + 6, 'stylo', -25], [T.ketchup + 6, 'stylo', -25], [T.carton + 8, 'bande', -21], [T.carton + 20, 's_sparkle', -29]];
export const AMB: Ambiance[] = [['pluie', 0, T.avril, -24], ['piece', T.avril - 4, T.tous, -26], ['horloge', T.tous - 4, T.assis, -26], ['piece', T.assis - 4, IMAGES - 40, -27]];
export const COUVERTURE = 60;
