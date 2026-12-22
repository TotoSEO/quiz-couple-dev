import type { Ambiance, Bruit } from '../../lib/types';
import { tourner, voyage } from '../../nuit/tournage';
import data from './mots.json';

export const FORMAT = '9:16' as const;
export const { V, M, E, MOTS, PLAN, T_FIN, IMAGES } = tourner(data, "one big moment|like a plant|Nobody killed it|somebody forgot|spring|when did that happen|look dead|the roots|still alive|a miracle|Paris|One glass of water|tomorrow", { max: 52 });
export const X = { coeur: 0, fenetre: 2500, jours: 5000, miracle: 8200, verre: 10800 };
export const T = { plante: M('It dies'), tue: M('Nobody killed'), jete: M('Nobody threw'), juste: M('It was just'), lundi: M('Monday'), jeudi: M('And then it was Thursday'), printemps: M('And then it was spring'), passe: M('and you walked'), quand: M('when did'), mais: M('But here'), morte: M('Some of them'), brun: M('Brown'), racines: M('And the roots'), miracle: M("You don't need a miracle"), paris: M("You don't need Paris"), eau: M('One glass'), soir: M('Tonight'), demain: M('And another') };
export const CAM = voyage([
  { t: 0, a: { x: X.coeur, y: -390, ry: -7, zoom: 1.06 }, vers: { ry: 3, zoom: 1.2 } },
  { t: T.plante, a: { x: X.fenetre, y: -430, ry: 5, zoom: 1.04 }, vers: { ry: -2, zoom: 1.0 } },
  { t: T.juste, a: { x: X.jours, y: -430, ry: -4, zoom: 0.98 }, via: [[T.passe, { ry: 2, zoom: 1.02 }], [T.quand + 20, { ry: 0, zoom: 1.2 }], [T.mais + 20, { y: -430, zoom: 1.16 }], [T.brun, { y: -400, zoom: 1.32 }], [T.racines + 20, { y: 60, zoom: 1.24 }]], vers: { y: 70, ry: 0, zoom: 1.36 } },
  { t: T.miracle, a: { x: X.miracle, y: -420, ry: 4, zoom: 0.98 }, vers: { ry: -2, zoom: 1.08 } },
  { t: T.eau, a: { x: X.verre, y: -420, ry: -4, zoom: 1.0 }, vers: { ry: 1, zoom: 1.18 } },
], T_FIN);
export const SFX: Bruit[] = [[10, 'thump_lo', -23], [T.jete + 4, 'souffle', -23], [T.jete + 30, 'bande', -25], [T.lundi, 'tic', -22], [T.jeudi, 'tic', -22], [T.printemps, 'tic', -22], [T.quand, 'thump', -24], [T.racines + 26, 's_sparkle', -28], [T.paris + 4, 'y_card', -24], [T.demain + 10, 'p_bubble2', -27]];
export const AMB: Ambiance[] = [['coeur', 0, T.plante, -23], ['oiseaux', T.plante - 4, T.juste, -26], ['horloge', T.juste - 4, T.mais, -21], ['vent', T.mais - 4, T.miracle, -26], ['piece', T.miracle - 4, T.eau, -28], ['eau', T.eau - 4, IMAGES - 40, -20]];
export const COUVERTURE = 100;
