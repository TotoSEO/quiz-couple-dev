import type { Ambiance, Bruit } from '../../lib/types';
import { tourner, voyage } from '../../nuit/tournage';
import data from './mots.json';

export const FORMAT = '9:16' as const;
export const { V, M, E, MOTS, PLAN, T_FIN, IMAGES } = tourner(data, 'a bird|keep scrolling|nothing|six years|eighty-six percent|thirty-three|the bird|are you here with me|twenty tiny ways|look up', { avant: ['He can look', 'The next time', 'they show'] });
export const X = { salon: 0, arbre: 2000 };
export const T = { oiseau: M('look, a bird'), leve: M('He can look'), reste: M('Or he can'), rien: M('It feels'), etude: M('A researcher'), ensemble: M('The couples'), haut: M('eighty-six'), divorce: M('The ones who'), bas: M('thirty-three'), jamais: M('It was never'), demande: M('She was asking'), vingt: M('And she asks'), facons: M('in twenty'), prochaine: M('The next time'), regarde: M('look up', 2) };
export const CAM = voyage([
  { t: 0, a: { x: 60, y: -480, ry: -10, zoom: 1.16 }, vers: { x: 20, ry: 0, zoom: 1.2 }, via: [[T.oiseau + 10, { x: 120, ry: -6, zoom: 1.34 }], [T.reste, { x: -60, ry: 4, zoom: 1.2 }]] },
  { t: T.etude, a: { x: X.arbre - 260, y: -600, ry: -8, zoom: 0.94 }, vers: { x: X.arbre - 240, y: -620, ry: 0, zoom: 1.02 } },
  { t: T.divorce, a: { x: X.arbre + 340, y: -600, ry: 4, zoom: 0.98 }, d: 24, vers: { x: X.arbre + 330, ry: -4, zoom: 1.06, y: -600 } },
  { t: T.jamais, a: { x: 30, y: -450, ry: 6, zoom: 1.3 }, d: 34, vers: { x: 0, ry: -4, zoom: 1.46 } },
  { t: T.vingt, a: { x: -80, y: -520, ry: -4, zoom: 1.2 }, d: 30, vers: { x: -70, ry: 6, zoom: 1.28, y: -520 } },
  { t: T.prochaine, a: { x: 20, y: -500, ry: 0, zoom: 1.24 }, d: 30, vers: { x: 60, y: -560, ry: -5, zoom: 1.3 } },
], T_FIN);
export const SFX: Bruit[] = [];
export const AMB: Ambiance[] = [['oiseaux', 0, T.etude + 4, -29], ['vent', T.etude - 4, T.jamais + 4, -29], ['oiseaux', T.jamais - 4, IMAGES - 40, -28]];
export const COUVERTURE = 70;
