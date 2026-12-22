import type { Ambiance, Bruit } from '../../lib/types';
import { tourner, voyage } from '../../nuit/tournage';
import data from './mots.json';

export const FORMAT = '9:16' as const;
export const { V, M, E, MOTS, PLAN, T_FIN, IMAGES } = tourner(data, "with gold|make them shine|make it through|got lucky|Look closer|see the door|finish his sentence|That's gold", { avant: ["You'll just see"], max: 52 });
export const X = { bol: 0, ramasse: 1900, recolle: 3700, brille: 3700, nuit: 5700, diner: 7900, chaise: 10100, phrase: 12000, or: 13900 };
export const T = { casse: M('breaks'), jette: M('some people'), remet: M('They put it'), or: M('with gold'), cache: M("They don't hide"), brille: M('They make them'), nuit: M('Every couple'), passe: M("they almost"), diner: M("They won't tell"), rit: M("You'll just see"), chance: M('got lucky'), pres: M('Look closer'), chaise: M('Look at how he'), porte: M('so she can'), attend: M('Look at how she'), finit: M('to finish'), pas: M("That's not luck"), cest: M("That's gold") };
export const CAM = voyage([
  { t: 0, a: { x: X.bol, y: -470, ry: -8, zoom: 1.3 }, vers: { x: X.bol, y: -330, ry: 3, zoom: 1.16 } },
  { t: T.jette, a: { x: X.ramasse, y: -350, ry: 8, zoom: 1.24 }, d: 22, vers: { ry: -2, zoom: 1.36 } },
  { t: T.remet, a: { x: X.recolle, y: -420, ry: -8, zoom: 1.2 }, d: 22, via: [[T.or, { ry: -2, zoom: 1.34 }], [T.cache, { ry: 4, zoom: 1.3 }]], vers: { x: X.recolle, y: -470, ry: 0, zoom: 1.06 } },
  { t: T.nuit, a: { x: X.nuit - 60, y: -470, ry: 8, zoom: 1.02 }, vers: { x: X.nuit + 20, ry: -3, zoom: 1.14 } },
  { t: T.diner, a: { x: X.diner, y: -420, ry: -6, zoom: 0.94 }, d: 24, via: [[T.rit, { ry: 0, zoom: 1.02 }], [T.chance + 10, { x: X.diner + 30, y: -400, ry: 2, zoom: 1.12 }]], vers: { x: X.diner + 300, y: -400, ry: 3, zoom: 1.56 } },
  { t: T.chaise, a: { x: X.chaise, y: -430, ry: -8, zoom: 1.02 }, d: 24, vers: { ry: 2, zoom: 1.1 } },
  { t: T.attend, a: { x: X.phrase, y: -440, ry: 6, zoom: 1.24 }, d: 24, vers: { ry: -3, zoom: 1.34 } },
  { t: T.pas, a: { x: X.or, y: -440, ry: -6, zoom: 1.24 }, vers: { ry: 0, zoom: 1.42 } },
], T_FIN);
export const SFX: Bruit[] = [[T.casse + 6, 'g_glass5', -20], [T.or - 2, 's_sparkle', -27], [T.brille, 's_sparkle', -25], [T.cest, 's_sparkle', -26]];
export const AMB: Ambiance[] = [['piece', 0, T.nuit, -27], ['pluie', T.nuit - 6, T.diner, -23], ['foule', T.diner - 4, T.pas, -25], ['feu', T.pas - 6, IMAGES - 40, -28]];
export const COUVERTURE = 200;
