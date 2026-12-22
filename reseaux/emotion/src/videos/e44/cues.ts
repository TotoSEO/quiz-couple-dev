import type { Ambiance, Bruit } from '../../lib/types';
import { tourner, voyage } from '../../nuit/tournage';
import data from './mots.json';

export const FORMAT = '9:16' as const;
export const { V, M, E, MOTS, PLAN, T_FIN, IMAGES } = tourner(data, "the size of a pencil|a photo|her knee|very close|a storm|kids in the branches|in the shade|The crack|grew around it|where to look", { max: 52 });
export const T = { photo: M('Every year'), un: M('Year one'), sept: M('Year seven'), huit: M('Year eight'), fend: M('and the trunk'), sourire: M('Nobody'), vingt: M('Year twenty'), quarante: M('Year forty'), ombre: M("They're in"), fente: M('The crack'), autour: M('The tree just'), fin: M('You have to') };
/** Les photos : une par année, avec l'éclair de l'appareil. */
export const PHOTOS = [T.photo + 12, T.un, T.sept, T.huit, T.vingt, T.quarante];
export const CAM = voyage([
  { t: 0, a: { x: 10, y: -340, ry: -7, zoom: 1.12 }, via: [[T.photo - 24, { x: 0, y: -310, ry: -1, zoom: 1.26 }], [T.photo + 14, { x: 0, y: -390, ry: 0, zoom: 1.08 }], [T.un, { zoom: 1.06 }], [T.sept, { ry: 2 }], [T.huit, { ry: -2, zoom: 1.12 }], [T.fend + 26, { ry: 1, zoom: 1.18 }], [T.sourire + 40, { zoom: 1.1 }], [T.vingt, { x: 0, y: -430, ry: -3, zoom: 0.9 }], [T.quarante, { y: -470, ry: 2, zoom: 0.84 }], [T.ombre + 30, { y: -480, ry: 0, zoom: 0.86 }], [T.fente + 14, { x: 10, y: -400, zoom: 1.6 }], [T.autour + 30, { x: 10, y: -400, zoom: 1.84 }]], vers: { x: 0, y: -480, ry: 0, zoom: 0.84 } },
], T_FIN);
export const SFX: Bruit[] = [...PHOTOS.map((t): Bruit => [t, 'photo', -19]), [T.fend, 'thump_lo', -14], [T.fend + 3, 'g_glass5', -30], [T.vingt + 12, 'p_pop01', -31], [T.autour + 4, 's_sparkle', -28]];
export const AMB: Ambiance[] = [['oiseaux', 0, T.huit, -25], ['vent', T.huit - 4, T.sourire + 40, -17], ['pluie', T.huit - 4, T.sourire + 40, -20], ['oiseaux', T.vingt - 4, IMAGES - 40, -24]];
export const COUVERTURE = 50;
