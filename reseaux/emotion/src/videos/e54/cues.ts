import type { Ambiance, Bruit } from '../../lib/types';
import { tourner, voyage } from '../../nuit/tournage';
import data from './mots.json';

export const FORMAT = '9:16' as const;
export const { V, M, E, MOTS, PLAN, T_FIN, IMAGES } = tourner(data, "I'm fine|not lying|checking|the difference|their tired|over the phone|the other room|Get up|anything smart|always going to tell you", { max: 52 });
export const X = { ombre: 0, signal: 2600, calme: 5200, fatigue: 5760, rire: 8200, masque: 8760, fil: 11200, murs: 14000, lit: 17000 };
export const T = { bien: M("I'm fine"), pas: M("they're not lying"), teste: M("They're checking"), encore: M("They're checking if"), calme: M('Between their quiet'), fatigue: M('and their tired'), rire: M('Between their real'), autre: M('and the one'), savais: M('You used to know'), tel: M('You used to hear'), mot: M('in one word'), crie: M("So don't yell"), sure: M('are you sure'), leve: M('Get up'), entre: M('Walk in'), assis: M('Sit down'), rien: M("and don't say"), diront: M("They'll tell"), fin: M('They were always') };
export const CAM = voyage([
  { t: 0, a: { x: X.ombre, y: -430, ry: -7, zoom: 1.0 }, vers: { x: X.ombre + 40, ry: 2, zoom: 1.16 } },
  { t: T.pas, a: { x: X.signal, y: -430, ry: 5, zoom: 0.98 }, vers: { ry: -2, zoom: 1.12 } },
  { t: T.calme, a: { x: X.calme, y: -400, ry: -3, zoom: 1.24 }, via: [[T.fatigue - 6, { x: X.calme }], [T.fatigue + 12, { x: X.fatigue, ry: 2 }]], vers: { x: X.fatigue, zoom: 1.3 } },
  { t: T.rire, a: { x: X.rire, y: -430, ry: -3, zoom: 1.2 }, via: [[T.autre - 6, { x: X.rire }], [T.autre + 12, { x: X.masque, ry: 2 }]], vers: { x: X.masque, zoom: 1.28 } },
  { t: T.savais, a: { x: X.fil, y: -380, ry: -5, zoom: 0.98 }, vers: { ry: 2, zoom: 1.14 } },
  { t: T.crie, a: { x: X.murs - 270, y: -430, ry: 4, zoom: 0.92 }, via: [[T.sure, { x: X.murs - 60, zoom: 0.8 }], [T.leve, { x: X.murs - 60, ry: 0, zoom: 0.84 }], [T.entre + 14, { x: X.murs + 220, zoom: 0.96 }]], vers: { x: X.murs + 300, y: -400, zoom: 1.14 } },
  { t: T.rien, a: { x: X.lit, y: -430, ry: -5, zoom: 0.98 }, vers: { ry: 0, zoom: 1.12 } },
], T_FIN);
export const SFX: Bruit[] = [[T.bien, 'p_pop01', -26], [T.teste + 4, 'ding', -29], [T.encore + 10, 'tic', -27], [T.mot + 2, 'coeur', -20], [T.sure, 'thump', -23], [T.entre + 6, 'souffle', -25], [T.assis + 10, 'souffle', -26], [T.diront + 4, 's_sparkle', -30]];
export const AMB: Ambiance[] = [['pluie', 0, T.pas, -25], ['piece', T.pas - 4, T.savais, -27], ['vent', T.savais - 4, T.crie, -27], ['horloge', T.crie - 4, T.rien, -25], ['pluie', T.rien - 4, IMAGES - 40, -26]];
export const COUVERTURE = 74;
