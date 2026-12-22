import type { Ambiance, Bruit } from '../../lib/types';
import { tourner, voyage } from '../../nuit/tournage';
import data from './mots.json';

export const FORMAT = '9:16' as const;
export const { V, M, E, MOTS, PLAN, T_FIN, IMAGES } = tourner(data, "aren't listening|say goodbye|says sorry first|in photos|door slam|made up later|the first half|watched you do it|saw the fight|the hug", { max: 52 });
export const X = { parle: 0, matin: 2100, pardon: 4300, mains: 6400, photo: 8300, claque: 10300, maison: 12500, livre: 14700, ombre: 16700, calin: 18900 };
export const T = { matin: M("They're watching"), adieu: M('how you say'), pardon: M('They see who'), mains: M('They see if you'), photo: M('or if you only'), claque: M('They hear'), slam: M('slam'), dort: M('And then they go'), maison: M('So they never'), cuisine: M('whispering in'), livre: M('They only got'), ombre: M("One day they'll"), fait: M('the way they'), dispute: M("So it's okay"), calin: M('Just let them') };
export const CAM = voyage([
  { t: 0, a: { x: X.parle, y: -410, ry: -7, zoom: 1.18 }, vers: { ry: 1, zoom: 1.32 } },
  { t: T.matin, a: { x: X.matin, y: -450, ry: 6, zoom: 1.06 }, vers: { ry: -2, zoom: 1.18 } },
  { t: T.pardon, a: { x: X.pardon - 60, y: -450, ry: -6, zoom: 1.04 }, vers: { x: X.pardon + 40, ry: 2, zoom: 1.14 } },
  { t: T.mains, a: { x: X.mains, y: -430, rx: 4, ry: 5, zoom: 1.06 }, d: 18, vers: { rx: 4, ry: -1, zoom: 1.18 } },
  { t: T.photo, a: { x: X.photo, y: -470, ry: -6, zoom: 1.08 }, d: 18, vers: { ry: 2, zoom: 1.18 } },
  { t: T.claque, a: { x: X.claque, y: -420, ry: 6, zoom: 1.12 }, vers: { ry: -2, zoom: 1.34 } },
  { t: T.maison, a: { x: X.maison, y: -640, ry: -6, zoom: 1.24 }, via: [[T.cuisine - 24, { y: -560, ry: 0, zoom: 1.02 }]], vers: { y: -360, ry: 2, zoom: 1.42 } },
  { t: T.livre, a: { x: X.livre, y: -430, ry: 6, zoom: 1.12 }, vers: { ry: -2, zoom: 1.24 } },
  { t: T.ombre, a: { x: X.ombre, y: -470, ry: -6, zoom: 1.04 }, vers: { ry: 2, zoom: 1.14 } },
  { t: T.dispute, a: { x: X.calin, y: -460, ry: 7, zoom: 1.0 }, vers: { ry: -1, zoom: 1.2 } },
], T_FIN);
export const SFX: Bruit[] = [[T.photo + 14, 'photo', -24], [T.slam + 2, 'thump_lo', -13], [T.slam + 3, 'tampon', -17], [T.livre + 22, 'y_card', -22]];
export const AMB: Ambiance[] = [['piece', 0, T.matin, -27], ['oiseaux', T.matin - 4, T.pardon, -24], ['piece', T.pardon - 4, T.claque, -27], ['horloge', T.claque - 4, T.maison, -26], ['grillons', T.maison - 4, T.livre, -24], ['piece', T.livre - 4, IMAGES - 40, -27]];
export const COUVERTURE = 40;
