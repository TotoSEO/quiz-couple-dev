// Identité des reels « émotion » de Quiz Couple : la nuit, une lumière chaude, un peu de froid.
export const C = {
  encre: '#0B0D17', encre2: '#8E97B8', blanc: '#FFF6EA', papier: '#F4F1EA',
  nuit: '#0A0D1A', nuit2: '#1A2240',
  a: '#FFB36B', aClair: '#FFD9A8', aFonce: '#C9713A',
  b: '#FFC58A',
  ok: '#7FC8A0', non: '#E4637C',
  rose: '#E4637C', froid: '#7F9BE0',
};
export const POLICE = { titre: "'Fraunces', Georgia, serif", texte: "'Texte', Arial, sans-serif" };
export const MARQUE = { nom: 'Quiz Couple', ligne: 'Test your relationship', url: 'quiz-couple.com', action: '' };

/** Couleurs du texte selon le fond. halo : même ton que le fond, pour rester lisible sur un décor chargé. */
export type ThemeTexte = { encre: string; accent: string; trait: string; halo: string; piste: string };
const nuit: ThemeTexte = { encre: C.blanc, accent: C.a, trait: C.aFonce, halo: 'rgba(8,10,22,0.92)', piste: 'rgba(255,255,255,0.2)' };
export const TT: Record<'clair' | 'nuit' | 'accent', ThemeTexte> = { clair: nuit, nuit, accent: nuit };

const rvb = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
/** Mélange deux couleurs #RRGGBB. */
export const melange = (a: string, b: string, t: number) => {
  const A = rvb(a), B = rvb(b);
  return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * Math.min(1, Math.max(0, t))).toString(16).padStart(2, '0')).join('');
};
export const voile = (h: string, o: number) => `rgba(${rvb(h).join(',')},${o})`;
