import type { Ambiance, Bruit } from '../../lib/types';
import { tourner, voyage } from '../../nuit/tournage';
import data from './mots.json';

export const FORMAT = '9:16' as const;
export const { V, M, E, MOTS, PLAN, T_FIN, IMAGES } = tourner(data, "a stranger|at thirty|forty-five|change their mind|lose someone|four marriages|same person|the ending|never asked|this one, too", { max: 52 });
export const X = { arche: 0, porte: 2600, chaise: 5400, miroir: 7600, arches: 10800, ronde: 14600, livre: 17200, table: 19400, fin: 21800 };
export const T = { tous: M('Everybody'), trente: M('The person you'), quarante: M("wake up next"), metier: M("They'll change jobs"), avis: M("They'll change their"), perd: M("They'll lose"), revient: M('and come back'), toi: M('And so will'), quatre: M('Some people'), memes: M('The lucky'), ronde: M('They just keep'), regarde: M('So look'), fin: M("like you don't"), demande: M('Ask them'), plaire: M('You might') };
export const CAM = voyage([
  { t: 0, a: { x: X.arche, y: -430, ry: -7, zoom: 0.96 }, vers: { ry: 3, zoom: 1.12 } },
  { t: T.trente, a: { x: X.porte, y: -430, ry: 5, zoom: 0.98 }, vers: { ry: -2, zoom: 1.1 } },
  { t: T.perd, a: { x: X.chaise, y: -420, ry: -4, zoom: 0.98 }, vers: { ry: 2, zoom: 1.12 } },
  { t: T.toi, a: { x: X.miroir, y: -430, ry: 5, zoom: 1.04 }, vers: { ry: -1, zoom: 1.12 } },
  { t: T.quatre, a: { x: X.arches - 900, y: -430, ry: -3, zoom: 0.94 }, vers: { x: X.arches + 900, ry: 3, zoom: 0.94 } },
  { t: T.ronde, a: { x: X.ronde, y: -350, ry: 0, zoom: 0.94 }, vers: { ry: 0, zoom: 1.06 } },
  { t: T.regarde, a: { x: X.livre, y: -480, ry: -4, zoom: 1.0 }, vers: { ry: 2, zoom: 1.14 } },
  { t: T.demande, a: { x: X.table, y: -420, ry: 4, zoom: 1.02 }, vers: { ry: -1, zoom: 1.14 } },
  { t: T.plaire, a: { x: X.fin, y: -430, ry: -3, zoom: 0.98 }, vers: { ry: 0, zoom: 1.14 } },
], T_FIN);
export const SFX: Bruit[] = [[T.quarante - 4, 'souffle', -25], [T.metier + 2, 'souffle', -26], [T.avis + 2, 'souffle', -26], [T.revient + 6, 'souffle_bas', -25], [T.toi + 12, 'p_pop01', -30], [T.quatre + 4, 'ding', -28], [T.memes + 6, 'ding', -28], [T.ronde + 10, 'p_pop01', -30], [T.ronde + 54, 'p_pop01', -30], [T.demande + 12, 'p_pop01', -28], [T.plaire + 12, 's_sparkle', -28]];
export const AMB: Ambiance[] = [['foule', 0, T.trente, -27], ['piece', T.trente - 4, T.perd, -26], ['vent', T.perd - 4, T.toi, -25], ['piece', T.toi - 4, T.quatre, -28], ['oiseaux', T.quatre - 4, T.ronde, -26], ['vinyle', T.ronde - 4, T.regarde, -25], ['piece', T.regarde - 4, T.plaire, -27], ['oiseaux', T.plaire - 4, IMAGES - 40, -26]];
export const COUVERTURE = 30;
