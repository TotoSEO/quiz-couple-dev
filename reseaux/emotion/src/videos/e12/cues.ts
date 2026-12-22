import type { Ambiance, Bruit } from '../../lib/types';
import { tourner, voyage } from '../../nuit/tournage';
import data from './mots.json';

export const FORMAT = '9:16' as const;
export const { V, M, E, MOTS, PLAN, T_FIN, IMAGES } = tourner(data, "stays on the platform|out of sight|wave|the car|this one|in the cold|too far away|never find out|headphones|the one to tell you|until you disappeared|still be standing there", { avant: ['Most people'] });
export const X = { quai: 0, train: 3400, loin: 6400 };
export const T = { part: M('until your train'), gens: M('Most people'), tourne: M('and turn around'), lui: M('But this one'), froid: M('in the cold'), loin: M("that's already"), jamais: M('And you never'), assis: M('Because you'), casque: M('You put'), dis: M('So let me'), debout: M('Somebody once'), parti: M('you disappeared'), encore: M('They might') };
export const CAM = voyage([
  { t: 0, a: { x: -80, ry: -12, zoom: 1.14 }, vers: { x: 40, ry: -4, zoom: 1.1 } },
  { t: T.gens, a: { x: 120, ry: 4, zoom: 1.0 }, d: 34, vers: { x: 60, ry: 8, zoom: 1.04 } },
  { t: T.lui, a: { x: -30, ry: 2, zoom: 1.28 }, d: 34, vers: { x: -30, y: -470, ry: -8, zoom: 1.6 } },
  { t: T.jamais, a: { x: X.train, ry: 10, zoom: 1.16 }, vers: { x: X.train + 10, ry: -4, zoom: 1.36 } },
  { t: T.dis, a: { x: X.loin, y: -520, ry: -5, zoom: 0.92 }, vers: { ry: 2, zoom: 1.0, y: -500 } },
  { t: T.encore, a: { x: -30, y: -450, ry: -4, zoom: 1.16 }, mode: 'coupe', sens: -1, vers: { x: -30, y: -470, ry: 4, zoom: 1.42 } },
], T_FIN);
export const SFX: Bruit[] = [[T.casque + 14, 'm_click', -20]];
export const AMB: Ambiance[] = [['train', 0, T.gens, -25], ['foule', T.gens - 4, T.lui, -29], ['vent', T.lui - 10, T.jamais + 4, -23], ['train', T.jamais - 4, T.dis + 4, -24], ['vent', T.dis - 4, IMAGES - 40, -23]];
export const COUVERTURE = 50;
