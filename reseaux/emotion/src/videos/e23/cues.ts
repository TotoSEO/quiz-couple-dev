import type { Ambiance, Bruit } from '../../lib/types';
import { tourner, voyage } from '../../nuit/tournage';
import data from './mots.json';

export const FORMAT = '9:16' as const;
export const { V, M, E, MOTS, PLAN, T_FIN, IMAGES } = tourner(data, "loneliest place|a full one|how you are|a guest|don't look up|to yourself|everything|heavy lately|don't fix it|Just stay", { avant: ['a last name', 'and still go'] });
export const X = { maison: 0, bain: 2600, nom: 4300, lit: 6000, petit: 8300, garde: 10500, question: 12700 };
export const T = { pleine: M("It's a full"), personne: M('where nobody'), partage: M('You can share'), bain: M('a bathroom'), nom: M('a last name'), dort: M('and still go'), nuit: M("It doesn't"), dis: M('One day'), leve: M("and they don't"), poche: M('So the next'), tout: M('And then you keep'), soir: M('Tonight'), diner: M("that isn't"), enfants: M('or the kids'), factures: M('or the bills'), lourd: M('Ask them', 2), repare: M("And then don't"), reste: M('Just stay') };
export const CAM = voyage([
  { t: 0, a: { x: 0, y: -560, ry: -8, zoom: 0.8 }, via: [[T.pleine, { ry: -2, zoom: 0.88 }], [T.personne + 6, { x: 0, y: -560, ry: 0, zoom: 0.96 }]], vers: { x: 10, y: -500, ry: 2, zoom: 1.7 } },
  { t: T.bain, a: { x: X.bain, y: -440, ry: 8, zoom: 1.2 }, d: 24, vers: { ry: 0, zoom: 1.3 } },
  { t: T.nom, a: { x: X.nom, y: -470, ry: -6, zoom: 1.14 }, d: 20, vers: { ry: 0, zoom: 1.24 } },
  { t: T.dort, a: { x: X.lit, y: -400, ry: 8, zoom: 0.94 }, d: 24, vers: { ry: -4, zoom: 1.06 } },
  { t: T.dis, a: { x: X.petit, y: -410, ry: -8, zoom: 1.12 }, vers: { ry: 3, zoom: 1.28 } },
  { t: T.poche, a: { x: X.garde, y: -430, ry: 6, zoom: 1.2 }, vers: { ry: -4, zoom: 1.06 } },
  { t: T.soir, a: { x: X.question - 60, y: -450, ry: -8, zoom: 1.1 }, via: [[T.lourd, { x: X.question, ry: 0, zoom: 1.06 }], [T.repare, { x: X.question + 20, y: -420, ry: 3, zoom: 1.14 }]], vers: { x: X.question + 20, y: -330, ry: 0, zoom: 1.5 } },
], T_FIN);
export const SFX: Bruit[] = [...[0, 1, 2, 3, 4].map((i): Bruit => [T.pleine - 4 + i * 6, 'm_click', -26]), [T.leve + 16, 'tic', -22], [T.diner + 10, 'w_little3', -28], [T.enfants + 8, 'w_little3', -28], [T.factures + 8, 'w_little3', -28], [T.repare + 14, 'thump_lo', -19]];
export const AMB: Ambiance[] = [['vent', 0, T.pleine, -27], ['foule', T.pleine, T.bain, -25], ['eau', T.bain - 6, T.nom, -28], ['piece', T.nom - 4, T.dis, -28], ['foule', T.dis - 4, T.poche, -30], ['piece', T.poche - 4, IMAGES - 40, -28]];
export const COUVERTURE = 110;
