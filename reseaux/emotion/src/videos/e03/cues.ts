import type { Ambiance, Bruit } from '../../lib/types';
import { tourner, voyage } from '../../nuit/tournage';
import data from './mots.json';

export const FORMAT = '9:16' as const;
export const { V, M, E, MOTS, PLAN, T_FIN, IMAGES } = tourner(data, "don't say anything|look at them|how you sleep|scares you|halfway|thousands|comes home|always be|Put me down");
export const X = { lit: 0, dort: 1750, peur: 2750, livre: 3700, rue: 5700 };
export const T = { regarde: M('Just look'), dort: M('That person'), peur: M('They know what'), livre: M('They know the story'), stop: M('halfway'), rue: M('You walked'), elle: M('One of them'), video: M('This video'), face: M('That face'), pose: M('So go on'), bas: M('Put me') };
export const CAM = voyage([
  { t: 0, a: { x: -60, y: -400, ry: 10, zoom: 1.28 }, via: [[T.regarde, { x: -120, ry: 2, zoom: 1.4 }]], vers: { x: -200, y: -330, ry: -8, zoom: 1.85 } },
  { t: T.dort, a: { x: X.dort, ry: -8, zoom: 1.1 }, vers: { ry: 4, zoom: 1.2 } },
  { t: T.peur, a: { x: X.peur, ry: -6, zoom: 1.12 }, d: 20, vers: { ry: 4, zoom: 1.2 } },
  { t: T.livre, a: { x: X.livre, y: -400, ry: -8, zoom: 1.15 }, d: 20, vers: { ry: 6, zoom: 1.32 } },
  { t: T.rue, a: { x: X.rue - 160, ry: -10, zoom: 1.02 }, vers: { x: X.rue + 330, ry: 6, zoom: 1.12 } },
  { t: T.video, a: { x: -60, y: -420, ry: 0, zoom: 1.12 }, mode: 'coupe', vers: { x: -150, y: -360, ry: -5, zoom: 1.5 } },
], T_FIN);
export const SFX: Bruit[] = [[T.bas + 6, 'thump_lo', -20, 0]];
export const AMB: Ambiance[] = [['piece', 0, T.rue + 6, -28], ['ville', T.rue - 6, T.video + 4, -23], ['foule', T.rue - 4, T.elle + 20, -28], ['piece', T.video - 6, IMAGES - 40, -28]];
export const COUVERTURE = 30;
