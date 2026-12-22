// L'architecture des intérieurs : murs, papiers peints, maisons ouvertes, canapé vu de dos, vapeur, foules, cartes.
import React from 'react';
import { Bloc, Plan, Svg } from '../lib/moteur';
import { borne, hasard, mix } from '../lib/motion';
import { C, voile } from '../lib/theme';
import { Photo } from './interieur';
import { Perso, POSES, souffle, type Pose, type Style } from './perso';
import { Forme, LUM, LUNE, mele, poly, rect, rond, type Lum } from './trait';

type B = { l?: Lum; c?: string };
export type Papier = 'uni' | 'rayures' | 'losanges' | 'lambris' | 'carrelage' | 'briques' | 'pois' | 'feuilles' | 'panneaux';
const MOTIF: Record<Papier, [number, number, string]> = {
  uni: [40, 40, ''],
  rayures: [96, 40, 'M24 0H48V40H24Z'],
  losanges: [120, 160, 'M60 20L88 80L60 140L32 80Z'],
  lambris: [110, 40, 'M106 0H110V40H106Z'],
  carrelage: [110, 110, 'M0 0H110V6H0Z M0 0H6V110H0Z'],
  briques: [150, 100, 'M0 0H150V6H0Z M0 50H150V56H0Z M0 0H6V50H0Z M75 50H81V100H75Z'],
  pois: [90, 90, 'M45 36a9 9 0 1 0 .1 0Z'],
  feuilles: [130, 150, 'M65 20C95 50 95 90 65 120C35 90 35 50 65 20Z M10 100C24 116 24 136 10 150C-4 136 -4 116 10 100Z M120 100C134 116 134 136 120 150C106 136 106 116 120 100Z'],
  panneaux: [340, 1400, 'M30 760H310V1330H30Z M44 774H296V1316H44Z M30 80H310V700H30Z M44 94H296V686H44Z'],
};
/** Mur du fond d'une pièce, éclairé depuis (lx, ly) ; il s'éteint sur les côtés. À poser au fond du lieu (z ≈ −480). */
export const Piece: React.FC<{ id: string; x?: number; z?: number; w?: number; h?: number; c?: string; papier?: Papier; lx?: number; ly?: number; r?: number; lum?: string; k?: number; soubassement?: string; motif?: number }> = ({ id, x = 0, z = -480, w = 1760, h = 1500, c = '#2B1D30', papier = 'uni', lx = 0, ly = -700, r = 900, lum = '#C98A5A', k = 0.5, soubassement, motif = 0.16 }) => {
  const [mw, mh, d] = MOTIF[papier];
  return (
    <Plan x={x} y={-h / 2} z={z}>
      <Svg w={w} h={h}>
        <defs>
          <pattern id={`${id}m`} width={mw} height={mh} patternUnits="userSpaceOnUse" x={-w / 2} y={h / 2 - mh}><path d={d} fillRule="evenodd" fill={mele(c, '#FFE0C0', 0.5)} /></pattern>
          <radialGradient id={`${id}l`} gradientUnits="userSpaceOnUse" cx={lx} cy={ly + h / 2} r={r}><stop offset="0" stopColor={lum} stopOpacity={0.75 * k} /><stop offset="0.45" stopColor={lum} stopOpacity={0.3 * k} /><stop offset="1" stopColor={lum} stopOpacity={0} /></radialGradient>
          <linearGradient id={`${id}f`} x1="0" x2="1" y1="0" y2="0"><stop offset="0" stopColor="#000" /><stop offset="0.2" stopColor="#fff" /><stop offset="0.8" stopColor="#fff" /><stop offset="1" stopColor="#000" /></linearGradient>
          <linearGradient id={`${id}h`} x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#04050C" stopOpacity={0.92} /><stop offset="0.5" stopColor="#04050C" stopOpacity={0.25} /><stop offset="1" stopColor="#04050C" stopOpacity={0.1} /></linearGradient>
          <mask id={`${id}k`}><rect x={-w / 2} y={-h / 2} width={w} height={h} fill={`url(#${id}f)`} /></mask>
        </defs>
        <g mask={`url(#${id}k)`}>
          <rect x={-w / 2} y={-h / 2} width={w} height={h} fill={mele(c, '#05060F', 0.42)} />
          {d && <rect x={-w / 2} y={-h / 2} width={w} height={h} fill={`url(#${id}m)`} opacity={motif} />}
          {soubassement && <><rect x={-w / 2} y={h / 2 - 330} width={w} height={330} fill={mele(soubassement, '#05060F', 0.45)} /><rect x={-w / 2} y={h / 2 - 344} width={w} height={14} fill={mele(soubassement, '#FFD0A0', 0.25)} /></>}
          <rect x={-w / 2} y={-h / 2} width={w} height={h} fill={`url(#${id}h)`} />
          <rect x={-w / 2} y={-h / 2} width={w} height={h} fill={`url(#${id}l)`} />
          <rect x={-w / 2} y={h / 2 - 26} width={w} height={26} fill={mele(c, '#05060F', 0.2)} /><rect x={-w / 2} y={h / 2 - 28} width={w} height={3} fill={lum} opacity={0.35 * k} />
        </g>
      </Svg>
    </Plan>
  );
};

/** Canapé vu de dos : les enfants (deux personnages de dos, assis) dépassent du dossier. */
export const CanapeDos: React.FC<B & { w?: number; children?: React.ReactNode }> = ({ w = 820, l = LUM, c = '#2C3560', children }) => (
  <g>
    {children}
    <Forme d={rect(-w / 2 + 30, -330, w - 60, 300, 54)} c={c} l={l} />
    <Forme d={rect(-w / 2 - 16, -250, 96, 226, 40)} c={mele(c, '#05060F', 0.18)} l={l} /><Forme d={rect(w / 2 - 80, -250, 96, 226, 40)} c={mele(c, '#05060F', 0.18)} l={l} />
    <path d={`M0 -318V-40`} stroke={mele(c, '#05060F', 0.45)} strokeWidth={5} />
    {[-1, 1].map((s) => <Forme key={s} d={rect(s * (w / 2 - 70) - 10, -30, 20, 30, 4)} c="#3A2A33" l={l} />)}
  </g>
);

/** Vapeur ou fumée qui monte. */
export const Vapeur: React.FC<{ f: number; n?: number; h?: number; c?: string; o?: number; l?: number }> = ({ f, n = 3, h = 180, c = '#E9E2F2', o = 0.35, l = 26 }) => (
  <g>{Array.from({ length: n }, (_, i) => {
    const x = (i - (n - 1) / 2) * l, p = (f * 0.012 + i * 0.37) % 1;
    const d = Array.from({ length: 9 }, (_, k) => { const u = k / 8; return `${k ? 'L' : 'M'}${(x + Math.sin(u * 5 + f * 0.05 + i * 2) * (6 + 20 * u)).toFixed(1)} ${(-u * h).toFixed(1)}`; }).join('');
    return <path key={i} d={d} fill="none" stroke={c} strokeWidth={11} strokeLinecap="round" strokeLinejoin="round" opacity={o * (0.6 + 0.4 * Math.sin(p * 6.28))} style={{ filter: 'blur(7px)' }} />;
  })}</g>
);

/** Une boîte de maison ouverte, comme une maison de poupée : mur, sol, bord éclairé. Origine : bas, au centre. */
export const Boite: React.FC<{ id: string; w: number; h: number; c?: string; lum?: string; k?: number; lx?: number; ly?: number; bord?: string; toit?: boolean; papier?: Papier; children?: React.ReactNode }> = ({ id, w, h, c = '#33233A', lum = C.a, k = 1, lx = 0, ly, bord = '#4A3B52', toit, papier = 'uni', children }) => {
  const [mw, mh, d] = MOTIF[papier];
  return (
    <g>
      <defs>
        <radialGradient id={`${id}b`} gradientUnits="userSpaceOnUse" cx={lx} cy={ly ?? -h * 0.62} r={Math.max(w, h) * 0.75}><stop offset="0" stopColor={lum} stopOpacity={0.6 * k} /><stop offset="0.5" stopColor={lum} stopOpacity={0.2 * k} /><stop offset="1" stopColor={lum} stopOpacity={0} /></radialGradient>
        <pattern id={`${id}p`} width={mw * 0.6} height={mh * 0.6} patternUnits="userSpaceOnUse"><path d={d} transform="scale(0.6)" fillRule="evenodd" fill={mele(c, '#FFE0C0', 0.5)} /></pattern>
        <clipPath id={`${id}c`}><rect x={-w / 2} y={-h} width={w} height={h} /></clipPath>
      </defs>
      {toit && <Forme d={poly([[-w / 2 - 60, -h - 4], [0, -h - 230], [w / 2 + 60, -h - 4]])} c="#2A2440" l={LUNE} />}
      <rect x={-w / 2} y={-h} width={w} height={h} fill={mele(c, '#05060F', 0.45)} />
      {d && <rect x={-w / 2} y={-h} width={w} height={h} fill={`url(#${id}p)`} opacity={0.14} />}
      <rect x={-w / 2} y={-h} width={w} height={h} fill={`url(#${id}b)`} />
      <rect x={-w / 2} y={-34} width={w} height={34} fill={mele(c, '#1A0E10', 0.4)} />
      <g clipPath={`url(#${id}c)`}>{children}</g>
      <path d={`M${-w / 2} ${-h}H${w / 2}V0H${-w / 2}Z`} fill="none" stroke={bord} strokeWidth={22} /><path d={`M${-w / 2 - 11} ${-h - 11}H${w / 2 + 11}`} stroke={LUNE.c} strokeWidth={3} opacity={0.5} />
    </g>
  );
};

/** Passants : une foule de silhouettes qui marchent, sauf celle qu'on regarde. */
export const Foule: React.FC<{ f: number; n?: number; w?: number; v?: number; graine?: number; l?: Lum; ombre?: number; sens?: 1 | -1 | 0; s?: number; marche: (f: number, v?: number, k?: number) => Pose }> = ({ f, n = 8, w = 2400, v = 2.4, graine = 0, l = LUNE, ombre = 0.55, sens = 0, s = 1, marche }) => (
  <g>{Array.from({ length: n }, (_, i) => {
    const g = i + graine * 31, d = sens || (hasard(g) > 0.5 ? 1 : -1), sp = v * (0.75 + hasard(g + 3) * 0.6);
    const x = ((((hasard(g + 9) * w + d * f * sp) % w) + w) % w) - w / 2, sexe = hasard(g + 5) > 0.5 ? 'f' : 'h';
    return <Perso key={i} x={x} s={s * (0.92 + hasard(g + 7) * 0.14)} sexe={sexe} cheveux={sexe === 'f' ? (['long', 'chignon', 'carre', 'queue'] as const)[Math.floor(hasard(g + 11) * 4)] : 'court'} manteau={hasard(g + 13) > 0.45} miroir={d < 0} l={l} ombre={ombre} pose={marche(f + hasard(g + 17) * 60, 0.75 + sp * 0.06)} haut={['#3A2A4A', '#24365A', '#4A2C3E', '#2C4148'][Math.floor(hasard(g + 19) * 4)]} />;
  })}</g>
);

/** Deux silhouettes de dos, l'une contre l'autre. rapproche : 0 côte à côte, 1 tête contre tête. */
export const DeuxDos: React.FC<{ f: number; rapproche?: number; assis?: boolean; age?: boolean; l?: Lum; ecart?: number; s?: number; styles?: [Style, Style]; h?: number }> = ({ f, rapproche = 0, assis, age, l = LUM, ecart = 62, s = 1, styles = [{}, {}], h = 200 }) => {
  const e = mix(ecart + 34, ecart, rapproche), terre = assis && h < 150; // assis par terre, vus de dos : les jambes sont devant, on ne voit que l'assise
  return (
    <g transform={`scale(${s})`}>
      {terre && [-1, 1].map((k) => <Forme key={k} d={rond(k * e, -h + 12, 74, 46) + rond(k * e + k * 34, -h + 24, 66, 34)} c={k < 0 ? '#2B1A2C' : '#161C31'} l={l} />)}
      <Perso sexe="f" vue="dos" cheveux={age ? 'chignon' : 'long'} age={age} temps={f} l={l} x={-e} sansJambes={terre} pose={souffle({ ...POSES.dosDroit, ...(assis ? { h, jd: [70, 80] as [number, number], jg: [70, 80] as [number, number] } : {}), torse: 4 * rapproche, tete: 14 * rapproche, bd: [10 + 14 * rapproche, 6], bg: [8, 8] }, f, 1)} {...styles[0]} />
      <Perso sexe="h" vue="dos" age={age} l={l} x={e} sansJambes={terre} pose={souffle({ ...POSES.dosDroit, ...(assis ? { h: h + 6, jd: [70, 80] as [number, number], jg: [70, 80] as [number, number] } : {}), torse: -4 * rapproche, tete: -9 * rapproche, bg: [12 + 14 * rapproche, 8], bd: [8, 6] }, f, 2)} {...styles[1]} />
    </g>
  );
};

/** Photo encadrée du couple. i change le ciel, la tenue et l'écart ; age : quarante ans plus tard. */
export const PhotoCouple: React.FC<{ i: number; id: string; age?: boolean; w?: number; h?: number; seul?: 'f' | 'h'; k?: number }> = ({ i, id, age, w = 220, h = 270, seul, k = 1 }) => (
  <Photo id={`${id}${i}`} w={w} h={h} fond={([['#37406B', '#8A5B50'], ['#5A3B50', '#C98A5A'], ['#26444A', '#8AA08A'], ['#4A3550', '#D89A64'], ['#2A3868', '#7F8FC8']] as [string, string][])[i % 5]}>
    <path d={i % 2 ? `M${-w} 60C${-w / 3} ${10 + i * 5} ${w / 4} 100 ${w} 30V${h}H${-w}Z` : `M${-w} 90L${-w / 4} ${20 + i * 6}L20 80L${w / 3} 30L${w} 110V${h}H${-w}Z`} fill="#1B1C38" opacity={0.6} />
    {seul !== 'h' && <g transform={`translate(${-26 - (1 - k) * 26} 158) scale(0.34)`}><Perso sexe="f" cheveux={age ? 'chignon' : i % 3 === 1 ? 'carre' : 'long'} robe={i % 4 === 0} age={age} vue="dos" pose={{ ...POSES.dosDroit, tete: 10 * k, bd: [18, 4] }} /></g>}
    {seul !== 'f' && <g transform={`translate(${28 + (1 - k) * 26} 158) scale(0.34)`}><Perso sexe="h" age={age} vue="dos" pose={{ ...POSES.dosDroit, tete: -7 * k, bg: [20, 6] }} /></g>}
  </Photo>
);

/** Rideau de lumière de la télé : bleu, qui change sans prévenir. */
export const tele = (f: number) => 0.55 + 0.25 * Math.sin(f * 0.7) * Math.sin(f * 0.23) + 0.2 * (hasard(Math.floor(f / 7)) - 0.5);
export const Tele: React.FC<{ f: number; w?: number }> = ({ f, w = 420 }) => <g><Forme d={rect(-w / 2, -w * 0.62, w, w * 0.58, 14)} c="#1B2038" l={LUNE} /><rect x={-w / 2 + 14} y={-w * 0.62 + 14} width={w - 28} height={w * 0.58 - 28} rx={6} fill={mele('#2C4C9A', '#A8C4FF', borne(tele(f)))} /><Forme d={rect(-60, -18, 120, 18, 6)} c="#1B2038" l={LUNE} /></g>;

/** Cercle de lumière posé sur une scène sombre : tout le reste s'éteint. */
export const Projecteur: React.FC<{ x?: number; y?: number; z?: number; r?: number; o?: number; c?: string }> = ({ x = 0, y = 0, z = 0, r = 420, o = 0.5, c = C.aClair }) => <Plan x={x} y={y} z={z}><Bloc w={r * 2} h={r * 2} style={{ background: `radial-gradient(closest-side, ${voile(c, o)}, ${voile(c, o * 0.5)} 60%, ${voile(c, 0)})` }} /></Plan>;
export { rond };
