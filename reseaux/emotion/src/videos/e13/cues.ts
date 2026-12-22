import type { Ambiance, Bruit } from '../../lib/types';
import { tourner, voyage } from '../../nuit/tournage';
import data from './mots.json';

export const FORMAT = '9:16' as const;
export const { V, M, E, MOTS, PLAN, T_FIN, IMAGES } = tourner(data, 'only one umbrella|who gets wet|whole test|songs|wet shoulder|last bite|on your back|inside of the sidewalk|good pillow|getting wet for you|who it is', { avant: ['and there', 'watch who', 'moving you', 'on your side'] });
export const X = { rue: 0, disque: 2100, gateau: 3800, trottoir: 5700, lit: 7700, loin: 9600 };
export const T = { mouille: M('watch who'), test: M("That's the whole"), chanson: M('Nobody writes'), epaule: M('But love is'), bouchee: M("It's the last"), main: M("It's their hand"), change: M('moving you'), oreiller: M("It's the good"), pose: M('on your side'), long: M("Somebody's been"), qui: M('Do you know') };
export const CAM = voyage([
  { t: 0, a: { x: 0, ry: -12, zoom: 1.12 }, via: [[T.mouille + 20, { x: 60, y: -500, ry: -4, zoom: 1.6 }]], vers: { x: 90, y: -520, ry: 2, zoom: 1.75 } },
  { t: T.chanson, a: { x: X.disque, y: -380, ry: 10, zoom: 1.2 }, vers: { ry: -2, zoom: 1.4 } },
  { t: T.epaule, a: { x: 110, y: -520, ry: 6, zoom: 1.9 }, mode: 'coupe', sens: -1, vers: { x: 120, ry: 0, zoom: 2.15 } },
  { t: T.bouchee, a: { x: X.gateau, y: -400, ry: -8, zoom: 1.25 }, mode: 'coupe', vers: { y: -340, ry: 4, zoom: 1.7 } },
  { t: T.main, a: { x: X.trottoir - 30, ry: 8, zoom: 1.08 }, vers: { x: X.trottoir + 40, ry: -4, zoom: 1.2 } },
  { t: T.oreiller, a: { x: X.lit, y: -400, ry: -6, zoom: 1.06 }, vers: { x: X.lit - 60, ry: 5, zoom: 1.26 } },
  { t: T.long, a: { x: X.loin, y: -470, ry: 0, zoom: 1.4 }, vers: { y: -480, ry: 0, zoom: 0.92 } },
], T_FIN);
export const SFX: Bruit[] = [];
export const AMB: Ambiance[] = [['pluie', 0, T.chanson + 4, -21], ['vinyle', T.chanson - 4, T.epaule + 2, -25], ['pluie', T.epaule - 2, T.bouchee + 2, -20], ['foule', T.bouchee - 2, T.main, -30], ['pluie', T.main - 4, T.oreiller + 4, -22], ['vitre', T.oreiller - 4, T.long + 4, -27], ['pluie', T.long - 4, IMAGES - 40, -21]];
export const COUVERTURE = 40;
