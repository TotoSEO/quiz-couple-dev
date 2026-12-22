import type { Ambiance, Bruit } from '../../lib/types';
import { tourner, voyage } from '../../nuit/tournage';
import data from './mots.json';

export const FORMAT = '9:16' as const;
export const { V, M, E, MOTS, PLAN, T_FIN, IMAGES } = tourner(data, 'old Christmas story|broke|long hair|gold watch|cut her hair|a chain|sold the watch|combs|how sad|useless|look again|could use|how much they were loved');
export const X = { rue: 0, elle: 2000, lui: 3500, ciseaux: 5200, comptoir: 6900, chambre: 8800 };
export const T = { jeunes: M('They were young'), elle: M('She had'), lui: M('He had'), coupe: M('So she cut'), chaine: M('to buy a chain'), vend: M('And that same'), peignes: M('to buy combs'), triste: M('People say'), inutile: M('Two useless'), encore: M('But look'), personne: M('Nobody in'), deux: M('And both'), aime: M('exactly') };
export const CAM = voyage([
  { t: 0, a: { x: -60, y: -470, ry: -10, zoom: 0.96 }, vers: { x: 150, y: -520, ry: 4, zoom: 1.4 } },
  { t: T.elle, a: { x: X.elle, y: -480, ry: 8, zoom: 1.2 }, vers: { ry: -2, zoom: 1.34 } },
  { t: T.lui, a: { x: X.lui, y: -450, ry: -8, zoom: 1.24 }, d: 24, vers: { x: X.lui + 30, y: -460, ry: 2, zoom: 1.55 } },
  { t: T.coupe, a: { x: X.ciseaux, y: -470, ry: -6, zoom: 1.12 }, vers: { ry: 5, zoom: 1.32 } },
  { t: T.vend, a: { x: X.comptoir, ry: 8, zoom: 1.1 }, vers: { ry: -4, zoom: 1.28 } },
  { t: T.triste, a: { x: X.chambre, ry: -10, zoom: 1.04 }, vers: { ry: 0, zoom: 1.2 } },
  { t: T.encore, a: { x: X.chambre, y: -420, ry: 4, zoom: 1.4 }, d: 34, vers: { y: -430, ry: -4, zoom: 1.5 } },
], T_FIN);
export const SFX: Bruit[] = [[T.coupe + 12, 'ciseaux', -16], [T.coupe + 26, 'ciseaux', -18], [T.vend + 50, 'ding', -26]];
export const AMB: Ambiance[] = [['vent', 0, T.elle + 4, -25], ['feu', T.elle - 4, T.coupe + 4, -28], ['piece', T.coupe - 4, T.triste + 4, -28], ['feu', T.triste - 4, IMAGES - 40, -26]];
export const COUVERTURE = 60;
