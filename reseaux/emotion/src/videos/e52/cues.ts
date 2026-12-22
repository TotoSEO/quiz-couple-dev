import type { Ambiance, Bruit } from '../../lib/types';
import { tourner, voyage } from '../../nuit/tournage';
import data from './mots.json';

export const FORMAT = '9:16' as const;
export const { V, M, E, MOTS, PLAN, T_FIN, IMAGES } = tourner(data, "you're single|This one's for you|somebody's grandmother|the passenger seat|not late|not too much|alone|completely boring|Burning toast|good care of yourself", { max: 52 });
export const X = { pouce: 0, table: 2400, danse: 4800, siege: 7100, horloge: 9400, etroit: 11700, ombres: 14200, cles: 16800, toast: 19000, soir: 21200 };
export const T = { regarde: M("and you're watching"), reste: M('stay'), toi: M("This one's"), noces: M('You went'), danse: M('You danced'), route: M('You drove'), tard: M("You're not late"), trop: M("You're not too"), oui: M('You just stopped'), seul: M('to people'), quelque: M('And right now'), cles: M('Looking for'), toast: M('Burning'), soin: M('So take'), eux: M("They'd ask") };
export const CAM = voyage([
  { t: 0, a: { x: X.pouce, y: -330, ry: -7, zoom: 1.0 }, via: [[T.reste, { ry: 0, zoom: 1.08 }]], vers: { ry: 3, zoom: 1.18 } },
  { t: T.noces, a: { x: X.table, y: -410, ry: 5, zoom: 0.98 }, vers: { ry: -2, zoom: 1.1 } },
  { t: T.danse, a: { x: X.danse, y: -430, ry: -5, zoom: 0.98 }, vers: { ry: 2, zoom: 1.08 } },
  { t: T.route, a: { x: X.siege, y: -400, ry: 5, zoom: 0.94 }, vers: { ry: -1, zoom: 1.12 } },
  { t: T.tard, a: { x: X.horloge, y: -450, ry: -4, zoom: 0.98 }, vers: { ry: 1, zoom: 1.06 } },
  { t: T.trop, a: { x: X.etroit, y: -420, ry: 4, zoom: 1.08 }, vers: { ry: -1, zoom: 0.98 } },
  { t: T.oui, a: { x: X.ombres - 140, y: -430, ry: -5, zoom: 0.92 }, vers: { x: X.ombres + 160, ry: 2, zoom: 1.0 } },
  { t: T.quelque, a: { x: X.cles, y: -420, ry: 5, zoom: 0.94 }, vers: { ry: -2, zoom: 1.14 } },
  { t: T.toast, a: { x: X.toast, y: -400, ry: -4, zoom: 1.1 }, vers: { ry: 1, zoom: 1.2 } },
  { t: T.soin, a: { x: X.soir, y: -410, ry: 5, zoom: 0.98 }, vers: { ry: 0, zoom: 1.12 } },
], T_FIN);
export const SFX: Bruit[] = [[6, 'souffle', -26], [30, 'souffle', -26], [T.reste, 'thump', -19], [T.route + 14, 'm_click', -20], [T.tard + 10, 'tic', -22], [T.trop + 14, 'thump_lo', -21], [T.oui + 14, 'souffle_bas', -25], [T.seul + 6, 'souffle_bas', -25], [T.toast + 5, 'p_pop2', -21], [T.eux, 's_sparkle', -30]];
export const AMB: Ambiance[] = [['piece', 0, T.noces, -27], ['foule', T.noces - 4, T.danse, -24], ['foule', T.danse - 4, T.route, -22], ['route', T.route - 4, T.tard, -20], ['horloge', T.tard - 4, T.trop, -21], ['vent', T.trop - 4, T.quelque, -26], ['piece', T.quelque - 4, T.soin, -26], ['feu', T.soin - 4, IMAGES - 40, -24]];
export const COUVERTURE = 60;
