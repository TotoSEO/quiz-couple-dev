import type { Ambiance, Bruit } from '../../lib/types';
import { tourner, voyage } from '../../nuit/tournage';
import data from './mots.json';

export const FORMAT = '9:16' as const;
export const { V, M, E, MOTS, PLAN, T_FIN, IMAGES } = tourner(data, "to the waiter|the stranger|whatever's left|The sigh|they're safe|get tired too|for strangers|The nice one", { max: 52 });
export const X = { cafe: 0, rue: 2300, ascenseur: 4500, porte: 6400, soupir: 8300, canape: 10400, demain: 12500, fatigue: 14400, retour: 16500 };
export const T = { rue: M('You say sorry'), choc: M('to the stranger'), rire: M('You laugh'), drole: M("and it wasn't"), rentre: M('And then you come'), reste: M('and give the person'), soupir: M('The sigh'), court: M('The short'), quoi: M('The what'), fatigue: M('They get the'), sur: M("because they're"), demain: M("Because they'll"), aussi: M('But safe'), soir: M('Tonight'), voix: M('use the voice'), douce: M('The nice one') };
export const CAM = voyage([
  { t: 0, a: { x: X.cafe, y: -450, ry: -8, zoom: 1.08 }, vers: { ry: 2, zoom: 1.18 } },
  { t: T.rue, a: { x: X.rue - 40, y: -450, ry: 8, zoom: 1.02 }, vers: { x: X.rue, ry: 0, zoom: 1.16 } },
  { t: T.rire, a: { x: X.ascenseur, y: -450, ry: -6, zoom: 1.06 }, vers: { ry: 2, zoom: 1.16 } },
  { t: T.rentre, a: { x: X.porte - 60, y: -450, ry: 8, zoom: 1.04 }, d: 24, via: [[T.reste, { x: X.porte, ry: 0, zoom: 1.12 }]], vers: { x: X.porte + 40, y: -440, ry: -3, zoom: 1.36 } },
  { t: T.soupir, a: { x: X.soupir, y: -450, ry: 6, zoom: 1.12 }, d: 22, vers: { ry: -4, zoom: 1.24 } },
  { t: T.fatigue, a: { x: X.canape, y: -400, ry: -8, zoom: 1.08 }, vers: { ry: 3, zoom: 1.24 } },
  { t: T.demain, a: { x: X.demain, y: -470, ry: 7, zoom: 1.1 }, d: 24, vers: { ry: -2, zoom: 1.2 } },
  { t: T.aussi, a: { x: X.fatigue, y: -430, ry: -6, zoom: 1.12 }, vers: { ry: 2, zoom: 1.34 } },
  { t: T.soir, a: { x: X.retour - 40, y: -450, ry: 8, zoom: 1.04 }, via: [[T.voix, { x: X.retour, ry: 2, zoom: 1.12 }]], vers: { x: X.retour + 20, y: -440, ry: -2, zoom: 1.34 } },
], T_FIN);
export const SFX: Bruit[] = [[T.choc + 8, 'tampon', -23], [T.rentre - 6, 'm_click', -25], [T.soupir + 14, 'thump_lo', -20], [T.court + 14, 'thump_lo', -19], [T.quoi + 14, 'thump_lo', -18], [T.douce - 2, 's_sparkle', -27]];
export const AMB: Ambiance[] = [['foule', 0, T.rue, -24], ['ville', T.rue - 4, T.rire, -21], ['piece', T.rire - 4, T.rentre, -26], ['pluie', T.rentre - 4, T.soupir, -26], ['piece', T.soupir - 4, T.demain, -26], ['horloge', T.demain - 4, T.soir, -25], ['pluie', T.soir - 6, T.voix, -27], ['feu', T.voix - 6, IMAGES - 40, -26]];
export const COUVERTURE = 30;
