import type { Ambiance, Bruit } from '../../lib/types';
import { tourner, voyage } from '../../nuit/tournage';
import data from './mots.json';

export const FORMAT = '9:16' as const;
export const { V, M, E, MOTS, PLAN, T_FIN, IMAGES } = tourner(data, "oldest man|marriage advice|you're right|Second|Ask my wife|laughed|across it|at her|the second one", { avant: ['He stood up', 'Ask my wife'] });
export const X = { salle: 0, main: 3400, elle: 5600 };
export const T = { vieux: M('they asked'), leve: M('He stood'), doigts: M('He held'), un: M('First'), raison: M("you're right"), deux: M('Second'), arrete: M('He stopped'), sourit: M('He smiled'), oublie: M('I forgot'), femme: M('Ask my'), souvient: M('She remembers'), rire: M('The whole room'), mais: M("But he wasn't"), regarde: M('He was looking'), elle: M('at her'), voir: M('to see'), fin: M('That was') };
export const CAM = voyage([
  { t: 0, a: { x: 0, y: -520, ry: 10, zoom: 0.92 }, vers: { x: -120, y: -500, ry: 4, zoom: 1.1 } },
  { t: T.leve, a: { x: -420, y: -520, ry: -4, zoom: 1.3 }, vers: { x: -430, y: -560, ry: 2, zoom: 1.46 } },
  { t: T.doigts + 6, a: { x: X.main, y: -470, ry: -8, zoom: 1.12 }, mode: 'coupe', vers: { ry: 3, zoom: 1.26 } },
  { t: T.arrete, a: { x: -430, y: -600, ry: 5, zoom: 1.66 }, mode: 'coupe', sens: -1, vers: { x: -420, y: -600, ry: 0, zoom: 1.9 } },
  { t: T.femme, a: { x: 440, y: -470, ry: -6, zoom: 1.4 }, mode: 'fouet', vers: { x: 440, y: -500, ry: 0, zoom: 1.5 } },
  { t: T.souvient, a: { x: X.elle, y: -480, ry: 6, zoom: 1.1 }, vers: { ry: -4, zoom: 1.22 } },
  { t: T.rire, a: { x: 0, y: -500, ry: -6, zoom: 0.94 }, mode: 'coupe', vers: { x: 0, y: -500, ry: 0, zoom: 1.02 } },
  { t: T.mais, a: { x: -380, y: -560, ry: 4, zoom: 1.4 }, d: 30, via: [[T.regarde + 4, { x: -300, y: -540, ry: 2, zoom: 1.32 }], [T.elle + 14, { x: 380, y: -520, ry: -3, zoom: 1.36 }], [T.voir + 40, { x: 420, y: -540, ry: -2, zoom: 1.62 }]], vers: { x: 0, y: -500, ry: 0, zoom: 0.92 } },
], T_FIN);
export const SFX: Bruit[] = [[T.vieux - 6, 'g_glass5', -24, 0.3], [T.vieux + 2, 'g_glass5', -25, 0.3], [T.rire + 4, 'g_glass5', -28, -0.4], [T.rire + 11, 'g_glass5', -29, 0.5]];
export const AMB: Ambiance[] = [['foule', 0, T.leve + 6, -21], ['vinyle', 0, T.deux, -27], ['foule', T.leve, T.deux, -30], ['piece', T.deux, T.femme, -28], ['foule', T.femme, T.mais, -22], ['foule', T.rire - 4, T.mais + 6, -20], ['grillons', T.mais, IMAGES - 40, -27]];
export const COUVERTURE = 50;
