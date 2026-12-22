import type { Ambiance, Bruit } from '../../lib/types';
import { tourner, voyage } from '../../nuit/tournage';
import data from './mots.json';

export const FORMAT = '9:16' as const;
export const { V, M, E, MOTS, PLAN, T_FIN, IMAGES } = tourner(data, "a little boring|by the phone|in your stomach|flowers|calls at eight|in storms|the catch|familiar|isn't boredom|whole body|the bags down", { avant: ['might feel', 'and then flowers', 'Just someone'] });
export const X = { puzzle: 0, tel: 1250, noeud: 2250, fleurs: 3350, huit: 4700, orage: 6900, calme: 9000, sous: 11200, sacs: 13400 };
export const T = { tel: M('No waiting'), noeud: M('No knot'), trois: M('No three'), fleurs: M('and then flowers'), huit: M('Just someone'), appelle: M('And calls'), orage: M('If you grew'), calme: M('calm feels'), piege: M("You'll look"), dispute: M('You might even'), temps: M('Give it time'), silence: M('That quiet'), corps: M("It's your whole"), sacs: M('putting') };
export const CAM = voyage([
  { t: 0, a: { x: 0, y: -400, ry: -9, zoom: 1.16 }, vers: { ry: 3, y: -380, zoom: 1.36 } },
  { t: T.tel, a: { x: X.tel, y: -400, ry: 8, zoom: 1.24 }, d: 16, vers: { ry: 0, zoom: 1.24 } },
  { t: T.noeud, a: { x: X.noeud, y: -460, ry: -8, zoom: 1.24 }, d: 16, vers: { ry: 2, zoom: 1.4 } },
  { t: T.trois, a: { x: X.fleurs, y: -440, ry: 8, zoom: 1.08 }, d: 16, vers: { ry: -2, zoom: 1.24 } },
  { t: T.huit, a: { x: X.huit, y: -450, ry: -8, zoom: 1.08 }, vers: { ry: 2, y: -470, zoom: 1.3 } },
  { t: T.orage, a: { x: X.orage, y: -470, ry: 8, zoom: 1.1 }, mode: 'coupe', vers: { ry: 0, zoom: 1.24 } },
  { t: T.calme, a: { x: X.calme, y: -470, ry: -4, zoom: 1.2 }, mode: 'coupe', vers: { ry: 2, zoom: 0.94 } },
  { t: T.piege, a: { x: X.sous - 40, y: -360, ry: 8, zoom: 1.2 }, d: 24, via: [[T.dispute, { x: X.sous + 20, y: -430, ry: 0, zoom: 1.16 }]], vers: { x: X.sous + 30, y: -450, ry: -3, zoom: 1.3 } },
  { t: T.temps, a: { x: X.sacs, y: -430, ry: 6, zoom: 1.26 }, vers: { ry: -2, y: -430, zoom: 0.96 } },
], T_FIN);
export const SFX: Bruit[] = [[T.appelle - 2, 'v_vibrate', -22], [T.appelle + 12, 'v_vibrate', -24], [T.orage + 8, 'i_impact', -20], [T.orage + 11, 'subdrop', -18], [T.dispute + 14, 'souffle', -26], ...[0, 1, 2, 3].map((i): Bruit => [T.corps - 4 + i * 17, 'thump_lo', -21])];
export const AMB: Ambiance[] = [['piece', 0, T.tel, -27], ['horloge', 0, T.tel, -27], ['piece', T.tel - 4, T.huit, -29], ['piece', T.huit - 4, T.orage, -27], ['pluie', T.orage - 4, T.calme + 2, -17], ['grillons', T.calme, T.piege + 4, -27], ['piece', T.piege, T.temps, -27], ['mer', T.temps - 6, IMAGES - 40, -24]];
export const COUVERTURE = 40;
