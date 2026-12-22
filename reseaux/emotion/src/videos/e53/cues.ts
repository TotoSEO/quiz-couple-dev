import type { Ambiance, Bruit } from '../../lib/types';
import { tourner, voyage } from '../../nuit/tournage';
import data from './mots.json';

export const FORMAT = '9:16' as const;
export const { V, M, E, MOTS, PLAN, T_FIN, IMAGES } = tourner(data, "for years|wedding speech|Sixty-nine percent|never gets solved|In all of them|this morning|without breaking anything|never fight with|the same stupid fight|for fifty years", { max: 52 });
export const X = { labo: 0, discours: 2700, chiffre: 5000, maisons: 7600, avant: 10600, apres: 11700, verres: 14600, vieux: 17000 };
export const T = { discours: M('And they found'), chiffre: M('Sixty-nine'), jamais: M('never gets'), pas: M('Not in the bad'), tous: M('In all'), serviette: M('The same towel'), matin: M('and this morning'), heureux: M('The happy'), appris: M('They just learned'), alors: M("So don't"), cherche: M("Look for someone you wouldn't"), ans: M('for fifty') };
export const CAM = voyage([
  { t: 0, a: { x: X.labo, y: -430, ry: -6, zoom: 1.0 }, vers: { ry: 3, zoom: 1.14 } },
  { t: T.discours, a: { x: X.discours, y: -440, ry: 5, zoom: 1.04 }, vers: { ry: -2, zoom: 1.16 } },
  { t: T.chiffre, a: { x: X.chiffre, y: -330, ry: -5, zoom: 0.94 }, vers: { ry: 2, zoom: 1.06 } },
  { t: T.pas, a: { x: X.maisons - 260, y: -380, ry: 4, zoom: 0.92 }, vers: { x: X.maisons + 240, ry: -2, zoom: 0.84 } },
  { t: T.serviette, a: { x: X.avant, y: -400, ry: -4, zoom: 0.98 }, via: [[T.matin - 8, { ry: 0, zoom: 1.04 }], [T.matin + 14, { x: X.apres, ry: 2, zoom: 1.0 }]], vers: { x: X.apres, ry: 3, zoom: 1.08 } },
  { t: T.heureux, a: { x: X.verres, y: -420, ry: -5, zoom: 0.98 }, vers: { ry: 2, zoom: 1.12 } },
  { t: T.alors, a: { x: X.vieux, y: -410, ry: 5, zoom: 0.96 }, vers: { ry: -1, zoom: 1.2 } },
], T_FIN);
export const SFX: Bruit[] = [[16, 'stylo', -26], [T.discours + 24, 'y_card', -23], [T.chiffre + 4, 'thump_lo', -20], [T.jamais, 'bande', -25], [T.tous + 2, 'p_pop01', -28], [T.serviette + 6, 'souffle', -25], [T.matin + 14, 'souffle', -25], [T.appris + 20, 'g_glass5', -30], [T.cherche + 30, 'souffle', -25], [T.ans, 's_sparkle', -29]];
export const AMB: Ambiance[] = [['piece', 0, T.discours, -25], ['foule', T.discours - 4, T.chiffre, -26], ['vinyle', T.chiffre - 4, T.pas, -27], ['grillons', T.pas - 4, T.serviette, -26], ['eau', T.serviette - 4, T.heureux, -26], ['piece', T.heureux - 4, T.alors, -26], ['eau', T.alors - 4, IMAGES - 40, -28]];
export const COUVERTURE = 50;
