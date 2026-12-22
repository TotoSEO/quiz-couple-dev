import type { Ambiance, Bruit } from '../../lib/types';
import { tourner, voyage } from '../../nuit/tournage';
import data from './mots.json';

export const FORMAT = '9:16' as const;
export const { V, M, E, MOTS, PLAN, T_FIN, IMAGES } = tourner(data, "always the one who fixes it|didn't do|keys in the door|going great|Patience|smaller|have a limit|your own name|right person|disappear|feel big", { avant: ['You tell', 'still pack'] });
export const X = { colle: 0, pardon: 2100, cles: 4200, amies: 6300, petit: 8400, ligne: 10600, valise: 12800, deux: 14900 };
export const T = { reste: M('stay for'), pardon: M('You apologize'), cles: M('You can tell'), bruit: M('sound of'), amies: M('You tell'), bien: M("it's going great"), patience: M('Patience'), petit: M("But love isn't"), gentil: M('You can be kind'), limite: M('and still have'), valise: M('You can love'), nom: M('your own name'), bon: M('The right person'), disparait: M('disappear'), grand: M('so they can') };
export const CAM = voyage([
  { t: 0, a: { x: -20, y: -390, ry: 9, zoom: 1.2 }, vers: { x: -60, y: -340, ry: -2, zoom: 1.5 } },
  { t: T.pardon, a: { x: X.pardon, y: -450, ry: -8, zoom: 1.06 }, vers: { ry: 4, zoom: 1.22 } },
  { t: T.cles, a: { x: X.cles + 40, y: -430, ry: 9, zoom: 1.06 }, mode: 'coupe', via: [[T.bruit, { x: X.cles + 110, y: -430, ry: 2, zoom: 1.3 }]], vers: { x: X.cles + 170, y: -450, ry: -2, zoom: 1.6 } },
  { t: T.amies, a: { x: X.amies, ry: -8, y: -440, zoom: 1.04 }, vers: { ry: 3, zoom: 1.18 } },
  { t: T.patience, a: { x: X.petit, ry: 6, y: -430, zoom: 1.16 }, mode: 'coupe', vers: { ry: -4, zoom: 1.04 } },
  { t: T.gentil, a: { x: X.ligne, y: -440, ry: -8, zoom: 1.06 }, vers: { ry: 4, zoom: 1.2 } },
  { t: T.valise, a: { x: X.valise, y: -350, ry: 8, zoom: 1.24 }, via: [[T.nom + 10, { x: X.valise + 30, y: -330, ry: 0, zoom: 1.7 }]], vers: { x: X.valise + 34, y: -330, ry: -3, zoom: 1.8 } },
  { t: T.bon, a: { x: X.deux, y: -440, ry: 4, zoom: 1.2 }, vers: { ry: -3, zoom: 1.02 } },
], T_FIN);
export const SFX: Bruit[] = [[T.bruit - 2, 'ciseaux', -28, 0.4], [T.bruit + 10, 'm_click', -20, 0.4], [T.bruit + 18, 'm_click', -18, 0.4], [T.limite - 2, 'stylo', -22], [T.nom - 6, 'stylo', -26]];
export const AMB: Ambiance[] = [['piece', 0, T.pardon, -27], ['horloge', 6, T.pardon, -28], ['piece', T.pardon - 4, T.cles, -28], ['pluie', T.cles - 4, T.amies, -26], ['foule', T.amies - 4, T.patience, -26], ['vent', T.patience - 4, T.valise, -28], ['piece', T.valise - 4, T.bon, -28], ['oiseaux', T.bon, IMAGES - 40, -28]];
export const COUVERTURE = 40;
