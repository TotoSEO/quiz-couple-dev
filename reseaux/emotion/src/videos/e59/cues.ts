import type { Ambiance, Bruit } from '../../lib/types';
import { tourner, voyage } from '../../nuit/tournage';
import data from './mots.json';

export const FORMAT = '9:16' as const;
export const { V, M, E, MOTS, PLAN, T_FIN, IMAGES } = tourner(data, "Two clocks|goodnight|lunch|three, two, one, play|nobody hangs up|how they do it|four days together|being angry|that many days|counting", { max: 52 });
export const X = { horloges: 0, pieces: 2800, ocean: 5600, lits: 8400, foule: 11000, jours: 13600, champ: 16600, mur: 19200 };
export const T = { horloges: M('Two clocks'), nuit: M('One of them'), midi: M('while the other'), film: M("They've watched"), compte: M('counting'), dort: M('They fall'), raccroche: M('and nobody'), demandent: M('Everyone asks'), meme: M('And they always'), quatre: M('When you only'), colere: M("you don't spend"), verite: M('The truth'), personne: M('nobody gets'), seuls: M("They're just"), comptent: M('who are') };
export const CAM = voyage([
  { t: 0, a: { x: X.horloges, y: -430, ry: -6, zoom: 0.96 }, vers: { ry: 3, zoom: 1.1 } },
  { t: T.nuit, a: { x: X.pieces - 330, y: -430, ry: 3, zoom: 1.06 }, via: [[T.midi - 4, { x: X.pieces - 330 }], [T.midi + 14, { x: X.pieces + 330, ry: -2 }]], vers: { x: X.pieces + 330, zoom: 1.12 } },
  { t: T.film, a: { x: X.ocean, y: -430, ry: -3, zoom: 0.8 }, vers: { ry: 2, zoom: 0.92 } },
  { t: T.dort, a: { x: X.lits, y: -330, ry: 3, zoom: 0.96 }, vers: { ry: -2, zoom: 1.08 } },
  { t: T.demandent, a: { x: X.foule, y: -430, ry: -4, zoom: 0.94 }, vers: { ry: 2, zoom: 1.08 } },
  { t: T.quatre, a: { x: X.jours - 260, y: -430, ry: 4, zoom: 0.96 }, via: [[T.colere, { x: X.jours + 60, ry: 0 }]], vers: { x: X.jours + 200, ry: -3, zoom: 1.06 } },
  { t: T.verite, a: { x: X.champ, y: -330, ry: 0, zoom: 1.7 }, vers: { ry: 0, zoom: 0.72 } },
  { t: T.seuls, a: { x: X.mur, y: -430, ry: -4, zoom: 0.98 }, vers: { ry: 1, zoom: 1.14 } },
], T_FIN);
/** Trois, deux, un, lecture : les images où chaque mot tombe. */
export const TROIS = [M('three, two'), M('two, one'), M('one, play'), M('play')];
export const SFX: Bruit[] = [[4, 'tic', -21], [20, 'tic', -23], [36, 'tic', -21], [52, 'tic', -23], [T.midi + 6, 'g_glass5', -30], ...TROIS.map((t, i): Bruit => [t, i < 3 ? 'tic' : 'm_click', i < 3 ? -19 : -17]), [T.demandent + 8, 'p_pop01', -29], [T.quatre + 20, 'ding', -28], [T.colere + 30, 'thump_lo', -23], [T.comptent + 4, 'stylo', -20]];
export const AMB: Ambiance[] = [['horloge', 0, T.nuit, -20], ['piece', T.nuit - 4, T.film, -26], ['mer', T.film - 4, T.dort, -21], ['piece', T.dort - 4, T.demandent, -27], ['foule', T.demandent - 4, T.quatre, -24], ['oiseaux', T.quatre - 4, T.verite, -26], ['vent', T.verite - 4, T.seuls, -25], ['piece', T.seuls - 4, IMAGES - 40, -27]];
export const COUVERTURE = 50;
