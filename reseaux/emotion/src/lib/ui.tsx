// Éléments d'interface à poser dans le monde 3D (dans un Plan). Repère centré sur l'origine, tailles en px du monde.
import React from 'react';
import { Bloc } from './moteur';
import { borne, ease, prog } from './motion';
import { C, POLICE } from './theme';

const OMBRE = '0 30px 70px rgba(12,14,40,0.28), 0 6px 18px rgba(12,14,40,0.14)';

export const Carte: React.FC<{ w: number; h: number; fond?: string; rayon?: number; children?: React.ReactNode; style?: React.CSSProperties }> = ({ w, h, fond = C.blanc, rayon = 40, children, style }) => (
  <Bloc w={w} h={h} style={{ background: fond, borderRadius: rayon, boxShadow: OMBRE, padding: 36, fontFamily: POLICE.texte, color: C.encre, ...style }}>{children}</Bloc>
);

/** Téléphone face avant, écran w × h (contenu en repère haut gauche). Grand et lisible : au moins 60 % de la largeur. */
export const Telephone: React.FC<{ w?: number; h?: number; fond?: string; children?: React.ReactNode }> = ({ w = 560, h = 1160, fond = C.papier, children }) => {
  const b = w * 0.03;
  return (
    <Bloc w={w + 2 * b} h={h + 2 * b} style={{ background: C.encre, borderRadius: w * 0.15, boxShadow: `${OMBRE}, inset 0 0 0 3px #3A3D4D` }}>
      <div style={{ position: 'absolute', left: b, top: b, width: w, height: h, borderRadius: w * 0.12, overflow: 'hidden', background: fond }}>
        {children}
        <div style={{ position: 'absolute', left: '50%', top: w * 0.035, width: w * 0.28, height: w * 0.075, marginLeft: -w * 0.14, borderRadius: w * 0.04, background: C.encre }} />
      </div>
    </Bloc>
  );
};

/** Texte tapé lettre par lettre, de l'image a, à cps signes par seconde. Le bloc garde sa taille finale (rien ne saute). */
export const Frappe: React.FC<{ f: number; a: number; t: string; cps?: number; style?: React.CSSProperties }> = ({ f, a, t, cps = 26, style }) => {
  const n = Math.floor(borne(((f - a) / 30) * cps, 0, t.length));
  return (
    <span style={style}>
      {t.slice(0, n)}
      <span style={{ opacity: n < t.length && n > 0 ? 1 : 0, borderLeft: '0.08em solid currentColor', marginRight: '-0.08em' }} />
      <span style={{ opacity: 0 }}>{t.slice(n)}</span>
    </span>
  );
};
/** Image où une frappe est finie (pour caler la suite et compter 1,5 s de lecture). */
export const finFrappe = (a: number, t: string, cps = 26) => Math.ceil(a + (t.length / cps) * 30);

/** Compteur à rouleaux : les chiffres tournent et s'arrêtent, les unités en dernier. */
export const Compteur: React.FC<{ f: number; a: number; valeur: number; taille: number; couleur?: string; duree?: number; prefixe?: string; suffixe?: string }> = ({ f, a, valeur, taille, couleur = C.encre, duree = 34, prefixe = '', suffixe = '' }) => {
  const signes = valeur.toLocaleString('fr-FR').split('');
  const st: React.CSSProperties = { fontFamily: POLICE.titre, fontWeight: 800, fontSize: taille, lineHeight: 1, color: couleur, fontVariantNumeric: 'tabular-nums' };
  return (
    <div style={{ display: 'flex', justifyContent: 'center', ...st }}>
      <span style={{ whiteSpace: 'pre' }}>{prefixe}</span>
      {signes.map((s, i) => {
        if (!/\d/.test(s)) return <span key={i} style={{ whiteSpace: 'pre' }}>{s}</span>;
        const p = prog(f, a + i * 3, duree, ease.out), tours = 10 + Number(s), y = p * tours;
        return (
          <span key={i} style={{ position: 'relative', display: 'inline-block', width: '0.62em', height: '1em', overflow: 'hidden' }}>
            {[Math.floor(y), Math.floor(y) + 1].map((n) => (
              <span key={n} style={{ position: 'absolute', left: 0, right: 0, textAlign: 'center', top: `${n - y}em`, filter: p > 0 && p < 0.7 ? `blur(${taille * 0.02}px)` : undefined }}>{n % 10}</span>
            ))}
          </span>
        );
      })}
      <span style={{ whiteSpace: 'pre' }}>{suffixe}</span>
    </div>
  );
};

/** Bouton qui s'enfonce à l'image `clic`. */
export const Bouton: React.FC<{ f: number; t: string; clic?: number; w?: number; h?: number; fond?: string; couleur?: string }> = ({ f, t, clic = Infinity, w = 520, h = 130, fond = C.a, couleur = C.blanc }) => {
  const k = Number.isFinite(clic) ? prog(f, clic - 3, 3, ease.in) * (1 - prog(f, clic + 2, 8, ease.back)) : 0;
  return (
    <Bloc w={w} h={h} style={{ background: fond, color: couleur, borderRadius: h / 2, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: POLICE.titre, fontWeight: 700, fontSize: h * 0.36, whiteSpace: 'nowrap', transform: `scale(${1 - 0.07 * k})`, boxShadow: `0 ${18 * (1 - k)}px ${40 * (1 - k)}px rgba(12,14,40,0.25)` }}>
      {t}
    </Bloc>
  );
};

/** Flèche de curseur, pointe sur l'origine. */
export const Curseur: React.FC<{ s?: number }> = ({ s = 1 }) => (
  <svg width={90 * s} height={110 * s} viewBox="0 0 90 110" style={{ position: 'absolute', left: 0, top: 0, filter: 'drop-shadow(0 8px 12px rgba(0,0,0,0.3))' }}>
    <path d="M4 4 L4 84 L25 66 L40 101 L56 94 L41 60 L70 58 Z" fill={C.encre} stroke={C.blanc} strokeWidth={6} strokeLinejoin="round" />
  </svg>
);
