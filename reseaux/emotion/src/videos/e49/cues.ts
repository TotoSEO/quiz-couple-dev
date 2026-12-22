import type { Ambiance, Bruit } from '../../lib/types';
import { tourner, voyage } from '../../nuit/tournage';
import data from './mots.json';

export const FORMAT = '9:16' as const;
export const { V, M, E, MOTS, PLAN, T_FIN, IMAGES } = tourner(data, "an old couple|doesn't|ran after her bus|two at a time|Love was running|his knee got bad|the shop windows|the shoes|to run|to slow down", { max: 52 });
export const X = { rue: 0, bus: 3400, marches: 7000, temps: 10200, vitrine: 13600, souliers: 16400, mur: 19000 };
export const T = { vite: M('She could'), non: M("She doesn't"), bus: M('Fifty years'), marches: M('He took'), haut: M('because she'), court: M('Love was'), temps: M('And then'), genou: M('his knee'), rien: M('And she never'), vitre: M('She just started'), souliers: M('As if'), fin: M("That's how"), courir: M('Someone who'), lent: M('enough to slow') };
export const CAM = voyage([
  { t: 0, a: { x: X.rue - 90, y: -390, ry: -6, zoom: 1.12 }, vers: { x: X.rue + 40, ry: 2, zoom: 1.2 } },
  { t: T.bus, a: { x: X.bus - 260, y: -420, ry: 5, zoom: 0.8 }, vers: { x: X.bus + 220, ry: -2, zoom: 0.88 } },
  { t: T.marches, a: { x: X.marches - 60, y: -520, ry: -5, zoom: 0.78 }, via: [[T.marches + 34, { x: X.marches + 220, y: -800, ry: 0, zoom: 0.8 }]], vers: { x: X.marches + 330, y: -800, ry: 2, zoom: 0.86 } },
  { t: T.temps, a: { x: X.temps - 420, y: -430, ry: 4, zoom: 1.02 }, vers: { x: X.temps + 360, ry: -2, zoom: 1.12 } },
  { t: T.rien, a: { x: X.vitrine, y: -430, ry: -5, zoom: 0.94 }, via: [[T.vitre, { ry: 0, zoom: 1.0 }]], vers: { ry: 3, zoom: 1.06 } },
  { t: T.souliers, a: { x: X.souliers, y: -430, ry: -4, zoom: 1.3 }, vers: { ry: 2, zoom: 1.44 } },
  { t: T.fin, a: { x: X.mur - 60, y: -440, ry: 5, zoom: 0.98 }, vers: { x: X.mur + 60, ry: -1, zoom: 1.1 } },
], T_FIN);
export const SFX: Bruit[] = [[T.vite + 4, 'souffle', -27], [T.bus + 6, 'bande', -25], [T.marches + 8, 'thump_lo', -26], [T.marches + 18, 'thump_lo', -26], [T.marches + 28, 'thump_lo', -26], [T.genou, 'thump', -22], [T.souliers + 4, 'g_glass5', -32], [T.lent, 'coeur', -20]];
export const AMB: Ambiance[] = [['ville', 0, T.bus, -22], ['route', T.bus - 4, T.marches, -22], ['piece', T.marches - 4, T.temps, -27], ['vent', T.temps - 4, T.rien, -26], ['ville', T.rien - 4, T.fin, -25], ['oiseaux', T.fin - 4, IMAGES - 40, -25]];
export const COUVERTURE = 40;
