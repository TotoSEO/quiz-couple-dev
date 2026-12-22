// Transitions. Règle : une transition prolonge un mouvement ou une forme déjà à l'image, elle n'est pas un effet posé.
// Les coupes au coup de fouet se font avec la caméra : creerCamera(...).coupe(f, …) (camera.ts).
import React from 'react';
import { AbsoluteFill } from 'remotion';
import { useFormat } from './moteur';
import { borne, ease, prog } from './motion';

/**
 * Volet de couleur qui traverse l'écran. À l'image `t`, il couvre tout : changer de scène à cet instant précis.
 * Deux couleurs donnent un liseré. sens +1 : vers la droite.
 */
export const Volet: React.FC<{ f: number; t: number; couleurs: string[]; duree?: number; sens?: 1 | -1; vertical?: boolean; pente?: number }> = ({ f, t, couleurs, duree = 22, sens = 1, vertical, pente = 12 }) => {
  const F = useFormat();
  const D = duree / 2;
  if (f < t - D - 4 || f > t + D + 4) return null;
  const L = (vertical ? F.H : F.L) + 2 * Math.tan((pente * Math.PI) / 180) * (vertical ? F.L : F.H);
  return (
    <AbsoluteFill style={{ overflow: 'hidden' }}>
      {couleurs.map((c, i) => {
        // chaque bande entre en décélérant, sort en accélérant ; les suivantes sont décalées (couvertes par la dernière à t)
        const d = (couleurs.length - 1 - i) * -2;
        const p = f < t ? prog(f, t - D + d, D, ease.out) - 1 : prog(f, t + (couleurs.length - 1 - i) * 2, D, ease.in);
        return (
          <div
            key={i}
            style={{
              position: 'absolute', background: c, [vertical ? 'top' : 'left']: `calc(50% - ${L / 2}px)`, [vertical ? 'height' : 'width']: L,
              [vertical ? 'left' : 'top']: -200, [vertical ? 'right' : 'bottom']: -200, transform: `${vertical ? `translateY(${p * sens * L * 1.05}px) skewY` : `translateX(${p * sens * L * 1.05}px) skewX`}(${-pente * sens}deg)`,
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

/** Nouvelle scène révélée par un cercle qui grandit depuis (x, y) : partir d'un objet cliqué, d'un point, d'un bouton. */
export const Iris: React.FC<{ f: number; t: number; x: number; y: number; duree?: number; children: React.ReactNode }> = ({ f, t, x, y, duree = 16, children }) => {
  const F = useFormat();
  if (f < t) return null;
  const R = Math.hypot(Math.max(x, F.L - x), Math.max(y, F.H - y)) * 1.05;
  const p = ease.std(borne((f - t) / duree));
  return <AbsoluteFill style={{ clipPath: p < 1 ? `circle(${R * p}px at ${x}px ${y}px)` : undefined }}>{children}</AbsoluteFill>;
};

/** Changement de mise au point : flou (px) du plan qui part et de celui qui arrive autour de l'image t. */
export const miseAuPoint = (f: number, t: number, duree = 16, max = 18) => {
  const p = ease.std(borne((f - t + duree / 2) / duree));
  return { part: p * max, arrive: (1 - p) * max, p };
};
