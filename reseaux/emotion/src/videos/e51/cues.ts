import type { Ambiance, Bruit } from '../../lib/types';
import { tourner, voyage } from '../../nuit/tournage';
import data from './mots.json';

export const FORMAT = '9:16' as const;
export const { V, M, E, MOTS, PLAN, T_FIN, IMAGES } = tourner(data, "eight billion|only one|I don't|hundreds of people|kitchens|isn't your destiny|better than that|the blanket|picked you|Again", { max: 52 });
export const X = { terre: 0, champ: 2800, cuisines: 6200, fil: 9400, portes: 11800, lit: 14600, matin: 16800, choix: 19200 };
export const T = { un: M('Do you really'), non: M("I don't"), cent: M('I think'), cuisines: M('Hundreds of kitchens'), vies: M('Hundreds of lives'), donc: M('Which means'), destin: M("isn't your"), mieux: M("It's better"), autre: M('They could'), facile: M('Someone easier'), pres: M('Someone closer'), drap: M('Someone who'), matin: M('And this'), choisi: M('and picked'), encore: M('Again') };
export const CAM = voyage([
  { t: 0, a: { x: X.terre, y: -330, ry: -7, zoom: 1.0 }, vers: { ry: 3, zoom: 1.24 } },
  { t: T.un, a: { x: X.champ, y: -360, ry: 5, zoom: 1.2 }, via: [[T.non, { ry: 0, zoom: 1.1 }]], vers: { ry: -3, zoom: 0.86 } },
  { t: T.cuisines, a: { x: X.cuisines, y: -470, ry: -5, zoom: 1.3 }, via: [[T.vies, { ry: 0, zoom: 0.8 }]], vers: { ry: 2, zoom: 0.66 } },
  { t: T.donc, a: { x: X.fil, y: -430, ry: 5, zoom: 1.04 }, vers: { ry: -1, zoom: 1.2 } },
  { t: T.autre, a: { x: X.portes - 240, y: -430, ry: -4, zoom: 0.9 }, via: [[T.facile, { x: X.portes - 120, ry: 0 }], [T.pres, { x: X.portes + 180 }]], vers: { x: X.portes + 240, ry: 3, zoom: 0.96 } },
  { t: T.drap, a: { x: X.lit, y: -340, ry: 4, zoom: 0.96 }, vers: { ry: -1, zoom: 1.1 } },
  { t: T.matin, a: { x: X.matin, y: -400, ry: -4, zoom: 1.06 }, vers: { ry: 1, zoom: 1.2 } },
  { t: T.choisi, a: { x: X.choix, y: -340, ry: 4, zoom: 0.9 }, vers: { ry: 0, zoom: 1.4 } },
], T_FIN);
export const SFX: Bruit[] = [[T.un + 18, 'tic', -25], [T.cent + 6, 's_sparkle', -28], [T.cuisines + 4, 'p_pop01', -30], [T.destin - 2, 'thump', -22], [T.facile + 2, 'm_click', -26], [T.pres + 2, 'm_click', -26], [T.drap + 16, 'souffle', -24], [T.choisi + 8, 'p_pop2', -26], [T.encore, 'coeur', -17]];
export const AMB: Ambiance[] = [['vent', 0, T.un, -27], ['foule', T.un - 4, T.cuisines, -26], ['piece', T.cuisines - 4, T.donc, -26], ['vent', T.donc - 4, T.autre, -28], ['piece', T.autre - 4, T.matin, -27], ['oiseaux', T.matin - 4, T.choisi, -24], ['coeur', T.choisi - 4, IMAGES - 40, -20]];
export const COUVERTURE = 40;
