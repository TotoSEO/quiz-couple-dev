import type { Ambiance, Bruit } from '../../lib/types';
import { tourner, voyage } from '../../nuit/tournage';
import data from './mots.json';

export const FORMAT = '9:16' as const;
export const { V, M, E, MOTS, PLAN, T_FIN, IMAGES } = tourner(data, "a wall|never mind|One brick|One brick|Brick|years later|in the middle|Both of you|a hammer|one brick|can I tell you something", { avant: ['You did', 'and you say'], max: 52 });
export const X = { mur: 0, ans: 3400, truelles: 6200, masse: 8300, trou: 10600 };
/** Les briques nommées, dans l'ordre où elles se disent. */
export const DITES: [string, number][] = [['never mind', M('Never mind One')], ['forget it', M('Forget it')], ["it's nothing", M("It's nothing")], ["you wouldn't get it", M("You wouldn't")], ['whatever', M('Brick Brick')], ["i'm fine", M('Brick Brick') + Math.round((M('And years') - M('Brick Brick')) * 0.42)]];
export const T = { bati: M('You build it'), ans: M('And years'), debout: M("you're both"), cote: M('each on your'), qui: M('who put'), toi: M('You did'), deux: M('Both of you'), tombe: M('But it comes'), marteau: M("You don't need"), une: M('You just take'), dis: M('and you say'), dire: M('can I tell') };
export const CAM = voyage([
  { t: 0, a: { x: X.mur, y: -430, ry: -8, zoom: 1.06 }, via: [[T.bati, { ry: 0, zoom: 1.12 }], [DITES[0][1] - 4, { y: -260, ry: 3, zoom: 1.5 }], [DITES[2][1], { y: -330, ry: -3, zoom: 1.44 }], [DITES[4][1], { y: -430, ry: 2, zoom: 1.3 }]], vers: { y: -470, ry: 0, zoom: 1.12 } },
  { t: T.ans, a: { x: X.ans - 330, y: -430, ry: 14, zoom: 1.16 }, vers: { x: X.ans, y: -440, ry: 0, zoom: 1.02 } },
  { t: T.toi, a: { x: X.truelles, y: -450, ry: -6, zoom: 1.1 }, d: 22, vers: { ry: 2, zoom: 1.2 } },
  { t: T.tombe, a: { x: X.masse, y: -430, ry: 6, zoom: 1.06 }, vers: { ry: -1, zoom: 1.16 } },
  { t: T.une, a: { x: X.trou, y: -450, ry: -6, zoom: 1.08 }, vers: { ry: 0, zoom: 1.4 } },
], T_FIN);
export const SFX: Bruit[] = [...DITES.map(([, t]): Bruit => [t + 8, 'tampon', -17]), ...DITES.map(([, t]): Bruit => [t + 8, 'thump_lo', -20]), [T.marteau + 12, 'thump_lo', -16], [T.une + 20, 'souffle_bas', -24], [T.dis - 2, 's_sparkle', -28]];
export const AMB: Ambiance[] = [['piece', 0, T.ans, -26], ['horloge', T.ans - 4, T.toi, -23], ['vent', T.toi - 4, T.une, -26], ['piece', T.une - 4, IMAGES - 40, -26]];
export const COUVERTURE = 60;
