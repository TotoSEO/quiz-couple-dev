// Lumière, ciel, météo et particules. Tout se calcule depuis le numéro d'image.
import React from 'react';
import { AbsoluteFill } from 'remotion';
import { projette, type Cam } from '../lib/camera';
import { Bloc, Plan, Scene, Svg, useFormat } from '../lib/moteur';
import { borne, ease, flotte, hasard, mix, prog } from '../lib/motion';
import { C, melange, voile } from '../lib/theme';

/** Halo de lumière dans le décor. r : rayon ; o : force ; e : aplatissement. */
export const Lueur: React.FC<{ x?: number; y?: number; z?: number; r: number; c?: string; o?: number; e?: number; rx?: number }> = ({ x = 0, y = 0, z = 0, r, c = C.a, o = 0.6, e = 1, rx = 0 }) =>
  o <= 0.005 ? null : (
    <Plan x={x} y={y} z={z} rx={rx}>
      <Bloc w={r * 2} h={r * 2 * e} style={{ background: `radial-gradient(closest-side, ${voile(c, o)}, ${voile(c, o * 0.42)} 32%, ${voile(c, o * 0.12)} 62%, ${voile(c, 0)})` }} />
    </Plan>
  );
/** Flaque de lumière au sol. */
export const Flaque: React.FC<{ x?: number; z?: number; r: number; c?: string; o?: number }> = ({ x = 0, z = 0, r, c = C.a, o = 0.4 }) => (
  <Plan x={x} y={-1} z={z} rx={90}><Bloc w={r * 2} h={r * 1.3} style={{ background: `radial-gradient(closest-side, ${voile(c, o)}, ${voile(c, o * 0.35)} 45%, ${voile(c, 0)})` }} /></Plan>
);
/** Faisceau : de (0,0) vers le bas, d'une largeur a à une largeur b. */
export const Faisceau: React.FC<{ x?: number; y?: number; z?: number; h: number; a: number; b: number; rz?: number; c?: string; o?: number }> = ({ x = 0, y = 0, z = 0, h, a, b, rz = 0, c = C.aClair, o = 0.3 }) => (
  <Plan x={x} y={y} z={z} rz={rz}>
    <svg width={b} height={h} style={{ position: 'absolute', left: -b / 2, top: 0, overflow: 'visible' }}>
      <defs><linearGradient id={`fx${Math.round(h)}${c.slice(1)}${Math.round(o * 100)}`} x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor={c} stopOpacity={o} /><stop offset="1" stopColor={c} stopOpacity={0} /></linearGradient></defs>
      <polygon points={`${b / 2 - a / 2},0 ${b / 2 + a / 2},0 ${b},${h} 0,${h}`} fill={`url(#fx${Math.round(h)}${c.slice(1)}${Math.round(o * 100)})`} />
    </svg>
  </Plan>
);

/** Fond de nuit : le dégradé suit l'horizon de la caméra. haut → bas du ciel, puis sol. */
export const Fond: React.FC<{ cam: Cam; haut: string; bas: string; sol: string; horizon?: number }> = ({ cam, haut, bas, sol, horizon = 0 }) => {
  const F = useFormat();
  // l'horizon réel de la caméra, tenu dans l'image pour garder un sol sous les personnages
  const p = projette(cam, F, cam.x, 0, cam.z - 1400), hy = borne(p.sy + horizon, F.H * 0.45, F.H * 0.86);
  return (
    <AbsoluteFill style={{ background: `linear-gradient(to bottom, ${haut} 0px, ${melange(haut, bas, 0.45)} ${hy * 0.55}px, ${bas} ${hy}px, ${melange(bas, sol, 0.75)} ${hy + 40}px, ${sol} ${hy + 420}px, ${melange(sol, '#000000', 0.55)} 100%)` }} />
  );
};

/** Étoiles fixées loin derrière ; quelques-unes scintillent. */
export const Etoiles: React.FC<{ cam: Cam; f: number; n?: number; o?: number; bas?: number; graine?: number }> = ({ cam, f, n = 90, o = 0.9, bas = 1000, graine = 0 }) => {
  const F = useFormat();
  if (o <= 0.01) return null;
  return (
    <svg width={F.L} height={F.H} style={{ position: 'absolute', inset: 0, opacity: o }}>
      {Array.from({ length: n }, (_, i) => {
        const g = i + graine * 97, W = F.L + 240;
        const x = ((((hasard(g) * W - cam.x * 0.06 - cam.ry * 5) % W) + W) % W) - 120, y = hasard(g + 500) * bas - cam.y * 0.04 - 20;
        const r = 0.8 + hasard(g + 900) ** 4 * 3.2, sc = 0.55 + 0.45 * Math.sin(f * (0.03 + hasard(g + 40) * 0.09) + g);
        return <circle key={i} cx={x} cy={y} r={r} fill={i % 7 ? '#DCE5FF' : '#FFE3BF'} opacity={(0.35 + 0.65 * sc) * borne((bas - y) / 260)} />;
      })}
    </svg>
  );
};
/** Lune : p = phase (0 nouvelle, 1 pleine). */
export const Lune: React.FC<{ x: number; y: number; z?: number; r?: number; c?: string; p?: number; o?: number }> = ({ x, y, z = -1600, r = 120, c = '#F3EBD8', p = 1, o = 1 }) => (
  <>
    <Lueur x={x} y={y} z={z - 10} r={r * 5} c="#8FA9E6" o={0.42 * o * (0.35 + 0.65 * p)} />
    <Plan x={x} y={y} z={z} o={o} b={r * 2}>
      <Svg w={r * 2} h={r * 2}>
        <defs><radialGradient id={`lu${Math.round(r)}`} cx="0.42" cy="0.4"><stop offset="0" stopColor="#FFFDF6" /><stop offset="0.7" stopColor={c} /><stop offset="1" stopColor={melange(c, '#7F8DBB', 0.45)} /></radialGradient></defs>
        <circle r={r} fill="#1B2340" opacity={0.7} />
        <path d={p >= 0.99 ? `M0 ${-r}A${r} ${r} 0 1 1 0 ${r}A${r} ${r} 0 1 1 0 ${-r}Z` : `M0 ${-r}A${r} ${r} 0 0 1 0 ${r}A${Math.abs(1 - 2 * p) * r} ${r} 0 0 ${p > 0.5 ? 1 : 0} 0 ${-r}Z`} fill={`url(#lu${Math.round(r)})`} />
        {p > 0.6 && [[-0.3, -0.2, 0.17], [0.25, 0.1, 0.12], [-0.05, 0.42, 0.1], [0.38, -0.35, 0.08], [-0.45, 0.25, 0.07]].map(([a, b, q], i) => <circle key={i} cx={a * r} cy={b * r} r={q * r} fill="#9AA4C8" opacity={0.22} />)}
      </Svg>
    </Plan>
  </>
);
/** Nuages : amas de disques sombres éclairés par-dessous ou par-dessus. */
export const Nuage: React.FC<{ x: number; y: number; z?: number; s?: number; c?: string; o?: number; g?: number }> = ({ x, y, z = -900, s = 1, c = '#1E2747', o = 0.9, g = 1 }) => (
  <Plan x={x} y={y} z={z} s={s} o={o} b={700}>
    <Svg w={10} h={10}>
      <defs><linearGradient id={`nu${c.slice(1)}`} x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor={melange(c, '#A9BEEC', 0.38)} /><stop offset="0.6" stopColor={c} /><stop offset="1" stopColor={c} stopOpacity={0.1} /></linearGradient></defs>
      <path fill={`url(#nu${c.slice(1)})`} d={Array.from({ length: 9 }, (_, i) => { const cx = (i - 4) * 92 + 40 * (hasard(i + g * 11) - 0.5), r = 70 + 74 * Math.sin(((i + 0.8) / 9.6) * Math.PI) * (0.6 + 0.6 * hasard(i + g * 5)), cy = 60 - r * 0.6; return `M${cx - r} ${cy}A${r} ${r} 0 0 1 ${cx + r} ${cy}A${r} ${r * 0.72} 0 0 1 ${cx - r} ${cy}Z`; }).join('')} />
    </Svg>
  </Plan>
);

type Parts = { cam: Cam; f: number; n?: number; o?: number; c?: string; g?: number; x?: number; l?: number };
const enveloppeZ = (i: number) => mix(-900, 420, hasard(i + 71));
/** Poussières en suspension dans la lumière : la matière de l'air. */
export const Poussieres: React.FC<Parts> = ({ cam, f, n = 34, o = 0.7, c = '#FFDDB0', g = 0, x = 0, l = 2200 }) => (
  <Scene cam={cam}>
    {Array.from({ length: n }, (_, i) => {
      const k = i + g * 131, z = enveloppeZ(k), r = 2 + hasard(k + 3) * 5;
      const px = x + (hasard(k) - 0.5) * l + 60 * flotte(k, f), py = -80 - ((hasard(k + 9) * 1500 + f * (0.25 + hasard(k + 5) * 0.5)) % 1500);
      return <Plan key={i} x={px} y={py} z={z}><Bloc w={r * 2} h={r * 2} style={{ borderRadius: '50%', background: c, opacity: o * (0.25 + 0.75 * Math.abs(Math.sin(f * 0.02 + k))) * (z > 200 ? 0.5 : 1), boxShadow: `0 0 ${r * 3}px ${c}` }} /></Plan>;
    })}
  </Scene>
);
/** Neige : gros flocons devant, petits derrière. vent en px par image. */
export const Neige: React.FC<Parts & { vent?: number; v?: number }> = ({ cam, f, n = 90, o = 0.9, g = 0, x = 0, l = 2600, vent = 0.6, v = 1 }) => (
  <Scene cam={cam}>
    {Array.from({ length: n }, (_, i) => {
      const k = i + g * 131, z = enveloppeZ(k), r = 3 + hasard(k + 3) * 6, H = 2100;
      const y = ((hasard(k + 9) * H + f * v * (3.2 + hasard(k + 5) * 3)) % H) - H + 60, px = ((((hasard(k) * l + f * vent * (1 + hasard(k + 6)) + 46 * Math.sin(f * 0.03 + k)) % l) + l) % l) - l / 2 + x;
      return <Plan key={i} x={px} y={y} z={z}><Bloc w={r * 2} h={r * 2} style={{ borderRadius: '50%', background: '#EAF0FF', opacity: o * (0.4 + 0.6 * hasard(k + 8)) }} /></Plan>;
    })}
  </Scene>
);
/** Pluie : traits inclinés. */
export const Pluie: React.FC<Parts & { pente?: number }> = ({ cam, f, n = 80, o = 0.5, g = 0, x = 0, l = 2600, pente = 8 }) => (
  <Scene cam={cam}>
    {Array.from({ length: n }, (_, i) => {
      const k = i + g * 131, z = enveloppeZ(k), H = 2100, L = 60 + hasard(k + 3) * 90;
      const y = ((hasard(k + 9) * H + f * (46 + hasard(k + 5) * 18)) % H) - H;
      return <Plan key={i} x={(hasard(k) - 0.5) * l + x - (y + H) * Math.tan((pente * Math.PI) / 180) * 0.5} y={y} z={z} rz={pente}><Bloc w={2.6} h={L} style={{ background: 'linear-gradient(to bottom, rgba(170,195,255,0), rgba(190,210,255,0.9))', opacity: o * (0.35 + 0.65 * hasard(k + 8)) }} /></Plan>;
    })}
  </Scene>
);
/** Lucioles ou braises. monte > 0 : elles s'élèvent. */
export const Lucioles: React.FC<Parts & { monte?: number; bas?: number; haut?: number }> = ({ cam, f, n = 26, o = 1, c = '#FFD27A', g = 0, x = 0, l = 1700, monte = 0, bas = -40, haut = -900 }) => (
  <Scene cam={cam}>
    {Array.from({ length: n }, (_, i) => {
      const k = i + g * 131, z = mix(-500, 260, hasard(k + 71)), H = bas - haut, r = 3 + hasard(k + 3) * 4;
      const y = bas - ((hasard(k + 9) * H + f * monte * (0.6 + hasard(k + 5))) % H) + 40 * flotte(k + 5, f), px = x + (hasard(k) - 0.5) * l + 110 * flotte(k, f * 0.8);
      const s = Math.max(0, Math.sin(f * (0.05 + hasard(k + 2) * 0.06) + k * 2)) ** 2, v = monte ? borne((y - haut) / (H * 0.5)) : s;
      return <Plan key={i} x={px} y={y} z={z}><Bloc w={r * 14} h={r * 14} style={{ background: `radial-gradient(closest-side, ${voile('#FFFFFF', 0.95 * v * o)} 0, ${voile(c, 0.9 * v * o)} 14%, ${voile(c, 0.28 * v * o)} 40%, ${voile(c, 0)})` }} /></Plan>;
    })}
  </Scene>
);
/** Feuilles ou pétales qui tombent en tournant. */
export const Chute: React.FC<Parts & { cs?: string[]; taille?: number; v?: number; vent?: number }> = ({ cam, f, n = 26, o = 1, g = 0, x = 0, l = 2200, cs = ['#C8713A', '#E0975A', '#8E4A38'], taille = 1, v = 1, vent = 1.2 }) => (
  <Scene cam={cam}>
    {Array.from({ length: n }, (_, i) => {
      const k = i + g * 131, z = enveloppeZ(k), H = 1900, y = ((hasard(k + 9) * H + f * v * (2.4 + hasard(k + 5) * 2.2)) % H) - H + 20;
      const px = ((((hasard(k) * l + f * vent + 90 * Math.sin(f * 0.035 + k)) % l) + l) % l) - l / 2 + x;
      return <Plan key={i} x={px} y={y} z={z} rz={f * (1 + hasard(k)) + k * 40} ry={f * 2.2 + k * 70} s={taille * (0.7 + 0.7 * hasard(k + 4))}><Svg w={40} h={40}><path d="M0 -20C16 -12 16 10 0 20C-16 10 -16 -12 0 -20Z" fill={cs[i % cs.length]} opacity={o} /></Svg></Plan>;
    })}
  </Scene>
);

/** Voile noir sur les bords : le regard reste au centre. */
export const Bords: React.FC<{ k?: number }> = ({ k = 1 }) => (
  <AbsoluteFill style={{ background: `radial-gradient(ellipse 88% 62% at 50% 54%, rgba(4,5,12,0) 42%, rgba(4,5,12,${0.72 * k}) 100%), linear-gradient(to bottom, rgba(4,5,12,${0.5 * k}) 0, rgba(4,5,12,0) 30%, rgba(4,5,12,0) 72%, rgba(4,5,12,${0.6 * k}) 100%)` }} />
);
/** Intensité d'une flamme ou d'une vieille ampoule. */
export const vacille = (f: number, g = 0, k = 0.08) => 1 + k * (0.6 * Math.sin(f * 0.61 + g) + 0.4 * Math.sin(f * 1.37 + g * 3));
/** Allumage : deux hésitations puis plein. */
export const allume = (f: number, t: number) => (f < t ? 0 : f < t + 3 ? 0.7 : f < t + 5 ? 0.15 : prog(f, t + 5, 8, ease.out));
export const eteint = (f: number, t: number, d = 5) => 1 - prog(f, t, d, ease.in);
