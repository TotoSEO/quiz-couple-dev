import type { Ambiance, Bruit } from '../../lib/types';
import { tourner, voyage } from '../../nuit/tournage';
import data from './mots.json';

export const FORMAT = '9:16' as const;
export const { V, M, E, MOTS, PLAN, T_FIN, IMAGES } = tourner(data, "the first one|Good|eyes closed|the ground|the empty closet|say hi anyway|been hurt|the brave one", { max: 52 });
export const X = { arbre: 0, saut: 2600, sol: 5000, prix: 6900, placard: 8800, disque: 10700, cafe: 12700, tous: 15200, brave: 18000 };
export const T = { bien: M('Good'), yeux: M('The first one', 2), saute: M('You jumped'), dit: M('had told you'), sol: M('And then you found'), prix: M('Now you know'), placard: M('You know the empty'), chanson: M('You know the songs'), stop: M('stop playing'), jour: M('And one day'), tremble: M('and your hands'), hi: M('and you say'), tous: M('Anyone can'), celle: M('That one'), brave: M("That's the brave") };
export const CAM = voyage([
  { t: 0, a: { x: X.arbre, y: -430, ry: -7, zoom: 1.12 }, vers: { x: X.arbre, y: -470, ry: 2, zoom: 1.32 } },
  { t: T.yeux, a: { x: X.saut - 120, y: -1290, ry: 7, zoom: 1.1 }, via: [[T.saute, { x: X.saut - 40, ry: 0, zoom: 1.16 }]], vers: { x: X.saut + 110, y: 260, ry: -4, zoom: 1.0 } },
  { t: T.sol, a: { x: X.sol, y: -330, ry: 6, zoom: 1.16 }, d: 20, vers: { ry: -2, zoom: 1.26 } },
  { t: T.prix, a: { x: X.prix, y: -430, ry: -6, zoom: 1.08 }, vers: { ry: 2, zoom: 1.18 } },
  { t: T.placard, a: { x: X.placard, y: -480, ry: 6, zoom: 1.06 }, d: 22, vers: { ry: -1, zoom: 1.18 } },
  { t: T.chanson, a: { x: X.disque, y: -400, ry: -6, zoom: 1.16 }, d: 22, vers: { ry: 2, zoom: 1.26 } },
  { t: T.jour, a: { x: X.cafe - 60, y: -440, ry: 7, zoom: 1.06 }, via: [[T.tremble + 4, { x: X.cafe - 90, y: -420, ry: 0, zoom: 1.4 }]], vers: { x: X.cafe, y: -440, ry: -3, zoom: 1.2 } },
  { t: T.tous, a: { x: X.tous, y: -620, ry: 5, zoom: 0.9 }, vers: { ry: -2, zoom: 1.0 } },
  { t: T.celle, a: { x: X.brave - 100, y: -470, ry: -6, zoom: 1.02 }, vers: { x: X.brave - 60, y: -450, ry: 1, zoom: 1.32 } },
], T_FIN);
export const SFX: Bruit[] = [[T.saute + 2, 'souffle', -22], [T.sol - 2, 'thump_lo', -14], [T.sol - 1, 'subdrop', -24], [T.stop + 2, 'bande', -21], [T.tremble + 6, 'g_glass5', -30], [T.tremble + 16, 'g_glass5', -31], [T.brave - 4, 'coeur', -22]];
export const AMB: Ambiance[] = [['oiseaux', 0, T.yeux, -23], ['vent', T.yeux - 4, T.sol, -19], ['piece', T.sol, T.chanson, -27], ['vinyle', T.chanson - 4, T.stop, -22], ['foule', T.jour - 4, T.tous, -24], ['vent', T.tous - 4, IMAGES - 40, -23]];
export const COUVERTURE = 50;
