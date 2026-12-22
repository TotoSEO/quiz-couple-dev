import type { Ambiance, Bruit } from '../../lib/types';
import { tourner, voyage } from '../../nuit/tournage';
import data from './mots.json';

export const FORMAT = '9:16' as const;
export const { V, M, E, MOTS, PLAN, T_FIN, IMAGES } = tourner(data, "a chair|most uncomfortable|sleeping in it|can't hold back|the wedding photos|a promise|third floor|who's in the chair", { avant: ['Forget the white'], max: 52 });
export const X = { chambre: 0, chaise: 2200, dort: 4300, mains: 6500, photos: 8400, robe: 10400, immeuble: 12900, couloir: 15300, fin: 17500 };
export const T = { pire: M("It's the most"), dossier: M("It doesn't"), bras: M('The arms'), nuit: M('And every night'), dort: M('someone is'), veste: M('A jacket'), main: M('Holding a hand'), rien: M("that can't"), photos: M('Forget the wedding'), robe: M('Forget the white'), fleurs: M('and the flowers'), discours: M('and the speeches'), veux: M('If you want'), etage: M('go up to'), quatre: M('at four'), regarde: M('And look at') };
export const CAM = voyage([
  { t: 0, a: { x: X.chambre + 40, y: -430, ry: -7, zoom: 1.02 }, vers: { x: X.chambre, y: -390, ry: 2, zoom: 1.16 } },
  { t: T.pire, a: { x: X.chaise, y: -340, ry: 7, zoom: 1.3 }, via: [[T.dossier - 4, { ry: -3, zoom: 1.4 }]], vers: { ry: 5, zoom: 1.46 } },
  { t: T.nuit, a: { x: X.dort + 30, y: -420, ry: -6, zoom: 1.06 }, vers: { x: X.dort + 10, y: -390, ry: 2, zoom: 1.16 } },
  { t: T.main, a: { x: X.mains, y: -400, ry: 6, zoom: 1.14 }, vers: { ry: -1, zoom: 1.3 } },
  { t: T.photos, a: { x: X.photos, y: -470, ry: -6, zoom: 1.0 }, vers: { ry: 1, zoom: 1.08 } },
  { t: T.robe, a: { x: X.robe - 60, y: -460, ry: 6, zoom: 0.98 }, d: 22, vers: { x: X.robe + 60, ry: -2, zoom: 1.04 } },
  { t: T.veux, a: { x: X.immeuble, y: -330, ry: -5, zoom: 0.94 }, via: [[T.etage, { y: -470, ry: 0, zoom: 1.02 }]], vers: { x: X.immeuble + 96, y: -700, ry: 0, zoom: 1.7 } },
  { t: T.quatre, a: { x: X.couloir, y: -450, ry: -5, zoom: 1.06 }, d: 22, vers: { ry: 0, zoom: 1.3 } },
  { t: T.regarde, a: { x: X.fin + 60, y: -430, ry: 6, zoom: 1.06 }, vers: { x: X.fin + 10, y: -390, ry: 0, zoom: 1.2 } },
], T_FIN);
export const SFX: Bruit[] = [[T.photos + 16, 'tampon', -25], [T.photos + 24, 'tampon', -26], [T.photos + 33, 'tampon', -27], [T.etage + 16, 'ding', -28]];
export const AMB: Ambiance[] = [['hopital', 0, T.pire, -29], ['piece', T.pire - 4, T.nuit, -26], ['hopital', T.nuit - 4, T.photos, -29], ['foule', T.photos - 4, T.veux, -30], ['vent', T.veux - 4, T.quatre, -25], ['horloge', T.quatre - 4, T.regarde, -23], ['hopital', T.regarde - 4, IMAGES - 40, -30]];
export const COUVERTURE = 50;
