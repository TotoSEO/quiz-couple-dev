import type { Ambiance, Bruit } from '../../lib/types';
import { tourner, voyage } from '../../nuit/tournage';
import data from './mots.json';

export const FORMAT = '9:16' as const;
export const { V, M, E, MOTS, PLAN, T_FIN, IMAGES } = tourner(data, "a kitchen|holds out a hand|Nobody filmed it|the big night|right now|Ask them to dance", { max: 52 });
export const X = { dehors: 0, pot: 2100, radio: 3700, main: 5500, plan: 7600, tel: 9500, cartes: 11300, torchon: 13500, danse: 15600 };
export const T = { cuisine: M('They have a'), pot: M("There's a pot"), radio: M("the radio's on"), aime: M("something they don't"), main: M('And one of them'), mouille: M('Wet hands'), torchon: M('Dish towel'), trente: M('Thirty seconds'), entre: M('the sink and'), film: M('Nobody filmed'), sait: M('Nobody will'), nuit: M("Everybody's waiting"), voyage: M('The trip'), moment: M('The right moment'), vrai: M('The right moment is'), ici: M('in your kitchen'), tient: M('holding a dish'), danse: M('Ask them') };
export const CAM = voyage([
  { t: 0, a: { x: X.dehors, y: -470, ry: -8, zoom: 0.86 }, via: [[T.cuisine, { ry: -2, zoom: 1.0 }]], vers: { x: X.dehors + 60, y: -420, ry: 0, zoom: 1.9 } },
  { t: T.pot, a: { x: X.pot, y: -430, ry: 8, zoom: 1.24 }, d: 22, vers: { ry: -1, zoom: 1.36 } },
  { t: T.radio, a: { x: X.radio, y: -430, ry: -7, zoom: 1.24 }, d: 22, vers: { ry: 2, zoom: 1.14 } },
  { t: T.main, a: { x: X.main, y: -440, ry: 6, zoom: 1.14 }, via: [[T.mouille + 4, { ry: 0, zoom: 1.4 }]], vers: { x: X.main + 30, ry: -4, zoom: 1.24 } },
  { t: T.trente, a: { x: X.plan, y: -430, ry: 0, rx: 0, zoom: 1.0 }, vers: { rz: 5, rx: 0, zoom: 1.12 } },
  { t: T.film, a: { x: X.tel, y: -400, ry: -7, zoom: 1.2 }, d: 24, vers: { ry: 2, zoom: 1.08 } },
  { t: T.nuit, a: { x: X.cartes - 470, y: -480, ry: 6, zoom: 1.06 }, vers: { x: X.cartes - 430, zoom: 1.14 } },
  { t: T.voyage, a: { x: X.cartes, y: -480, ry: 0, zoom: 1.1 }, d: 16, vers: { zoom: 1.14 } },
  { t: T.moment, a: { x: X.cartes + 470, y: -480, ry: -5, zoom: 1.1 }, d: 16, vers: { x: X.cartes + 500, zoom: 1.16 } },
  { t: T.vrai, a: { x: X.torchon, y: -440, ry: 8, zoom: 1.02 }, vers: { ry: 0, zoom: 1.34 } },
  { t: T.danse, a: { x: X.danse, y: -430, ry: -8, zoom: 1.1 }, d: 24, vers: { ry: 8, zoom: 1.26 } },
], T_FIN);
export const SFX: Bruit[] = [[T.mouille + 2, 'p_bubble', -27], [T.mouille + 11, 'p_bubble2', -28], [T.film + 6, 'm_click', -26], [T.voyage - 2, 'y_card', -26], [T.moment - 2, 'y_card', -26]];
export const AMB: Ambiance[] = [['grillons', 0, T.pot - 6, -24], ['feu', T.pot - 8, T.radio, -26], ['vinyle', T.radio - 4, T.film, -21], ['piece', T.film - 4, T.nuit, -26], ['foule', T.nuit - 4, T.vrai, -29], ['vinyle', T.vrai - 6, IMAGES - 40, -21]];
export const COUVERTURE = 20;
