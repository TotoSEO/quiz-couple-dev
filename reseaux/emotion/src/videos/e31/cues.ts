import type { Ambiance, Bruit } from '../../lib/types';
import { tourner, voyage } from '../../nuit/tournage';
import data from './mots.json';

export const FORMAT = '9:16' as const;
export const { V, M, E, MOTS, PLAN, T_FIN, IMAGES } = tourner(data, "never gave her a single one|a shoebox|after the funeral|angry about|I was wrong again|out loud|Every single one|Say it tonight|if you have to", { avant: ['Say it tonight', 'be everything'], max: 52 });
export const X = { bureau: 0, seuil: 2000, boite: 4000, placard: 5800, trouve: 7800, semaine: 9800, orage: 11800, lettre: 13600, toutes: 15800, donne: 18300 };
export const T = { jamais: M('And he never'), ans: M('Forty years'), fond: M('at the back'), trouve: M('She found it'), semaine: M('It took her'), croit: M('She thought'), colere: M('angry about'), dit: M('It said'), tort: M('I was wrong'), sais: M("And I don't"), toutes: M('They all said'), chacune: M('Every single'), boite: M("Don't leave"), soir: M('Say it tonight'), mal: M('Say it badly') };
export const CAM = voyage([
  { t: 0, a: { x: X.bureau, y: -440, ry: -8, zoom: 1.2 }, vers: { ry: 2, zoom: 1.32 } },
  { t: T.jamais, a: { x: X.seuil, y: -440, ry: 7, zoom: 1.08 }, vers: { ry: -2, zoom: 1.2 } },
  { t: T.ans, a: { x: X.boite, y: -300, ry: -6, zoom: 1.36 }, vers: { ry: 2, zoom: 1.24 } },
  { t: T.fond, a: { x: X.placard, y: -560, ry: 6, zoom: 1.24 }, d: 22, vers: { y: -500, ry: 0, zoom: 1.0 } },
  { t: T.trouve, a: { x: X.trouve, y: -480, ry: -8, zoom: 1.0 }, vers: { ry: 1, zoom: 1.12 } },
  { t: T.semaine, a: { x: X.semaine, y: -430, ry: 7, zoom: 1.12 }, vers: { ry: -2, zoom: 1.24 } },
  { t: T.croit, a: { x: X.orage, y: -440, ry: -5, zoom: 1.1 }, vers: { ry: 3, zoom: 1.34 } },
  { t: T.dit, a: { x: X.lettre, y: -470, ry: 6, zoom: 1.0 }, via: [[T.sais, { ry: 0, zoom: 1.14 }]], vers: { ry: -3, zoom: 1.22 } },
  { t: T.toutes, a: { x: X.toutes, y: -430, ry: 6, zoom: 1.4 }, vers: { ry: 0, zoom: 0.84 } },
  { t: T.boite, a: { x: X.donne, y: -440, ry: -7, zoom: 1.06 }, vers: { ry: 3, zoom: 1.3 } },
], T_FIN);
export const SFX: Bruit[] = [[6, 'stylo', -27], [T.ans + 30, 'y_card', -26], [T.ans + 44, 'y_card', -27], [T.fond + 34, 'thump_lo', -21], [T.dit + 2, 'y_card', -25], [T.boite + 8, 'y_card', -25]];
export const AMB: Ambiance[] = [['pluie', 0, T.jamais, -24], ['piece', T.jamais - 4, T.trouve, -27], ['horloge', T.trouve - 4, T.croit, -24], ['vent', T.croit - 6, T.dit, -21], ['piece', T.dit - 4, T.boite, -28], ['grillons', T.boite - 4, IMAGES - 40, -26]];
export const COUVERTURE = 40;
