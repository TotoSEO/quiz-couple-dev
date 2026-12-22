import type { Ambiance, Bruit } from '../../lib/types';
import { tourner, voyage } from '../../nuit/tournage';
import data from './mots.json';

export const FORMAT = '9:16' as const;
export const { V, M, E, MOTS, PLAN, T_FIN, IMAGES } = tourner(data, "the hands|four floors|your hair|your dress|didn't shake|in the car|without even waking up|spots on them|buttons|a glass of water|exactly where you are", { max: 52 });
export const X = { visage: 0, cartons: 2300, cheveux: 4600, robe: 6700, papiers: 8900, volant: 11100, nuit: 13400, taches: 15700, bouton: 17900, verre: 20000, noir: 22200 };
export const T = { sourire: M('Their smile'), mains: M('Nobody ever'), portent: M('But those'), etage: M('up four'), cheveux: M('They held'), robe: M('They zipped'), signe: M('They signed'), tremble: M('until later'), nuit: M('They look'), dort: M('without even'), jour: M('One day'), taches: M('spots'), bouton: M("They'll be slow"), verre: M("They'll tremble"), noir: M('And in the dark'), sait: M('exactly') };
export const CAM = voyage([
  { t: 0, a: { x: X.visage, y: -420, ry: -6, zoom: 1.16 }, via: [[T.sourire, { ry: 1, zoom: 1.2 }], [T.mains - 14, { ry: 2, zoom: 1.22 }], [T.mains + 26, { y: 330, ry: 0, zoom: 1.04 }]], vers: { y: 330, ry: -2, zoom: 1.12 } },
  { t: T.portent, a: { x: X.cartons, y: -330, ry: 5, zoom: 1.0 }, vers: { ry: -2, zoom: 1.1 } },
  { t: T.cheveux, a: { x: X.cheveux, y: -330, ry: -5, zoom: 1.2 }, vers: { ry: 1, zoom: 1.36 } },
  { t: T.robe, a: { x: X.robe, y: -300, ry: 5, zoom: 1.0 }, vers: { y: -380, ry: -1, zoom: 1.08 } },
  { t: T.signe, a: { x: X.papiers, y: -330, ry: -5, zoom: 1.0 }, vers: { ry: 1, zoom: 1.1 } },
  { t: T.tremble, a: { x: X.volant, y: -330, ry: 5, zoom: 1.0 }, vers: { ry: 0, zoom: 1.1 } },
  { t: T.nuit, a: { x: X.nuit, y: -330, rz: -5, ry: 0, zoom: 0.98 }, vers: { rz: 2, zoom: 1.12 } },
  { t: T.jour, a: { x: X.taches, y: -330, ry: -5, zoom: 1.04 }, vers: { ry: 2, zoom: 1.18 } },
  { t: T.bouton, a: { x: X.bouton, y: -330, ry: 5, zoom: 1.04 }, vers: { ry: 0, zoom: 1.12 } },
  { t: T.verre, a: { x: X.verre, y: -330, ry: -4, zoom: 1.04 }, vers: { ry: 1, zoom: 1.12 } },
  { t: T.noir, a: { x: X.noir, y: -330, ry: 4, zoom: 1.0 }, vers: { ry: 0, zoom: 1.14 } },
], T_FIN);
export const SFX: Bruit[] = [[T.sourire, 's_sparkle', -31], [T.portent + 22, 'thump_lo', -23], [T.robe + 10, 'bande', -25], [T.signe + 8, 'stylo', -20], [T.verre + 14, 'g_glass5', -32], [T.sait + 6, 'coeur', -18]];
export const AMB: Ambiance[] = [['piece', 0, T.portent, -28], ['piece', T.portent - 4, T.cheveux, -28], ['eau', T.cheveux - 4, T.robe, -26], ['piece', T.robe - 4, T.signe, -28], ['hopital', T.signe - 4, T.tremble, -24], ['pluie', T.tremble - 4, T.nuit, -21], ['horloge', T.nuit - 4, T.jour, -25], ['oiseaux', T.jour - 4, T.noir, -27], ['coeur', T.noir - 4, IMAGES - 40, -21]];
export const COUVERTURE = 40;
