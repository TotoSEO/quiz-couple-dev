import type { Ambiance, Bruit } from '../../lib/types';
import { tourner, voyage } from '../../nuit/tournage';
import data from './mots.json';

export const FORMAT = '9:16' as const;
export const { V, M, E, MOTS, PLAN, T_FIN, IMAGES } = tourner(data, 'four steps|longest walk|pride|come first|exact same thing|Somebody|who was right|who knocked');
export const X = { couloir: 0, orgueil: 2600, coupe: 5000, marche: 7600, dixans: 10000, toc: 12400 };
export const T = { quatre: M("It's four"), long: M("And it's the longest"), orgueil: M('Your pride'), eux: M("They're the one"), autre: M('And on the other'), assise: M("they're sitting"), pareil: M('telling themselves'), marche: M('Somebody has'), dixans: M('And ten years'), raison: M("nobody's going"), souvenir: M("You'll both"), toc: M('who knocked') };
export const CAM = voyage([
  { t: 0, a: { x: 0, y: -470, ry: 3, zoom: 1.12 }, via: [[T.quatre, { ry: 0, zoom: 1.2, y: -490 }]], vers: { x: 0, y: -500, ry: 0, zoom: 1.0 } },
  { t: T.orgueil, a: { x: X.orgueil, y: -440, ry: -10, zoom: 1.06 }, mode: 'coupe', vers: { x: X.orgueil + 30, y: -470, ry: 4, zoom: 1.24 } },
  { t: T.autre, a: { x: X.coupe - 240, y: -430, ry: 8, zoom: 1.1 }, mode: 'coupe', via: [[T.assise + 4, { x: X.coupe + 250, ry: -4, zoom: 1.12 }]], vers: { x: X.coupe, y: -440, ry: 0, zoom: 0.82 } },
  { t: T.marche, a: { x: X.marche - 60, y: -400, ry: 10, zoom: 1.1 }, mode: 'coupe', vers: { x: X.marche + 110, y: -400, ry: -4, zoom: 1.24 } },
  { t: T.dixans, a: { x: X.dixans, y: -470, ry: -8, zoom: 1.02 }, vers: { x: X.dixans + 20, ry: 4, zoom: 1.2 } },
  { t: T.souvenir, a: { x: X.toc, y: -500, ry: 5, zoom: 1.24 }, mode: 'coupe', vers: { x: X.toc + 40, y: -540, ry: -3, zoom: 1.62 } },
], T_FIN);
export const SFX: Bruit[] = [[1, 'thump', -9], [3, 'i_impact', -22], ...[0, 1, 2, 3].map((i): Bruit => [T.quatre + 2 + i * 9, 'thump_lo', -24]), ...[0, 1, 2, 3].map((i): Bruit => [T.marche - 2 + i * 13, 'thump_lo', -19]), [T.toc - 24, 'thump', -20], [T.toc - 15, 'thump', -19], [T.toc - 6, 'thump', -18]];
export const AMB: Ambiance[] = [['piece', 0, T.orgueil, -26], ['horloge', 8, T.orgueil, -26], ['piece', T.orgueil - 4, T.marche, -26], ['piece', T.marche - 4, T.dixans, -26], ['oiseaux', T.dixans - 4, T.souvenir, -27], ['piece', T.souvenir - 4, IMAGES - 40, -26]];
export const COUVERTURE = 30;
