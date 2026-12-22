import type { Ambiance, Bruit } from '../../lib/types';
import { tourner, voyage } from '../../nuit/tournage';
import data from './mots.json';

export const FORMAT = '9:16' as const;
export const { V, M, E, MOTS, PLAN, T_FIN, IMAGES } = tourner(data, "The calm did|a team|the same boat|got easy|different directions|good|Where are we going", { avant: ['A bigger house'], max: 54 });
export const X = { mer: 0, table: 2600, tombe: 4500, bebe: 6500, eau: 8900, facile: 11400, haut: 13900, lac: 16300, ou: 18900 };
export const T = { calme: M('The calm did'), argent: M('When there was'), equipe: M('they were a team'), mere: M('When her mother'), equipe2: M('they were a team', 2), bebe: M('When the baby'), bateau: M('they were in the same'), eau: M('throwing the water'), facile: M('And then things'), emploi: M('A better job'), maison: M('A bigger house'), matin: M('And one morning'), rame: M('and saw they'), sens: M('in different'), calme2: M('So if your life'), bien: M('Enjoy it'), regarde: M('But look over'), ou: M('Where are we') };
export const CAM = voyage([
  { t: 0, a: { x: X.mer, y: -400, ry: -8, rz: -4, zoom: 1.16 }, via: [[26, { ry: 2, rz: 4 }], [T.calme - 6, { ry: 4, rz: -1, zoom: 1.24 }]], vers: { ry: 0, rz: 0, zoom: 1.04 } },
  { t: T.argent, a: { x: X.table, y: -430, ry: 8, zoom: 1.2 }, vers: { ry: -1, zoom: 1.32 } },
  { t: T.mere, a: { x: X.tombe, y: -440, ry: -7, zoom: 1.08 }, vers: { ry: 1, zoom: 1.2 } },
  { t: T.bebe, a: { x: X.bebe, y: -440, ry: 7, zoom: 1.1 }, vers: { ry: -2, zoom: 1.22 } },
  { t: T.bateau, a: { x: X.eau, y: -380, ry: -7, rz: -2, zoom: 1.12 }, vers: { ry: 3, rz: 2, zoom: 1.24 } },
  { t: T.facile, a: { x: X.facile, y: -470, ry: 6, zoom: 1.18 }, vers: { x: X.facile, y: -560, ry: -2, zoom: 0.88 } },
  { t: T.matin, a: { x: X.haut, y: -430, rx: 0, ry: 0, zoom: 0.86 }, vers: { rx: 0, rz: 0, zoom: 1.08 } },
  { t: T.calme2, a: { x: X.lac, y: -420, ry: -7, zoom: 1.02 }, vers: { ry: 2, zoom: 1.2 } },
  { t: T.regarde, a: { x: X.ou, y: -420, ry: 7, zoom: 1.2 }, vers: { ry: 0, zoom: 1.0 } },
], T_FIN);
export const SFX: Bruit[] = [[8, 'thump_lo', -18], [34, 'thump_lo', -20], [T.calme - 8, 'souffle_bas', -20], [T.emploi - 2, 'm_click', -26], [T.maison + 2, 'thump', -23], [T.maison + 14, 'thump', -23]];
export const AMB: Ambiance[] = [['pluie', 0, T.calme - 2, -17], ['vent', 0, T.calme, -20], ['mer', T.calme - 4, T.argent, -30], ['piece', T.argent - 4, T.mere, -27], ['pluie', T.mere - 4, T.bebe, -24], ['horloge', T.bebe - 4, T.bateau, -25], ['mer', T.bateau - 4, T.facile, -20], ['oiseaux', T.facile - 4, T.matin, -27], ['mer', T.matin - 4, IMAGES - 40, -24]];
export const COUVERTURE = 20;
