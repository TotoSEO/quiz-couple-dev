import type { Ambiance, Bruit } from '../../lib/types';
import { tourner, voyage } from '../../nuit/tournage';
import data from './mots.json';

export const FORMAT = '9:16' as const;
export const { V, M, E, MOTS, PLAN, T_FIN, IMAGES } = tourner(data, "twenty-five hundred|whole life|Twenty-five hundred|already gone|parking spot|sorry first|receipt|how many are left|coming up|to rain|nothing special|waste it|anything|nothing-special Saturday", { avant: ['Nobody tells', "It's probably"] });
export const X = { lampions: 0, parking: 2300, attente: 4100, pluie: 6000 };
export const T = { vie: M("That's a whole"), encore: M('Twenty-five hundred', 2), partis: M('Some of them'), auto: M('You spent one last'), pardon: M('You spent one waiting'), recu: M('Nobody sends'), reste: M('Nobody tells'), un: M("There's one"), pluie: M("It's probably going to rain"), rien: M("It's probably going to be"), gache: M("Don't waste"), donne: M("One day you'd") };
export const CAM = voyage([
  { t: 0, a: { x: 0, y: -430, ry: 0, zoom: 1.5 }, via: [[T.vie, { y: -900, zoom: 0.92, ry: -5 }]], vers: { y: -1040, ry: 6, zoom: 0.84 } },
  { t: T.auto, a: { x: X.parking, ry: -10, zoom: 1.02 }, vers: { ry: 2, zoom: 1.14 } },
  { t: T.pardon, a: { x: X.attente, ry: 8, zoom: 0.96 }, vers: { ry: -4, zoom: 1.1 } },
  { t: T.recu, a: { x: 0, y: -960, ry: 5, zoom: 0.9 }, mode: 'coupe', sens: -1, vers: { y: -800, ry: -4, zoom: 1.02 } },
  { t: T.un, a: { x: 150, y: -760, ry: 0, zoom: 1.5 }, d: 30, vers: { y: -740, zoom: 1.7 } },
  { t: T.pluie, a: { x: X.pluie, y: -470, ry: -6, zoom: 1.02 }, vers: { y: -430, ry: 4, zoom: 1.34 } },
  { t: T.donne, a: { x: 0, y: -430, ry: 4, zoom: 1.32 }, mode: 'coupe', vers: { y: -640, ry: -2, zoom: 1.02 } },
], T_FIN);
export const SFX: Bruit[] = [[T.partis + 4, 'souffle_bas', -20], [T.un, 's_sparkle', -30]];
export const AMB: Ambiance[] = [['grillons', 0, T.auto + 4, -30], ['ville', T.auto - 4, T.pardon + 4, -26], ['piece', T.pardon - 4, T.recu + 4, -27], ['vent', T.recu - 4, T.pluie + 4, -29], ['vitre', T.pluie - 6, T.donne + 4, -23], ['grillons', T.donne - 4, IMAGES - 40, -30]];
export const COUVERTURE = 100;
