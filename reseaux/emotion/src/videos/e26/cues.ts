import type { Ambiance, Bruit } from '../../lib/types';
import { tourner, voyage } from '../../nuit/tournage';
import data from './mots.json';

export const FORMAT = '9:16' as const;
export const { V, M, E, MOTS, PLAN, T_FIN, IMAGES } = tourner(data, "Three days of silence|angry|proud|how it started|cup of tea|the good cup|too much honey|go cold", { max: 52 });
export const X = { portes: 0, colere: 2200, fier: 4200, oubli: 6300, ballons: 8300, the: 10500, part: 12500, tasses: 14300, miel: 16000, froid: 17900 };
export const T = { meme: M('in the same'), colere: M('On the first'), fache: M('angry'), fier: M('On the second'), oubli: M('On the third'), sait: M('You just know'), the: M('And that night'), tasse: M('a cup of tea'), part: M("You didn't hear"), rien: M("They didn't say"), bonne: M("But it's"), aime: M('The one you'), miel: M('With too much'), eux: M('the way only'), froid: M("Don't let it") };
export const CAM = voyage([
  { t: 0, a: { x: X.portes, y: -430, ry: -4, zoom: 1.26 }, vers: { ry: 3, zoom: 1.46 } },
  { t: T.colere, a: { x: X.colere, y: -420, ry: 8, zoom: 1.14 }, vers: { ry: -2, zoom: 1.24 } },
  { t: T.fier, a: { x: X.fier - 40, y: -470, ry: -8, zoom: 0.98 }, vers: { x: X.fier + 40, ry: 2, zoom: 1.08 } },
  { t: T.oubli, a: { x: X.oubli, y: -470, ry: 6, zoom: 1.06 }, vers: { ry: -3, zoom: 1.18 } },
  { t: T.sait, a: { x: X.ballons, y: -520, ry: -6, zoom: 1.0 }, d: 24, vers: { ry: 3, zoom: 1.1 } },
  { t: T.the, a: { x: X.the - 60, y: -430, ry: 8, zoom: 1.12 }, via: [[T.tasse, { x: X.the, ry: 0, zoom: 1.24 }]], vers: { x: X.the + 60, y: -400, ry: -2, zoom: 1.5 } },
  { t: T.part, a: { x: X.part, y: -430, ry: -6, zoom: 1.08 }, d: 24, vers: { ry: 3, zoom: 1.18 } },
  { t: T.bonne, a: { x: X.tasses, y: -470, ry: 7, zoom: 1.12 }, d: 24, vers: { x: X.tasses + 20, ry: -2, zoom: 1.34 } },
  { t: T.miel, a: { x: X.miel, y: -430, ry: -6, zoom: 1.16 }, d: 24, vers: { ry: 2, zoom: 1.3 } },
  { t: T.froid, a: { x: X.froid, y: -390, ry: 6, zoom: 1.16 }, vers: { x: X.froid + 10, y: -330, ry: 0, zoom: 1.42 } },
], T_FIN);
export const SFX: Bruit[] = [[T.fache - 8, 'tampon', -20], [T.fache + 4, 'tampon', -21], [T.fache + 17, 'thump', -20], [T.tasse + 6, 'g_glass5', -30], [T.rien + 14, 'm_click', -26]];
export const AMB: Ambiance[] = [['horloge', 0, T.colere, -22], ['eau', T.colere - 4, T.fier, -28], ['piece', T.fier - 4, T.the, -27], ['pluie', T.the - 4, T.bonne, -25], ['horloge', T.bonne - 2, T.miel, -28], ['piece', T.miel - 4, IMAGES - 40, -27]];
export const COUVERTURE = 40;
