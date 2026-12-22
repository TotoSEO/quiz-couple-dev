// Ce qui meuble une maison. Origine de chaque pièce : son point au sol (0, 0), vers le haut = négatif.
import React from 'react';
import { borne, hasard, mix } from '../lib/motion';
import { C, melange } from '../lib/theme';
import { Forme, LUM, LUNE, mele, poly, rect, rond, type Lum } from './trait';
import { enveloppe, lisse, Perso, souffle, squelette, type Pose } from './perso';

type B = { l?: Lum; c?: string };
const BOIS = '#3A2A33', TISSU = '#2A3358';

/** Fenêtre à carreaux. ciel : ce qu'on voit dehors. k : force de la lumière du dehors. enfants : dessinés derrière la vitre. */
export const Fenetre: React.FC<B & { w?: number; h?: number; ciel?: [string, string]; rideau?: number; carreaux?: [number, number]; children?: React.ReactNode; id?: string; cr?: string }> = ({ w = 420, h = 560, ciel = ['#16224A', '#4A5F9E'], rideau = 0, carreaux = [2, 2], children, id = 'fen', l = LUNE, cr = '#3B2A4A' }) => (
  <g>
    <defs><linearGradient id={`${id}g`} x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor={ciel[0]} /><stop offset="1" stopColor={ciel[1]} /></linearGradient><clipPath id={`${id}c`}><rect x={-w / 2} y={-h} width={w} height={h} rx={6} /></clipPath></defs>
    <Forme d={rect(-w / 2 - 22, -h - 22, w + 44, h + 44, 8)} c="#2A2E4C" l={l} />
    <rect x={-w / 2} y={-h} width={w} height={h} fill={`url(#${id}g)`} rx={6} />
    <g clipPath={`url(#${id}c)`}>{children}</g>
    {Array.from({ length: carreaux[0] - 1 }, (_, i) => <rect key={`v${i}`} x={-w / 2 + ((i + 1) * w) / carreaux[0] - 6} y={-h} width={12} height={h} fill="#232743" />)}
    {Array.from({ length: carreaux[1] - 1 }, (_, i) => <rect key={`h${i}`} x={-w / 2} y={-h + ((i + 1) * h) / carreaux[1] - 6} width={w} height={12} fill="#232743" />)}
    <Forme d={rect(-w / 2 - 40, 16, w + 80, 20, 6)} c="#343A5E" l={l} />
    {rideau > 0 && [-1, 1].map((s) => (
      <Forme key={s} l={l} c={cr} d={poly([[s * (w / 2 + 70), -h - 50], [s * (w / 2 - w * 0.42 * rideau), -h - 50], [s * (w / 2 - w * 0.3 * rideau), -h * 0.6], [s * (w / 2 - w * 0.36 * rideau), 70], [s * (w / 2 + 60), 70]])} />
    ))}
    {rideau > 0 && <Forme d={rect(-w / 2 - 95, -h - 62, w + 190, 14, 7)} c="#4A3A45" l={l} />}
  </g>
);
/** Gouttes qui coulent sur une vitre, à mettre dans une Fenetre. */
export const Gouttes: React.FC<{ f: number; w?: number; h?: number; n?: number }> = ({ f, w = 420, h = 560, n = 26 }) => (
  <g>{Array.from({ length: n }, (_, i) => {
    const v = 0.8 + hasard(i + 4) * 2.4, y = ((hasard(i) * h + f * v) % (h + 60)) - h - 30, x = (hasard(i + 30) - 0.5) * w + 5 * Math.sin(y * 0.03 + i), r = 3 + hasard(i + 8) * 4;
    return <g key={i} opacity={0.75}><line x1={x} x2={x} y1={y - 40 - 50 * hasard(i)} y2={y} stroke="#BFD0FF" strokeWidth={r * 0.7} opacity={0.35} strokeLinecap="round" /><circle cx={x} cy={y} r={r} fill="#DCE7FF" /></g>;
  })}</g>
);

/** Lit de profil : tête de lit à gauche. dormeurs : dessinés entre le matelas et la couette. */
export const Lit: React.FC<B & { w?: number; couette?: string; bosse?: number; children?: React.ReactNode; f?: number }> = ({ w = 900, l = LUM, c = '#3A2C44', couette = '#2D3A66', bosse = 1, children, f = 0 }) => {
  const s = 3 * Math.sin(f * 0.05);
  return (
    <g>
      <Forme d={rect(-w / 2 - 30, -430, 46, 430, 18)} c={BOIS} l={l} /><Forme d={rect(w / 2 - 16, -230, 40, 230, 16)} c={BOIS} l={l} />
      <Forme d={rect(-w / 2, -200, w, 120, 26)} c="#4A4F75" l={l} /><Forme d={rect(-w / 2 + 10, -92, w - 20, 40, 8)} c={BOIS} l={l} />
      <Forme d={rect(-w / 2 + 24, -268, 210, 84, 38)} c="#6B7098" l={l} />
      {children}
      <Forme d={lisse([[-w / 2 + 200, -190], [-w / 2 + 260, -236 - 40 * bosse + s], [-w * 0.05, -262 - 58 * bosse + s], [w * 0.2, -240 - 40 * bosse], [w / 2 - 40, -232], [w / 2 - 6, -190], [w / 2 - 10, -74], [0, -60], [-w / 2 + 196, -76]])} c={couette} l={l} />
    </g>
  );
};
/**
 * Lit vu d'en haut (à poser debout, face à la caméra). Quelqu'un couché sur le côté, vu d'en haut, est de profil :
 * ce sont les deux personnages eux-mêmes qui dorment. ecart : 0 blottis, 1 chacun au bord ; dos : se tournent le dos.
 */
export const LitDessus: React.FC<{ f: number; ecart?: number; dos?: boolean; l?: Lum; ecran?: 'g' | 'd' | null; main?: number; vide?: 'g' | 'd' | null; couette?: string; age?: boolean; bras?: number }> = ({ f, ecart = 1, dos = true, l = LUNE, ecran = null, main = 0, vide = null, couette = '#2A376A', age, bras = 0 }) => {
  const x = mix(dos ? 92 : 104, 236, ecart);
  const pose = (s: -1 | 1): Pose => souffle({ h: 332, torse: 5, cou: 8, tete: 8, bd: [mix(42, 78, s < 0 ? bras : 0), mix(104, 8, s < 0 ? bras : 0)], bg: [58, 96], jd: [34, 62], jg: [18, 54] }, f, s, 0.7);
  const D = ({ s }: { s: -1 | 1 }) => <Perso sexe={s < 0 ? 'h' : 'f'} age={age} cheveux={s < 0 ? 'court' : age ? 'chignon' : 'long'} temps={f} miroir={dos ? s < 0 : s > 0} pose={pose(s)} x={s * x} y={352} s={1.04} l={l} haut={s < 0 ? '#33446E' : '#6B3048'} />;
  const corps = (s: -1 | 1) => {
    const q = squelette(pose(s), 'profil', { sexe: s < 0 ? 'h' : 'f' }), m = dos ? s < 0 : s > 0, P2 = (p: [number, number], r: number): [number, number, number] => [s * x + (m ? -1 : 1) * p[0] * 1.04, 352 + p[1] * 1.04, r];
    const v = [P2([q.epaules[0] + (q.hip[0] - q.epaules[0]) * 0.24, q.epaules[1] + (q.hip[1] - q.epaules[1]) * 0.24], 64), P2(q.hip, 66), P2(q.jd.g, 46), P2(q.jd.c, 36)];
    return [enveloppe([v[0], v[1]]), enveloppe([v[1], v[2]]), enveloppe([v[2], v[3]])].join('');
  };
  const la = ([-1, 1] as const).filter((s) => vide !== (s < 0 ? 'g' : 'd'));
  return (
    <g>
      <Forme d={rect(-476, -520, 952, 66, 26)} c="#3A2A3E" l={l} />
      <Forme d={rect(-440, -462, 880, 1170, 40)} c="#414A78" l={l} />
      {([-1, 1] as const).map((s) => <Forme key={s} d={rect(s * mix(150, 236, ecart) - 150, -404, 300, 158, 58)} c="#626B9C" l={l} t={`rotate(${s * 2})`} />)}
      {la.map((s) => <D key={s} s={s} />)}
      <Forme c={couette} l={l} d={lisse([[-456, -150], [-x, -176], [0, -150 + 22 * ecart], [x, -176], [456, -150], [462, 300], [452, 712], [0, 724], [-452, 712], [-462, 300]], 0.14)} />
      {la.map((s) => <Forme key={`c${s}`} c={melange(couette, '#7F9BE0', 0.12)} l={l} fin={0.7} d={corps(s)} />)}
      <path d={lisse([[-456, -150], [-x, -176], [0, -150 + 22 * ecart], [x, -176], [456, -150], [456, -116], [x, -140], [0, -114 + 22 * ecart], [-x, -140], [-456, -116]], 0.14)} fill={melange(couette, '#A9BEEC', 0.3)} />
      {main > 0 && ([-1, 1] as const).map((s) => <Forme key={`m${s}`} c={s < 0 ? '#58403F' : '#5E3E46'} l={LUM} d={rect(s < 0 ? -x + 50 : x - 50 - mix(20, x - 40, main), 40, mix(20, x - 40, main), 32, 16)} />)}
      {ecran && <g transform={`translate(${ecran === 'g' ? -x - (dos ? 128 : -128) : x + (dos ? 128 : -128)} -250) rotate(${ecran === 'g' ? -10 : 10})`}><rect x={-40} y={-72} width={80} height={144} rx={14} fill="#DCE8FF" stroke="#10131F" strokeWidth={7} /></g>}
    </g>
  );
};

export const Canape: React.FC<B & { w?: number }> = ({ w = 760, l = LUM, c = '#2C3560' }) => (
  <g>
    <Forme d={rect(-w / 2 + 40, -400, w - 80, 260, 46)} c={mele(c, '#05060F', 0.15)} l={l} />
    <Forme d={rect(-w / 2 + 60, -214, w / 2 - 66, 90, 26)} c={c} l={l} /><Forme d={rect(6, -214, w / 2 - 66, 90, 26)} c={c} l={l} />
    <Forme d={rect(-w / 2, -290, 100, 270, 44)} c={c} l={l} /><Forme d={rect(w / 2 - 100, -290, 100, 270, 44)} c={c} l={l} />
    <Forme d={rect(-w / 2 + 40, -132, w - 80, 104, 20)} c={c} l={l} />
    {[-1, 1].map((s) => <Forme key={s} d={rect(s * (w / 2 - 70) - 10, -30, 20, 30, 4)} c={BOIS} l={l} />)}
  </g>
);
export const Fauteuil: React.FC<B> = ({ l = LUM, c = '#4A2C3E' }) => (
  <g>
    <Forme d={rect(-150, -470, 300, 360, 70)} c={mele(c, '#05060F', 0.2)} l={l} /><Forme d={rect(-128, -210, 256, 90, 30)} c={c} l={l} />
    <Forme d={rect(-186, -300, 82, 270, 38)} c={c} l={l} /><Forme d={rect(104, -300, 82, 270, 38)} c={c} l={l} />
    <Forme d={rect(-140, -130, 280, 100, 18)} c={c} l={l} />
  </g>
);
export const Chaise: React.FC<B & { dossier?: 'g' | 'd' }> = ({ l = LUM, c = BOIS, dossier = 'g' }) => (
  <g transform={dossier === 'd' ? 'scale(-1 1)' : undefined}>
    <Forme d={rect(-92, -430, 20, 430, 8)} c={c} l={l} /><Forme d={rect(62, -196, 18, 196, 6)} c={c} l={l} />
    {[-410, -350, -290].map((y) => <Forme key={y} d={rect(-96, y, 28, 34, 8)} c={c} l={l} />)}
    <Forme d={rect(-100, -212, 190, 26, 10)} c={c} l={l} />
  </g>
);
export const Table: React.FC<B & { w?: number; h?: number; ronde?: boolean }> = ({ w = 620, h = 300, l = LUM, c = BOIS, ronde }) => (
  <g>
    {ronde ? <Forme d={rect(-16, -h, 32, h, 8) + rect(-110, -20, 220, 20, 10)} c={c} l={l} /> : [-1, 1].map((s) => <Forme key={s} d={rect(s * (w / 2 - 50) - 13, -h, 26, h, 6)} c={c} l={l} />)}
    <Forme d={rect(-w / 2, -h - 14, w, 30, 12)} c={melange(c, '#6B4A42', 0.4)} l={l} />
  </g>
);
export const Lampe: React.FC<B & { h?: number; k?: number; pied?: boolean; ab?: string }> = ({ h = 620, k = 1, pied = true, l = LUM, ab = '#8A5B3C' }) => (
  <g>
    <Forme d={rect(-7, -h + 60, 14, h - 60, 5) + (pied ? rect(-70, -16, 140, 16, 8) : rect(-46, -14, 92, 14, 7))} c="#2E2A3C" l={l} />
    <defs><linearGradient id={`lp${Math.round(k * 20)}`} x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor={melange(ab, '#FFD79A', 0.35 * k)} /><stop offset="1" stopColor={melange(ab, '#FFF0CF', 0.92 * k)} /></linearGradient></defs>
    <path d={`M-52 ${-h - 100}L52 ${-h - 100}L98 ${-h + 70}L-98 ${-h + 70}Z`} fill={`url(#lp${Math.round(k * 20)})`} />
  </g>
);
/** Ampoule suspendue : (0,0) = le bas de l'ampoule, le fil monte. */
export const Ampoule: React.FC<{ fil?: number; k?: number; abat?: boolean }> = ({ fil = 700, k = 1, abat }) => (
  <g>
    <rect x={-2.5} y={-fil} width={5} height={fil - 60} fill="#2B3154" />
    <rect x={-13} y={-74} width={26} height={26} rx={5} fill="#4A4F72" />
    <circle cy={-26} r={27} fill={melange('#2C3050', '#FFE7B8', k)} />{k > 0.05 && <circle cy={-26} r={14} fill="#FFFFFF" opacity={0.85 * k} />}
    {abat && <Forme d="M-34 -78L34 -78L120 -8L-120 -8Z" c="#3B3357" l={LUM} />}
  </g>
);
export const Bougie: React.FC<{ f: number; h?: number; k?: number; g?: number }> = ({ f, h = 150, k = 1, g = 0 }) => {
  const p = 5 * Math.sin(f * 0.23 + g) + 3 * Math.sin(f * 0.57 + g), s = 1 + 0.08 * Math.sin(f * 0.7 + g);
  return (
    <g>
      <Forme d={rect(-22, -h, 44, h, 8)} c="#B9A48F" l={LUM} /><rect x={-2} y={-h - 14} width={4} height={16} fill="#1A1420" />
      {k > 0.03 && <g transform={`translate(0 ${-h - 10}) scale(${k} ${k * s})`}><path d={`M0 0C-22 -14 -18 -44 ${p} -84C18 -44 22 -14 0 0Z`} fill="#FFB24D" /><path d={`M0 -2C-11 -10 -9 -28 ${p * 0.6} -50C9 -28 11 -10 0 -2Z`} fill="#FFF4D6" /></g>}
      {k < 0.03 && <path d={`M0 ${-h - 14}C${-16 + p} ${-h - 60} ${18 - p} ${-h - 100} ${p * 2} ${-h - 170}`} stroke="#8E97B8" strokeWidth={5} fill="none" opacity={0.35} strokeLinecap="round" />}
    </g>
  );
};
/** Porte dans un mur. ouv : 0 fermée, 1 grande ouverte ; la lumière passe. */
export const Porte: React.FC<B & { ouv?: number; w?: number; h?: number; lum?: string }> = ({ ouv = 0.4, w = 330, h = 760, l = LUM, c = '#3A2A3E', lum = '#FFD9A0' }) => {
  const k = w * (1 - 0.86 * ouv);
  return (
    <g>
      <defs><linearGradient id="prt" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor={lum} /><stop offset="1" stopColor={melange(lum, '#C9713A', 0.35)} /></linearGradient></defs>
      <Forme d={rect(-w / 2 - 26, -h - 26, w + 52, h + 26, 6)} c="#2B2F50" l={l} />
      <rect x={-w / 2} y={-h} width={w} height={h} fill={ouv > 0.01 ? 'url(#prt)' : '#0B0D17'} />
      <Forme d={poly([[-w / 2, -h], [-w / 2 + k, -h + 34 * ouv], [-w / 2 + k, 26 * ouv], [-w / 2, 0]])} c={c} l={l} />
      {[-0.72, -0.34].map((y, i) => <path key={i} d={rect(-w / 2 + k * 0.16, y * h, k * 0.66, h * 0.26, 6)} fill="#05060F" opacity={0.28} />)}
      <circle cx={-w / 2 + k * 0.86} cy={-h * 0.47} r={11} fill={C.a} />
    </g>
  );
};
export const Horloge: React.FC<B & { r?: number; heure?: number }> = ({ r = 120, heure = 3.2, l = LUM }) => (
  <g>
    <Forme d={rond(0, 0, r + 16)} c="#4A3340" l={l} /><Forme d={rond(0, 0, r)} c="#202748" l={l} />
    {Array.from({ length: 12 }, (_, i) => <rect key={i} x={-2.5} y={-r + 10} width={5} height={i % 3 ? 12 : 22} fill="#FFE3BF" opacity={i % 3 ? 0.55 : 1} transform={`rotate(${i * 30})`} />)}
    <rect x={-5} y={-r * 0.52} width={10} height={r * 0.6} rx={5} fill="#FFE3BF" transform={`rotate(${heure * 30})`} /><rect x={-3.5} y={-r * 0.78} width={7} height={r * 0.86} rx={3.5} fill="#FFFFFF" transform={`rotate(${heure * 360})`} /><circle r={9} fill={C.a} />
  </g>
);
/** Cadre photo : une petite scène de couple dedans. p : 0 vide. */
export const Photo: React.FC<B & { w?: number; h?: number; children?: React.ReactNode; fond?: [string, string]; id?: string }> = ({ w = 220, h = 270, children, l = LUM, c = '#5A3B38', fond = ['#37406B', '#8A5B50'], id = 'ph' }) => (
  <g>
    <Forme d={rect(-w / 2 - 18, -h / 2 - 18, w + 36, h + 36, 6)} c={c} l={l} />
    <defs><linearGradient id={`${id}g`} x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor={fond[0]} /><stop offset="1" stopColor={fond[1]} /></linearGradient><clipPath id={`${id}c`}><rect x={-w / 2} y={-h / 2} width={w} height={h} /></clipPath></defs>
    <rect x={-w / 2} y={-h / 2} width={w} height={h} fill={`url(#${id}g)`} /><g clipPath={`url(#${id}c)`}>{children}</g>
    <path d={poly([[-w / 2, -h / 2], [-w * 0.1, -h / 2], [-w * 0.34, h / 2], [-w / 2, h / 2]])} fill="#FFFFFF" opacity={0.06} />
  </g>
);
/** Tasse ou bol ; k : vapeur. */
export const Tasse: React.FC<B & { f?: number; k?: number; s?: number }> = ({ f = 0, k = 1, s = 1, l = LUM, c = '#6B4452' }) => (
  <g transform={`scale(${s})`}>
    <path d="M40 -66C82 -70 84 -18 36 -22" fill="none" stroke={c} strokeWidth={12} /><Forme d="M-46 -84L46 -84C46 -34 36 0 18 0L-18 0C-36 0 -46 -34 -46 -84Z" c={c} l={l} /><ellipse cy={-84} rx={46} ry={9} fill="#1B0F14" />
    {k > 0 && [0, 1].map((i) => <path key={i} d={`M${-12 + i * 24} -96C${-32 + i * 24 + 10 * Math.sin(f * 0.07 + i)} -130 ${10 + i * 24} -150 ${-12 + i * 24 + 14 * Math.sin(f * 0.05 + i * 2)} -200`} stroke="#FFE9CF" strokeWidth={8} fill="none" opacity={0.2 * k} strokeLinecap="round" />)}
  </g>
);
export const Assiette: React.FC<B & { w?: number }> = ({ w = 150, l = LUM }) => <Forme d={`M${-w / 2} -10C${-w / 3} 4 ${w / 3} 4 ${w / 2} -10C${w / 3} -14 ${-w / 3} -14 ${-w / 2} -10Z`} c="#7A7FA6" l={l} />;
export const Plante: React.FC<B & { p?: number; f?: number; fane?: number }> = ({ p = 1, f = 0, fane = 0, l = LUM, c = '#2F5A4C' }) => {
  const H = 60 + 330 * p, col = melange(c, '#6B4A38', fane);
  return (
    <g>
      <g>
        <path d={`M0 -110C${8 + 40 * fane} ${-110 - H * 0.5} ${-10 + 90 * fane} ${-110 - H * 0.8} ${4 * Math.sin(f * 0.04) + 120 * fane} ${-110 - H * (1 - 0.35 * fane)}`} stroke={col} strokeWidth={9} fill="none" strokeLinecap="round" />
        {Array.from({ length: Math.ceil(9 * p) }, (_, i) => {
          const u = (i + 1) / 10, s = i % 2 ? 1 : -1, y = -110 - H * u * (1 - 0.35 * fane * u), a = s * (58 - 20 * u) + 3 * Math.sin(f * 0.05 + i) + s * 60 * fane, g = borne(p * 10 - i) * (1.15 - 0.5 * u);
          return <g key={i} transform={`translate(${120 * fane * u * u} ${y}) rotate(${a}) scale(${g})`}><Forme d="M0 0C-34 -34 -30 -92 0 -128C30 -92 34 -34 0 0Z" c={col} l={l} /></g>;
        })}
      </g>
      <Forme d="M-78 -120L78 -120L58 0L-58 0Z" c="#6B3F35" l={l} /><Forme d={rect(-88, -136, 176, 30, 8)} c="#7A4A3C" l={l} />
    </g>
  );
};
export const Etagere: React.FC<B & { w?: number; n?: number; g?: number }> = ({ w = 420, n = 3, g = 0, l = LUM }) => (
  <g>{Array.from({ length: n }, (_, r) => {
    let x = -w / 2 + 14;
    const y = -r * 190;
    return (
      <g key={r}>
        {Array.from({ length: 13 }, (_, i) => { const k = i + r * 17 + g * 50, e = 18 + hasard(k) * 24, h = 92 + hasard(k + 9) * 56; if (x + e > w / 2 - 16) return null; const X = x; x += e + 3 + (hasard(k + 5) > 0.8 ? 34 : 0); return <Forme key={i} d={rect(X, y - 18 - h, e, h, 3)} c={['#5A2A3C', '#2C3B66', '#3C4A52', '#6B4630', '#433257'][Math.floor(hasard(k + 3) * 5)]} l={l} fin={0.6} />; })}
        <Forme d={rect(-w / 2, y - 18, w, 18, 4)} c={BOIS} l={l} />
      </g>
    );
  })}</g>
);
export const Piano: React.FC<B> = ({ l = LUM }) => (
  <g>
    <Forme d={rect(-300, -520, 600, 520, 14)} c="#241B2C" l={l} /><Forme d={rect(-316, -300, 632, 60, 10)} c="#2E2338" l={l} />
    <rect x={-290} y={-292} width={580} height={36} fill="#E9E2D6" />{Array.from({ length: 27 }, (_, i) => (i % 7 === 2 || i % 7 === 6 ? null : <rect key={i} x={-276 + i * 20.7} y={-292} width={11} height={22} fill="#15101C" />))}
    <Forme d={rect(-160, -486, 320, 130, 6)} c="#3A2A44" l={l} />
  </g>
);
export const Berceau: React.FC<B & { f?: number }> = ({ f = 0, l = LUM }) => (
  <g transform={`rotate(${2.4 * Math.sin(f * 0.05)} 0 0)`}>
    <path d="M-190 -20C-90 24 90 24 190 -20" stroke="#5A4038" strokeWidth={20} fill="none" strokeLinecap="round" />
    <Forme d="M-190 -250L190 -250L160 -50L-160 -50Z" c="#3E4778" l={l} /><Forme d={lisse([[-170, -248], [-100, -300], [20, -312], [120, -286], [172, -248], [0, -232]])} c="#8A90BE" l={l} />
    {Array.from({ length: 8 }, (_, i) => <rect key={i} x={-172 + i * 46} y={-250} width={10} height={200} fill="#5A4038" opacity={0.7} />)}
  </g>
);
export const Escalier: React.FC<B & { n?: number; m?: number; e?: number }> = ({ n = 9, m = 84, e = 110, l = LUM, c = '#2F2A44' }) => (
  <Forme c={c} l={l} d={poly([[0, 0], ...Array.from({ length: n }, (_, i) => [[i * e, -(i + 1) * m], [(i + 1) * e, -(i + 1) * m]] as [number, number][]).flat(), [n * e, 0]])} />
);
export const Sapin: React.FC<B & { f: number; k?: number; s?: number; neige?: boolean }> = ({ f, k = 1, s = 1, l = LUM, neige }) => (
  <g transform={`scale(${s})`}>
    <Forme d={rect(-24, -80, 48, 80, 6)} c="#4A3228" l={l} />
    {[0, 1, 2, 3].map((i) => <Forme key={i} d={lisse([[0, -700 + i * 0], [70 + i * 52, -470 + i * 128], [30, -492 + i * 128], [0, -474 + i * 128], [-30, -492 + i * 128], [-70 - i * 52, -470 + i * 128]].map(([a, b]) => [a, b] as [number, number]), 0.08)} c={melange('#1E4A40', '#12303A', i / 4)} l={l} />).reverse()}
    {neige && [0, 1, 2, 3].map((i) => <path key={`n${i}`} d={`M${-60 - i * 48} ${-478 + i * 128}C${-20 - i * 20} ${-520 + i * 120} ${20 + i * 20} ${-520 + i * 120} ${60 + i * 48} ${-478 + i * 128}`} stroke="#E6EDFF" strokeWidth={12} fill="none" strokeLinecap="round" opacity={0.75} />)}
    {k > 0 && Array.from({ length: 30 }, (_, i) => { const u = hasard(i + 2), y = -600 + u * 510, w = 40 + (u * 510) * 0.4, x = (hasard(i + 50) - 0.5) * 2 * w, o = k * (0.35 + 0.65 * Math.max(0, Math.sin(f * 0.09 + i * 1.7))); return <g key={i}><circle cx={x} cy={y} r={20} fill={i % 3 ? '#FFB24D' : '#FF7F6B'} opacity={0.22 * o} /><circle cx={x} cy={y} r={6.500} fill={i % 3 ? '#FFE7B0' : '#FFC3B0'} opacity={o} /></g>; })}
    <path d="M0 -742L11 -712L42 -710L18 -690L26 -660L0 -677L-26 -660L-18 -690L-42 -710L-11 -712Z" fill="#FFD98A" opacity={0.35 + 0.65 * k} />
  </g>
);
/** Téléphone tenu ou posé : écran lumineux ; enfants : contenu (repère centré, 300 × 620). */
export const Tel: React.FC<{ s?: number; k?: number; children?: React.ReactNode; fond?: string }> = ({ s = 1, k = 1, children, fond = '#141B36' }) => (
  <g transform={`scale(${s})`}><rect x={-168} y={-330} width={336} height={660} rx={54} fill="#0A0C16" stroke="#5D78B8" strokeWidth={4} /><rect x={-150} y={-312} width={300} height={624} rx={40} fill={melange('#0A0C16', fond, k)} />{k > 0.02 && <g opacity={k}>{children}</g>}<rect x={-44} y={-298} width={88} height={22} rx={11} fill="#05060C" /></g>
);
/** Bulle de message dans un téléphone. */
export const Msg: React.FC<{ x?: number; y: number; w: number; h?: number; t?: string; moi?: boolean; o?: number; taille?: number }> = ({ x = 0, y, w, h = 58, t, moi, o = 1, taille = 26 }) => (
  <g opacity={o} transform={`translate(${moi ? 134 - w + x : -134 + x} ${y})`}><rect width={w} height={h} rx={26} fill={moi ? C.a : '#2C365F'} />{t && <text x={w / 2} y={h / 2 + taille * 0.35} textAnchor="middle" fontFamily="Texte" fontWeight={600} fontSize={taille} fill={moi ? '#2A1408' : '#E8EDFF'}>{t}</text>}</g>
);
export const Valise: React.FC<B & { s?: number }> = ({ s = 1, l = LUM, c = '#5A3A34' }) => (
  <g transform={`scale(${s})`}><path d="M-44 -230L-44 -300L44 -300L44 -230" fill="none" stroke="#2B2230" strokeWidth={15} strokeLinejoin="round" /><Forme d={rect(-130, -234, 260, 220, 24)} c={c} l={l} />{[-70, 70].map((x) => <rect key={x} x={x - 10} y={-234} width={20} height={220} fill="#2B1A1C" opacity={0.7} />)}{[-96, 96].map((x) => <circle key={x} cx={x} cy={-8} r={12} fill="#1A1524" />)}</g>
);
export const Carton: React.FC<B & { w?: number; h?: number; t?: string; ouvert?: boolean }> = ({ w = 220, h = 170, t, ouvert, l = LUM, c = '#7A563C' }) => (
  <g><Forme d={rect(-w / 2, -h, w, h, 4)} c={c} l={l} /><rect x={-16} y={-h} width={32} height={ouvert ? 0 : h * 0.4} fill="#B9926A" opacity={0.5} />{ouvert && <Forme d={poly([[-w / 2, -h], [-w / 2 - 50, -h - 40], [-10, -h - 34], [0, -h]]) + poly([[w / 2, -h], [w / 2 + 50, -h - 40], [10, -h - 34], [0, -h]])} c={melange(c, '#000000', 0.2)} l={l} />}{t && <text y={-h * 0.36} textAnchor="middle" fontFamily="Texte" fontWeight={700} fontSize={34} fill="#2A1810">{t}</text>}</g>
);
export const Disque: React.FC<{ f: number; l?: Lum }> = ({ f, l = LUM }) => (
  <g><Forme d={rect(-190, -90, 380, 90, 14)} c="#4A3030" l={l} /><g transform="translate(-30 -100) scale(1 0.32)"><circle r={132} fill="#0C0D16" />{[110, 88, 66].map((r) => <circle key={r} r={r} fill="none" stroke="#3A4060" strokeWidth={2} />)}<circle r={36} fill={C.rose} /><g transform={`rotate(${f * 6})`}><rect x={-3} y={-34} width={6} height={20} fill="#FFFFFF" opacity={0.6} /><path d="M0 -128A128 128 0 0 1 60 -113L30 -57A64 64 0 0 0 0 -64Z" fill="#FFFFFF" opacity={0.09} /></g></g><path d="M150 -104L60 -118" stroke="#C9B9A8" strokeWidth={9} strokeLinecap="round" /><circle cx={150} cy={-104} r={16} fill="#8A7A72" /></g>
);
export const Miroir: React.FC<B & { w?: number; h?: number; children?: React.ReactNode; id?: string }> = ({ w = 330, h = 680, children, id = 'mi', l = LUM }) => (
  <g><Forme d={rect(-w / 2 - 22, -h - 22, w + 44, h + 44, w / 2)} c="#5A4038" l={l} /><defs><linearGradient id={`${id}g`} x1="0" x2="1" y1="0" y2="1"><stop offset="0" stopColor="#3C4A7C" /><stop offset="1" stopColor="#141A33" /></linearGradient><clipPath id={`${id}c`}><rect x={-w / 2} y={-h} width={w} height={h} rx={w / 2} /></clipPath></defs><rect x={-w / 2} y={-h} width={w} height={h} rx={w / 2} fill={`url(#${id}g)`} /><g clipPath={`url(#${id}c)`}>{children}<path d={poly([[-w * 0.4, -h], [-w * 0.1, -h], [-w * 0.5, 0], [-w * 0.8, 0]])} fill="#FFFFFF" opacity={0.07} /></g></g>
);
