import type { Ambiance, Bruit } from '../../lib/types';
import { tourner, voyage } from '../../nuit/tournage';
import data from './mots.json';

export const FORMAT = '9:16' as const;
export const { V, M, E, MOTS, PLAN, T_FIN, IMAGES } = tourner(data, "big promises|boring ones|Plank|Plank|Plank|a bridge|one lie|the same hole|a speech|flowers|With planks", { max: 52 });
export const X = { vide: 0, pont: 3200, trou: 6400, quai: 9200 };
/** Les trois promesses tenues, et l'image où chaque planche tombe. */
export const TENUES: [string, number][] = [['at six', M('Plank')], ['the kids', M('Plank', 2)], ["I'm here", M('Plank', 3)]];
export const T = { ennui: M("It's built with"), six: M("I'll call"), gosses: M("I'll pick"), la: M('I said'), un: M('And one day'), milieu: M('in the middle'), peur: M("and you're not", 1), mensonge: M('Then one lie'), seul: M('One And'), trou: M("And you're both"), repare: M('Can you fix'), oui: M('Sometimes'), discours: M('But not with'), fleurs: M('Not with flowers'), planches: M('With planks') };
export const CAM = voyage([
  { t: 0, a: { x: X.vide, y: -440, ry: -7, zoom: 1.04 }, via: [[T.ennui, { ry: 0, zoom: 1.08 }]], vers: { y: -400, ry: 3, zoom: 1.1 } },
  { t: T.six + 8, a: { x: X.vide - 30, y: -360, ry: 4, zoom: 1.14 }, d: 20, via: [[T.gosses, { x: X.vide }], [T.la, { x: X.vide + 20, ry: 0 }]], vers: { x: X.vide + 30, y: -360, ry: -3, zoom: 1.12 } },
  { t: T.un, a: { x: X.pont, y: -430, ry: -6, zoom: 1.24 }, vers: { x: X.pont, y: -180, ry: 2, zoom: 0.76 } },
  { t: T.mensonge, a: { x: X.trou, y: -390, ry: 6, zoom: 1.08 }, vers: { y: -400, ry: -1, zoom: 1.2 } },
  { t: T.repare, a: { x: X.trou + 1, y: -420, ry: -4, zoom: 1.12 }, d: 24, vers: { ry: 3, zoom: 1.2 } },
  { t: T.planches, a: { x: X.quai, y: -330, ry: 6, zoom: 1.12 }, d: 24, vers: { ry: 0, zoom: 1.3 } },
], T_FIN);
export const SFX: Bruit[] = [[T.ennui - 8, 'thump_lo', -19], ...TENUES.map(([, t]): Bruit => [t + 2, 'tampon', -16]), [T.seul - 2, 'tampon', -15], [T.seul + 8, 'souffle_bas', -22], [T.planches + 10, 'tampon', -18], [T.planches + 20, 'tampon', -19]];
export const AMB: Ambiance[] = [['vent', 0, IMAGES - 40, -22], ['oiseaux', T.un, T.mensonge, -30]];
export const COUVERTURE = 40;
