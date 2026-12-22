import type { Ambiance, Bruit } from '../../lib/types';
import { tourner, voyage } from '../../nuit/tournage';
import data from './mots.json';

export const FORMAT = '9:16' as const;
export const { V, M, E, MOTS, PLAN, T_FIN, IMAGES } = tourner(data, "late|one in the morning|one lamp|just a lamp|thought of you|you'd be back|trip|fireworks|speeches|leaves the lamp on|stay", { avant: ['Keep the big', 'I didn'] });
export const X = { rue: 0, hall: 2300, ciel: 4500, scene: 6000 };
export const T = { lampe: M("And there's"), personne: M('Nobody waited'), juste: M("It's just"), passe: M('But somebody'), eteindre: M('reached out'), pense: M('and thought'), sais: M('I knew'), feux: M('Keep the fireworks'), discours: M('Keep the big'), trouve: M('When you find'), reste: M('stay.') };
export const CAM = voyage([
  { t: 0, a: { x: -260, ry: -14, zoom: 1.0 }, vers: { x: 240, ry: 4, zoom: 1.12 } },
  { t: T.lampe, a: { x: X.hall, y: -470, ry: -12, zoom: 1.0 }, vers: { x: X.hall + 50, y: -450, ry: 2, zoom: 1.22 } },
  { t: T.passe, a: { x: X.hall + 60, y: -470, ry: 8, zoom: 1.1 }, d: 30, via: [[T.sais, { x: X.hall + 70, ry: 0, zoom: 1.28 }]], vers: { x: X.hall + 190, y: -560, ry: -6, zoom: 1.12 } },
  { t: T.feux, a: { x: X.ciel, y: -700, ry: 0, zoom: 0.96 }, mode: 'coupe', vers: { zoom: 1.04 } },
  { t: T.discours, a: { x: X.scene, ry: -6, zoom: 1.1 }, d: 18, vers: { ry: 2, zoom: 1.2 } },
  { t: T.trouve, a: { x: X.hall - 20, y: -470, ry: -8, zoom: 1.06 }, mode: 'coupe', sens: -1, vers: { x: X.hall + 10, ry: 2, zoom: 1.26 } },
], T_FIN);
export const SFX: Bruit[] = [[T.lampe - 4, 'tic', -20], [T.feux + 2, 'thump_lo', -14], [T.feux + 14, 'thump_lo', -17, 0.4], [T.discours + 8, 'tic', -24], [T.reste - 2, 'tic', -20]];
export const AMB: Ambiance[] = [['vent', 0, T.lampe, -27], ['horloge', T.lampe - 4, T.feux + 2, -28], ['foule', T.discours - 4, T.trouve, -29], ['horloge', T.trouve - 4, IMAGES - 40, -28]];
export const COUVERTURE = 60;
