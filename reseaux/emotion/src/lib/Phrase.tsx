// La phrase dite est la typographie principale : elle s'écrit en grand, mot par mot, du flou au net, au rythme de la
// voix. Un mot-clé prend la couleur d'accent et se souligne. Un trait de progression avance sous la ligne.
import React from 'react';
import { useFormat } from './moteur';
import { AVANCE, ENTREE, SORTIE, type LignePlan, type Mot } from './mots';
import { ease, prog } from './motion';
import { POLICE, type ThemeTexte } from './theme';

/** Espaces insécables devant ! ? : ; et » : sinon la ponctuation tombe seule à la ligne. */
export const francais = (t: string) => t.replace(/ ?([!?:;»])/g, '\u00A0$1').replace(/« ?/g, '«\u00A0');

const taille = (signes: number) => (signes <= 14 ? 116 : signes <= 24 ? 104 : signes <= 36 ? 92 : signes <= 52 ? 82 : 72);

export const Phrase: React.FC<{
  f: number; MOTS: Mot[]; plan: LignePlan[]; theme: (f: number) => ThemeTexte; langue?: 'fr' | 'autre';
  /** Le texte suit la caméra avec un léger retard : il fait partie de l'image au lieu d'être collé dessus. */
  retard?: { x: number; y: number };
  progression?: boolean;
}> = ({ f, MOTS, plan, theme, langue = 'fr', retard = { x: 0, y: 0 }, progression = true }) => {
  const F = useFormat();
  const th = theme(f);
  return (
    <>
      {plan.map((l, k) => {
        if (f < l.debut - 1 || f > l.fin + SORTIE) return null;
        const e = Number.isFinite(l.fin) ? prog(f, l.fin, SORTIE, ease.in) : 0;
        const idx = Array.from({ length: l.a - l.de + 1 }, (_, i) => l.de + i);
        const mot = (i: number) => {
          let t = MOTS[i].t;
          if (l.cite && i === l.de) t = `« ${t}`;
          if (l.cite && i === l.a) t = `${t} »`;
          return langue === 'fr' ? francais(t) : t;
        };
        const s = l.taille ?? taille(idx.reduce((n, i) => n + mot(i).length + 1, 0));
        const t0 = MOTS[l.de].f, t1 = Math.max(t0 + 1, MOTS[l.a].fe);
        const dit = Math.min(1, Math.max(0, (f - t0) / (t1 - t0)));
        const TW = 240;
        return (
          <div
            key={k}
            style={{
              position: 'absolute', left: F.texte.marge, right: F.texte.marge, top: l.haut ?? F.texte.haut,
              transform: `translate(${retard.x}px, ${retard.y - 50 * e}px)`, opacity: 1 - e, filter: e > 0.01 ? `blur(${(e * 14).toFixed(1)}px)` : undefined,
            }}
          >
            <div style={{ textAlign: 'center', textWrap: 'balance', fontFamily: POLICE.titre, fontWeight: 800, fontSize: s, lineHeight: 1.08, letterSpacing: -s * 0.02 }}>
              {idx.map((i) => {
                const at = Math.max(MOTS[i].f - AVANCE, l.debut);
                const p = prog(f, at, ENTREE, ease.out);
                const hl = !!l.accent?.includes(i);
                const m = hl ? prog(f, at + 5, 9, ease.out) : 0;
                return (
                  <React.Fragment key={i}>
                  <span
                    style={{
                      display: 'inline-block', position: 'relative', isolation: 'isolate', whiteSpace: 'pre',
                      color: hl ? th.accent : th.encre, opacity: Math.min(1, p * 1.5), transform: `translateY(${(1 - p) * 26}px)`,
                      filter: p < 0.99 ? `blur(${(12 * (1 - p)).toFixed(1)}px)` : undefined, textShadow: `0 0 ${s * 0.3}px ${th.halo}, 0 0 ${s * 0.12}px ${th.halo}`,
                    }}
                  >
                    {m > 0 && (
                      <span
                        style={{
                          position: 'absolute', left: -s * 0.05, right: -s * 0.05, bottom: s * 0.04, height: s * 0.26, background: th.trait, borderRadius: s * 0.1,
                          transform: `scaleX(${m}) rotate(-1deg)`, transformOrigin: 'left center', zIndex: -1,
                        }}
                      />
                    )}
                    {mot(i)}
                  </span>{' '}
                  </React.Fragment>
                );
              })}
            </div>
            {progression && (
              <div style={{ position: 'relative', width: TW, height: 14, margin: `${Math.round(s * 0.22)}px auto 0`, opacity: prog(f, l.debut, 8, ease.out) }}>
                <div style={{ position: 'absolute', left: 0, right: 0, top: 4, height: 6, borderRadius: 3, background: th.piste }} />
                <div style={{ position: 'absolute', left: 0, width: TW * dit, top: 4, height: 6, borderRadius: 3, background: th.accent }} />
                <div style={{ position: 'absolute', left: TW * dit - 8, top: -1, width: 16, height: 16, borderRadius: 8, background: th.accent }} />
              </div>
            )}
          </div>
        );
      })}
    </>
  );
};
