import type { Bruit } from '../../lib/types';
import { tourner, voyage } from '../../nuit/tournage';
import data from './mots.json';

export const FORMAT = '9:16' as const;
export const { V, M, E, MOTS, PLAN, T_FIN, IMAGES } = tourner(data, [
  ["Most people don't want", "don't want"], ['to hear this.'],
  ['A love that lasts', 'lasts'], ['takes a lot of tolerance.', 'tolerance.'],
  ["You'll love someone", 'someone'], ['who forgets things.', 'forgets'], ['Who says it wrong.', 'wrong.'],
  ['Who goes quiet', 'quiet'], ['on the nights you needed words.', 'words.'],
  ["And they'll be putting up", 'putting up'], ['with you, too.', 'you,'],
  ['Nobody stays forty years', 'forty years'], ['with a perfect person.', 'perfect'],
  ["They stay with someone they've forgiven...", 'forgiven...'], ['a thousand times.', 'thousand'],
  ['So before you walk away', 'walk away'], ['over something small,', 'small,'], ['ask yourself.'],
  ['Is it a reason to leave?', 'leave?'], ['Or is it just someone...'], ['being human?', 'human?'],
]);
export const X = { cuisine: 0, lit: 2700, vieux: 5400, porte: 8100 };
export const T = { oubli: M("You'll love"), nuit: M('Who goes quiet'), vieux: M('Nobody'), mille: M('a thousand'), porte: M('So before'), humain: M('Or is it just') };
export const CAM = voyage([
  { t: 0, a: { x: 0, ry: -12, zoom: 1.2 }, via: [[M('takes a'), { ry: -2, zoom: 1.3 }]], vers: { ry: 10, x: 50, zoom: 1.42 } },
  { t: T.nuit, a: { x: X.lit, y: -380, ry: -8, zoom: 0.98 }, vers: { ry: 6, zoom: 1.12 } },
  { t: T.vieux, a: { x: X.vieux, ry: -12, zoom: 1.12 }, vers: { ry: 8, zoom: 1.35 } },
  { t: T.porte, a: { x: X.porte, ry: -10, zoom: 1.1 }, vers: { ry: 7, zoom: 1.28 } },
], T_FIN);
export const SFX: Bruit[] = [];
export const COUVERTURE = 40;
