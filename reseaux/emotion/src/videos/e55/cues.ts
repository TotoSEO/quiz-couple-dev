import type { Ambiance, Bruit } from '../../lib/types';
import { tourner, voyage } from '../../nuit/tournage';
import data from './mots.json';

export const FORMAT = '9:16' as const;
export const { V, M, E, MOTS, PLAN, T_FIN, IMAGES } = tourner(data, "the answer|nicely|a crime scene|a period|a heart|a detective|two minutes|No guessing|how easy it is|easy", { max: 52 });
export const X = { loupe: 0, cadeau: 2400, mur: 4900, point: 7600, amis: 10000, lampe: 12600, reponse: 15000, banc: 17300, bureau: 19700 };
export const T = { attends: M("You're just"), nuit: M("It's one"), lis: M('and you'), point: M('He put'), coeur: M('She used'), amis: M('Your friends'), parler: M('Someone who'), pas: M("doesn't need"), jour: M('One day'), deux: M('in two minutes'), jeux: M('No games'), assise: M("And you'll"), facile: M('almost'), fin: M('It was supposed') };
export const CAM = voyage([
  { t: 0, a: { x: X.loupe, y: -340, ry: -7, zoom: 1.04 }, vers: { ry: 3, zoom: 1.2 } },
  { t: T.attends, a: { x: X.cadeau, y: -400, ry: 5, zoom: 1.0 }, vers: { ry: -2, zoom: 1.14 } },
  { t: T.nuit, a: { x: X.mur, y: -470, ry: -5, zoom: 0.9 }, vers: { ry: 3, zoom: 1.04 } },
  { t: T.point, a: { x: X.point, y: -520, ry: 4, zoom: 1.0 }, via: [[T.coeur - 8, { ry: 0, zoom: 1.08 }], [T.coeur + 14, { y: -190, ry: -2, zoom: 1.0 }]], vers: { y: -190, zoom: 1.1 } },
  { t: T.amis, a: { x: X.amis, y: -420, ry: -4, zoom: 0.96 }, vers: { ry: 2, zoom: 1.08 } },
  { t: T.parler, a: { x: X.lampe, y: -430, ry: 5, zoom: 0.98 }, vers: { ry: -1, zoom: 1.1 } },
  { t: T.jour, a: { x: X.reponse, y: -340, ry: -5, zoom: 0.98 }, vers: { ry: 2, zoom: 1.14 } },
  { t: T.assise, a: { x: X.banc, y: -390, ry: 5, zoom: 1.02 }, vers: { ry: -2, zoom: 1.18 } },
  { t: T.fin, a: { x: X.bureau, y: -430, ry: -4, zoom: 0.96 }, vers: { ry: 0, zoom: 1.08 } },
], T_FIN);
export const SFX: Bruit[] = [[T.attends + 12, 'y_card', -24], [T.nuit + 8, 'tic', -24], [T.lis + 4, 'stylo', -25], [T.point + 8, 'tampon', -20], [T.coeur + 14, 'souffle_bas', -25], [T.pas + 6, 'm_click', -19], [T.jour + 12, 'p_pop01', -27], [T.deux + 4, 'notif', -20], [T.fin + 6, 's_sparkle', -30]];
export const AMB: Ambiance[] = [['horloge', 0, T.point, -22], ['pluie', T.nuit - 4, T.point, -27], ['piece', T.point - 4, T.amis, -27], ['foule', T.amis - 4, T.parler, -25], ['pluie', T.parler - 4, T.jour, -24], ['oiseaux', T.jour - 4, IMAGES - 40, -25]];
export const COUVERTURE = 40;
