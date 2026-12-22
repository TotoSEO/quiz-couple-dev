import type { Ambiance, Bruit } from '../../lib/types';
import { tourner, voyage } from '../../nuit/tournage';
import data from './mots.json';

export const FORMAT = '9:16' as const;
export const { V, M, E, MOTS, PLAN, T_FIN, IMAGES } = tourner(data, 'kiss someone|think of someone|ten,|nine,|eight,|a name|most honest thing|Tell them|with you|bad parts|ten seconds of courage|Use them', { avant: ['nine', "I'd do", "you've got"] });
export const X = { toits: 0, tete: 2300, souvenirs: 4200, seul: 6200 };
export const T = { ou: M("Or you'll"), dix: M('ten,'), neuf: M('nine'), huit: M('eight'), nom: M('a name'), honnete: M("It's the most"), cote: M('If they'), dis: M('Tell them'), refais: M("I'd do"), mauvais: M('Even the'), sinon: M('And if they'), courage: M("you've got"), use: M('Use them') };
export const CAM = voyage([
  { t: 0, a: { x: -330, y: -560, ry: -8, zoom: 1.24 }, vers: { x: -300, ry: -2, zoom: 1.34 } },
  { t: T.ou, a: { x: 390, y: -560, ry: 6, zoom: 1.24 }, d: 30, vers: { x: 380, ry: 0, zoom: 1.32 } },
  { t: T.dix - 8, a: { x: 20, y: -760, ry: 0, zoom: 0.86 }, d: 30, vers: { y: -780, zoom: 0.92 } },
  { t: T.nom, a: { x: X.tete, y: -560, ry: -8, zoom: 1.08 }, vers: { y: -590, ry: 4, zoom: 1.2 } },
  { t: T.cote, a: { x: -320, y: -520, ry: 6, zoom: 1.6 }, mode: 'coupe', sens: -1, vers: { x: -320, ry: -4, zoom: 1.76 } },
  { t: T.refais, a: { x: X.souvenirs, y: -560, ry: -6, zoom: 1.02 }, vers: { ry: 5, zoom: 1.14 } },
  { t: T.sinon, a: { x: 400, y: -540, ry: -6, zoom: 1.3 }, mode: 'coupe', vers: { x: 420, y: -560, ry: 0, zoom: 1.66 } },
], T_FIN);
export const SFX: Bruit[] = [[T.dix, 'thump_lo', -18], [T.neuf, 'thump_lo', -18], [T.huit, 'thump_lo', -18], ...[0, 1, 2, 3, 4].map((i): Bruit => [T.courage + 10 + i * 10, 'tic', -20]), [T.use + 2, 'thump_lo', -13], [T.use + 12, 's_sparkle', -28]];
export const AMB: Ambiance[] = [['ville', 0, T.nom + 4, -25], ['foule', T.dix - 30, T.nom + 8, -26], ['vent', T.nom - 4, T.cote, -28], ['ville', T.cote, T.refais + 4, -27], ['ville', T.sinon - 4, IMAGES - 40, -26]];
export const COUVERTURE = 30;
