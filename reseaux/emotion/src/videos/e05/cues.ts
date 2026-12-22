import type { Ambiance, Bruit } from '../../lib/types';
import { tourner, voyage } from '../../nuit/tournage';
import data from './mots.json';

export const FORMAT = '9:16' as const;
export const { V, M, E, MOTS, PLAN, T_FIN, IMAGES } = tourner(data, "twenty|couldn't stop talking|thirty|the kids|forty|barely|fifty|fight|seventy|came back|didn't say a word|how sad|nothing left|no idea|said everything", { avant: ['they sat', 'and thought', 'so nobody'] });
export const T = { b: M('At thirty'), c: M('At forty'), d: M('At fifty'), e: M('At seventy'), heure: M('They sat for'), fille: M('A girl'), triste: M("They've got"), non: M('She had no'), dit: M("They'd finally") };
export const CAM = voyage([
  { t: 0, a: { x: -20, ry: -10, zoom: 1.16 }, vers: { x: 20, ry: -2, zoom: 1.24 } },
  { t: T.b, a: { x: 30, ry: 4, zoom: 1.2 }, d: 20, vers: { ry: 8, zoom: 1.14 } },
  { t: T.c, a: { x: 20, ry: 8, zoom: 1.12 }, d: 20, vers: { ry: 2, zoom: 1.2 } },
  { t: T.d, a: { x: 0, ry: 0, zoom: 1.12 }, d: 20, vers: { ry: -8, zoom: 1.3 } },
  { t: T.e, a: { x: 0, y: -440, ry: -4, zoom: 1.0 }, d: 34, vers: { x: 40, ry: 4, zoom: 1.08 } },
  { t: T.non, a: { x: 0, y: -330, ry: 0, zoom: 1.5 }, d: 40, vers: { y: -290, zoom: 1.95 } },
], T_FIN);
export const SFX: Bruit[] = [[T.b - 2, 'n_wind1', -22, 0, 'pic'], [T.c - 2, 'n_wind1', -22, 0, 'pic'], [T.d - 2, 'n_wind1', -20, 0, 'pic'], [T.e - 2, 'n_wind1', -22, 0, 'pic']];
export const AMB: Ambiance[] = [['oiseaux', 0, T.c, -27], ['ville', T.c - 6, T.d + 4, -28], ['pluie', T.d - 8, T.e + 6, -23], ['vent', T.e - 8, IMAGES - 40, -28]];
export const COUVERTURE = 40;
