import type { Ambiance, Bruit } from '../../lib/types';
import { tourner, voyage } from '../../nuit/tournage';
import data from './mots.json';

export const FORMAT = '9:16' as const;
export const { V, M, E, MOTS, PLAN, T_FIN, IMAGES } = tourner(data, 'table for two|for nobody|six years|why|forty-one years|burned|good|last nice thing|next room|everything|sit with them', { avant: ['His daughter', 'He said', 'Setting her', 'If the person'] });
export const X = { table: 0, avant: 1900, maison: 3900 };
export const T = { un: M('One plate for him'), deux: M('One plate for nobody'), six: M("She's been gone"), fille: M('His daughter'), avant: M('He said'), brule: M('everything I burned'), bon: M('told me'), main: M('Setting her'), maison: M('If the person'), tout: M("he'd give"), va: M('Go sit') };
export const CAM = voyage([
  { t: 0, a: { x: -30, ry: -14, zoom: 1.12 }, via: [[T.deux + 20, { x: 60, ry: 4, zoom: 1.24 }], [T.six + 40, { x: 150, ry: 12, zoom: 1.5, y: -400 }]], vers: { x: 150, ry: 13, zoom: 1.54, y: -400 } },
  { t: T.fille, a: { x: 30, ry: -6, zoom: 1.05 }, d: 30, vers: { x: 40, ry: -2, zoom: 1.1 } },
  { t: T.avant, a: { x: X.avant, ry: 8, zoom: 1.1 }, vers: { ry: -8, zoom: 1.3 } },
  { t: T.main, a: { x: 70, ry: 6, zoom: 1.36, y: -390 }, d: 32, vers: { x: 100, ry: 2, zoom: 1.6, y: -370 } },
  { t: T.maison, a: { x: X.maison, y: -470, ry: -7, zoom: 0.92 }, d: 32, vers: { ry: 5, zoom: 1.02 } },
], T_FIN);
export const SFX: Bruit[] = [[T.un + 4, 'tampon', -22, -0.2], [T.deux + 2, 'tampon', -22, 0.2]];
export const AMB: Ambiance[] = [['horloge', 0, T.avant, -29], ['vinyle', T.avant - 8, T.main, -27], ['horloge', T.main - 6, T.maison + 4, -29], ['piece', T.maison - 8, IMAGES - 40, -30]];
export const COUVERTURE = 30;
