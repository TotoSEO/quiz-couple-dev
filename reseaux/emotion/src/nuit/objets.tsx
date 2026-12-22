// Objets et lieux dessinés pour une vidéo et gardés pour les suivantes.
import React from 'react';
import { borne, ease, hasard, mix } from '../lib/motion';
import { C, POLICE } from '../lib/theme';
import { Forme, LUM, LUNE, mele, poly, rect, rond, type Lum } from './trait';
import { lisse } from './perso';

type B = { l?: Lum; c?: string };
/** Bulle de message à lire, en grand. (x, y) = son centre. */
export const Bulle: React.FC<{ x?: number; y?: number; t?: string; moi?: boolean; o?: number; w?: number; h?: number; points?: number | false; c?: string; taille?: number; curseur?: boolean }> = ({ x = 0, y = 0, t = '', moi, o = 1, w, h = 104, points = false, c, taille = 50, curseur }) => {
  const W = w ?? Math.max(150, t.length * taille * 0.5 + 84), fond = c ?? (moi ? '#C9743C' : '#33417A');
  return (
    <g transform={`translate(${x} ${y})`} opacity={o}>
      <path d={moi ? `M${W / 2 - 64} ${h / 2 - 6}Q${W / 2 - 10} ${h / 2 + 4} ${W / 2 + 20} ${h / 2 + 16}Q${W / 2 - 4} ${h / 2 - 14} ${W / 2 - 4} ${h / 2 - 48}Z` : `M${-W / 2 + 64} ${h / 2 - 6}Q${-W / 2 + 10} ${h / 2 + 4} ${-W / 2 - 20} ${h / 2 + 16}Q${-W / 2 + 4} ${h / 2 - 14} ${-W / 2 + 4} ${h / 2 - 48}Z`} fill={fond} /><path d={rect(-W / 2, -h / 2, W, h, Math.min(h / 2, 50))} fill={fond} />
      <path d={`M${-W / 2 + 46} ${-h / 2 + 2}H${W / 2 - 46}`} stroke="#FFFFFF" strokeWidth={3} opacity={0.35} strokeLinecap="round" />
      {t && <text x={0} y={taille * 0.34} textAnchor="middle" fontFamily={POLICE.texte} fontWeight={600} fontSize={taille} fill="#FFFFFF">{t}{curseur ? '|' : ''}</text>}
      {points !== false && [0, 1, 2].map((i) => <circle key={i} cx={(i - 1) * 34} cy={-10 * Math.max(0, Math.sin((points as number) * 0.24 - i * 0.9))} r={10} fill="#FFFFFF" opacity={0.55 + 0.45 * Math.max(0, Math.sin((points as number) * 0.24 - i * 0.9))} />)}
    </g>
  );
};
/** Réfrigérateur ; ouv : 0 fermé, 1 ouvert, la lumière sort. */
export const Frigo: React.FC<B & { ouv?: number; children?: React.ReactNode }> = ({ ouv = 1, l = LUM, c = '#3A466E', children }) => (
  <g>
    <Forme d={rect(-190, -860, 380, 846, 30)} c={c} l={l} />
    <rect x={-160} y={-560} width={320} height={520} rx={12} fill={mele('#1A2138', '#FFF1D0', ouv)} />
    {ouv > 0 && <g opacity={borne(ouv * 1.4)}>{[-440, -300, -170].map((y) => <rect key={y} x={-160} y={y} width={320} height={7} fill="#C9B89A" />)}{children}</g>}
    <Forme d={rect(-176, -838, 352, 250, 18)} c={mele(c, '#FFFFFF', 0.04)} l={l} /><rect x={130} y={-760} width={12} height={110} rx={6} fill="#A9B4DC" />
    <g transform={`translate(-176 0) scale(${mix(1, -0.62, ease.std(ouv))} 1)`}><Forme d={rect(0, -572, 352, 542, 18)} c={mele(c, '#FFFFFF', 0.03)} l={l} /><rect x={306} y={-520} width={12} height={150} rx={6} fill="#A9B4DC" /></g>
  </g>
);
export const Lait: React.FC<{ s?: number }> = ({ s = 1 }) => <g transform={`scale(${s})`}><path d="M-34 0V-96L-16 -130V-156H16V-130L34 -96V0Z" fill="#F4EFE6" /><rect x={-18} y={-172} width={36} height={18} rx={5} fill="#4A6AB8" /><rect x={-34} y={-70} width={68} height={40} fill="#4A6AB8" /></g>;
/** La Terre, la nuit : villes allumées. a : rotation. */
export const Planete: React.FC<{ r?: number; a?: number; point?: number }> = ({ r = 420, a = 0, point = 0 }) => (
  <g>
    <defs><radialGradient id="terre" cx="0.32" cy="0.26" r="0.9"><stop offset="0" stopColor="#3A5AB0" /><stop offset="0.5" stopColor="#182A62" /><stop offset="1" stopColor="#060A1C" /></radialGradient><clipPath id="terrec"><circle r={r} /></clipPath></defs>
    <circle r={r + 16} fill="#5D86E0" opacity={0.18} /><circle r={r} fill="url(#terre)" />
    <g clipPath="url(#terrec)">
      {[0, 1, 2, 3, 4, 5].map((i) => { const x = ((((hasard(i) * 2 + a) % 2) + 2) % 2 - 1) * r * 1.35, y = (hasard(i + 9) - 0.5) * r * 1.3, k = r * (0.22 + 0.2 * hasard(i + 3)); return <path key={i} d={lisse([[x - k, y], [x - k * 0.4, y - k * 0.7], [x + k * 0.5, y - k * 0.5], [x + k, y + k * 0.1], [x + k * 0.2, y + k * 0.8], [x - k * 0.5, y + k * 0.5]])} fill="#243A6A" opacity={0.85} />; })}
      {Array.from({ length: 150 }, (_, i) => { const x = ((((hasard(i + 50) * 2 + a) % 2) + 2) % 2 - 1) * r * 1.2, y = (hasard(i + 300) - 0.5) * r * 1.7; return Math.hypot(x, y) > r * 0.96 ? null : <circle key={i} cx={x} cy={y} r={1.6 + hasard(i + 7) * 3} fill="#FFC98A" opacity={0.35 + 0.5 * hasard(i + 90)} />; })}
    </g>
    {point > 0 && <g><circle cx={r * 0.18} cy={-r * 0.2} r={40 * point} fill="#FFB067" opacity={0.35} /><circle cx={r * 0.18} cy={-r * 0.2} r={12 * point} fill="#FFE3BF" /></g>}
    <path d={rond(0, 0, r)} fill="none" stroke={LUNE.c} strokeWidth={4} opacity={0.35} />
  </g>
);
export const Velo: React.FC<B> = ({ l = LUNE }) => <g fill="none" stroke={l.c} strokeWidth={8} strokeLinecap="round" opacity={0.75}><circle cx={-92} cy={-68} r={66} /><circle cx={92} cy={-68} r={66} /><path d="M-92 -68L-30 -168H62L0 -68ZM-30 -168L-42 -200M-62 -202H-24M62 -168L92 -68M62 -168L52 -214H90" /></g>;
export const Poussette: React.FC<B> = ({ l = LUM, c = '#5A3A5E' }) => <g><Forme d="M-90 -130H90C90 -60 40 -40 0 -40C-50 -40 -90 -70 -90 -130Z M-90 -140C-90 -230 0 -240 20 -230L10 -140Z" c={c} l={l} /><path d="M90 -140L140 -230M-50 -44L-70 -20M50 -44L70 -20" stroke="#8E97B8" strokeWidth={8} strokeLinecap="round" /><circle cx={-66} cy={-22} r={20} fill="none" stroke="#8E97B8" strokeWidth={8} /><circle cx={66} cy={-22} r={20} fill="none" stroke="#8E97B8" strokeWidth={8} /></g>;
/** Évier posé sur son meuble : plan de travail à −300. */
export const Evier: React.FC<B & { w?: number; f?: number; eau?: number }> = ({ w = 620, l = LUM, c = '#33283E', f = 0, eau = 0 }) => (
  <g>
    {eau > 0 && <path d={`M34 -468V${-312}`} stroke="#A9C4F2" strokeWidth={9} opacity={0.55 * eau} strokeDasharray="26 7" strokeDashoffset={-f * 9} />}
    <path d="M-20 -300V-450Q-20 -486 12 -486Q36 -486 36 -462" fill="none" stroke="#8E97B8" strokeWidth={15} strokeLinecap="round" />
    <Forme d={rect(-w / 2, -300, w, 300, 8)} c={c} l={l} /><Forme d={rect(-w / 2 - 18, -318, w + 36, 26, 8)} c="#5A5570" l={l} />
    {[-1, 1].map((s) => <g key={s}><rect x={s * (w / 4) - w / 4 + 22} y={-262} width={w / 2 - 44} height={226} rx={8} fill="none" stroke="#FFD0A0" strokeOpacity={0.22} strokeWidth={4} /><circle cx={s * 30} cy={-156} r={8} fill="#C9A878" /></g>)}
  </g>
);
/** Pile de vaisselle qui penche. n assiettes et tasses ; p : degrés. */
export const Vaisselle: React.FC<{ n?: number; p?: number; l?: Lum; g?: number }> = ({ n = 9, p = 0, l = LUM, g = 0 }) => {
  let y = 0;
  return <g>{Array.from({ length: n }, (_, i) => {
    const k = hasard(i + g * 13), tasse = k > 0.7, h = tasse ? 48 : 17, x = Math.sin((i / n) * 2.6) * p * 3 + (hasard(i + 4) - 0.5) * 16, y0 = y; y -= h;
    return <g key={i} transform={`translate(${x} ${y0}) rotate(${p * (i / n) * 0.7})`}>{tasse ? <><Forme d="M-34 -46H34L26 0H-26Z" c={['#6B4452', '#3E5A7E', '#4A6A5A'][i % 3]} l={l} /><path d="M33 -38C58 -38 56 -10 29 -12" fill="none" stroke="#6B4452" strokeWidth={8} /></> : <Forme d={`M${-78 + k * 30} -16H${78 - k * 30}C${60 - k * 20} 2 ${-60 + k * 20} 2 ${-78 + k * 30} -16Z`} c={['#7A7FA6', '#8A7A96', '#6E86A6'][i % 3]} l={l} />}</g>;
  })}</g>;
};
export const Echelle: React.FC<B & { n?: number }> = ({ n = 7, l = LUM, c = '#6A4A3A' }) => <g><Forme d={rect(-70, -n * 82 - 20, 16, n * 82 + 20, 6) + rect(54, -n * 82 - 20, 16, n * 82 + 20, 6)} c={c} l={l} />{Array.from({ length: n }, (_, i) => <Forme key={i} d={rect(-60, -70 - i * 82, 120, 13, 5)} c={c} l={l} />)}</g>;
/** Iceberg : la pointe à y < 0, tout le reste dessous. */
export const Iceberg: React.FC<{ w?: number; h?: number; l?: Lum }> = ({ w = 720, h = 980, l = LUNE }) => <g><Forme d={poly([[-w * 0.2, 0], [-w * 0.42, h * 0.12], [-w * 0.5, h * 0.4], [-w * 0.3, h * 0.72], [-w * 0.06, h], [w * 0.2, h * 0.82], [w * 0.46, h * 0.5], [w * 0.4, h * 0.16], [w * 0.2, 0]])} c="#2C4C8A" l={l} /><path d={poly([[-w * 0.42, h * 0.12], [-w * 0.1, h * 0.3], [-w * 0.06, h], [-w * 0.3, h * 0.72], [-w * 0.5, h * 0.4]]) + poly([[-w * 0.1, h * 0.3], [w * 0.2, 0], [w * 0.4, h * 0.16], [w * 0.14, h * 0.5]])} fill="#7F9BE0" opacity={0.14} /></g>;
/** Bouquet d'artifice qui s'ouvre à t et retombe. */
export const Artifice: React.FC<{ f: number; t: number; x?: number; y?: number; r?: number; c?: string; g?: number; n?: number }> = ({ f, t, x = 0, y = 0, r = 260, c = '#FFC36B', g = 0, n = 26 }) => {
  const u = (f - t) / 46; if (u < -0.35 || u > 1.15) return null;
  if (u < 0) return <path d={`M${x} ${y + 700 * -u / 0.35}V${y + 700 * -u / 0.35 + 70}`} stroke={c} strokeWidth={5} opacity={0.8} strokeLinecap="round" />;
  const e = ease.out(borne(u)), o = 1 - ease.in(borne((u - 0.35) / 0.8));
  return <g opacity={o}><circle cx={x} cy={y} r={r * 0.9 * (0.4 + e * 0.6)} fill={c} opacity={0.12 * (1 - u)} />{Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2 + g, k = r * (0.62 + 0.38 * hasard(i + g * 7)) * e, ch = 90 * u * u, x1 = x + Math.cos(a) * k, y1 = y + Math.sin(a) * k + ch; return <g key={i}><path d={`M${x + Math.cos(a) * k * 0.55} ${y + Math.sin(a) * k * 0.55 + ch * 0.5}L${x1} ${y1}`} stroke={c} strokeWidth={4} strokeLinecap="round" opacity={0.55} /><circle cx={x1} cy={y1} r={5.5} fill="#FFF3DC" opacity={0.6 + 0.4 * Math.sin(f * 0.9 + i)} /></g>; })}</g>;
};
export const Micro: React.FC<B> = ({ l = LUM }) => <g><Forme d={rect(-6, -560, 12, 545, 4) + rect(-80, -18, 160, 18, 9)} c="#3A3F5E" l={l} /><Forme d={rect(-22, -640, 44, 92, 22)} c="#6E7799" l={l} /></g>;
export const Fleurs: React.FC<{ s?: number; c?: string; l?: Lum }> = ({ s = 1, c = '#C24A66', l = LUM }) => <g transform={`scale(${s})`}><path d="M0 60L-26 -40M0 60L0 -60M0 60L28 -40M0 60L-46 -14M0 60L48 -14" stroke="#4F8A5E" strokeWidth={6} strokeLinecap="round" />{[[-28, -52, 21], [0, -76, 23], [30, -52, 21], [-50, -20, 17], [52, -20, 17]].map(([x, y, r], i) => <Forme key={i} d={rond(x, y, r)} c={i % 2 ? c : mele(c, '#FFE0C0', 0.35)} l={l} />)}<Forme d={poly([[-34, 6], [34, 6], [14, 84], [-14, 84]])} c="#C9BBA8" l={l} /></g>;
/** Oiseau. vol : bat des ailes ; sinon posé. */
export const Oiseau: React.FC<B & { f?: number; vol?: boolean; s?: number; g?: number }> = ({ f = 0, vol, s = 1, g = 0, l = LUM, c = '#4A5A9A' }) => {
  const a = Math.sin(f * 0.62 + g) * 34;
  return <g transform={`scale(${s})`}>{!vol && <path d="M-6 26V44M10 26V44" stroke="#C9A878" strokeWidth={4} />}<Forme d="M-74 14L-30 -4C-20 -34 24 -40 44 -26C66 -30 70 -10 60 0C52 26 -4 40 -34 20Z" c={c} l={l} /><path d="M66 -14L86 -8L66 -2Z" fill="#F0A050" /><circle cx={50} cy={-15} r={3.6} fill="#FFF" />{vol ? <g transform={`translate(0 -14) scale(1 ${(a / 34).toFixed(3)})`}><Forme d="M-18 0C-30 -50 -60 -92 -96 -104C-62 -60 -10 -30 26 0Z" c={mele(c, '#FFFFFF', 0.12)} l={l} /></g> : <Forme d="M-30 4C-10 -18 20 -16 30 -4C14 16 -14 18 -44 22Z" c={mele(c, '#05060F', 0.2)} l={l} />}</g>;
};
export const Trophee: React.FC<{ s?: number; l?: Lum; c?: string }> = ({ s = 1, l = LUM, c = '#C08A3A' }) => <g transform={`scale(${s})`}><path d="M-70 -236C-128 -236 -118 -140 -46 -136M70 -236C128 -236 118 -140 46 -136" fill="none" stroke={c} strokeWidth={15} /><Forme d="M-78 -260H78C78 -170 50 -112 14 -104V-56H-14V-104C-50 -112 -78 -170 -78 -260Z" c={c} l={l} /><Forme d={rect(-52, -58, 104, 22, 6) + rect(-70, -38, 140, 38, 6)} c="#3A2A33" l={l} /><path d="M-50 -246C-50 -200 -40 -160 -24 -140" stroke="#FFF1D0" strokeWidth={8} fill="none" opacity={0.5} strokeLinecap="round" /></g>;
export const Baignoire: React.FC<B & { f?: number }> = ({ f = 0, l = LUNE, c = '#5A6694' }) => <g><path d="M206 -430V-300" stroke="#A9C4F2" strokeWidth={11} opacity={0.6} strokeDasharray="30 8" strokeDashoffset={-f * 10} /><path d="M270 -260V-440Q270 -474 238 -474Q206 -474 206 -446" fill="none" stroke="#8E97B8" strokeWidth={15} strokeLinecap="round" /><Forme d="M-300 -270H300C300 -120 260 -50 200 -44H-200C-260 -50 -300 -120 -300 -270Z" c={c} l={l} /><Forme d={rect(-322, -290, 644, 30, 15)} c={mele(c, '#FFFFFF', 0.15)} l={l} />{[-180, 180].map((x) => <Forme key={x} d={rect(x - 16, -48, 32, 48, 10)} c="#C9A878" l={l} />)}</g>;
/** Papier posé en l'air : lignes grises, capture d'écran ou date entourée. */
export const Preuve: React.FC<{ g?: number; s?: number }> = ({ g = 0, s = 1 }) => <g transform={`scale(${s})`}><rect x={-80} y={-104} width={160} height={208} rx={g % 3 === 1 ? 24 : 6} fill={g % 3 === 1 ? '#1B2348' : '#CDBFAA'} stroke="#FFC58A" strokeOpacity={0.5} strokeWidth={3} />{g % 3 === 1 ? [-66, -24, 18, 60].map((y, i) => <rect key={y} x={i % 2 ? -14 : -62} y={y - 14} width={76} height={26} rx={13} fill={i % 2 ? '#C9743C' : '#33417A'} />) : g % 3 === 2 ? <><text x={0} y={34} textAnchor="middle" fontFamily={POLICE.titre} fontSize={104} fontWeight={700} fill="#4A3448">{[14, 3, 27][Math.floor(g / 3) % 3]}</text><circle r={66} cy={0} fill="none" stroke="#B23F56" strokeWidth={8} /></> : [-70, -44, -18, 8, 34, 60].map((y, i) => <rect key={y} x={-60} y={y} width={i % 3 === 2 ? 70 : 120} height={8} rx={4} fill="#4A3448" opacity={i === 2 ? 1 : 0.45} />)}</g>;
export const SiegeTrain: React.FC<B> = ({ l = LUM, c = '#3A4A86' }) => <g><Forme d={rect(-116, -560, 118, 420, 40)} c={c} l={l} /><Forme d={rect(-116, -210, 300, 96, 34)} c={mele(c, '#FFFFFF', 0.05)} l={l} /><Forme d={rect(-60, -120, 200, 120, 10)} c="#1E2446" l={l} /></g>;
export const Casque: React.FC = () => <g><path d="M-34 6A42 46 0 0 1 34 -26" fill="none" stroke="#FFE3BF" strokeWidth={9} /><rect x={-20} y={-12} width={26} height={42} rx={12} fill="#FFB067" /></g>;
export { C, poly };
