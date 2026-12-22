import type { Ambiance, Bruit } from '../../lib/types';
import { tourner, voyage } from '../../nuit/tournage';
import data from './mots.json';

export const FORMAT = '9:16' as const;
export const { V, M, E, MOTS, PLAN, T_FIN, IMAGES } = tourner(data, "carried you to bed|the last time|never picked you up|everyone you love|in the car|a dessert|No music|No sign|ten times|let them tell it|the same place", { max: 52 });
export const X = { couloir: 0, lit: 2700, toise: 5200, gens: 7700, auto: 10200, dessert: 12600, rien: 14900, histoire: 17400, tel: 19800, rire: 22000 };
export const T = { savait: M('Nobody knew'), pose: M('They just put'), jamais: M('and never'), marche: M('It works'), auto: M('One day'), dessert: M("You'll share"), rien: M("And nothing's"), musique: M('No music'), signe: M('No sign'), histoire: M('So tonight'), dix: M('that story'), tel: M('put your phone'), laisse: M('and let them'), rire: M('Laugh in the same') };
export const CAM = voyage([
  { t: 0, a: { x: X.couloir - 60, y: -430, ry: -7, zoom: 1.04 }, vers: { x: X.couloir + 60, ry: 2, zoom: 1.16 } },
  { t: T.savait, a: { x: X.lit, y: -400, ry: 5, zoom: 1.0 }, vers: { ry: -2, zoom: 1.18 } },
  { t: T.jamais, a: { x: X.toise, y: -400, ry: -4, zoom: 1.16 }, vers: { y: -440, ry: 2, zoom: 1.02 } },
  { t: T.marche, a: { x: X.gens, y: -450, ry: 5, zoom: 0.92 }, vers: { ry: -2, zoom: 1.02 } },
  { t: T.auto, a: { x: X.auto, y: -410, ry: -4, zoom: 0.98 }, vers: { ry: 2, zoom: 1.1 } },
  { t: T.dessert, a: { x: X.dessert, y: -330, ry: 4, zoom: 0.98 }, vers: { ry: -1, zoom: 1.12 } },
  { t: T.rien, a: { x: X.rien, y: -430, ry: -5, zoom: 0.96 }, vers: { ry: 2, zoom: 1.08 } },
  { t: T.histoire, a: { x: X.histoire, y: -430, ry: 5, zoom: 0.98 }, vers: { ry: -1, zoom: 1.1 } },
  { t: T.tel, a: { x: X.tel, y: -330, ry: -4, zoom: 1.0 }, vers: { ry: 1, zoom: 1.12 } },
  { t: T.rire - 26, a: { x: X.rire, y: -420, ry: 4, zoom: 1.02 }, vers: { ry: 0, zoom: 1.16 } },
], T_FIN);
export const SFX: Bruit[] = [[T.pose + 6, 'souffle', -26], [T.jamais + 6, 'stylo', -26], [T.jamais + 24, 'stylo', -26], [T.dessert + 10, 'g_glass5', -30], [T.musique - 2, 'bande', -23], [T.dix + 4, 'p_pop01', -29], [T.tel + 14, 'tampon', -21], [T.rire, 's_sparkle', -30]];
export const AMB: Ambiance[] = [['horloge', 0, T.jamais, -26], ['piece', T.jamais - 4, T.marche, -28], ['vent', T.marche - 4, T.auto, -26], ['route', T.auto - 4, T.dessert, -22], ['foule', T.dessert - 4, T.rien, -26], ['vinyle', T.rien - 4, T.musique, -20], ['vent', T.musique, T.histoire, -26], ['piece', T.histoire - 4, IMAGES - 40, -26]];
export const COUVERTURE = 40;
