// « Rien ne se crée, tout se transforme » : une forme en devient une autre au lieu de disparaître.
// Les interpolateurs sont calculés une fois (coûteux) puis réutilisés à chaque image : donner une clé unique.
import { combine, interpolate, separate } from 'flubber';

type Forme = string | [number, number][]; // tracé SVG ou anneau de points
const cache = new Map<string, (t: number) => string>();
const memo = (cle: string, fait: () => (t: number) => string) => {
  let g = cache.get(cle);
  if (!g) cache.set(cle, (g = fait()));
  const h = g;
  return (t: number) => h(Math.min(1, Math.max(0, t)));
};
const O = { maxSegmentLength: 5 };

export const morph = (cle: string, a: Forme, b: Forme) => memo(`m:${cle}`, () => interpolate(a, b, O));
export const fusion = (cle: string, a: Forme[], b: Forme) => memo(`f:${cle}`, () => combine(a, b, { ...O, single: true }));
export const division = (cle: string, a: Forme, b: Forme[]) => memo(`d:${cle}`, () => separate(a, b, { ...O, single: true }));

/** Rectangle arrondi centré (rayon = moitié du côté : cercle), utile comme point de départ d'une forme. */
export const rond = (w: number, h: number, r: number, x = 0, y = 0) => {
  const q = Math.min(r, w / 2, h / 2), l = x - w / 2, t = y - h / 2;
  return `M${l + q},${t} H${l + w - q} A${q},${q} 0 0 1 ${l + w},${t + q} V${t + h - q} A${q},${q} 0 0 1 ${l + w - q},${t + h} H${l + q} A${q},${q} 0 0 1 ${l},${t + h - q} V${t + q} A${q},${q} 0 0 1 ${l + q},${t} Z`;
};
