// Textes sans voix (vidéo musicale ou muette). Une ligne = une information, tenue au moins 1,5 s une fois écrite
// (0,3 s par mot au-delà de 5) : « v verif <id> » le contrôle sur la liste TITRES exportée par cues.ts.
import React from 'react';
import { useFormat } from './moteur';
import { ease, prog } from './motion';
import { francais } from './Phrase';
import { POLICE, type ThemeTexte } from './theme';
import { ECART, POSE, type Titre } from './types';

export const Titres: React.FC<{ f: number; titres: Titre[]; theme: (f: number) => ThemeTexte; retard?: { x: number; y: number } }> = ({ f, titres, theme, retard = { x: 0, y: 0 } }) => {
  const F = useFormat();
  const th = theme(f);
  const large = F.L - 2 * F.texte.marge;
  const ajuste = (ls: string[], max: number, min: number) => Math.round(Math.max(min, Math.min(max, large / Math.max(...ls.map((l) => l.length * 0.53)))));
  return (
    <>
      {titres.map((l, k) => {
        if (f < l.a - 1 || f > l.z + 7) return null;
        const e = prog(f, l.z, 7, ease.in);
        const rangs = l.t.split('|').map((r) => francais(r.trim()));
        const petits = l.petit ? l.petit.split(' ') : [];
        const s = l.taille ?? ajuste(rangs, 124, 72);
        const sp = l.petit ? ajuste([l.petit], 58, 40) : 0;
        const accents = (l.accent ?? '').split(' ').filter(Boolean);
        const nu = (w: string) => w.replace(/[\u00A0.,:;!?…«»]/g, '');
        let i = 0;
        const mot = (w: string, grand: boolean) => {
          const at = l.a + i++ * ECART;
          const p = prog(f, at, POSE, ease.emph);
          const hl = grand && accents.some((x) => nu(x) === nu(w));
          const m = hl ? prog(f, at + 6, 10, ease.out) : 0;
          const S = grand ? s : sp;
          return (
            <span
              key={i}
              style={{
                display: 'inline-block', position: 'relative', isolation: 'isolate', margin: `0 ${S * 0.11}px`, whiteSpace: 'pre', fontSize: S, color: hl ? th.accent : th.encre,
                fontFamily: grand ? POLICE.titre : POLICE.texte, fontWeight: grand ? 800 : 600, opacity: Math.min(1, p * 1.6) * (grand ? 1 : 0.8),
                transform: `translateY(${(1 - p) * S * 0.75}px) rotate(${(1 - p) * 5}deg)`, textShadow: `0 0 ${S * 0.28}px ${th.halo}, 0 0 ${S * 0.1}px ${th.halo}`,
              }}
            >
              {m > 0 && <span style={{ position: 'absolute', left: -S * 0.06, right: -S * 0.06, bottom: S * 0.04, height: S * 0.26, background: th.trait, borderRadius: S * 0.1, transform: `scaleX(${m}) rotate(-1deg)`, transformOrigin: 'left center', zIndex: -1 }} />}
              {w}
            </span>
          );
        };
        return (
          <div
            key={k}
            style={{
              position: 'absolute', left: F.texte.marge, right: F.texte.marge, top: l.haut ?? F.texte.haut, textAlign: 'center',
              transform: `translate(${retard.x}px, ${retard.y - 120 * e}px) scale(${1 - 0.06 * e})`, opacity: 1 - e, filter: e > 0.01 ? `blur(${(e * 10).toFixed(1)}px)` : undefined,
            }}
          >
            {petits.length > 0 && <div style={{ lineHeight: 1.15, marginBottom: 12 }}>{petits.map((w) => mot(w, false))}</div>}
            {rangs.map((r, j) => <div key={j} style={{ lineHeight: 1.05, letterSpacing: -s * 0.02, whiteSpace: 'nowrap' }}>{r.split(' ').filter(Boolean).map((w) => mot(w, true))}</div>)}
          </div>
        );
      })}
    </>
  );
};
