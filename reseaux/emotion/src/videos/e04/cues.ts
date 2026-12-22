import type { Ambiance, Bruit } from '../../lib/types';
import { tourner, voyage } from '../../nuit/tournage';
import data from './mots.json';

export const FORMAT = '9:16' as const;
export const { V, M, E, MOTS, PLAN, T_FIN, IMAGES } = tourner(data, "Scroll up|first message|nervous|four times|three little dots|Milk|On my way|magic died|closer|fridge|home|planet|you're the one", { avant: ['Now read', 'Milk?', 'On my way', 'and think'] });
export const X = { cuisine: 1850, route: 3750, terre: 5700 };
export const HAUT = -7400;
export const T = { monte: M('All the way'), haut: M('you ever sent'), nerf: M('You were nervous'), quatre: M('You rewrote'), points: M('You sat'), bas: M('Now read'), lait: M('Milk?'), route: M('On my way'), k: M('K.'), mort: M('and think'), pres: M('But look'), frigo: M('Milk means'), maison: M('On my way means'), terre: M('And out of'), toi: M("you're the one") };
export const CAM = voyage([
  { t: 0, a: { x: 0, y: -560, ry: -10, zoom: 1.02 }, via: [[T.monte, { y: -760, ry: -8 }], [T.haut + 6, { y: HAUT, ry: 6, zoom: 1.1 }]], vers: { y: HAUT - 30, ry: -5, zoom: 1.34 } },
  { t: T.bas, a: { y: -560, ry: 8, zoom: 1.0 }, d: 34, vers: { y: -540, ry: -6, zoom: 1.12 } },
  { t: T.pres, a: { y: -760, ry: 0, zoom: 1.7 }, d: 30, vers: { y: -760, zoom: 2.1 } },
  { t: T.frigo, a: { x: X.cuisine, ry: -10, zoom: 1.08 }, mode: 'coupe', vers: { x: X.cuisine + 20, y: -380, ry: 6, zoom: 1.36 } },
  { t: T.maison, a: { x: X.route - 120, ry: -6, zoom: 1.0 }, vers: { x: X.route + 130, ry: 5, zoom: 1.16 } },
  { t: T.terre, a: { x: X.terre, y: -430, ry: -4, zoom: 0.86 }, vers: { zoom: 1.02 }, via: [[T.toi, { zoom: 0.92 }]] },
], T_FIN);
export const SFX: Bruit[] = [[T.nerf - 6, 'p_pop01', -20], [T.quatre + 4, 'clavier', -24], [T.quatre + 26, 'clavier', -24], [T.quatre + 44, 'clavier', -24], [T.lait - 2, 'p_pop2', -20, -0.2], [T.route - 2, 'p_pop01', -20, 0.2], [T.k - 2, 'p_pop2', -20, -0.2], [T.monte + 24, 'w_deep1', -20, 0, 'pic'], [T.bas + 6, 'w_deep1', -20, 0, 'pic']];
export const AMB: Ambiance[] = [['piece', 0, T.pres + 10, -30], ['piece', T.frigo - 6, T.maison + 6, -27], ['route', T.maison - 6, T.terre + 4, -26], ['vent', T.terre - 8, IMAGES - 40, -29]];
export const COUVERTURE = 25;
