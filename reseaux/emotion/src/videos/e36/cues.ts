import type { Ambiance, Bruit } from '../../lib/types';
import { tourner, voyage } from '../../nuit/tournage';
import data from './mots.json';

export const FORMAT = '9:16' as const;
export const { V, M, E, MOTS, PLAN, T_FIN, IMAGES } = tourner(data, "all morning|quiet|almost guilty|Don't|a scar|an ordinary morning|Hair still wet|about to meet you", { avant: ['or waiting for', 'No knot'], max: 54 });
export const X = { matin: 0, calendrier: 2200, lacets: 4000, bus: 6000, cage: 8300, route: 10300, sol: 12600, toits: 15000, retard: 17600, coin: 20000 };
export const T = { pense: M('notice you'), jour: M("It won't be"), lacets: M("You'll be tying"), bus: M('or waiting'), calme: M("and it'll just"), noeud: M('No knot'), tel: M('No checking'), coupable: M("And you'll feel"), non: M("Don't"), oubli: M("That isn't"), cicatrice: M("That's a wound"), ville: M('And somewhere'), autre: M('somebody is'), retard: M('Late for'), cheveux: M('Hair still'), idee: M('They have no') };
export const CAM = voyage([
  { t: 0, a: { x: X.matin, y: -450, ry: -7, zoom: 1.14 }, vers: { ry: 2, zoom: 1.26 } },
  { t: T.jour, a: { x: X.calendrier, y: -480, ry: 6, zoom: 1.0 }, d: 22, vers: { ry: -1, zoom: 1.24 } },
  { t: T.lacets, a: { x: X.lacets, y: -330, ry: -6, zoom: 1.2 }, d: 22, vers: { ry: 1, zoom: 1.3 } },
  { t: T.bus, a: { x: X.bus - 40, y: -430, ry: 6, zoom: 0.98 }, vers: { x: X.bus - 20, ry: -1, zoom: 1.12 } },
  { t: T.noeud, a: { x: X.cage, y: -450, ry: -5, zoom: 1.12 }, vers: { ry: 2, zoom: 1.22 } },
  { t: T.coupable, a: { x: X.route, y: -430, ry: 6, zoom: 1.06 }, vers: { ry: -2, zoom: 1.18 } },
  { t: T.oubli, a: { x: X.sol, y: -300, rx: -10, ry: -5, zoom: 1.02 }, vers: { rx: -8, ry: 2, zoom: 1.14 } },
  { t: T.ville, a: { x: X.toits - 260, y: -470, ry: 5, zoom: 1.02 }, vers: { x: X.toits + 260, y: -470, ry: -3, zoom: 1.06 } },
  { t: T.retard, a: { x: X.retard, y: -430, ry: 6, zoom: 1.08 }, vers: { ry: -1, zoom: 1.18 } },
  { t: T.idee, a: { x: X.coin, y: -470, ry: -6, zoom: 0.9 }, vers: { ry: 1, zoom: 1.14 } },
], T_FIN);
export const SFX: Bruit[] = [[T.lacets + 18, 'tampon', -28], [T.noeud + 12, 'm_click', -25], [T.retard + 6, 'tampon', -26], [T.retard + 16, 'tampon', -26]];
export const AMB: Ambiance[] = [['oiseaux', 0, T.bus, -24], ['ville', T.bus - 4, T.calme, -21], ['oiseaux', T.calme - 4, T.coupable, -26], ['vent', T.coupable - 4, T.oubli, -24], ['grillons', T.oubli - 4, T.ville, -25], ['ville', T.ville - 4, IMAGES - 40, -24]];
export const COUVERTURE = 80;
