// Le dehors : ville, nature, mer, routes. Origine de chaque élément : son point au sol (0, 0), vers le haut = négatif.
import React from 'react';
import { borne, hasard, mix } from '../lib/motion';
import { C, melange } from '../lib/theme';
import { lisse } from './perso';
import { Forme, LUM, LUNE, poly, rect, rond, type Lum } from './trait';

type B = { l?: Lum; c?: string };
type P = [number, number];

/** Immeubles d'une rue ; allumees : part de fenêtres éclairées ; seule : indice d'une fenêtre qui reste allumée. */
export const Immeubles: React.FC<B & { w?: number; g?: number; allumees?: number; haut?: number; f?: number; fen?: string }> = ({ w = 2400, g = 0, allumees = 0.3, haut = 900, l = LUNE, c = '#141A33', f = 0, fen = '#FFC98A' }) => {
  const out: React.ReactNode[] = [];
  let x = -w / 2, i = 0;
  while (x < w / 2) {
    const k = i + g * 53, L = 190 + hasard(k) * 170, H = haut * (0.45 + 0.55 * hasard(k + 7)), nx = Math.floor((L - 40) / 52), ny = Math.floor((H - 80) / 74);
    out.push(
      <g key={i} transform={`translate(${Math.round(x)} 0)`}>
        <Forme d={rect(0, -H, L, H, 3) + (hasard(k + 3) > 0.6 ? rect(L * 0.3, -H - 46, 34, 48, 2) : '')} c={melange(c, '#1F2850', hasard(k + 2) * 0.6)} l={l} fin={0.6} />
        {Array.from({ length: nx * ny }, (_, j) => { const h = hasard(k * 31 + j), on = h < allumees; return <rect key={j} x={26 + (j % nx) * 52} y={-H + 44 + Math.floor(j / nx) * 74} width={26} height={38} rx={2} fill={on ? fen : '#0C1022'} opacity={on ? 0.55 + 0.4 * hasard(j + k) + 0.05 * Math.sin(f * 0.1 + j) : 0.75} />; })}
      </g>,
    );
    x += L + 6; i++;
  }
  return <g>{out}</g>;
};
export const Lampadaire: React.FC<B & { h?: number; k?: number }> = ({ h = 860, k = 1, l = LUM }) => (
  <g><Forme d={rect(-8, -h, 16, h, 6) + rect(-28, -26, 56, 26, 8)} c="#20253F" l={l} /><path d={`M0 ${-h + 4}C0 ${-h - 60} 40 ${-h - 74} 92 ${-h - 64}`} fill="none" stroke="#262C4A" strokeWidth={14} strokeLinecap="round" /><Forme d={`M64 ${-h - 70}L124 ${-h - 70}L142 ${-h - 34}L46 ${-h - 34}Z`} c="#262C4A" l={l} /><ellipse cx={94} cy={-h - 32} rx={44} ry={11} fill={melange('#2A3050', '#FFF0CF', k)} /></g>
);
/** Banc, vu de face ou de dos (les lattes cachent les jambes de qui est assis de dos). */
export const Banc: React.FC<B & { w?: number }> = ({ w = 640, l = LUM, c = '#4A3438' }) => (
  <g>{[-1, 1].map((s) => <Forme key={s} d={rect(s * (w / 2 - 60) - 9, -330, 18, 330, 6)} c="#20253F" l={l} />)}{[-330, -278, -226].map((y) => <Forme key={y} d={rect(-w / 2, y, w, 34, 8)} c={c} l={l} />)}<Forme d={rect(-w / 2 - 6, -176, w + 12, 26, 8)} c={melange(c, '#000000', 0.2)} l={l} /></g>
);
/** Arbre : nu, ou avec feuillage ; vent en px. p : part du feuillage encore là. */
export const Arbre: React.FC<B & { f?: number; p?: number; feuille?: string; s?: number; g?: number; vent?: number }> = ({ f = 0, p = 1, feuille = '#26444A', s = 1, g = 0, vent = 6, l = LUM, c = '#33262F' }) => {
  const b = vent * Math.sin(f * 0.035 + g);
  const br = (x: number, y: number, a: number, L: number, e: number, n: number, k: number): string => {
    const r = Math.PI / 180, X = x + Math.sin(a * r) * L + (b * (4 - n)) / 4, Y = y - Math.cos(a * r) * L, nx = Math.cos(a * r) * e, ny = Math.sin(a * r) * e;
    const d = `M${(x - nx).toFixed(0)} ${(y - ny).toFixed(0)}L${(X - nx * 0.62).toFixed(0)} ${(Y - ny * 0.62).toFixed(0)}L${(X + nx * 0.62).toFixed(0)} ${(Y + ny * 0.62).toFixed(0)}L${(x + nx).toFixed(0)} ${(y + ny).toFixed(0)}Z`;
    if (n === 0) return d;
    return d + br(X, Y, a - 20 - hasard(k) * 22, L * (0.68 + 0.14 * hasard(k + 1)), e * 0.62, n - 1, k * 2 + 1) + br(X, Y, a + 18 + hasard(k + 2) * 24, L * (0.66 + 0.16 * hasard(k + 3)), e * 0.6, n - 1, k * 2 + 2);
  };
  return (
    <g transform={`scale(${s})`}>
      <Forme d={br(0, 0, 0, 260, 26, 4, 3 + g * 10)} c={c} l={l} />
      {Array.from({ length: 26 }, (_, i) => { const k = i + g * 40, a = hasard(k) * Math.PI * 2, d = 60 + 210 * Math.sqrt(hasard(k + 7)), R = 60 + hasard(k + 3) * 56; if (hasard(k + 90) > p) return null; return <Forme key={i} fin={0.45} d={rond(Math.cos(a) * d * 1.1 + b * 1.4, -560 + Math.sin(a) * d * 0.8, R * (0.6 + 0.4 * p))} c={melange(feuille, i % 2 ? '#0F1830' : '#FFC58A', 0.12)} l={l} />; })}
    </g>
  );
};
/** Rangée de sapins lointains. */
export const Foret: React.FC<B & { w?: number; n?: number; h?: number; g?: number }> = ({ w = 3000, n = 26, h = 420, g = 0, l = LUNE, c = '#101831' }) => (
  <Forme fin={0.5} c={c} l={l} d={Array.from({ length: n }, (_, i) => { const x = -w / 2 + ((i + 0.6 * hasard(i + g)) * w) / n, H = h * (0.55 + 0.6 * hasard(i + g * 9)), L = H * 0.24; return `M${x - L} 0L${x - L * 0.62} ${-H * 0.34}L${x - L * 0.8} ${-H * 0.34}L${x - L * 0.42} ${-H * 0.66}L${x - L * 0.55} ${-H * 0.66}L${x} ${-H}L${x + L * 0.55} ${-H * 0.66}L${x + L * 0.42} ${-H * 0.66}L${x + L * 0.8} ${-H * 0.34}L${x + L * 0.62} ${-H * 0.34}L${x + L} 0Z`; }).join('')} />
);
/** Ligne de collines ou de montagnes. pic : 0 arrondi, 1 pointu. */
export const Relief: React.FC<B & { w?: number; h?: number; n?: number; g?: number; pic?: number; neige?: boolean }> = ({ w = 3600, h = 420, n = 7, g = 0, pic = 0, l = LUNE, c = '#161E3C', neige }) => {
  const pts: P[] = Array.from({ length: n * 2 + 1 }, (_, i) => [-w / 2 + (i * w) / (n * 2), i % 2 ? -h * (0.6 + 0.4 * hasard(i + g)) : -h * (0.12 + 0.25 * hasard(i + g + 30))]);
  const d = pic > 0.5 ? poly([[-w / 2, 40], ...pts, [w / 2, 40]]) : lisse([[-w / 2 - 80, 60], ...pts, [w / 2 + 80, 60]], 0.17);
  return <g><Forme d={d} c={c} l={l} fin={0.6} />{neige && pts.filter((_, i) => i % 2).map(([x, y], i) => <path key={i} d={poly([[x, y], [x + 62, y + 74], [x + 26, y + 62], [x + 4, y + 96], [x - 24, y + 60], [x - 60, y + 78]])} fill="#DDE6FF" opacity={0.75} />)}</g>;
};
/** Une vague de mer : bande ondulée. Superposer trois ou quatre Mer à des z différents. */
export const Mer: React.FC<B & { f: number; w?: number; h?: number; a?: number; g?: number; reflet?: string; v?: number }> = ({ f, w = 3600, h = 700, a = 16, g = 0, c = '#12224A', reflet, v = 1 }) => {
  const y = (x: number) => a * Math.sin(x * 0.006 + f * 0.03 * v + g) + a * 0.5 * Math.sin(x * 0.014 - f * 0.045 * v + g * 2);
  const pts = Array.from({ length: 61 }, (_, i) => { const x = -w / 2 + (i * w) / 60; return `${x} ${y(x).toFixed(1)}`; });
  const id = `me${c.slice(1)}${g}`;
  return (
    <g>
      <defs><linearGradient id={id} x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor={melange(c, '#8FB0F0', 0.3)} /><stop offset="0.16" stopColor={c} /><stop offset="1" stopColor={melange(c, '#05060F', 0.65)} /></linearGradient></defs>
      <path d={`M${pts.join('L')}L${w / 2} ${h}L${-w / 2} ${h}Z`} fill={`url(#${id})`} /><path d={`M${pts.join('L')}`} fill="none" stroke="#BFD2FF" strokeWidth={2.5} opacity={0.35} />
      {reflet && Array.from({ length: 13 }, (_, i) => { const u = (i + 0.5) / 13, L = 40 + 190 * u * (0.6 + 0.5 * hasard(i)); return <rect key={i} x={-L / 2 + 26 * Math.sin(f * 0.06 * v + i * 1.3 + g)} y={14 + u * h * 0.5} width={L} height={4 + 5 * u} rx={4} fill={reflet} opacity={(0.55 - 0.32 * u) * (0.6 + 0.4 * Math.sin(f * 0.12 + i * 2))} />; })}
    </g>
  );
};
export const Phare: React.FC<B & { h?: number; k?: number }> = ({ h = 760, k = 1, l = LUM }) => (
  <g><Forme d={lisse([[-240, 30], [-170, -60], [-60, -96], [80, -92], [190, -50], [260, 30]], 0.16)} c="#1B2340" l={l} /><Forme d={poly([[-74, -80], [-48, -h], [48, -h], [74, -80]])} c="#6B5A62" l={l} />{[0.28, 0.62].map((u) => <path key={u} d={poly([[-74 + 26 * u, -80 - (h - 80) * u], [74 - 26 * u, -80 - (h - 80) * u], [74 - 26 * (u + 0.16), -80 - (h - 80) * (u + 0.16)], [-74 + 26 * (u + 0.16), -80 - (h - 80) * (u + 0.16)]])} fill="#8A3A44" opacity={0.85} />)}<Forme d={rect(-64, -h - 14, 128, 16, 4)} c="#2B3154" l={l} /><rect x={-36} y={-h - 84} width={72} height={72} fill={melange('#1B2340', '#FFF1CC', k)} /><Forme d={`M-52 ${-h - 82}L52 ${-h - 82}L0 ${-h - 144}Z`} c="#8A3A44" l={l} /></g>
);
export const Barque: React.FC<B & { f?: number; voile?: boolean; w?: number }> = ({ f = 0, voile: v, w = 460, l = LUM, c = '#5A3B38' }) => (
  <g transform={`translate(0 ${8 * Math.sin(f * 0.05)}) rotate(${2.2 * Math.sin(f * 0.04 + 1)})`}>
    {v && <><rect x={-6} y={-620} width={12} height={600} fill="#4A3438" /><Forme d={`M14 -600C${150 + 16 * Math.sin(f * 0.06)} -420 ${190 + 16 * Math.sin(f * 0.06)} -220 14 -110Z`} c="#A89A9A" l={l} /><Forme d="M-14 -560C-90 -400 -120 -240 -14 -120Z" c="#7F7684" l={l} /></>}
    <Forme d={`M${-w / 2} -76C${-w / 4} -58 ${w / 4} -58 ${w / 2} -84C${w * 0.42} 10 ${w * 0.26} 34 0 36C${-w * 0.26} 34 ${-w * 0.42} 14 ${-w / 2} -76Z`} c={c} l={l} />
  </g>
);
export const Ponton: React.FC<B & { w?: number; n?: number }> = ({ w = 760, n = 6, l = LUM, c = '#3E2E38' }) => (
  <g>{Array.from({ length: n }, (_, i) => <Forme key={i} d={rect(-w / 2 + 30 + (i * (w - 60)) / (n - 1) - 10, 0, 20, 190, 4)} c="#241C2A" l={l} />)}<Forme d={rect(-w / 2, -26, w, 32, 6)} c={c} l={l} /></g>
);
/** Pont en arc. */
export const Pont: React.FC<B & { w?: number; h?: number; casse?: number }> = ({ w = 1500, h = 260, casse = 0, l = LUM, c = '#33304E' }) => {
  const arc = (s: 1 | -1) => { const e = casse * 190; return `M${s * w / 2} 40L${s * w / 2} -60C${s * w * 0.3} ${-h} ${s * e} ${-h} ${s * e} ${-h}L${s * e} ${-h + 62}C${s * w * 0.24} ${-h + 66} ${s * w * 0.32} -60 ${s * w * 0.36} 40Z`; };
  return <g><Forme d={arc(-1)} c={c} l={l} /><Forme d={arc(1)} c={c} l={l} />{Array.from({ length: 17 }, (_, i) => { const u = (i / 16 - 0.5) * 2, x = (u * w) / 2; if (Math.abs(x) < casse * 200) return null; const y = -60 - (h - 60) * (1 - u * u) ** 0.8; return <rect key={i} x={x - 4} y={y - 74} width={8} height={80} fill="#4A4670" />; })}</g>;
};
/** Pont de cordes entre deux falaises : p, avancée des planches. */
export const PontCordes: React.FC<B & { w?: number; p?: number; f?: number }> = ({ w = 1100, p = 1, f = 0, l = LUM }) => {
  const y = (u: number) => 130 * (1 - (2 * u - 1) ** 2) + 5 * Math.sin(f * 0.06 + u * 5), n = 17;
  const cable = (dy: number) => 'M' + Array.from({ length: 31 }, (_, i) => { const u = i / 30; return `${-w / 2 + u * w} ${(y(u) * (dy ? 0.8 : 1) + dy).toFixed(1)}`; }).join('L');
  return <g><path d={cable(-150)} stroke="#A9805A" strokeWidth={6} fill="none" /><path d={cable(0)} stroke="#7A5A42" strokeWidth={6} fill="none" />{Array.from({ length: n }, (_, i) => { const u = (i + 0.5) / n; if (u > p) return null; const X = -w / 2 + u * w; return <g key={i}><line x1={X} x2={X} y1={y(u)} y2={y(u) * 0.8 - 150} stroke="#7A5A42" strokeWidth={3} /><Forme d={rect(X - 26, y(u) - 6, 50, 15, 3)} c="#6B4A3C" l={l} /></g>; })}</g>;
};
export const Falaise: React.FC<B & { w?: number; h?: number; cote?: 'g' | 'd' }> = ({ w = 700, h = 1000, cote = 'g', l = LUNE, c = '#1C2342' }) => (
  <g transform={cote === 'd' ? 'scale(-1 1)' : undefined}><Forme l={cote === 'd' ? { ...l, dx: -(l.dx ?? 4) } : l} c={c} d={poly([[-w, 0], [0, 0], [-14, 70], [-52, 150], [-34, 260], [-90, 380], [-70, 520], [-130, 700], [-110, h], [-w, h]])} /></g>
);
/** Voiture de profil, roulant vers la droite ; phares. */
export const Voiture: React.FC<B & { f?: number; phares?: number; v?: number }> = ({ f = 0, phares = 1, v = 1, l = LUM, c = '#7A2F3E' }) => (
  <g transform={`translate(0 ${v ? 1.6 * Math.sin(f * 0.9) : 0})`}>
    <Forme d="M-330 -70C-330 -130 -300 -150 -230 -156C-190 -230 -140 -262 -40 -264C70 -264 120 -230 170 -166C250 -156 320 -140 330 -96L330 -60C330 -44 320 -40 306 -40L-306 -40C-322 -40 -330 -48 -330 -70Z" c={c} l={l} />
    <path d="M-196 -160C-164 -214 -124 -238 -56 -240L-56 -160Z M-32 -240C46 -240 90 -214 132 -160L-32 -160Z" fill="#27345E" /><path d="M-60 -240L-100 -160L-140 -160L-96 -232Z" fill="#FFFFFF" opacity={0.1} />
    {[-196, 200].map((x) => <g key={x} transform={`translate(${x} -44)`}><circle r={54} fill="#0B0D17" /><circle r={30} fill="#4A5070" /><g transform={`rotate(${f * 13 * v})`}><rect x={-26} y={-4} width={52} height={8} fill="#1A2038" /><rect x={-4} y={-26} width={8} height={52} fill="#1A2038" /></g></g>)}
    <rect x={306} y={-118} width={26} height={30} rx={8} fill={melange('#4A5070', '#FFF4D6', phares)} /><rect x={-332} y={-116} width={16} height={34} rx={6} fill="#E4637C" />
  </g>
);
/** Wagon : enfants = ce qu'on voit par les fenêtres. */
export const Train: React.FC<B & { n?: number; w?: number; lum?: number }> = ({ n = 5, w = 1500, lum = 1, l = LUNE, c = '#2A3566' }) => (
  <g><Forme d={rect(-w / 2, -520, w, 450, 46)} c={c} l={l} /><rect x={-w / 2 + 8} y={-250} width={w - 16} height={20} fill="#E4637C" opacity={0.8} />{Array.from({ length: n }, (_, i) => <rect key={i} x={-w / 2 + 70 + (i * (w - 110)) / n} y={-456} width={(w - 110) / n - 40} height={176} rx={18} fill={melange('#141B36', '#FFD59A', 0.85 * lum)} />)}{Array.from({ length: 6 }, (_, i) => <circle key={i} cx={-w / 2 + 140 + (i * (w - 280)) / 5} cy={-46} r={46} fill="#0B0D17" />)}</g>
);
export const Maison: React.FC<B & { k?: number; fum?: number; f?: number; neige?: boolean; s?: number }> = ({ k = 1, fum = 0, f = 0, neige, s = 1, l = LUNE, c = '#2A2F55' }) => (
  <g transform={`scale(${s})`}>
    {fum > 0 && Array.from({ length: 6 }, (_, i) => { const u = ((f * 0.012 + i / 6) % 1); return <circle key={i} cx={172 + 60 * u + 14 * Math.sin(f * 0.05 + i)} cy={-560 - 330 * u} r={16 + 46 * u} fill="#8E97B8" opacity={0.28 * fum * (1 - u)} />; })}
    <Forme d={rect(146, -560, 54, 170, 4)} c="#3B2F44" l={l} /><Forme d={rect(-250, -330, 500, 330, 4)} c={c} l={l} /><Forme d={poly([[-300, -318], [0, -560], [300, -318]])} c="#3B2A40" l={l} />
    {neige && <path d="M-306 -312L0 -566L306 -312L262 -318L214 -350L170 -340L0 -506L-150 -372L-206 -360L-260 -316Z" fill="#E6EDFF" opacity={0.9} />}
    <Forme d={rect(-46, -190, 92, 190, 6)} c="#5A3438" l={l} /><circle cx={28} cy={-96} r={6} fill={C.a} />
    {[-170, 170].map((x) => <g key={x}><rect x={x - 56} y={-240} width={112} height={112} rx={6} fill={melange('#0E1226', '#FFCB80', k)} /><rect x={x - 4} y={-240} width={8} height={112} fill="#1E2342" /><rect x={x - 56} y={-188} width={112} height={8} fill="#1E2342" /></g>)}
    <circle cy={-410} r={34} fill={melange('#0E1226', '#FFCB80', k * 0.8)} />
  </g>
);
export const Tente: React.FC<B & { k?: number }> = ({ k = 1, l = LUM }) => (
  <g><Forme d={poly([[-330, 0], [0, -400], [330, 0]])} c="#8A4A3C" l={l} /><path d={poly([[-120, 0], [0, -400], [120, 0]])} fill={melange('#1A1424', '#FFC57A', 0.75 * k)} /><path d={poly([[-120, 0], [0, -400], [-30, 0]])} fill="#6B3A34" /></g>
);
export const Feu: React.FC<{ f: number; k?: number; s?: number }> = ({ f, k = 1, s = 1 }) => {
  const fl = (r: number, h: number, g: number) => { const a = 12 * Math.sin(f * 0.31 + g), b = 9 * Math.sin(f * 0.47 + g * 2); return `M${-r} 0C${-r * 1.2} ${-h * 0.4} ${-r * 0.4 + a} ${-h * 0.5} ${b} ${-h}C${r * 0.5 + a} ${-h * 0.52} ${r * 1.25} ${-h * 0.4} ${r} 0C${r * 0.5} 14 ${-r * 0.5} 14 ${-r} 0Z`; };
  return <g transform={`scale(${s})`}>{k > 0.02 && <g transform={`translate(0 -26) scale(${0.4 + 0.6 * k} ${k})`}><path d={fl(84, 250 + 26 * Math.sin(f * 0.4), 0)} fill="#E8703A" /><path d={fl(58, 178 + 20 * Math.sin(f * 0.53), 1)} fill="#FFB24D" /><path d={fl(30, 104 + 14 * Math.sin(f * 0.61), 2)} fill="#FFF1C4" /></g>}<Forme d={rect(-120, -30, 240, 32, 16)} c="#4A2F2A" l={LUM} t="rotate(9)" /><Forme d={rect(-120, -30, 240, 32, 16)} c="#5A382F" l={LUM} t="rotate(-10)" />{k > 0 && <ellipse cy={-16} rx={92} ry={12} fill="#FF8A3C" opacity={0.5 * Math.max(0.25, k)} />}</g>;
};
/** Herbes hautes au premier plan. */
export const Herbes: React.FC<B & { f?: number; w?: number; n?: number; h?: number; g?: number }> = ({ f = 0, w = 2600, n = 90, h = 150, g = 0, l = LUNE, c = '#0E1730' }) => (
  <Forme fin={0.4} c={c} l={l} d={Array.from({ length: n }, (_, i) => { const x = -w / 2 + ((i + hasard(i + g)) * w) / n, H = h * (0.4 + 0.8 * hasard(i + 9 + g)), b = 14 * Math.sin(f * 0.04 + x * 0.004) + (hasard(i + 40) - 0.5) * 60; return `M${(x - 8).toFixed(0)} 6Q${(x + b * 0.3).toFixed(0)} ${(-H * 0.6).toFixed(0)} ${(x + b).toFixed(0)} ${(-H).toFixed(0)}Q${(x + b * 0.3 + 8).toFixed(0)} ${(-H * 0.5).toFixed(0)} ${(x + 8).toFixed(0)} 6Z`; }).join('')} />
);
export const Balancoire: React.FC<B & { a?: number; h?: number; children?: React.ReactNode }> = ({ a = 0, h = 760, children, l = LUM }) => (
  <g transform={`translate(0 ${-h}) rotate(${a})`}>{[-1, 1].map((s) => <rect key={s} x={s * 78 - 3} y={0} width={6} height={h - 170} fill="#8A6A52" />)}<Forme d={rect(-96, h - 178, 192, 20, 6)} c="#5A3B38" l={l} /><g transform={`translate(0 ${h - 178})`}>{children}</g></g>
);
export const Portique: React.FC<B & { w?: number; h?: number }> = ({ w = 700, h = 790, l = LUM }) => <Forme l={l} c="#2B3154" d={rect(-w / 2, -h, w, 20, 8) + poly([[-w / 2, -h], [-w / 2 + 20, -h], [-w / 2 - 60, 0], [-w / 2 - 84, 0]]) + poly([[w / 2 - 20, -h], [w / 2, -h], [w / 2 + 84, 0], [w / 2 + 60, 0]])} />;
export const Roue: React.FC<B & { f: number; r?: number }> = ({ f, r = 420, l = LUNE }) => (
  <g transform={`translate(0 ${-r - 120})`}><Forme d={poly([[-10, 0], [10, 0], [190, r + 120], [160, r + 120]]) + poly([[-10, 0], [10, 0], [-160, r + 120], [-190, r + 120]])} c="#232A4C" l={l} /><g transform={`rotate(${f * 0.25})`}>{[r, r * 0.92].map((q) => <circle key={q} r={q} fill="none" stroke="#5D78B8" strokeWidth={7} />)}{Array.from({ length: 12 }, (_, i) => <g key={i} transform={`rotate(${i * 30})`}><rect x={-2} y={-r} width={4} height={r} fill="#3A4778" /><g transform={`translate(0 ${-r}) rotate(${-i * 30 - f * 0.25})`}><rect x={-34} y={6} width={68} height={56} rx={14} fill={['#E4637C', '#FFB36B', '#7F9BE0'][i % 3]} /><rect x={-24} y={16} width={48} height={20} rx={6} fill="#FFF1CC" opacity={0.85} /></g></g>)}{Array.from({ length: 48 }, (_, i) => <circle key={`a${i}`} cx={Math.cos((i / 48) * 6.283) * r * 0.96} cy={Math.sin((i / 48) * 6.283) * r * 0.96} r={5} fill="#FFE3BF" opacity={0.4 + 0.6 * ((i + Math.floor(f / 6)) % 3 === 0 ? 1 : 0)} />)}</g></g>
);
export const Parapluie: React.FC<B & { r?: number; manche?: number }> = ({ r = 210, manche = 300, l = LUM, c = '#8A2F44' }) => (
  <g><rect x={-4} y={-manche} width={8} height={manche} fill="#C9B9A8" /><Forme c={c} l={l} d={`M${-r} ${-manche + 20}C${-r} ${-manche - r * 0.92} ${r} ${-manche - r * 0.92} ${r} ${-manche + 20}Q${r * 0.83} ${-manche - 16} ${r * 0.66} ${-manche + 14}Q${r * 0.5} ${-manche - 20} ${r * 0.33} ${-manche + 12}Q${r * 0.16} ${-manche - 22} 0 ${-manche + 10}Q${-r * 0.16} ${-manche - 22} ${-r * 0.33} ${-manche + 12}Q${-r * 0.5} ${-manche - 20} ${-r * 0.66} ${-manche + 14}Q${-r * 0.83} ${-manche - 16} ${-r} ${-manche + 20}Z`} /></g>
);
export const Avion: React.FC<{ s?: number }> = ({ s = 1 }) => <g transform={`scale(${s})`}><path d="M-120 0C-60 -18 80 -22 120 -4C130 2 120 10 100 12L-110 12Z" fill="#8E97B8" /><path d="M-10 4L-60 60L-30 60L40 6Z M-104 0L-130 -44L-108 -44L-78 -4Z" fill="#6E7799" /><circle cx={118} cy={2} r={5} fill="#FFE3BF" /></g>;
/** Panneau de route ou de gare. */
export const Panneau: React.FC<B & { t: string; h?: number; w?: number; dir?: 'g' | 'd' }> = ({ t, h = 520, w = 330, dir = 'd', l = LUM, c = '#3A4778' }) => <g><rect x={-7} y={-h} width={14} height={h} fill="#2B3154" /><Forme c={c} l={l} d={dir === 'd' ? poly([[-w / 2, -h], [w / 2, -h], [w / 2 + 50, -h + 48], [w / 2, -h + 96], [-w / 2, -h + 96]]) : poly([[w / 2, -h], [-w / 2, -h], [-w / 2 - 50, -h + 48], [-w / 2, -h + 96], [w / 2, -h + 96]])} /><text y={-h + 64} textAnchor="middle" fontFamily="Texte" fontWeight={700} fontSize={44} fill="#FFF6EA">{t}</text></g>;
/** Route vue de l'arrière d'une voiture, qui file vers l'horizon. (0,0) = point de fuite. */
export const RouteFuite: React.FC<{ f: number; h?: number; v?: number; w?: number }> = ({ f, h = 900, v = 1, w = 1500 }) => (
  <g><path d={`M-14 0L14 0L${w / 2} ${h}L${-w / 2} ${h}Z`} fill="#11162B" /><path d={`M-14 0L${-w / 2} ${h}M14 0L${w / 2} ${h}`} stroke="#8E97B8" strokeWidth={5} opacity={0.4} />{Array.from({ length: 9 }, (_, i) => { const u = (((i + f * 0.035 * v) % 9) / 9) ** 2.4, a = u * h, b = Math.min(h, (((i + 0.45 + f * 0.035 * v) % 9) / 9) ** 2.4 * h); return b < a ? null : <path key={i} d={`M${-2 - 13 * u} ${a}L${2 + 13 * u} ${a}L${3 + 17 * u} ${b}L${-3 - 17 * u} ${b}Z`} fill="#FFE3BF" opacity={0.75} />; })}</g>
);
/** Pas dans la neige ou le sable. n visibles ; ecart : deux files qui s'éloignent. */
export const Traces: React.FC<{ n: number; pas?: number; c?: string; files?: 1 | 2; ecarte?: number }> = ({ n, pas = 78, c = '#8FA3D6', files = 2, ecarte = 0 }) => (
  <g>{Array.from({ length: Math.ceil(n) }, (_, i) => { const u = i * pas; return Array.from({ length: files }, (_, k) => { const s = files === 1 ? 0 : k ? 1 : -1; return <ellipse key={`${i}${k}`} cx={u} cy={s * (46 + ecarte * u * 0.18) + (i % 2 ? 9 : -9)} rx={17} ry={9} fill={c} opacity={0.65 * borne(n - i)} />; }); })}</g>
);
export const mixN = mix;
