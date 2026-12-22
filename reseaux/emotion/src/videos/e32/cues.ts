import type { Ambiance, Bruit } from '../../lib/types';
import { tourner, voyage } from '../../nuit/tournage';
import data from './mots.json';

export const FORMAT = '9:16' as const;
export const { V, M, E, MOTS, PLAN, T_FIN, IMAGES } = tourner(data, "twelve inches|No ticket|an ocean|who's cold|the right words|open your hand|That's all", { max: 52 });
export const X = { canape: 0, monde: 2400, objets: 4500, ocean: 6900, tele: 9500, mains: 11600, froid: 13500, annee: 15700, mots: 17600, ouvre: 19500, fin: 21700 };
export const T = { court: M("It's the shortest"), billet: M('No ticket'), avion: M('No plane'), passeport: M('No passport'), nuits: M('And some nights'), ocean: M('it might as well'), tele: M("You're both looking"), attend: M("You're both waiting"), froid: M('You both think'), annee: M("You don't have to fix"), mots: M("You don't have to find"), ouvre: M('Just open'), pose: M('and put it down'), douze: M('Twelve inches', 2), tout: M("That's all") };
export const CAM = voyage([
  { t: 0, a: { x: X.canape, y: -360, ry: -7, zoom: 1.18 }, vers: { ry: 1, zoom: 1.32 } },
  { t: T.court, a: { x: X.monde, y: -430, ry: 6, zoom: 0.94 }, vers: { ry: -2, zoom: 1.1 } },
  { t: T.billet, a: { x: X.objets - 60, y: -430, ry: -5, zoom: 1.12 }, d: 22, vers: { x: X.objets + 60, ry: 5, zoom: 1.18 } },
  { t: T.nuits, a: { x: X.ocean, y: -400, ry: 6, zoom: 1.3 }, vers: { ry: -2, zoom: 0.84 } },
  { t: T.tele, a: { x: X.tele, y: -430, ry: -6, zoom: 1.04 }, vers: { ry: 2, zoom: 1.16 } },
  { t: T.attend, a: { x: X.mains, y: -400, ry: 5, zoom: 1.16 }, vers: { ry: -2, zoom: 1.26 } },
  { t: T.froid, a: { x: X.froid, y: -430, ry: -7, zoom: 0.98 }, vers: { ry: 2, zoom: 1.1 } },
  { t: T.annee, a: { x: X.annee, y: -440, ry: 6, zoom: 1.0 }, d: 20, vers: { ry: -1, zoom: 1.12 } },
  { t: T.mots, a: { x: X.mots, y: -450, ry: -5, zoom: 1.08 }, d: 20, vers: { ry: 3, zoom: 1.2 } },
  { t: T.ouvre, a: { x: X.ouvre, y: -400, ry: 6, zoom: 1.0 }, d: 20, vers: { ry: 0, zoom: 1.2 } },
  { t: T.douze, a: { x: X.fin, y: -380, ry: -6, zoom: 1.12 }, d: 24, vers: { ry: 0, zoom: 1.36 } },
], T_FIN);
export const SFX: Bruit[] = [[T.billet + 10, 'y_card', -26], [T.avion + 6, 'w_little3', -28], [T.passeport + 10, 'tampon', -24], [T.pose + 12, 'thump_lo', -23], [T.douze + 14, 's_sparkle', -28]];
export const AMB: Ambiance[] = [['piece', 0, T.court, -27], ['vent', T.court - 6, T.nuits, -25], ['mer', T.nuits - 6, T.tele, -19], ['foule', T.tele - 4, T.attend, -30], ['horloge', T.attend - 4, T.froid, -22], ['vent', T.froid - 4, T.annee, -21], ['piece', T.annee - 4, T.douze, -27], ['feu', T.douze - 8, IMAGES - 40, -25]];
export const COUVERTURE = 40;
