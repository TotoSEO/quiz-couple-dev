import type { Ambiance, Bruit } from '../../lib/types';
import { tourner, voyage } from '../../nuit/tournage';
import data from './mots.json';

export const FORMAT = '9:16' as const;
export const { V, M, E, MOTS, PLAN, T_FIN, IMAGES } = tourner(data, 'one chair less|loud tonight|burned|look around the table|Slowly|every face|this noise|bad jokes|bread|empty this year|raise a glass|all there|miss it', { avant: ["that's empty"] });
export const X = { seul: 0, table: 2600, dehors: 5400 };
export const T = { chaise: M('with one chair'), bruit: M('If your house'), tard: M("if somebody's"), brule: M('if the potatoes'), histoire: M("if someone's"), regarde: M('look around'), lent: M('Slowly'), visage: M('Look at every'), donne: M('One day'), blagues: M('For the bad'), pain: M('For the arguing'), vide: M('So if'), verre: M('raise a glass'), tous: M('And if they') };
export const CAM = voyage([
  { t: 0, a: { x: -40, ry: -10, zoom: 1.12 }, vers: { x: 80, ry: 6, zoom: 1.2 } },
  { t: T.bruit, a: { x: X.table, y: -470, ry: 0, zoom: 0.94 }, vers: { x: X.table + 20, ry: -4, zoom: 1.02 } },
  { t: T.lent, a: { x: X.table - 470, y: -500, ry: 6, zoom: 1.5 }, d: 34, vers: { x: X.table + 470, y: -500, ry: -6, zoom: 1.5 } },
  { t: T.donne, a: { x: X.table, y: -480, ry: 0, zoom: 1.0 }, d: 34, vers: { y: -470, ry: 3, zoom: 0.92 } },
  { t: T.vide, a: { x: X.table + 160, y: -470, ry: -4, zoom: 1.5 }, d: 34, vers: { x: X.table + 150, y: -480, ry: 3, zoom: 1.7 } },
  { t: T.tous, a: { x: X.dehors, y: -560, ry: -4, zoom: 1.5 }, mode: 'coupe', vers: { y: -520, ry: 3, zoom: 0.94 } },
], T_FIN);
export const SFX: Bruit[] = [[T.verre + 16, 'g_glass5', -22], [T.verre + 19, 'ding', -30]];
export const AMB: Ambiance[] = [['horloge', 0, T.bruit + 4, -28], ['foule', T.bruit - 6, T.vide + 6, -24], ['feu', T.vide - 6, T.tous + 4, -28], ['vent', T.tous - 4, IMAGES - 40, -27]];
export const COUVERTURE = 60;
