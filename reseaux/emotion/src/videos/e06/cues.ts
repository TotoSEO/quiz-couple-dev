import type { Ambiance, Bruit } from '../../lib/types';
import { tourner, voyage } from '../../nuit/tournage';
import data from './mots.json';

export const FORMAT = '9:16' as const;
export const { V, M, E, MOTS, PLAN, T_FIN, IMAGES } = tourner(data, 'the dishes|never|alone, again|notice|tone|ever enough|ten years|real sentence|I feel alone in this|tonight|quiet', { avant: ['Two people', 'they do'] });
export const EAU = 40, FOND = 1500;
export const T = { jamais: M('You never'), fatigue: M('You were tired'), lui: M('And they weren'), peur: M('They were scared'), dix: M('Two people'), phrase: M('and never once'), court: M('The real sentence'), seul: M('I feel'), essaie: M('Try that'), calme: M('And listen') };
export const X = { vide: 2100 };
export const CAM = voyage([
  { t: 0, a: { x: 0, ry: -10, zoom: 1.14 }, vers: { ry: 4, zoom: 1.28 } },
  { t: T.fatigue, a: { x: -330, y: FOND - 470, ry: -6, zoom: 1.02 }, d: 40, vers: { x: -300, y: FOND - 440, ry: 4, zoom: 1.18 } },
  { t: T.lui, a: { x: 340, y: FOND - 640, ry: 6, zoom: 0.96 }, d: 34, vers: { x: 330, y: FOND - 680, ry: -4, zoom: 1.04 } },
  { t: T.dix, a: { x: 0, ry: 8, zoom: 1.1 }, d: 36, vers: { ry: -4, zoom: 1.2 } },
  { t: T.court, a: { x: X.vide, y: -400, ry: -4, zoom: 1.0 }, vers: { ry: 3, zoom: 1.5, y: -330 } },
  { t: T.essaie, a: { x: 0, ry: -5, zoom: 1.12 }, mode: 'coupe', vers: { ry: 3, zoom: 1.34, y: -470 } },
], T_FIN);
export const SFX: Bruit[] = [[T.fatigue - 8, 'w_deep1', -18, 0, 'pic'], [T.phrase + 20, 'g_glass5', -26, 0.1]];
export const AMB: Ambiance[] = [['eau', 0, T.fatigue, -27], ['mer', T.fatigue - 8, T.dix, -30], ['horloge', T.dix - 6, T.court + 4, -26], ['piece', T.court, T.essaie + 4, -34], ['eau', T.essaie - 4, T.calme, -29]];
export const COUVERTURE = 40;
