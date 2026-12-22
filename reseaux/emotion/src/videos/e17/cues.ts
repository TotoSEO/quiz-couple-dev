import type { Ambiance, Bruit } from '../../lib/types';
import { tourner, voyage } from '../../nuit/tournage';
import data from './mots.json';

export const FORMAT = '9:16' as const;
export const { V, M, E, MOTS, PLAN, T_FIN, IMAGES } = tourner(data, 'a resolution|almost nobody|sleeping next to them|tiny|before you pick up your phone|the news|a piece of you|happy|a little angry|mornings|the same two people', { avant: ['kiss them'] });
export const X = { mur: 0, lit: 2000, aube: 3800, joie: 6000, colere: 7300, jours: 9400, colline: 11600 };
export const T = { corps: M('their body'), argent: M('their money'), metier: M('or their job'), nul: M('Almost nobody'), dort: M('sleeping'), voici: M("So here's"), petit: M("It's tiny"), demain: M('Tomorrow'), baise: M('kiss them'), avant: M('before you pick'), voila: M("That's it"), infos: M('Before the news'), mails: M('Before the emails'), monde: M('Before anyone'), joie: M('Do it when'), colere: M('Do it when', 2), jours: M('Three hundred'), an: M('By next year') };
export const CAM = voyage([
  { t: 0, a: { x: 0, y: -520, ry: 12, zoom: 1.12 }, vers: { x: 50, y: -540, ry: 2, zoom: 1.28 } },
  { t: T.nul, a: { x: X.lit, y: -430, ry: -8, zoom: 1.0 }, d: 34, via: [[T.voici - 4, { ry: 0, zoom: 1.14 }]], vers: { x: X.lit + 130, y: -640, ry: 4, zoom: 2.0 } },
  { t: T.demain, a: { x: X.aube - 90, y: -430, ry: 8, zoom: 1.06 }, d: 32, via: [[T.avant - 6, { x: X.aube - 250, y: -440, ry: 2, zoom: 1.5 }], [T.voila + 4, { x: X.aube - 240, y: -460, ry: -4, zoom: 1.02 }]], vers: { x: X.aube - 230, y: -470, ry: -2, zoom: 0.9 } },
  { t: T.joie, a: { x: X.joie, ry: 10, zoom: 1.12 }, mode: 'coupe', vers: { ry: 0, zoom: 1.26 } },
  { t: T.colere, a: { x: X.colere, ry: 6, zoom: 1.14 }, vers: { ry: -6, zoom: 1.36 } },
  { t: T.jours, a: { x: X.jours, y: -430, ry: -4, zoom: 1.5 }, vers: { ry: 0, zoom: 0.72 } },
  { t: T.an, a: { x: X.colline, y: -430, ry: 0, zoom: 1.24 }, vers: { y: -450, zoom: 1.06 } },
], T_FIN);
export const SFX: Bruit[] = [[T.corps + 2, 'p_pop01', -24, -0.2], [T.argent + 2, 'p_pop2', -24], [T.metier + 2, 'p_pop01', -24, 0.2], ...[0, 1, 2, 3].map((i): Bruit => [T.avant + i * 9, 'v_vibrate', -30, 0.5]), [T.infos + 14, 'i_soft', -24, 0.4], [T.mails + 12, 'i_soft', -24, -0.4], [T.monde + 26, 'i_soft', -22, 0.2], ...[0, 1, 2, 3, 4, 5].map((i): Bruit => [T.jours + 8 + i * 6, 'y_card', -27])];
export const AMB: Ambiance[] = [['piece', 0, T.nul + 4, -29], ['piece', T.nul, T.demain, -30], ['oiseaux', T.demain - 6, T.joie, -25], ['vinyle', T.joie - 4, T.colere, -27], ['horloge', T.colere - 4, T.jours, -28], ['vent', T.jours - 4, IMAGES - 40, -27]];
export const COUVERTURE = 60;
