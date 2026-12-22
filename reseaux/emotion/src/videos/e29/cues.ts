import type { Ambiance, Bruit } from '../../lib/types';
import { tourner, voyage } from '../../nuit/tournage';
import data from './mots.json';

export const FORMAT = '9:16' as const;
export const { V, M, E, MOTS, PLAN, T_FIN, IMAGES } = tourner(data, "how they did it|something ridiculous|without saying goodnight|you idiot|eighteen thousand|like a shoe|one word|zero", { max: 54 });
export const X = { banc: 0, neon: 2000, lit: 4000, ciel: 6600, berceau: 8800, vol: 10800, couloir: 13000, mur: 15000 };
export const T = { passion: M("They won't say"), regard: M("They'll look"), ridicule: M("and they'll say"), lit: M('We never went'), furieux: M('Even furious'), idiot: M('Goodnight, you'), bonne: M('Goodnight Fifty'), ans: M('Fifty years', 2), mille: M('than eighteen'), chuchote: M('Some of them were whispered'), lance: M('Some of them were thrown'), piece: M('the room like'), peu: M("It isn't much"), mot: M("It's one word"), jamais: M('But it was never'), zero: M('zero') };
export const CAM = voyage([
  { t: 0, a: { x: X.banc, y: -430, ry: -8, zoom: 1.1 }, vers: { ry: 0, zoom: 1.2 } },
  { t: T.passion, a: { x: X.neon, y: -480, ry: 6, zoom: 1.14 }, d: 20, vers: { ry: 0, zoom: 1.2 } },
  { t: T.regard, a: { x: X.banc, y: -470, ry: 5, zoom: 1.42 }, d: 24, vers: { ry: -3, zoom: 1.66 } },
  { t: T.lit, a: { x: X.lit, y: -470, ry: -6, zoom: 1.0 }, via: [[T.furieux + 10, { ry: 0, zoom: 1.1 }], [T.idiot, { ry: 3, zoom: 1.14 }]], vers: { ry: -2, zoom: 1.24 } },
  { t: T.ans, a: { x: X.ciel, y: -560, ry: 0, zoom: 1.24 }, vers: { y: -760, ry: 0, zoom: 0.78 } },
  { t: T.chuchote, a: { x: X.berceau, y: -430, ry: 7, zoom: 1.16 }, vers: { ry: -1, zoom: 1.3 } },
  { t: T.lance, a: { x: X.vol, y: -450, ry: -6, zoom: 1.0 }, d: 22, vers: { ry: 4, zoom: 1.1 } },
  { t: T.peu, a: { x: X.couloir, y: -330, ry: 8, zoom: 1.2 }, vers: { ry: 0, zoom: 1.42 } },
  { t: T.jamais, a: { x: X.mur, y: -480, ry: -7, zoom: 1.5 }, d: 24, vers: { ry: 0, zoom: 1.04 } },
], T_FIN);
export const SFX: Bruit[] = [[T.passion + 20, 'zap', -30], [T.idiot + 26, 'm_click', -24], [T.bonne + 18, 'm_click', -24], [T.piece - 4, 'souffle', -24], [T.piece + 9, 'tampon', -20], [T.zero - 2, 'ding', -28]];
export const AMB: Ambiance[] = [['grillons', 0, T.lit, -24], ['pluie', T.lit - 4, T.ans, -27], ['vent', T.ans - 6, T.chuchote, -26], ['piece', T.chuchote - 4, T.lance, -27], ['piece', T.lance - 4, T.peu, -26], ['horloge', T.peu - 4, IMAGES - 40, -26]];
export const COUVERTURE = 40;
