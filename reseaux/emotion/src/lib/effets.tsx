// Effets d'accompagnement, tous reproductibles image par image. À doser : un effet fort par moment fort, pas plus.
import React from 'react';
import { AbsoluteFill } from 'remotion';
import { useFormat } from './moteur';
import { borne, ease, hasard, prog } from './motion';
import { C, POLICE } from './theme';

/** Grain léger : casse l'aspect numérique des aplats et des dégradés. */
export const Grain: React.FC<{ f: number; o?: number }> = ({ f, o = 0.05 }) => {
  const F = useFormat();
  const g = f % 7;
  return (
    <AbsoluteFill style={{ opacity: o, mixBlendMode: 'overlay', pointerEvents: 'none' }}>
      <svg width={F.L} height={F.H}>
        <filter id={`grain${g}`}>
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={2} seed={g} stitchTiles="stitch" />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width={F.L} height={F.H} filter={`url(#grain${g})`} />
      </svg>
    </AbsoluteFill>
  );
};

export const Vignette: React.FC<{ k?: number; rvb?: string }> = ({ k = 0.25, rvb = '10,12,30' }) => (
  <AbsoluteFill style={{ background: `radial-gradient(ellipse 80% 65% at 50% 50%, rgba(${rvb},0) 45%, rgba(${rvb},${0.75 * k}) 100%)` }} />
);

/** Voile du ton du fond derrière le texte, quand le décor est chargé. */
export const VoileTexte: React.FC<{ couleur: string; k?: number; bas?: number }> = ({ couleur, k = 0.8, bas }) => {
  const F = useFormat();
  return k <= 0.01 ? null : <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: bas ?? F.texte.haut + 520, background: `linear-gradient(to bottom, ${couleur} 55%, transparent)`, opacity: k }} />;
};

/** Éclair blanc : [image, force 0,1 à 0,5]. */
export const Eclair: React.FC<{ f: number; coups: [number, number][] }> = ({ f, coups }) => {
  let o = 0;
  for (const [t, a] of coups) if (f >= t && f < t + 10) o = Math.max(o, a * (1 - (f - t) / 10));
  return o > 0 ? <AbsoluteFill style={{ background: C.blanc, opacity: o }} /> : null;
};

/** Traits de vitesse : radiaux (zoom) ou horizontaux (fouet). k : intensité 0 → 1. */
export const TraitsVitesse: React.FC<{ f: number; k: number; couleur?: string; sens?: 0 | 1 | -1 }> = ({ f, k, couleur = C.blanc, sens = 0 }) => {
  const F = useFormat();
  if (k <= 0.03) return null;
  return (
    <svg width={F.L} height={F.H} style={{ position: 'absolute', inset: 0 }}>
      {Array.from({ length: sens ? 26 : 44 }, (_, i) => {
        if (sens) {
          const len = (300 + hasard(i + 3) * 700) * k;
          const x0 = ((hasard(i + 9) * 1600 + f * 140) % (F.L + 700)) - 300;
          return <rect key={i} x={sens > 0 ? x0 : F.L - x0 - len} y={hasard(i) * F.H} width={len} height={3 + hasard(i + 5) * 8} rx={4} fill={couleur} opacity={0.35 * k} />;
        }
        const a = (i / 44) * Math.PI * 2 + hasard(i) * 0.12;
        const r0 = F.L * 0.48 + hasard(i + 3) * 260 + ((f * 37 + i * 53) % 90), len = (180 + hasard(i + 9) * 380) * k;
        const c = Math.cos(a), s = Math.sin(a);
        return <line key={i} x1={F.cx + c * r0} y1={F.cy + s * r0} x2={F.cx + c * (r0 + len)} y2={F.cy + s * (r0 + len)} stroke={couleur} strokeWidth={(3 + hasard(i + 5) * 7) * k} strokeLinecap="round" opacity={0.5 * k} />;
      })}
    </svg>
  );
};

/** Traits qui partent en étoile d'un point (validation, clic, apparition). */
export const Eclats: React.FC<{ f: number; t: number; x: number; y: number; n?: number; r0?: number; r1?: number; couleur?: string; e?: number; duree?: number }> = ({ f, t, x, y, n = 12, r0 = 110, r1 = 300, couleur = C.b, e = 12, duree = 12 }) => {
  const F = useFormat();
  const p = (f - t) / duree;
  if (p < 0 || p > 1) return null;
  const a = ease.out(p);
  return (
    <svg width={F.L} height={F.H} style={{ position: 'absolute', inset: 0, overflow: 'visible' }}>
      {Array.from({ length: n }, (_, i) => {
        const g = (i / n) * 2 * Math.PI, ra = r0 + (r1 - r0) * a, rb = r0 + (r1 - r0) * Math.min(1, a * 1.6);
        return <line key={i} x1={x + Math.cos(g) * ra} y1={y + Math.sin(g) * ra} x2={x + Math.cos(g) * rb} y2={y + Math.sin(g) * rb} stroke={couleur} strokeWidth={e * (1 - p)} strokeLinecap="round" />;
      })}
    </svg>
  );
};

/** Anneau qui s'élargit (onde de choc). */
export const Onde: React.FC<{ f: number; t: number; x: number; y: number; r?: number; couleur?: string; e?: number; duree?: number }> = ({ f, t, x, y, r = 900, couleur = C.blanc, e = 40, duree = 16 }) => {
  const F = useFormat();
  const p = (f - t) / duree;
  if (p < 0 || p > 1) return null;
  const a = ease.out(p);
  return (
    <svg width={F.L} height={F.H} style={{ position: 'absolute', inset: 0 }}>
      <circle cx={x} cy={y} r={40 + r * a} fill="none" stroke={couleur} strokeWidth={e * (1 - a)} opacity={1 - p * 0.6} />
    </svg>
  );
};

export const Confettis: React.FC<{ f: number; t: number; x: number; y: number; n?: number; couleurs?: string[]; force?: number }> = ({ f, t, x, y, n = 60, couleurs = [C.b, C.blanc, C.a, C.aClair], force = 1 }) => {
  const F = useFormat();
  const p = f - t;
  if (p < 0 || p > 75) return null;
  return (
    <svg width={F.L} height={F.H} style={{ position: 'absolute', inset: 0 }}>
      {Array.from({ length: n }, (_, i) => {
        const a = -Math.PI / 2 + (hasard(i + 101) - 0.5) * Math.PI * 1.5, v = (18 + hasard(i * 3) * 30) * force, frein = 1 - Math.exp(-p / 22);
        const px = x + Math.cos(a) * v * 22 * frein + Math.sin(p / 6 + i) * 14, py = y + Math.sin(a) * v * 22 * frein + 0.16 * p * p;
        const w = 14 + hasard(i + 11) * 16, h = 8 + hasard(i + 13) * 10;
        return <rect key={i} x={-w / 2} y={-h / 2} width={w} height={h * Math.abs(Math.cos(p / 4 + i)) + 1} rx={2} fill={couleurs[i % couleurs.length]} opacity={1 - borne((p - 50) / 25)} transform={`translate(${px},${py}) rotate(${p * (8 + hasard(i + 7) * 20) * (i % 2 ? 1 : -1)})`} />;
      })}
    </svg>
  );
};

/** Mot qui claque : arrive grossi et flou, se pose en 5 images, tient. Un seul mot, sur un temps fort. */
export const Claque: React.FC<{ f: number; a: number; z: number; t: string; x?: number; y: number; taille?: number; couleur?: string; ombre?: string; rot?: number; pouls?: number }> = ({ f, a, z, t, x, y, taille = 170, couleur = C.blanc, ombre, rot = -4, pouls = 0 }) => {
  const F = useFormat();
  if (f < a || f > z + 6) return null;
  const p = prog(f, a, 5, ease.out), e = prog(f, z, 6, ease.in);
  const flou = (1 - p) * 14 + e * 16;
  return (
    <div
      style={{
        position: 'absolute', left: (x ?? F.cx) - F.L / 2, width: F.L, top: y - taille / 2, textAlign: 'center', whiteSpace: 'nowrap', fontFamily: POLICE.titre, fontWeight: 800, fontSize: taille, lineHeight: 1,
        letterSpacing: -taille * 0.02, color: couleur, opacity: borne(p * 1.5) * (1 - e), transform: `rotate(${rot}deg) scale(${(2.4 - 1.4 * p) * (1 + 0.06 * pouls) * (1 + e * 0.4)})`,
        filter: flou > 0.5 ? `blur(${flou.toFixed(1)}px)` : undefined, textShadow: ombre ? `${taille * 0.05}px ${taille * 0.06}px 0 ${ombre}` : undefined,
      }}
    >
      {t}
    </div>
  );
};

/** Tranches décalées et couleurs séparées, à réserver à 3–6 images (coûteux : les enfants sont rendus une fois par tranche). */
export const Glitch: React.FC<{ f: number; k: number; children: React.ReactNode }> = ({ f, k, children }) => {
  const F = useFormat();
  if (k <= 0.02) return <AbsoluteFill>{children}</AbsoluteFill>;
  const d = 18 * k;
  const bords = [0, ...Array.from({ length: 6 }, (_, i) => hasard(f * 13 + i * 7) * F.H).sort((a, b) => a - b), F.H];
  const canal = (v: string, r: string) => <feColorMatrix in="SourceGraphic" type="matrix" values={v} result={r} />;
  return (
    <AbsoluteFill>
      {/* L'image nette dessous : les tranches décalées ne découvrent jamais un bord vide. */}
      <AbsoluteFill>{children}</AbsoluteFill>
      <svg width={0} height={0} style={{ position: 'absolute' }}>
        <filter id="rvb" x="-5%" y="-5%" width="110%" height="110%" colorInterpolationFilters="sRGB">
          {canal('1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0', 'r')}
          <feOffset in="r" dx={-d} result="r2" />
          {canal('0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0', 'v')}
          {canal('0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0', 'b')}
          <feOffset in="b" dx={d} result="b2" />
          <feBlend in="r2" in2="v" mode="screen" result="rv" />
          <feBlend in="rv" in2="b2" mode="screen" />
        </filter>
      </svg>
      {bords.slice(0, -1).map((y, i) => {
        const r = hasard(f * 31 + i * 17);
        return <AbsoluteFill key={i} style={{ clipPath: `inset(${y}px 0 ${F.H - bords[i + 1]}px 0)`, transform: `translateX(${r < 0.45 ? 0 : (r - 0.7) * 160 * k}px)`, filter: 'url(#rvb)' }}>{children}</AbsoluteFill>;
      })}
    </AbsoluteFill>
  );
};
