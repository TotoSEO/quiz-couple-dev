import type { Ambiance, Bruit } from '../../lib/types';
import { tourner, voyage } from '../../nuit/tournage';
import data from './mots.json';

export const FORMAT = '9:16' as const;
export const { V, M, E, MOTS, PLAN, T_FIN, IMAGES } = tourner(data, "don't want|lasts|tolerance|forgets|wrong|quiet|words|putting up|perfect person|forgiven|thousand|walk away|small|leave|human");
export const X = { cuisine: 0, lit: 1800, vieux: 3600, porte: 5400 };
export const T = { oubli: M("You'll love"), nuit: M('Who goes quiet'), vieux: M('Nobody'), mille: M('a thousand'), porte: M('So before'), humain: M('Or is it just') };
export const CAM = voyage([
  { t: 0, a: { x: 0, ry: -12, zoom: 1.2 }, via: [[M('takes a'), { ry: -2, zoom: 1.3 }]], vers: { ry: 10, x: 50, zoom: 1.42 } },
  { t: T.nuit, a: { x: X.lit, y: -380, ry: -8, zoom: 0.98 }, vers: { ry: 6, zoom: 1.12 } },
  { t: T.vieux, a: { x: X.vieux, ry: -10, zoom: 1.08 }, vers: { ry: 7, zoom: 1.3 } },
  { t: T.porte, a: { x: X.porte, ry: -10, zoom: 1.1 }, vers: { ry: 7, zoom: 1.28 } },
], T_FIN);
export const SFX: Bruit[] = [];
export const AMB: Ambiance[] = [['vitre', 0, T.nuit + 6, -27], ['piece', T.nuit - 10, T.vieux + 6, -30], ['horloge', T.vieux, IMAGES - 40, -31]];
export const COUVERTURE = 40;
