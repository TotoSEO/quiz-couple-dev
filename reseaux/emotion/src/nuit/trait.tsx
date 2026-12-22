// Le trait commun à tout ce qui est dessiné : un volume sombre, éclairé d'un côté, avec un liseré chaud et un liseré
// froid. C'est lui qui fait que soixante vidéos différentes se ressemblent.
import React from 'react';

/** c : lumière chaude, f : lumière froide, dx et dy : d'où vient la chaude (px). */
export type Lum = { c?: string; f?: string; dx?: number; dy?: number };
export const LUM: Lum = { c: '#FFC58A', f: '#5D78B8' };
/** Lumière venant de la gauche. */
export const LUMG: Lum = { ...LUM, dx: -4 };
/** Clair de lune : pas de lumière chaude. */
export const LUNE: Lum = { c: '#A9BEEC', f: '#33406B' };
export const LUNEG: Lum = { ...LUNE, dx: -4 };

const rvb = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
export const mele = (a: string, b: string, t: number) => { const A = rvb(a), B = rvb(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
/** Dégradé d'un volume : clair du côté de la lumière, presque noir de l'autre. */
export const cleG = (c: string, l: Lum) => `v${c.slice(1)}${(l.c ?? '#000000').slice(1)}${(l.dx ?? 4) < 0 ? 'g' : 'd'}`;
export const Volumes: React.FC<{ cs: string[]; l: Lum }> = ({ cs, l }) => (
  <defs>
    {[...new Set(cs)].map((c) => {
      const g = (l.dx ?? 4) < 0;
      return (
        <linearGradient key={c} id={cleG(c, l)} x1={g ? 1 : 0} x2={g ? 0 : 1} y1={0.75} y2={0.25}>
          <stop offset="0" stopColor={mele(c, '#05060F', 0.62)} /><stop offset="0.55" stopColor={c} /><stop offset="1" stopColor={l.c ? mele(c, l.c, 0.34) : c} />
        </linearGradient>
      );
    })}
  </defs>
);
export const Partie: React.FC<{ d: string; c: string; l: Lum; ombre?: number; fin?: number }> = ({ d, c, l, ombre = 0, fin = 1 }) => {
  const dx = l.dx ?? 4, dy = l.dy ?? -2.5;
  return (
    <>
      {l.f && <path d={d} fill={l.f} transform={`translate(${-dx * 0.55} ${dy * 0.4})`} opacity={0.5 * fin} />}
      {l.c && <path d={d} fill={l.c} transform={`translate(${dx * fin} ${dy * fin})`} opacity={0.55 + 0.45 * fin} />}
      <path d={d} fill={`url(#${cleG(c, l)})`} />
      {ombre > 0 && <path d={d} fill="#05060D" opacity={ombre} />}
    </>
  );
};

/** Une forme et son dégradé, d'un seul geste. */
export const Forme: React.FC<{ d: string; c: string; l?: Lum; ombre?: number; fin?: number; t?: string }> = ({ d, c, l = LUM, ombre, fin, t }) => (
  <g transform={t}>
    <Volumes cs={[c]} l={l} />
    <Partie d={d} c={c} l={l} ombre={ombre} fin={fin} />
  </g>
);
export const rect = (x: number, y: number, w: number, h: number, r = 0) => {
  const k = Math.min(r, w / 2, h / 2);
  return `M${x + k} ${y}H${x + w - k}A${k} ${k} 0 0 1 ${x + w} ${y + k}V${y + h - k}A${k} ${k} 0 0 1 ${x + w - k} ${y + h}H${x + k}A${k} ${k} 0 0 1 ${x} ${y + h - k}V${y + k}A${k} ${k} 0 0 1 ${x + k} ${y}Z`;
};
export const rond = (x: number, y: number, r: number, ry = r) => `M${x - r} ${y}A${r} ${ry} 0 0 1 ${x + r} ${y}A${r} ${ry} 0 0 1 ${x - r} ${y}Z`;
export const poly = (pts: [number, number][]) => 'M' + pts.map((q) => q.join(' ')).join('L') + 'Z';
