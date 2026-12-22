import type { Ambiance, Bruit } from '../../lib/types';
import { tourner, voyage } from '../../nuit/tournage';
import data from './mots.json';

export const FORMAT = '9:16' as const;
export const { V, M, E, MOTS, PLAN, T_FIN, IMAGES } = tourner(data, "something strange|just watched|five good ones|During it|that's fair|on the knee|wasn't even good|five kind ones|something heavy|you owe", { max: 52 });
export const X = { dispute: 0, labo: 2400, balance: 4900, pendant: 7000, oui: 8900, genou: 10800, blague: 12800, ballons: 15000, dette: 17400 };
export const T = { etrange: M('something strange'), labo: M('Researchers put'), regarde: M('and just watched'), dure: M('In the ones'), mal: M('for every one'), cinq: M('there were five'), apres: M('Not after'), pendant: M('During it'), hoche: M('A nod'), juste: M("Okay, that's"), genou: M('A hand on'), blague: M('A joke'), dur: M('One hard word'), prend: M('It takes five'), leve: M('just to lift'), tombe: M('So next time'), dois: M('you know how') };
export const CAM = voyage([
  { t: 0, a: { x: X.dispute, y: -460, ry: -7, zoom: 1.12 }, vers: { ry: 2, zoom: 1.26 } },
  { t: T.labo, a: { x: X.labo, y: -470, ry: 6, zoom: 0.92 }, vers: { ry: -2, zoom: 1.08 } },
  { t: T.dure, a: { x: X.balance, y: -400, ry: -6, zoom: 1.12 }, vers: { ry: 2, zoom: 1.24 } },
  { t: T.apres, a: { x: X.pendant - 60, y: -430, ry: 6, zoom: 1.02 }, d: 22, vers: { x: X.pendant + 40, ry: -2, zoom: 1.12 } },
  { t: T.juste, a: { x: X.oui, y: -480, ry: -6, zoom: 1.16 }, d: 20, vers: { ry: 1, zoom: 1.24 } },
  { t: T.genou, a: { x: X.genou, y: -330, ry: 6, zoom: 1.36 }, d: 20, vers: { ry: 0, zoom: 1.46 } },
  { t: T.blague, a: { x: X.blague, y: -450, ry: -6, zoom: 1.06 }, d: 22, vers: { ry: 2, zoom: 1.18 } },
  { t: T.dur, a: { x: X.ballons, y: -300, ry: 6, zoom: 1.24 }, via: [[T.prend, { y: -400, ry: 0, zoom: 1.06 }]], vers: { y: -520, ry: -2, zoom: 0.92 } },
  { t: T.tombe, a: { x: X.dette, y: -420, ry: -6, zoom: 1.08 }, vers: { ry: 1, zoom: 1.24 } },
], T_FIN);
export const SFX: Bruit[] = [[T.mal + 14, 'thump_lo', -18], ...[0, 1, 2, 3, 4].map((i): Bruit => [T.cinq + i * 7, 'p_pop01', -27]), [T.dur + 10, 'thump_lo', -14], ...[0, 1, 2, 3, 4].map((i): Bruit => [T.prend + i * 9, 'p_bubble', -28]), [T.tombe + 34, 'thump_lo', -15], [T.dois + 14, 'ding', -29]];
export const AMB: Ambiance[] = [['piece', 0, T.labo, -26], ['horloge', T.labo - 4, T.dure, -25], ['piece', T.dure - 4, T.dur, -27], ['vent', T.dur - 4, T.tombe, -25], ['piece', T.tombe - 4, IMAGES - 40, -27]];
export const COUVERTURE = 40;
