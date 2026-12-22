import type { Ambiance, Bruit } from '../../lib/types';
import { tourner, voyage } from '../../nuit/tournage';
import data from './mots.json';

export const FORMAT = '9:16' as const;
export const { V, M, E, MOTS, PLAN, T_FIN, IMAGES } = tourner(data, "don't miss them|who you were|in that car|Singing badly|sure of everything|empty seat|old places|Look again|laughing|wasn't scared|passenger seat|You were driving", { avant: ['in that car', 'the one you', 'with them when', 'So you keep', 'You keep driving'] });
export const X = { dedans: 0, route: 2300, lieux: 4800, face: 8600 };
export const T = { vous: M('You miss who'), auto: M('in that car'), vitres: M('Windows down'), chante: M('Singing'), sur: M('So sure'), emporte: M('You think'), vide: M('So you keep'), lieux: M('You keep driving'), nuit: M('But go back'), encore: M('Look again'), rit: M('The one who was laughing'), peur: M("the one who wasn't"), manque: M('the one you miss'), siege: M("wasn't in the"), conduit: M('You were driving') };
export const CAM = voyage([
  { t: 0, a: { x: 0, y: -470, ry: 7, zoom: 1.02 }, vers: { x: 0, y: -480, ry: -3, zoom: 1.2 } },
  { t: T.vitres, a: { x: X.route - 40, y: -430, ry: -12, zoom: 1.0 }, mode: 'coupe', vers: { x: X.route + 60, y: -400, ry: 8, zoom: 1.2 } },
  { t: T.emporte, a: { x: 60, y: -470, ry: -5, zoom: 1.2 }, mode: 'coupe', sens: -1, vers: { x: 230, y: -420, ry: 3, zoom: 1.75 } },
  { t: T.lieux, a: { x: X.lieux, y: -430, ry: 4, zoom: 0.96 }, mode: 'coupe', vers: { x: X.lieux + 100, ry: -4, zoom: 1.04 } },
  { t: T.nuit, a: { x: X.face, y: -470, ry: -10, zoom: 0.86 }, d: 30, via: [[T.encore + 14, { ry: -2, zoom: 1.06 }], [T.manque - 4, { x: X.face - 110, y: -540, ry: -7, zoom: 1.5 }], [T.siege + 16, { x: X.face - 140, y: -560, ry: -5, zoom: 1.86 }], [T.conduit + 6, { x: X.face + 150, y: -560, ry: 5, zoom: 1.98 }]], vers: { x: X.face + 156, y: -565, ry: 7, zoom: 2.2 } },
], T_FIN);
export const SFX: Bruit[] = [[T.nuit - 6, 'rev_impact', -26, 0, 'fin'], [T.encore + 2, 'thump_lo', -20]];
export const AMB: Ambiance[] = [['route', 0, T.vitres + 2, -22], ['route', T.vitres - 2, T.emporte + 2, -19], ['vinyle', T.vitres, T.emporte, -26], ['piece', T.emporte - 2, T.lieux + 2, -27], ['pluie', T.emporte + 6, T.nuit - 4, -29], ['route', T.lieux - 2, T.nuit, -24], ['route', T.nuit - 2, IMAGES - 40, -22]];
export const COUVERTURE = 40;
