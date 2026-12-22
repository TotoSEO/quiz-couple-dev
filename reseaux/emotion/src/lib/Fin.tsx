// Carte de fin : la marque, une ligne, l'adresse qui se tape au moment où elle est dite, un bouton. Tenue ≥ 1,5 s.
import React from 'react';
import { AbsoluteFill } from 'remotion';
import { Bloc, Plan, Scene, useFormat } from './moteur';
import { ease, flotte, hasard, prog, ressort, RESSORT } from './motion';
import { C, MARQUE, POLICE } from './theme';
import { Frappe } from './ui';

/** t : apparition. url : image où l'adresse est dite. La scène précédente s'ouvre en cercle depuis (x, y) : un objet à l'écran. */
export const Fin: React.FC<{ f: number; t: number; url: number; x?: number; y?: number; ligne?: string; pouls?: number }> = ({ f, t, url, x, y, ligne = MARQUE.ligne, pouls = 0 }) => {
  const F = useFormat();
  if (f < t) return null;
  const X = x ?? F.cx, Y = y ?? F.cy;
  const R = Math.hypot(Math.max(X, F.L - X), Math.max(Y, F.H - Y)) * 1.05 * prog(f, t, 14, ease.std);
  const k = Math.min(F.L, 1080) / 1080, portrait = F.H > F.L * 1.4;
  const l = ressort(f, t + 5, RESSORT.rebond), p = prog(f, t + 12, 12, ease.out), b = ressort(f, url + 16, RESSORT.vif);
  const recul = prog(f, t, 40, ease.out);
  return (
    <AbsoluteFill style={{ clipPath: `circle(${R}px at ${X}px ${Y}px)`, background: `linear-gradient(170deg, ${C.a}, ${C.aFonce})`, color: C.blanc, textAlign: 'center', fontFamily: POLICE.titre }}>
      {/* formes lentes en profondeur : la carte de fin reste une image vivante, sans gêner la lecture */}
      <Scene cam={{ x: 0, y: 0, z: 0, zoom: 1.25 - 0.25 * recul, rx: 0, ry: 9 * flotte(3, f), rz: 0 }}>
        {Array.from({ length: 9 }, (_, i) => {
          const a = (i / 9) * Math.PI * 2 + 0.3, d = 0.62 + 0.3 * hasard(i);
          return (
            <Plan key={i} x={Math.cos(a) * F.L * d} y={Math.sin(a) * F.H * d * 0.72 + (portrait ? F.H * 0.14 : 0) + 40 * flotte(i, f)} z={-500 + 520 * hasard(i + 20)} rz={hasard(i + 5) * 80 + f * 0.5 * (i % 2 ? 1 : -1)}>
              <Bloc w={150 + 190 * hasard(i + 9)} h={150 + 190 * hasard(i + 9)} style={{ borderRadius: i % 3 ? 50 : 200, background: i % 4 === 1 ? C.b : C.blanc, opacity: i % 4 === 1 ? 0.8 : 0.1 }} />
            </Plan>
          );
        })}
      </Scene>
      <div style={{ position: 'absolute', left: F.marge.cote, right: F.marge.cote, top: portrait ? F.marge.haut + 10 : F.H * 0.2 }}>
        <div style={{ fontSize: 128 * k, fontWeight: 800, letterSpacing: -3, lineHeight: 1, transform: `scale(${(0.6 + 0.4 * l) * (1 + 0.03 * pouls)})`, opacity: Math.min(1, l * 1.6) }}>{MARQUE.nom}</div>
        <div style={{ marginTop: 36 * k, fontFamily: POLICE.texte, fontWeight: 600, fontSize: 52 * k, lineHeight: 1.2, textWrap: 'balance', opacity: p, transform: `translateY(${(1 - p) * 30}px)` }}>{ligne}</div>
        <div style={{ margin: `${50 * k}px auto 0`, display: 'inline-block', whiteSpace: 'nowrap', background: C.blanc, color: C.encre, borderRadius: 30, padding: `${24 * k}px ${44 * k}px`, fontSize: 68 * k, lineHeight: 1.2, fontWeight: 700, opacity: prog(f, url - 6, 8, ease.out), boxShadow: '0 24px 60px rgba(10,10,40,0.3)' }}>
          <Frappe f={f} a={url} t={MARQUE.url} cps={30} />
        </div>
        <div>
          <div style={{ marginTop: 34 * k, display: 'inline-block', background: C.b, color: C.encre, borderRadius: 80, padding: `${26 * k}px ${56 * k}px`, fontSize: 52 * k, lineHeight: 1.2, fontWeight: 800, transform: `scale(${b})`, opacity: Math.min(1, b * 2) }}>{MARQUE.action}</div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
