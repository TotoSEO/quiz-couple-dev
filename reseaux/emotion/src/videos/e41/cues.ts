import type { Ambiance, Bruit } from '../../lib/types';
import { tourner, voyage } from '../../nuit/tournage';
import data from './mots.json';

export const FORMAT = '9:16' as const;
export const { V, M, E, MOTS, PLAN, T_FIN, IMAGES } = tourner(data, "because of you|a street|on a hook|You left things|A joke|their eggs|A word|be gentle|somebody's memory", { avant: ['on a hook'], max: 52 });
export const X = { juke: 0, toi: 2200, plan: 4300, pull: 6300, portes: 8600, blague: 11000, oeufs: 12900, mot: 14700, adieu: 16800, boule: 19000 };
export const T = { toi: M("You don't know"), rue: M("There's a street"), pull: M("There's a sweater"), passe: M('You think'), non: M("You didn't"), laisse: M('You left'), blague: M('A joke'), oeufs: M('The way they'), mot: M('A word they'), premier: M('you said it'), doux: M('So be gentle'), fin: M('Even when'), boule: M("You're going"), long: M('for a very') };
export const CAM = voyage([
  { t: 0, a: { x: X.juke + 40, y: -430, ry: -8, zoom: 1.16 }, vers: { x: X.juke, ry: 2, zoom: 1.3 } },
  { t: T.toi, a: { x: X.toi - 60, y: -440, ry: 6, zoom: 1.04 }, vers: { x: X.toi + 60, ry: -1, zoom: 1.14 } },
  { t: T.rue, a: { x: X.plan, y: -430, rx: 0, ry: 0, zoom: 0.98 }, vers: { rx: 0, rz: -3, zoom: 1.1 } },
  { t: T.pull, a: { x: X.pull, y: -480, ry: -7, zoom: 1.08 }, vers: { ry: 1, zoom: 1.34 } },
  { t: T.passe, a: { x: X.portes - 300, y: -440, ry: 6, zoom: 1.0 }, vers: { x: X.portes + 320, ry: -2, zoom: 1.04 } },
  { t: T.blague, a: { x: X.blague, y: -440, ry: -6, zoom: 1.08 }, d: 22, vers: { ry: 1, zoom: 1.18 } },
  { t: T.oeufs, a: { x: X.oeufs, y: -360, ry: 5, zoom: 1.2 }, d: 20, vers: { ry: -1, zoom: 1.28 } },
  { t: T.mot, a: { x: X.mot, y: -480, ry: -5, zoom: 1.04 }, d: 22, vers: { ry: 1, zoom: 1.14 } },
  { t: T.doux, a: { x: X.adieu, y: -440, ry: 6, zoom: 1.08 }, vers: { ry: -1, zoom: 1.22 } },
  { t: T.boule, a: { x: X.boule, y: -720, ry: -6, zoom: 1.8 }, vers: { y: -500, ry: 0, zoom: 1.02 } },
], T_FIN);
export const SFX: Bruit[] = [[T.pull - 4, 'm_click', -26], [T.oeufs + 4, 'g_glass5', -31], [T.mot + 4, 'p_pop01', -28], [T.premier, 'p_pop2', -28], [T.boule + 6, 's_sparkle', -28]];
export const AMB: Ambiance[] = [['vinyle', 0, T.toi, -20], ['ville', T.toi - 4, T.pull, -23], ['piece', T.pull - 4, T.passe, -27], ['vent', T.passe - 4, T.blague, -26], ['foule', T.blague - 4, T.doux, -26], ['vent', T.doux - 4, T.boule, -25], ['horloge', T.boule - 4, IMAGES - 40, -27]];
export const COUVERTURE = 70;
