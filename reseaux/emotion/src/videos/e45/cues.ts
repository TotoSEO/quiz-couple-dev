import type { Ambiance, Bruit } from '../../lib/types';
import { tourner, voyage } from '../../nuit/tournage';
import data from './mots.json';

export const FORMAT = '9:16' as const;
export const { V, M, E, MOTS, PLAN, T_FIN, IMAGES } = tourner(data, "on different days|the strong one|okay|On Thursday|on the floor|the blanket|all week|the rope|you both fall|a pizza|tomorrow", { max: 52 });
export const X = { eux: 0, lundi: 2400, jeudi: 4800, corde: 7200, tombe: 9600, sol: 11900, matin: 14200 };
export const T = { autre: M('on different'), lundi: M('On Monday'), appels: M('You make'), cuisine: M('You cook'), dit: M('You say'), jeudi: M('On Thursday'), sol: M("You're the one"), plaid: M('and they'), secret: M("That's the"), semaine: M('Nobody'), tour: M('You just'), tombe: M('And some days'), heure: M('Same day'), couche: M('So you lie'), pizza: M('and you order'), demain: M('And you start') };
export const CAM = voyage([
  { t: 0, a: { x: X.eux, y: -400, ry: -7, zoom: 1.1 }, vers: { ry: 3, zoom: 1.2 } },
  { t: T.lundi, a: { x: X.lundi, y: -440, ry: 6, zoom: 1.0 }, via: [[T.dit, { x: X.lundi - 60, ry: 0, zoom: 1.08 }]], vers: { x: X.lundi - 110, ry: -3, zoom: 1.2 } },
  { t: T.jeudi, a: { x: X.jeudi, y: -430, ry: -6, zoom: 1.02 }, vers: { x: X.jeudi - 30, y: -400, ry: 2, zoom: 1.16 } },
  { t: T.secret, a: { x: X.corde, y: -445, ry: 5, zoom: 0.98 }, vers: { ry: -2, zoom: 1.04 } },
  { t: T.tombe, a: { x: X.tombe, y: -430, ry: -5, zoom: 1.02 }, vers: { y: -380, ry: 2, zoom: 1.12 } },
  { t: T.couche, a: { x: X.sol, y: -330, ry: 0, rz: 7, zoom: 0.94 }, vers: { rz: -3, zoom: 1.04 } },
  { t: T.demain, a: { x: X.matin, y: -430, ry: 5, zoom: 1.04 }, vers: { ry: -1, zoom: 1.16 } },
], T_FIN);
export const SFX: Bruit[] = [[T.autre + 2, 'thump_lo', -21], [T.lundi + 2, 'y_card', -23], [T.jeudi + 2, 'y_card', -23], [T.plaid + 8, 'souffle', -24], [T.tombe + 14, 'thump_lo', -19], [T.pizza + 2, 'y_card', -20], [T.demain + 6, 's_sparkle', -30]];
export const AMB: Ambiance[] = [['vent', 0, T.lundi, -27], ['piece', T.lundi - 4, T.jeudi, -26], ['pluie', T.jeudi - 4, T.secret, -24], ['vent', T.secret - 4, T.tombe, -27], ['horloge', T.tombe - 4, T.couche, -24], ['piece', T.couche - 4, T.demain, -26], ['oiseaux', T.demain - 4, IMAGES - 40, -25]];
export const COUVERTURE = 30;
