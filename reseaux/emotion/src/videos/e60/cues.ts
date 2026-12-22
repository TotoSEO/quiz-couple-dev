import type { Ambiance, Bruit } from '../../lib/types';
import { tourner, voyage } from '../../nuit/tournage';
import data from './mots.json';

export const FORMAT = '9:16' as const;
export const { V, M, E, MOTS, PLAN, T_FIN, IMAGES } = tourner(data, "so quietly|miss it|post about you|the middle seat|your first dog|your scarf|something louder|a movie|Turn the music down|Look around|the whole time", { max: 52 });
export const X = { fete: 0, photo: 2700, aeroport: 5000, sieges: 7500, chien: 9900, route: 12200, cine: 14700, volume: 17400, salon: 20200 };
export const T = { rater: M('you could'), poste: M("They won't post"), pleure: M("They won't cry"), siege: M("They'll just"), chien: M("They'll remember"), tourne: M("They'll turn"), echarpe: M('because you'), attends: M('And you might'), film: M('Something from'), faveur: M('So do me'), baisse: M('Turn the music'), regarde: M('Look around'), qui: M("Who's been"), tout: M('the whole') };
export const CAM = voyage([
  { t: 0, a: { x: X.fete - 200, y: -430, ry: -7, zoom: 0.94 }, via: [[T.rater - 14, { x: X.fete - 60, ry: -2, zoom: 1.0 }]], vers: { x: X.fete + 330, ry: 2, zoom: 1.24 } },
  { t: T.poste, a: { x: X.photo, y: -330, ry: 5, zoom: 0.96 }, vers: { ry: -1, zoom: 1.12 } },
  { t: T.pleure, a: { x: X.aeroport, y: -430, ry: -5, zoom: 0.98 }, vers: { ry: 2, zoom: 1.1 } },
  { t: T.siege, a: { x: X.sieges, y: -390, ry: 4, zoom: 0.98 }, vers: { ry: -1, zoom: 1.1 } },
  { t: T.chien, a: { x: X.chien, y: -400, ry: -4, zoom: 1.0 }, vers: { ry: 2, zoom: 1.12 } },
  { t: T.tourne, a: { x: X.route, y: -330, ry: 0, rz: -3, zoom: 0.94 }, vers: { rz: 2, zoom: 1.04 } },
  { t: T.attends, a: { x: X.cine, y: -430, ry: 4, zoom: 0.94 }, vers: { ry: -1, zoom: 1.1 } },
  { t: T.faveur, a: { x: X.volume, y: -330, ry: -4, zoom: 0.98 }, vers: { ry: 1, zoom: 1.14 } },
  { t: T.regarde, a: { x: X.salon - 260, y: -420, ry: 4, zoom: 1.04 }, via: [[T.qui - 4, { x: X.salon + 60, ry: 0 }]], vers: { x: X.salon + 170, ry: -2, zoom: 1.2 } },
], T_FIN);
export const SFX: Bruit[] = [[T.poste + 12, 'y_card', -26], [T.siege + 14, 'm_click', -24], [T.chien + 12, 'p_pop01', -28], [T.tourne + 8, 'bande', -26], [T.echarpe + 10, 's_sparkle', -31], [T.baisse + 4, 'tic', -21], [T.baisse + 14, 'tic', -23], [T.baisse + 24, 'tic', -25], [T.tout, 's_sparkle', -29]];
export const AMB: Ambiance[] = [['foule', 0, T.poste, -17], ['piece', T.poste - 4, T.pleure, -28], ['avion', T.pleure - 4, T.chien, -24], ['piece', T.chien - 4, T.tourne, -28], ['route', T.tourne - 4, T.attends, -23], ['pluie', T.attends - 4, T.faveur, -20], ['foule', T.faveur - 4, T.baisse + 24, -19], ['horloge', T.regarde - 4, IMAGES - 40, -27]];
export const COUVERTURE = 110;
