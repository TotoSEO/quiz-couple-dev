// Objets qui portent une idée. (0, 0) = leur centre, sauf mention contraire.
import React from 'react';
import { borne, ease, hasard, mix, prog } from '../lib/motion';
import { C, melange } from '../lib/theme';
import { lisse } from './perso';
import { Forme, LUM, LUNE, poly, rect, rond, type Lum } from './trait';

type B = { l?: Lum; c?: string };
type P = [number, number];
export const COEUR = 'M0 34C-40 6 -62 -14 -62 -40C-62 -62 -46 -74 -28 -74C-14 -74 -4 -66 0 -54C4 -66 14 -74 28 -74C46 -74 62 -62 62 -40C62 -14 40 6 0 34Z';

/** Fil rouge entre deux points. mou : 0 tendu, 1 lâche. casse : 0 entier → 1 les deux bouts retombent. noeud : 0 → 1. */
export const Fil: React.FC<{ a: P; b: P; mou?: number; casse?: number; noeud?: number; f?: number; c?: string; e?: number; o?: number; p?: number }> = ({ a, b, mou = 0.4, casse = 0, noeud = 0, f = 0, c = C.rose, e = 6, o = 1, p = 1 }) => {
  const d = Math.hypot(b[0] - a[0], b[1] - a[1]), m: P = [(a[0] + b[0]) / 2 + 6 * Math.sin(f * 0.04), (a[1] + b[1]) / 2 + d * 0.45 * mou + 6 * Math.sin(f * 0.06)];
  const st = { fill: 'none', stroke: c, strokeWidth: e, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, opacity: o };
  const lueur = { ...st, strokeWidth: e * 3.2, opacity: 0.18 * o };
  if (casse > 0) {
    const g = casse * d * 0.36, t1 = `M${a[0]} ${a[1]}Q${a[0] + d * 0.16 * (1 - casse * 0.6)} ${a[1] + g * 0.5} ${mix(m[0] - 4, a[0] + d * 0.1, casse)} ${mix(m[1], a[1] + g, casse)}`, t2 = `M${b[0]} ${b[1]}Q${b[0] - d * 0.16 * (1 - casse * 0.6)} ${b[1] + g * 0.5} ${mix(m[0] + 4, b[0] - d * 0.1, casse)} ${mix(m[1], b[1] + g, casse)}`;
    return <g><path d={t1} {...lueur} /><path d={t2} {...lueur} /><path d={t1} {...st} /><path d={t2} {...st} /></g>;
  }
  const path = `M${a[0]} ${a[1]}Q${m[0]} ${m[1] + (m[1] - (a[1] + b[1]) / 2)} ${b[0]} ${b[1]}`;
  const tr = p < 1 ? { pathLength: 1, strokeDasharray: `${p} 2` } : {};
  return <g><path d={path} {...lueur} {...tr} /><path d={path} {...st} {...tr} />{noeud > 0 && <g transform={`translate(${m[0]} ${m[1]}) scale(${noeud})`}><path d="M0 0C-50 -46 -70 10 0 0C70 10 50 -46 0 0M0 0L-26 40M0 0L26 40" {...st} strokeWidth={e * 1.1} /><circle r={e * 1.3} fill={c} /></g>}</g>;
};
/** Cœur : plein, fêlé (fele 0 → 1), ou réparé à l'or (or 0 → 1). ouv : les deux moitiés s'écartent. */
export const Coeur: React.FC<B & { s?: number; fele?: number; or?: number; ouv?: number; bat?: number; k?: number }> = ({ s = 1, fele = 0, or = 0, ouv = 0, bat = 0, k = 1, l = LUM, c = '#9A2F48' }) => {
  const z = 'M2 -54L-12 -34L10 -20L-10 0L6 14L0 34', col = melange('#2A1B2E', c, k);
  return (
    <g transform={`scale(${s * (1 + 0.05 * bat)})`}>
      {ouv > 0 ? [-1, 1].map((q) => <g key={q} transform={`translate(${q * ouv * 26} ${ouv * 8}) rotate(${q * ouv * 9})`}><clipPath id={`cm${q}`}><path d={q < 0 ? 'M-90 -100L2 -100L2 -54L-12 -34L10 -20L-10 0L6 14L0 60L-90 60Z' : 'M90 -100L2 -100L2 -54L-12 -34L10 -20L-10 0L6 14L0 60L90 60Z'} /></clipPath><g clipPath={`url(#cm${q})`}><Forme d={COEUR} c={col} l={l} /></g></g>) : <Forme d={COEUR} c={col} l={l} />}
      {fele > 0 && ouv === 0 && <path d={z} fill="none" stroke="#0A0612" strokeWidth={4} pathLength={1} strokeDasharray={`${fele} 2`} strokeLinejoin="round" />}
      {or > 0 && <><path d={z} fill="none" stroke="#FFB84D" strokeWidth={11} opacity={0.3} pathLength={1} strokeDasharray={`${or} 2`} /><path d={z} fill="none" stroke="#FFD98A" strokeWidth={4.500} pathLength={1} strokeDasharray={`${or} 2`} strokeLinejoin="round" /></>}
    </g>
  );
};
/** Sablier. p : part écoulée. (0,0) = centre. */
export const Sablier: React.FC<B & { p: number; f?: number; r?: number }> = ({ p, f = 0, r = 0, l = LUM }) => (
  <g transform={`rotate(${r})`}>
    <Forme d={rect(-120, -240, 240, 28, 10) + rect(-120, 212, 240, 28, 10)} c="#6B4636" l={l} />{[-104, 96].map((x) => <rect key={x} x={x} y={-212} width={9} height={424} fill="#8A5F46" />)}
    <path d="M-84 -210C-84 -110 -10 -40 -10 0C-10 40 -84 110 -84 210L84 210C84 110 10 40 10 0C10 -40 84 -110 84 -210Z" fill="#5D78B8" opacity={0.2} stroke="#BFD0FF" strokeWidth={3} />
    <clipPath id="sbh"><path d="M-80 -210C-80 -112 -8 -40 -8 0L8 0C8 -40 80 -112 80 -210Z" /></clipPath><clipPath id="sbb"><path d="M-8 0C-8 40 -80 112 -80 210L80 210C80 112 8 40 8 0Z" /></clipPath>
    <g clipPath="url(#sbh)"><rect x={-90} y={-180 + 178 * p} width={180} height={200} fill="#FFC06B" /></g><g clipPath="url(#sbb)"><path d={`M-90 220L-90 ${212 - 40 * p}Q0 ${206 - 190 * p} 90 ${212 - 40 * p}L90 220Z`} fill="#FFC06B" />{p < 1 && <rect x={-2.5} y={0} width={5} height={210} fill="#FFD79A" opacity={0.7 + 0.3 * Math.sin(f)} />}</g>
  </g>
);
/** Balance à plateaux. a : inclinaison en degrés (positif = droite plus lourde). g, d : ce qui est posé. (0,0) = pied. */
export const Balance: React.FC<B & { a: number; g?: React.ReactNode; d?: React.ReactNode }> = ({ a, g, d, l = LUM, c = '#8A6A48' }) => {
  const r = (a * Math.PI) / 180, X = Math.cos(r) * 270, Y = Math.sin(r) * 270;
  return (
    <g><Forme d={rect(-9, -520, 18, 510, 6) + rect(-110, -26, 220, 26, 12)} c={c} l={l} /><g transform={`translate(0 -510) rotate(${a})`}><Forme d={rect(-280, -9, 560, 18, 9)} c={c} l={l} /></g><circle cy={-510} r={18} fill={C.a} />
      {[-1, 1].map((s) => <g key={s} transform={`translate(${s * X} ${-510 + s * Y})`}><path d="M0 0L-88 190M0 0L88 190" stroke="#C9A878" strokeWidth={3} /><Forme d="M-104 188L104 188C86 236 -86 236 -104 188Z" c={c} l={l} /><g transform="translate(0 188)">{s < 0 ? g : d}</g></g>)}</g>
  );
};
/** Mur de briques qui monte : p de 0 à 1. (0,0) = pied, centré. */
export const Mur: React.FC<B & { p: number; w?: number; n?: number; lumiere?: number }> = ({ p, w = 180, n = 11, l = LUNE, c = '#3A3250', lumiere = 0 }) => (
  <g>{Array.from({ length: n * 2 }, (_, i) => { const r = Math.floor(i / 2), k = i % 2, u = borne(p * n * 2 - i), dy = (1 - ease.out(u)) * -160, dec = r % 2 ? 0.5 : 0; if (u <= 0) return null; const e = w / 2; return <Forme key={i} d={rect(-w / 2 + (k + dec) * e - (r % 2 ? e / 2 : 0) + 2, -(r + 1) * 66 + dy + 2, e - 4, 60, 5)} c={melange(c, '#6B4452', hasard(i) * 0.5)} l={l} fin={0.7} />; })}{lumiere > 0 && <rect x={-w * 0.18} y={-66 * 6} width={w * 0.36} height={60} fill="#FFE0A8" opacity={lumiere} />}</g>
);
/** Vase brisé puis réparé à l'or. e : éclatement (1 = morceaux au loin), or : veines dorées. (0,0) = pied. */
export const Vase: React.FC<B & { e?: number; or?: number; fleur?: number; f?: number }> = ({ e = 0, or = 0, fleur = 0, f = 0, l = LUM, c = '#3E5A8A' }) => {
  const V = 'M-60 -400C-34 -384 -40 -340 -62 -310C-120 -240 -140 -170 -120 -90C-108 -40 -84 0 -60 0L60 0C84 0 108 -40 120 -90C140 -170 120 -240 62 -310C40 -340 34 -384 60 -400Z';
  const F: P[][] = [[[-160, -420], [10, -420], [-20, -280], [-60, -210], [-160, -230]], [[10, -420], [160, -420], [160, -250], [50, -220], [-20, -280]], [[-160, -230], [-60, -210], [-30, -100], [-160, -70]], [[50, -220], [160, -250], [160, -90], [40, -80], [-30, -100], [-60, -210], [-20, -280]], [[-160, -70], [-30, -100], [10, 10], [-160, 10]], [[-30, -100], [40, -80], [160, -90], [160, 10], [10, 10]]];
  const veines = 'M10 -400L-20 -280L-60 -210L-30 -100L10 0M-20 -280L50 -220L128 -240M-60 -210L-134 -226M-30 -100L-122 -76M-30 -100L40 -80L122 -90';
  return (
    <g>
      {fleur > 0 && [-1, 0, 1].map((s) => <g key={s} transform={`translate(${s * 16} -392) rotate(${s * 20 + 2 * Math.sin(f * 0.05 + s)}) scale(${fleur})`}><path d="M0 0C10 -70 -8 -140 0 -200" stroke="#3F6B52" strokeWidth={8} fill="none" />{[0, 1, 2, 3, 4].map((i) => <path key={i} d="M0 0C-24 -22 -20 -56 0 -66C20 -56 24 -22 0 0Z" transform={`translate(0 -204) rotate(${i * 72})`} fill={s ? '#E4637C' : '#FFB36B'} />)}<circle cy={-204} r={13} fill="#FFF1CC" /></g>)}
      {e > 0.002 ? F.map((p, i) => { const cx = p.reduce((q, x) => q + x[0], 0) / p.length, cy = p.reduce((q, x) => q + x[1], 0) / p.length; return <g key={i} transform={`translate(${cx * e * 1.7} ${(cy + 190) * e * 0.7 - 40 * e * hasard(i)}) rotate(${e * (hasard(i + 4) - 0.5) * 110} ${cx} ${cy})`}><clipPath id={`vs${i}`}><path d={poly(p)} /></clipPath><g clipPath={`url(#vs${i})`}><Forme d={V} c={c} l={l} /></g></g>; }) : <Forme d={V} c={c} l={l} />}
      {or > 0 && e < 0.01 && <><path d={veines} fill="none" stroke="#FFB84D" strokeWidth={16} opacity={0.26} pathLength={1} strokeDasharray={`${or} 2`} /><path d={veines} fill="none" stroke="#FFD98A" strokeWidth={6} strokeLinejoin="round" pathLength={1} strokeDasharray={`${or} 2`} /></>}
    </g>
  );
};
export const Bague: React.FC<B & { r?: number; pierre?: boolean }> = ({ r = 70, pierre, l = LUM }) => <g><circle r={r} fill="none" stroke="#7A4F22" strokeWidth={r * 0.26} /><circle r={r} fill="none" stroke="#FFC76B" strokeWidth={r * 0.17} /><path d={`M${-r * 0.8} ${-r * 0.6}A${r} ${r} 0 0 1 ${r * 0.3} ${-r * 0.95}`} fill="none" stroke="#FFF4D6" strokeWidth={r * 0.08} strokeLinecap="round" />{pierre && <Forme d={poly([[-r * 0.42, -r * 1.42], [r * 0.42, -r * 1.42], [r * 0.6, -r * 1.2], [0, -r * 0.78], [-r * 0.6, -r * 1.2]])} c="#A9C6FF" l={l} />}</g>;
export const Cle: React.FC<B & { s?: number }> = ({ s = 1, l = LUM, c = '#C08A4A' }) => <g transform={`scale(${s})`}><path d="M-70 0m-44 0a44 44 0 1 0 88 0a44 44 0 1 0 -88 0M-70 0m-22 0a22 22 0 1 1 44 0a22 22 0 1 1 -44 0" fill={c} fillRule="evenodd" /><Forme d={rect(-30, -9, 150, 18, 4) + rect(82, 4, 14, 34, 3) + rect(106, 4, 14, 26, 3)} c={c} l={l} /></g>;
export const Cadenas: React.FC<B & { ouv?: number }> = ({ ouv = 0, l = LUM, c = '#8A6A48' }) => <g><path d="M-46 -20V-70A46 46 0 0 1 46 -70V-20" fill="none" stroke="#9AA4C8" strokeWidth={17} transform={`translate(0 ${-30 * ouv}) rotate(${-24 * ouv} -46 -20)`} /><Forme d={rect(-76, -26, 152, 124, 22)} c={c} l={l} /><path d="M0 22m-13 0a13 13 0 1 1 26 0L7 66L-7 66Z" fill="#1A1220" /></g>;
/** Allumette : k flamme, p part brûlée. (0,0) = bas. */
export const Allumette: React.FC<{ f: number; k?: number; p?: number }> = ({ f, k = 1, p = 0 }) => { const H = 260, y = -H * (1 - 0.8 * p); return <g><rect x={-6} y={y} width={12} height={-y} fill="#C9A070" /><rect x={-6} y={y} width={12} height={40} fill="#1A1216" /><ellipse cy={y - 8} rx={11} ry={17} fill={k > 0.05 ? '#5A2A20' : '#B23A3A'} />{k > 0.03 && <g transform={`translate(0 ${y - 4}) scale(${k})`}><path d={`M0 10C-34 -10 -26 -60 ${6 * Math.sin(f * 0.4)} -124C26 -60 34 -10 0 10Z`} fill="#FF9A3C" /><path d={`M0 6C-16 -8 -13 -36 ${3 * Math.sin(f * 0.4)} -70C13 -36 16 -8 0 6Z`} fill="#FFF4D6" /></g>}</g>; };
export const Lanterne: React.FC<{ f?: number; k?: number; s?: number }> = ({ f = 0, k = 1, s = 1 }) => <g transform={`scale(${s}) rotate(${3 * Math.sin(f * 0.04)})`}><defs><linearGradient id="lan" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#C8562E" /><stop offset="1" stopColor="#FFE0A0" /></linearGradient></defs><path d="M-62 -130C-70 -60 -56 20 -40 60L40 60C56 20 70 -60 62 -130C40 -152 -40 -152 -62 -130Z" fill="url(#lan)" opacity={0.4 + 0.6 * k} /><ellipse cy={60} rx={40} ry={8} fill="#FFF4D6" opacity={k} /></g>;
export const AvionPapier: React.FC<B & { s?: number }> = ({ s = 1, l = LUM }) => <g transform={`scale(${s})`}><Forme d={poly([[-110, -34], [120, 0], [-60, 14]])} c="#A9B4DC" l={l} /><Forme d={poly([[-60, 14], [120, 0], [-40, 58]])} c="#6E7AA8" l={l} /><Forme d={poly([[-60, 14], [120, 0], [-84, 66]])} c="#C9D2F2" l={l} /></g>;
export const BateauPapier: React.FC<B & { f?: number; s?: number }> = ({ f = 0, s = 1, l = LUM }) => <g transform={`scale(${s}) translate(0 ${6 * Math.sin(f * 0.06)}) rotate(${3 * Math.sin(f * 0.05)})`}><Forme d={poly([[0, -150], [74, -30], [-74, -30]])} c="#C9D2F2" l={l} /><Forme d={poly([[-150, -50], [150, -50], [90, 26], [-90, 26]])} c="#8E9AC8" l={l} /></g>;
/** Lettre : ouv 0 fermée → 1 ouverte, feuille qui sort. lignes : textes. */
export const Lettre: React.FC<B & { ouv?: number; lignes?: string[]; p?: number }> = ({ ouv = 1, lignes = [], p = 1, l = LUM }) => (
  <g><Forme d={rect(-210, -130, 420, 260, 10)} c="#8A6A5A" l={l} /><g transform={`translate(0 ${-230 * ouv})`}><Forme d={rect(-180, -130, 360, 330, 6)} c="#D9CBB8" l={l} />{lignes.length ? lignes.map((t, i) => <text key={i} x={-150} y={-76 + i * 56} fontFamily="Fraunces" fontStyle="italic" fontSize={40} fill="#4A2A2E" opacity={borne(p * lignes.length - i)}>{t}</text>) : [0, 1, 2, 3, 4].map((i) => <rect key={i} x={-150} y={-96 + i * 40} width={(i % 2 ? 240 : 290) * borne(p * 5 - i)} height={8} rx={4} fill="#6B4A46" opacity={0.6} />)}</g><Forme d={poly([[-210, -126], [0, 40], [210, -126], [210, 130], [-210, 130]])} c="#A98672" l={l} /></g>
);
/** Pousse qui grandit dans la terre. (0,0) = sol. */
export const Pousse: React.FC<B & { p: number; f?: number; fleur?: number }> = ({ p, f = 0, fleur = 0, l = LUM, c = '#4F8A5E' }) => { const H = 330 * ease.out(p), b = 10 * Math.sin(f * 0.04); return <g><Forme d="M-150 6C-90 -34 90 -34 150 6Z" c="#3A2620" l={l} /><path d={`M0 -14C${b} ${-H * 0.4} ${-b} ${-H * 0.7} ${b} ${-H - 14}`} stroke={c} strokeWidth={10} fill="none" strokeLinecap="round" />{[0.3, 0.5, 0.72, 0.9].map((u, i) => { const g = borne((p - u * 0.7) * 5); return g > 0 ? <g key={i} transform={`translate(${b * (u - 0.5)} ${-14 - H * u}) rotate(${(i % 2 ? 1 : -1) * 62}) scale(${g})`}><Forme d="M0 0C-24 -24 -22 -66 0 -92C22 -66 24 -24 0 0Z" c={c} l={l} /></g> : null; })}{fleur > 0 && <g transform={`translate(${b} ${-H - 20}) scale(${fleur})`}>{[0, 1, 2, 3, 4, 5].map((i) => <path key={i} d="M0 0C-26 -24 -22 -64 0 -76C22 -64 26 -24 0 0Z" transform={`rotate(${i * 60})`} fill={i % 2 ? '#E4637C' : '#F08A9C'} />)}<circle r={16} fill="#FFE3A0" /></g>}</g>; };
/** Deux pièces de puzzle. e : écart ; faux : elles n'ont pas la même découpe. */
export const Puzzle: React.FC<B & { cote: 'g' | 'd'; faux?: boolean; t?: number }> = ({ cote, faux, t = 200, l = LUM, c }) => { const h = t / 2, b = t * 0.17, g = cote === 'g'; const d = g ? `M${-h} ${-h}L${h} ${-h}L${h} ${-b}C${h + b * 2.2} ${-b * 2} ${h + b * 2.2} ${b * 2} ${h} ${b}L${h} ${h}L${-h} ${h}Z` : `M${-h} ${-h}L${h} ${-h}L${h} ${h}L${-h} ${h}L${-h} ${faux ? h * 0.7 : b}${faux ? `L${-h + b} ${h * 0.3}L${-h} ${-h * 0.2}` : `C${-h + b * 2.2} ${b * 2} ${-h + b * 2.2} ${-b * 2} ${-h} ${-b}`}Z`; return <Forme d={d} c={c ?? (g ? '#26365C' : '#7A2F48')} l={l} />; };
/** Dominos : p = avancée de la chute. (0,0) = pied du premier. */
export const Dominos: React.FC<B & { n?: number; p: number; e?: number; h?: number }> = ({ n = 8, p, e = 110, h = 210, l = LUM, c = '#4A4470' }) => <g>{Array.from({ length: n }, (_, i) => { const a = 62 * ease.in(borne(p * (n + 1) - i)); return <g key={i} transform={`translate(${i * e} 0) rotate(${a})`}><Forme d={rect(-17, -h, 34, h, 8)} c={melange(c, '#9A2F48', i / n)} l={l} /></g>; })}</g>;
/** Constellation : des points reliés. p : tracé. */
export const Constellation: React.FC<{ pts: P[]; p?: number; f?: number; c?: string; ferme?: boolean }> = ({ pts, p = 1, f = 0, c = '#FFE3BF', ferme }) => <g><path d={'M' + pts.map((q) => q.join(' ')).join('L') + (ferme ? 'Z' : '')} fill="none" stroke={c} strokeWidth={3.5} opacity={0.6} pathLength={1} strokeDasharray={`${p} 2`} />{pts.map(([x, y], i) => { const o = borne(p * pts.length * 1.1 - i); return <g key={i} opacity={o}><circle cx={x} cy={y} r={22} fill={c} opacity={0.16 + 0.08 * Math.sin(f * 0.1 + i)} /><circle cx={x} cy={y} r={7} fill="#FFFFFF" /></g>; })}</g>;
export const CIEL_COEUR: P[] = [[0, 150], [-90, 70], [-160, -20], [-150, -110], [-80, -150], [0, -90], [80, -150], [150, -110], [160, -20], [90, 70]];
/** Feuille d'éphéméride : un jour écrit, qui se déchire et s'envole. e : envol. */
export const Ephemeride: React.FC<B & { t: string; h?: string; e?: number }> = ({ t, h = '', e = 0, l = LUM }) => <g transform={`translate(${e * 340} ${-e * 260 + e * e * 420}) rotate(${e * 50})`} opacity={1 - borne((e - 0.7) * 3.3)}><Forme d={rect(-130, -150, 260, 300, 10)} c="#C9BBA8" l={l} /><rect x={-130} y={-150} width={260} height={66} fill="#9A2F48" /><text y={-104} textAnchor="middle" fontFamily="Texte" fontWeight={700} fontSize={36} fill="#FFF6EA">{h}</text><text y={76} textAnchor="middle" fontFamily="Fraunces" fontWeight={600} fontSize={t.length > 3 ? 70 : 150} fill="#3A2228">{t}</text></g>;
export const Boussole: React.FC<B & { a: number }> = ({ a, l = LUM }) => <g><Forme d={rond(0, 0, 150)} c="#6B4A36" l={l} /><circle r={126} fill="#141B36" />{['N', 'E', 'S', 'W'].map((t, i) => <text key={t} x={Math.sin((i * Math.PI) / 2) * 96} y={-Math.cos((i * Math.PI) / 2) * 96 + 13} textAnchor="middle" fontFamily="Texte" fontWeight={700} fontSize={36} fill="#FFE3BF">{t}</text>)}<g transform={`rotate(${a})`}><path d="M0 -84L18 0L-18 0Z" fill="#E4637C" /><path d="M0 84L18 0L-18 0Z" fill="#8E97B8" /></g><circle r={10} fill={C.a} /></g>;
/** Ancre. */
export const Ancre: React.FC<B> = ({ l = LUNE, c = '#4A5A8A' }) => <Forme l={l} c={c} d={'M-12 -130L12 -130L12 110C60 104 96 70 104 20L74 34L112 -40L150 34L122 22C114 96 60 146 0 152C-60 146 -114 96 -122 22L-150 34L-112 -40L-74 34L-104 20C-96 70 -60 104 -12 110Z' + rect(-56, -96, 112, 20, 8) + rond(0, -156, 30)} />;
/** Funambule : fil et bout de corde ; le personnage est posé dessus. */
export const Corde: React.FC<{ w?: number; f?: number; creux?: number }> = ({ w = 1400, f = 0, creux = 30 }) => <path d={`M${-w / 2} ${-creux}Q0 ${creux + 3 * Math.sin(f * 0.2)} ${w / 2} ${-creux}`} stroke="#C9A878" strokeWidth={9} fill="none" />;
/** Cerf-volant. */
export const CerfVolant: React.FC<B & { f?: number }> = ({ f = 0, l = LUM }) => <g transform={`rotate(${-18 + 6 * Math.sin(f * 0.05)})`}><Forme d={poly([[0, -120], [84, -10], [0, 150], [-84, -10]])} c="#B23F56" l={l} /><path d="M0 -120L0 150M-84 -10L84 -10" stroke="#FFE3BF" strokeWidth={4} opacity={0.6} /><path d={`M0 150C${30 * Math.sin(f * 0.1)} 200 ${-40 * Math.sin(f * 0.1)} 260 ${20 * Math.sin(f * 0.08)} 330`} stroke="#FFB36B" strokeWidth={7} fill="none" strokeLinecap="round" /></g>;
/** Trace qui s'écrit : pour souligner, dessiner une ligne d'horizon, un cardiogramme. */
export const Trace: React.FC<{ d: string; p: number; c?: string; e?: number; o?: number }> = ({ d, p, c = C.a, e = 6, o = 1 }) => <g opacity={o}><path d={d} fill="none" stroke={c} strokeWidth={e * 3} opacity={0.16} pathLength={1} strokeDasharray={`${p} 2`} strokeLinecap="round" strokeLinejoin="round" /><path d={d} fill="none" stroke={c} strokeWidth={e} pathLength={1} strokeDasharray={`${p} 2`} strokeLinecap="round" strokeLinejoin="round" /></g>;
export const battement = (f: number, t0 = 0, per = 30) => { const u = ((((f - t0) % per) + per) % per) / per; return Math.exp(-(((u - 0.08) / 0.05) ** 2)) + 0.6 * Math.exp(-(((u - 0.26) / 0.06) ** 2)); };
export const lisseP = lisse;
export const progP = prog;
