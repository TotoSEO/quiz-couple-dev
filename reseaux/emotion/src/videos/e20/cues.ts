import type { Ambiance, Bruit } from '../../lib/types';
import { tourner, voyage } from '../../nuit/tournage';
import data from './mots.json';

export const FORMAT = '9:16' as const;
export const { V, M, E, MOTS, PLAN, T_FIN, IMAGES } = tourner(data, 'with the flu|crying|high school|toast|impress|messy room|all of it|they stay|the end|the good part|where it starts', { avant: ['thrown away', 'And they made'] });
export const X = { grippe: 0, larmes: 1900, tee: 3500, toast: 5000, scene: 7000, miroir: 8900, diner: 10700, placard: 12600 };
export const T = { pleure: M('crying'), tee: M('wearing that'), toast: M('And they made'), saute: M('toast'), scene: M('We spend'), ventre: M('We suck'), rire: M('We laugh'), cache: M('We hide'), voit: M('And then one day'), tout: M('sees all'), fini: M('They stop'), reste: M('And they stay'), pas: M("That isn't"), bon: M("That's the good"), debut: M("That's where") };
export const CAM = voyage([
  { t: 0, a: { x: 0, y: -400, ry: 9, zoom: 1.12 }, vers: { x: 30, y: -390, ry: 0, zoom: 1.28 } },
  { t: T.pleure, a: { x: X.larmes, y: -380, ry: -8, zoom: 1.2 }, vers: { ry: 0, y: -360, zoom: 1.36 } },
  { t: T.tee, a: { x: X.tee, y: -470, ry: 10, zoom: 1.06 }, vers: { ry: -6, zoom: 1.2 } },
  { t: T.toast, a: { x: X.toast, y: -430, ry: -10, zoom: 1.1 }, vers: { ry: 3, y: -450, zoom: 1.32 } },
  { t: T.scene, a: { x: X.scene, y: -450, ry: 6, zoom: 0.94 }, mode: 'coupe', vers: { ry: 0, zoom: 1.12 } },
  { t: T.ventre, a: { x: X.miroir, ry: -8, zoom: 1.12 }, d: 20, vers: { ry: 2, zoom: 1.24 } },
  { t: T.rire, a: { x: X.diner, y: -400, ry: 8, zoom: 1.14 }, d: 20, vers: { ry: -2, zoom: 1.26 } },
  { t: T.cache, a: { x: X.placard, ry: -8, zoom: 1.08 }, d: 20, via: [[T.voit + 12, { x: X.placard - 40, ry: 0, zoom: 1.0 }], [T.fini, { x: X.placard - 20, ry: 3, zoom: 1.08 }]], vers: { x: X.placard + 40, y: -330, ry: -3, zoom: 1.62 } },
], T_FIN);
export const SFX: Bruit[] = [[T.saute, 'b_boing2', -26], [T.scene - 2, 'm_click', -20], [T.tout - 4, 'w_boom', -20], [T.tout + 4, 'thump', -16], [T.tout + 12, 'thump_lo', -18], [T.tout + 18, 'i_soft', -20], [T.debut, 's_sparkle', -30]];
export const AMB: Ambiance[] = [['pluie', 0, T.pleure, -28], ['piece', T.pleure - 4, T.toast, -28], ['feu', T.toast - 4, T.scene, -30], ['foule', T.scene - 2, T.ventre, -28], ['piece', T.ventre - 4, T.rire, -30], ['foule', T.rire - 4, T.cache, -26], ['piece', T.cache - 4, IMAGES - 40, -28]];
export const COUVERTURE = 30;
