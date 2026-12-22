import type { Ambiance, Bruit } from '../../lib/types';
import { tourner, voyage } from '../../nuit/tournage';
import data from './mots.json';

export const FORMAT = '9:16' as const;
export const { V, M, E, MOTS, PLAN, T_FIN, IMAGES } = tourner(data, "memory|the keys|the names|who he was|every day|kind eyes|married|her hand|yes|Very", { avant: ['Then one morning', 'and asked him', "I'm the man", 'Are you', 'Very'] });
export const X = { mur: 0, chambre: 1950 };
export const T = { cles: M('First it was'), noms: M('Then the names'), matin: M('Then one morning'), qui: M('and asked'), homme: M("I'm the man"), jours: M('every day'), pense: M('She thought'), yeux: M('you have'), marie: M('Are you'), main: M('He took'), oui: M('yes.'), tres: M('Very') };
export const CAM = voyage([
  { t: 0, a: { x: -60, y: -470, ry: -12, zoom: 1.1 }, vers: { x: 90, ry: 8, zoom: 1.2 } },
  { t: T.matin, a: { x: X.chambre - 40, ry: -12, zoom: 1.0 }, vers: { x: X.chambre, ry: -2, zoom: 1.16 } },
  { t: T.homme, a: { x: X.chambre + 40, ry: 2, zoom: 1.2 }, vers: { x: X.chambre + 20, ry: 8, zoom: 1.34 } },
  { t: T.pense, a: { x: X.chambre - 70, y: -470, ry: 6, zoom: 1.5 }, vers: { x: X.chambre - 60, y: -470, ry: -2, zoom: 1.7 } },
  { t: T.main, a: { x: X.chambre, y: -330, ry: -2, zoom: 1.72 }, d: 34, vers: { x: X.chambre - 6, y: -280, zoom: 2.3 } },
], T_FIN);
export const SFX: Bruit[] = [[T.oui, 's_sparkle', -30]];
export const AMB: Ambiance[] = [['horloge', 0, T.matin + 4, -28], ['oiseaux', T.matin - 4, IMAGES - 40, -27]];
export const COUVERTURE = 60;
