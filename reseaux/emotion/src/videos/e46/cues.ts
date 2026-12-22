import type { Ambiance, Bruit } from '../../lib/types';
import { tourner, voyage } from '../../nuit/tournage';
import data from './mots.json';

export const FORMAT = '9:16' as const;
export const { V, M, E, MOTS, PLAN, T_FIN, IMAGES } = tourner(data, "three times tonight|three times|I miss you|Nothing|a few streets away|the sentence|sat by a window|I missed them", { max: 52 });
export const X = { tel: 0, rebord: 2200, table: 4400, ville: 7600, dos: 10800, bouton: 13000, vieux: 15200, fin: 17500 };
/** Durée d'un aller-retour : écrit, puis effacé. */
export const CYCLE = 25;
export const T = { efface: M('And deleted'), manque: M('I miss you'), cote: M('You know what'), rien: M('Nothing'), eux: M('And maybe'), rues: M('a few streets'), pareil: M('the same thing'), deux: M('Two people'), phrase: M('the sentence'), promets: M("I can't"), non: M('Maybe it'), vieux: M('But nobody'), dit: M('and said'), regret: M('I wish') };
export const CAM = voyage([
  { t: 0, a: { x: X.tel, y: -390, ry: -8, zoom: 1.04 }, via: [[T.efface, { ry: 2, zoom: 1.12 }]], vers: { ry: 6, zoom: 1.16 } },
  { t: T.manque, a: { x: X.rebord, y: -430, ry: 5, zoom: 1.06 }, vers: { ry: -1, zoom: 1.16 } },
  { t: T.cote, a: { x: X.table, y: -380, ry: -6, zoom: 1.0 }, vers: { y: -330, ry: 1, zoom: 1.5 } },
  { t: T.eux, a: { x: X.ville + 640, y: -470, ry: 4, zoom: 1.12 }, via: [[T.rues, { x: X.ville + 620 }], [T.rues + 34, { x: X.ville - 640, ry: -3 }]], vers: { x: X.ville - 620, zoom: 1.18 } },
  { t: T.deux, a: { x: X.dos, y: -430, ry: -5, zoom: 1.04 }, vers: { ry: 1, zoom: 1.18 } },
  { t: T.promets, a: { x: X.bouton, y: -330, ry: 5, zoom: 1.0 }, vers: { ry: -1, zoom: 1.12 } },
  { t: T.vieux, a: { x: X.vieux, y: -420, ry: -6, zoom: 1.02 }, vers: { ry: 0, zoom: 1.16 } },
  { t: T.regret + 14, a: { x: X.fin, y: -340, ry: 4, zoom: 1.3 }, vers: { ry: 0, zoom: 1.5 } },
], T_FIN);
export const SFX: Bruit[] = [[4, 'tic', -26], [CYCLE + 4, 'tic', -26], [CYCLE * 2 + 4, 'tic', -26], [T.efface + 8, 'souffle_bas', -25], [T.pareil + 4, 'tic', -26], [T.non, 'souffle', -26], [T.regret + 34, 'notif', -18]];
export const AMB: Ambiance[] = [['piece', 0, T.manque, -26], ['vent', T.manque - 4, T.cote, -26], ['horloge', T.cote - 4, T.eux, -22], ['ville', T.eux - 4, T.deux, -23], ['piece', T.deux - 4, T.promets, -28], ['coeur', T.promets - 4, T.vieux, -20], ['oiseaux', T.vieux - 4, T.regret + 14, -26], ['horloge', T.regret + 10, IMAGES - 40, -24]];
export const COUVERTURE = 14;
