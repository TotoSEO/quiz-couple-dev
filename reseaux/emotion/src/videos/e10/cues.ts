import type { Ambiance, Bruit } from '../../lib/types';
import { tourner, voyage } from '../../nuit/tournage';
import data from './mots.json';

export const FORMAT = '9:16' as const;
export const { V, M, E, MOTS, PLAN, T_FIN, IMAGES } = tourner(data, "Congratulations|won|the dates|screenshots|You were right|right|alone|cry|a hundred|the last one|nobody left|right with", { avant: ['So now', 'alone', 'And they', "so you won't"], max: 52 });
export const X = { salon: 0, bain: 1900, etagere: 3700 };
export const T = { gagne: M('You won'), dates: M('You had the dates'), captures: M('You had the screenshots'), raison: M('You were right'), seul: M('So now'), tele: M('alone'), bain: M('And they'), pleure: M('so you won'), cent: M('You can win'), dernier: M('But one day'), vide: M('And there'), avec: M('to be right') };
export const CAM = voyage([
  { t: 0, a: { x: 0, y: -720, ry: 6, zoom: 2.0 }, via: [[T.gagne + 26, { y: -500, ry: 0, zoom: 1.24 }]], vers: { y: -480, ry: -8, zoom: 1.12 } },
  { t: T.seul, a: { x: 40, y: -420, ry: -8, zoom: 1.2 }, d: 30, vers: { x: 30, ry: 4, zoom: 1.3 } },
  { t: T.bain, a: { x: X.bain, ry: 8, zoom: 1.08 }, vers: { x: X.bain - 40, ry: -4, zoom: 1.34, y: -330 } },
  { t: T.cent, a: { x: X.etagere, y: -560, ry: -8, zoom: 1.3 }, vers: { ry: 6, zoom: 0.94 } },
  { t: T.dernier, a: { x: 0, y: -460, ry: 0, zoom: 1.24 }, mode: 'coupe', sens: -1, vers: { ry: -6, zoom: 0.86, y: -500 } },
], T_FIN);
export const SFX: Bruit[] = [[T.dates, 'tampon', -20, -0.3], [T.captures, 'photo', -24, 0.3], [T.raison, 'tampon', -19]];
export const AMB: Ambiance[] = [['foule', 0, T.dates, -30], ['piece', T.dates - 6, T.bain + 4, -27], ['eau', T.bain - 6, T.cent + 6, -23], ['piece', T.cent, T.dernier, -30], ['vent', T.dernier - 4, IMAGES - 40, -28]];
export const COUVERTURE = 60;
