// Les mains en gros plan : un petit squelette (paume, quatre doigts, pouce), pour tenir, signer, trembler, vieillir.
import React from 'react';
import { mix } from '../lib/motion';
import { LUM, mele, type Lum } from './trait';

type P = [number, number];
/** Un doigt : trois angles (degrés), du plus près de la paume au bout ; 0 = dans l'axe du bras. */
export type Doigt = [number, number, number];
/** La main : d = index, majeur, annulaire, auriculaire ; p = pouce (deux angles) ; ec = écart des doigts. */
export type Geste = { d: [Doigt, Doigt, Doigt, Doigt]; p: [number, number]; k?: number };
export const GESTES: Record<string, Geste> = {
  ouverte: { d: [[-10, 4, 6], [-3, 4, 6], [5, 4, 6], [14, 5, 7]], p: [-52, 18] },
  detendue: { d: [[4, 20, 18], [8, 24, 20], [12, 28, 22], [18, 30, 24]], p: [-30, 26] },
  tient: { d: [[26, 60, 50], [28, 64, 52], [30, 66, 54], [34, 66, 54]], p: [-14, 52] },
  poing: { d: [[58, 84, 60], [60, 86, 60], [62, 88, 60], [64, 88, 60]], p: [10, 60] },
  ecrit: { d: [[18, 40, 26], [30, 58, 40], [46, 74, 50], [58, 80, 52]], p: [4, 24] },
  pince: { d: [[6, 46, 40], [40, 74, 50], [52, 80, 54], [60, 82, 54]], p: [-6, 34] },
  porte: { d: [[-4, 8, 4], [0, 8, 4], [4, 8, 4], [8, 8, 4]], p: [-74, 10] },
};
export const geste = (a: Geste, b: Geste, t: number): Geste => ({ d: a.d.map((x, i) => x.map((v, j) => mix(v, b.d[i][j], t)) as Doigt) as Geste['d'], p: [mix(a.p[0], b.p[0], t), mix(a.p[1], b.p[1], t)] });
const BASES: P[] = [[176, -58], [188, -20], [182, 18], [164, 54]], LONG: [number, number, number][] = [[74, 48, 38], [82, 54, 40], [76, 50, 38], [58, 38, 32]], EP = [44, 46, 44, 38];
const pts = (b: P, L: readonly number[], a: readonly number[]): P[] => { let [x, y] = b, t = 0; return [b, ...L.map((l, i): P => { t += a[i]; x += l * Math.cos((t * Math.PI) / 180); y += l * Math.sin((t * Math.PI) / 180); return [x, y]; })]; };
const chemin = (q: P[]) => 'M' + q.map((v) => v.map((n) => n.toFixed(1)).join(' ')).join('L');
/** Un membre arrondi avec son liseré de lumière du côté de la lampe. */
const Membre: React.FC<{ q: P[]; e: number; c: string; l: Lum }> = ({ q, e, c, l }) => <g fill="none" strokeLinecap="round" strokeLinejoin="round"><path d={chemin(q)} stroke={mele(c, l.c ?? '#FFC58A', 0.85)} strokeWidth={e} /><path d={chemin(q)} stroke={mele(c, '#0A0A18', 0.42)} strokeWidth={e - 3} transform="translate(1.6 3)" /><path d={chemin(q)} stroke={c} strokeWidth={e - 11} transform="translate(-0.5 0.5)" /></g>;
/** Main vue du dos, le bras vient de la gauche. (0,0) = poignet. age : 0 → 1 (taches, veines). partie : pour glisser un objet entre la paume et les doigts. */
export const Main: React.FC<{ g?: Geste; c?: string; manche?: string; l?: Lum; age?: number; s?: number; bras?: number; ongle?: boolean; partie?: 'tout' | 'fond' | 'devant'; anneau?: boolean; miroir?: boolean; vernis?: string }> = ({ g = GESTES.ouverte, c: c0 = '#9A6A5C', manche = '#3E6A8A', l = LUM, age = 0, s = 1, bras = 420, ongle = true, partie = 'tout', anneau = false, miroir = false, vernis }) => {
  const c = mele(c0, '#9C8B84', age * 0.45), doigts = g.d.map((a, i) => pts(BASES[i], LONG[i], a)), pouce = pts([44, -56], [84, 66], g.p);
  const D = (i: number) => { const q = doigts[i], [a, b] = [q[2], q[3]], t = (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI, plie = Math.abs(g.d[i][1]) > 55; return <g key={i}><Membre q={q} e={EP[i]} c={mele(c, '#000000', 0.05 * i)} l={l} />{ongle && !plie && <g transform={`translate(${b[0]} ${b[1]}) rotate(${t})`}><rect x={-12} y={-EP[i] * 0.27} width={24} height={EP[i] * 0.54} rx={9} fill={vernis ?? mele(c, '#FFE6D8', 0.42)} /></g>}{anneau && i === 2 && (() => { const [u, v] = [q[0], q[1]], m: P = [mix(u[0], v[0], 0.62), mix(u[1], v[1], 0.62)], r = (Math.atan2(v[1] - u[1], v[0] - u[0]) * 180) / Math.PI; return <g transform={`translate(${m[0]} ${m[1]}) rotate(${r})`}><rect x={-6} y={-EP[i] / 2} width={12} height={EP[i]} rx={5} fill="#FFD27A" /></g>; })()}{age > 0.1 && <path d={`M${q[1][0] - 8} ${q[1][1] - 13}q9 12 0 25M${q[1][0] + 5} ${q[1][1] - 12}q9 11 0 23`} stroke="#3A2226" strokeWidth={3} fill="none" opacity={0.4 * age} strokeLinecap="round" />}</g>; };
  return <g transform={`scale(${miroir ? -s : s} ${s})`}>
    {partie !== 'devant' && <>
      <Membre q={[[-bras, 0], [10, 0]]} e={104} c={c} l={l} />
      {bras > 150 && <g><Membre q={[[-bras - 40, 0], [-140, 0]]} e={138} c={manche} l={l} /><path d="M-92 -62V62" stroke={mele(manche, '#000000', 0.25)} strokeWidth={22} strokeLinecap="round" /></g>}
      <path d="M-20 -52C40 -84 130 -92 178 -80C206 -60 212 20 184 70C130 92 40 74 -20 52Z" fill={mele(c, l.c ?? '#FFC58A', 0.85)} /><path d="M-20 -49C40 -80 130 -88 177 -76C203 -58 208 20 181 68C130 89 40 72 -20 52Z" fill={mele(c, '#0A0A18', 0.12)} transform="translate(1 2)" /><path d="M-10 -40C50 -66 130 -70 164 -60C184 -40 188 10 160 44C110 58 40 50 -10 40Z" fill={c} />
      {age > 0.02 && <g opacity={age}>{[[60, -30, 9], [96, 10, 7], [128, -34, 8], [40, 16, 6], [146, 22, 6], [84, -52, 5]].map(([x, y, r]) => <ellipse key={`${x}${y}`} cx={x} cy={y} rx={r} ry={r * 0.8} fill="#5A3A34" opacity={0.75} />)}<path d="M10 -14C60 -34 110 -30 158 -40M16 8C70 4 110 2 166 -8M20 26C70 34 110 30 150 24" stroke="#5A4A5E" strokeWidth={5} fill="none" opacity={0.5} strokeLinecap="round" /></g>}
    </>}
    {partie !== 'fond' && <>{[3, 2, 1, 0].map(D)}<Membre q={pouce} e={52} c={mele(c, '#FFD9B0', 0.06)} l={l} />{ongle && <g transform={`translate(${pouce[2][0]} ${pouce[2][1]}) rotate(${g.p[0] + g.p[1]})`}><rect x={-14} y={-15} width={30} height={28} rx={11} fill={vernis ?? mele(c, '#FFE6D8', 0.42)} /></g>}</>}
  </g>;
};
