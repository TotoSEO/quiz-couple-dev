import type { Ambiance, Bruit } from '../../lib/types';
import { tourner, voyage } from '../../nuit/tournage';
import data from './mots.json';

export const FORMAT = '9:16' as const;
export const { V, M, E, MOTS, PLAN, T_FIN, IMAGES } = tourner(data, "don't want|lasts|tolerance|forgets|wrong|quiet|words|putting up|perfect person|forgiven|thousand|walk away|small|leave|human", { avant: ['Who goes quiet'] });
export const X = { cuisine: 0, dehors: 2000, faux: 3900, lit: 5700, vieux: 7500, porte: 9300 };
export const T = { dure: M('A love that'), oubli: M("You'll love"), cles: M('forgets'), faux: M('Who says'), nuit: M('Who goes quiet'), vieux: M('Nobody'), mille: M('a thousand'), porte: M('So before'), humain: M('Or is it just') };
export const CAM = voyage([
  { t: 0, a: { x: 0, ry: -12, zoom: 1.2 }, via: [[T.dure - 6, { ry: -4, zoom: 1.34 }]], vers: { ry: 6, y: -400, zoom: 1.86 } },
  { t: T.oubli, a: { x: X.dehors - 30, y: -440, ry: 10, zoom: 1.06 }, vers: { x: X.dehors + 40, y: -470, ry: -3, zoom: 1.32 } },
  { t: T.faux, a: { x: X.faux, y: -470, ry: -8, zoom: 1.14 }, d: 20, vers: { ry: 2, zoom: 1.26 } },
  { t: T.nuit, a: { x: X.lit, y: -380, ry: -8, zoom: 0.98 }, vers: { ry: 6, zoom: 1.12 } },
  { t: T.vieux, a: { x: X.vieux, ry: -10, zoom: 1.08 }, vers: { ry: 7, zoom: 1.3 } },
  { t: T.porte, a: { x: X.porte, ry: -10, zoom: 1.1 }, vers: { ry: 7, zoom: 1.28 } },
], T_FIN);
export const SFX: Bruit[] = [];
export const AMB: Ambiance[] = [['vitre', 0, T.oubli + 2, -27], ['pluie', T.oubli - 6, T.faux + 2, -22], ['piece', T.faux - 4, T.nuit, -29], ['piece', T.nuit - 10, T.vieux + 6, -30], ['horloge', T.vieux, IMAGES - 40, -31]];
export const COUVERTURE = 40;
