import type { Ambiance, Bruit } from '../../lib/types';
import { tourner, voyage } from '../../nuit/tournage';
import data from './mots.json';

export const FORMAT = '9:16' as const;
export const { V, M, E, MOTS, PLAN, T_FIN, IMAGES } = tourner(data, "the arrivals door|spelling mistake|shoulders|the same door|only one person|waited for you|by heart|the key in the lock|get up|at the door", { max: 52 });
export const X = { vitre: 0, portes: 2600, panneau: 5400, gosse: 7700, costaud: 10000, foule: 12500, vols: 15300, serrure: 17700, canape: 20000, porte: 22600 };
export const T = { portes: M("It's the"), dix: M('Stand there'), panneau: M('A sign'), gosse: M('A kid'), costaud: M('A big man'), oeil: M('pretending'), foule: M("Everyone's"), une: M('And for each'), avion: M('only one person'), attendu: M('Someone waited'), coeur: M('They knew'), soir: M('So tonight'), cle: M('the key'), leve: M('get up'), laisse: M('Leave'), porte: M('And go') };
export const CAM = voyage([
  { t: 0, a: { x: X.vitre, y: -420, ry: -7, zoom: 1.04 }, vers: { x: X.vitre + 40, ry: 2, zoom: 1.14 } },
  { t: T.portes, a: { x: X.portes, y: -430, ry: 6, zoom: 0.84 }, vers: { ry: -1, zoom: 0.94 } },
  { t: T.panneau, a: { x: X.panneau, y: -470, ry: -6, zoom: 1.08 }, vers: { ry: 1, zoom: 1.22 } },
  { t: T.gosse, a: { x: X.gosse, y: -530, ry: 5, zoom: 0.92 }, vers: { ry: -1, zoom: 0.98 } },
  { t: T.costaud, a: { x: X.costaud, y: -470, ry: -5, zoom: 0.96 }, vers: { y: -480, ry: 1, zoom: 1.08 } },
  { t: T.foule, a: { x: X.foule, y: -400, ry: 4, zoom: 0.82 }, vers: { ry: 0, zoom: 1.0 } },
  { t: T.attendu, a: { x: X.vols, y: -430, ry: -5, zoom: 0.98 }, vers: { ry: 1, zoom: 1.08 } },
  { t: T.soir, a: { x: X.serrure, y: -330, ry: 5, zoom: 0.96 }, vers: { ry: -1, zoom: 1.2 } },
  { t: T.leve, d: 14, a: { x: X.canape - 40, y: -400, ry: -5, zoom: 0.98 }, vers: { x: X.canape + 60, ry: 1, zoom: 1.04 } },
  { t: T.porte, a: { x: X.porte, y: -500, ry: 5, zoom: 0.9 }, vers: { ry: 0, zoom: 1.02 } },
], T_FIN);
export const SFX: Bruit[] = [[T.portes + 12, 'souffle', -25], [T.panneau + 10, 'w_little3', -28], [T.une + 10, 'souffle', -25], [T.coeur + 4, 'm_click', -26], [T.cle - 5, 'm_click', -17], [T.cle + 4, 'm_click', -19], [T.porte + 12, 'souffle', -25], [T.porte + 26, 's_sparkle', -29]];
export const AMB: Ambiance[] = [['avion', 0, T.portes, -24], ['foule', T.portes - 4, T.soir, -22], ['piece', T.soir - 4, IMAGES - 40, -26]];
export const COUVERTURE = 120;
