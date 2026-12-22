import type { Ambiance, Bruit } from '../../lib/types';
import { tourner, voyage } from '../../nuit/tournage';
import data from './mots.json';

export const FORMAT = '9:16' as const;
export const { V, M, E, MOTS, PLAN, T_FIN, IMAGES } = tourner(data, "I love you|Listen to them|Did you eat|Take my jacket|in your car|ice tonight|a language|three words|a packed lunch|Call them|if they ate", { avant: ['Take my jacket'], max: 52 });
export const X = { seuil: 0, boites: 2200, assiette: 4200, veste: 6000, message: 7900, pompe: 9800, glace: 12000, langue: 14400, gare: 16500, gamelle: 18500, appel: 20600 };
export const T = { ecoute: M('Listen to them'), mange: M('Did you eat'), veste: M('Take my jacket'), ecris: M('Text me'), essence: M('I put gas'), doux: M('Drive slow'), dix: M('They say it'), langue: M('in a language'), attend: M('And maybe'), trois: M('for three'), crie: M('from someone'), panier: M('with a packed'), appelle: M('Call them'), rien: M("Don't make"), demande: M('Just ask them') };
export const CAM = voyage([
  { t: 0, a: { x: X.seuil, y: -440, ry: -7, zoom: 1.12 }, vers: { ry: 2, zoom: 1.28 } },
  { t: T.ecoute, a: { x: X.boites, y: -460, ry: 6, zoom: 1.02 }, vers: { ry: -2, zoom: 1.14 } },
  { t: T.mange, a: { x: X.assiette, y: -400, ry: -6, zoom: 1.24 }, d: 20, vers: { ry: 0, zoom: 1.32 } },
  { t: T.veste, a: { x: X.veste, y: -450, ry: 5, zoom: 1.14 }, d: 18, vers: { ry: -1, zoom: 1.22 } },
  { t: T.ecris, a: { x: X.message, y: -450, ry: -5, zoom: 1.12 }, d: 20, vers: { ry: 1, zoom: 1.2 } },
  { t: T.essence, a: { x: X.pompe, y: -430, ry: 6, zoom: 1.0 }, d: 20, vers: { ry: 0, zoom: 1.08 } },
  { t: T.doux, a: { x: X.glace, y: -430, ry: -6, zoom: 1.0 }, d: 22, vers: { x: X.glace + 60, ry: 2, zoom: 1.12 } },
  { t: T.dix, a: { x: X.langue, y: -470, ry: 6, zoom: 1.0 }, vers: { ry: -2, zoom: 1.12 } },
  { t: T.attend, a: { x: X.gare, y: -470, ry: -6, zoom: 1.02 }, vers: { ry: 1, zoom: 1.16 } },
  { t: T.crie, a: { x: X.gamelle, y: -330, ry: 6, zoom: 1.12 }, vers: { ry: -1, zoom: 1.36 } },
  { t: T.appelle, a: { x: X.appel, y: -430, ry: -5, zoom: 0.92 }, vers: { ry: 1, zoom: 1.04 } },
], T_FIN);
export const SFX: Bruit[] = [[T.mange + 6, 'g_glass5', -31], [T.ecris + 12, 'notif', -27], [T.essence + 6, 'm_click', -25], [T.crie + 8, 'm_click', -25], [T.appelle + 4, 'v_vibrate', -27], [T.rien + 18, 'm_click', -25]];
export const AMB: Ambiance[] = [['grillons', 0, T.ecoute, -25], ['vent', T.ecoute - 4, T.mange, -27], ['piece', T.mange - 4, T.essence, -27], ['ville', T.essence - 4, T.doux, -24], ['vent', T.doux - 4, T.dix, -21], ['piece', T.dix - 4, T.attend, -28], ['foule', T.attend - 4, T.crie, -26], ['piece', T.crie - 4, IMAGES - 40, -27]];
export const COUVERTURE = 60;
