// Les deux personnages : deux silhouettes faites d'ombre et de lumière, sans visage, pour que chacun s'y voie.
// Chaque partie du corps est dessinée trois fois : son liseré chaud d'un côté, son liseré froid de l'autre, puis son
// volume sombre. C'est ce liseré qui dit d'où vient la lumière de la scène.
// Repère : pieds à y = 0, vers le haut = négatif, 700 px de haut debout. De profil, le personnage regarde à droite.
import React from 'react';
import { Partie, Volumes, type Lum } from './trait';
export type { Lum } from './trait';

export type Pose = {
  /** Bassin : décalage du centre et hauteur au-dessus du sol (défaut : calculée pour que les pieds touchent le sol). */
  x?: number; h?: number;
  torse?: number; cou?: number; tete?: number;
  /** [épaule, coude] et [hanche, genou], en degrés : 0 = vers le bas, positif = vers l'avant (de profil) ou l'extérieur (de dos). */
  bg?: [number, number]; bd?: [number, number]; jg?: [number, number]; jd?: [number, number];
  /** Pointe du pied, en degrés. */
  pg?: number; pd?: number;
  /** Raccourci des avant-bras (1 = pleine longueur) : bras croisés, mains devant soi, vus de profil. */
  av?: number;
};
type P = [number, number];
const R = Math.PI / 180;
const va = (p: P, a: number, l: number): P => [p[0] + Math.sin(a * R) * l, p[1] + Math.cos(a * R) * l];
const n1 = (v: number) => v.toFixed(1);

/** Membre : deux cercles reliés par leurs tangentes. */
export const membre = (a: P, b: P, ra: number, rb: number) => {
  const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = (b[1] - a[1]) / d, ny = -(b[0] - a[0]) / d;
  return `M${n1(a[0] + nx * ra)} ${n1(a[1] + ny * ra)}L${n1(b[0] + nx * rb)} ${n1(b[1] + ny * rb)}A${rb} ${rb} 0 0 1 ${n1(b[0] - nx * rb)} ${n1(b[1] - ny * rb)}L${n1(a[0] - nx * ra)} ${n1(a[1] - ny * ra)}A${ra} ${ra} 0 0 1 ${n1(a[0] + nx * ra)} ${n1(a[1] + ny * ra)}Z`;
};
/** Courbe fermée qui passe par les points (Catmull-Rom). */
export const lisse = (pts: P[], k = 0.18) => {
  const n = pts.length, q = (i: number) => pts[(i + n) % n];
  let d = `M${n1(pts[0][0])} ${n1(pts[0][1])}`;
  for (let i = 0; i < n; i++) {
    const [a, b, c, e] = [q(i - 1), q(i), q(i + 1), q(i + 2)];
    d += `C${n1(b[0] + (c[0] - a[0]) * k)} ${n1(b[1] + (c[1] - a[1]) * k)} ${n1(c[0] - (e[0] - b[0]) * k)} ${n1(c[1] - (e[1] - b[1]) * k)} ${n1(c[0])} ${n1(c[1])}`;
  }
  return d + 'Z';
};

export type Style = {
  sexe?: 'f' | 'h';
  /** Cheveux : long, chignon, carre, court, queue, blanc (âge), chauve. */
  cheveux?: 'long' | 'chignon' | 'carre' | 'court' | 'queue';
  robe?: boolean; manteau?: boolean; age?: boolean; enfant?: boolean;
  /** Teintes sombres du haut, du bas, de la peau et des cheveux. */
  haut?: string; bas?: string; peau?: string; poil?: string;
};
const TEINTES = {
  f: { haut: '#5A2438', bas: '#2B1A2C', peau: '#4B3038', poil: '#1D1220' },
  h: { haut: '#26365C', bas: '#161C31', peau: '#46323A', poil: '#141420' },
};

/** Enveloppe convexe de cercles [x, y, r] : jupe, pan de manteau, couverture. */
export const enveloppe = (cs: [number, number, number][]) => {
  const pts: P[] = [];
  for (const [x, y, r] of cs) for (let i = 0; i < 20; i++) pts.push([x + r * Math.cos((i / 20) * 2 * Math.PI), y + r * Math.sin((i / 20) * 2 * Math.PI)]);
  pts.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cr = (o: P, a: P, b: P) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const moitie = (q: P[]) => { const h: P[] = []; for (const x of q) { while (h.length > 1 && cr(h[h.length - 2], h[h.length - 1], x) <= 0) h.pop(); h.push(x); } h.pop(); return h; };
  const h = [...moitie(pts), ...moitie([...pts].reverse())];
  return 'M' + h.map((q) => `${n1(q[0])} ${n1(q[1])}`).join('L') + 'Z';
};

const L = { torse: 205, cou: 30, bras: 128, avant: 112, cuisse: 166, tibia: 160 };

/** Points du squelette : utiles pour poser un objet dans une main ou faire se toucher deux personnages. */
export const squelette = (p: Pose, vue: 'profil' | 'dos', st: Style = {}) => {
  const f = (st.sexe ?? 'f') === 'f', larg = vue === 'dos' ? (f ? 47 : 58) : 0, han = vue === 'dos' ? 26 : 0;
  const cotes = (s: 1 | -1, hip: P) => {
    const j = s > 0 ? p.jd ?? [0, 0] : p.jg ?? [0, 0];
    const a: P = [hip[0] + s * han, hip[1]], sg = vue === 'dos' ? s : 1;
    const g = va(a, sg * j[0], L.cuisse), c = va(g, sg * (j[0] - j[1]), L.tibia);
    return { a, g, c };
  };
  const sol = (h: P) => Math.max(cotes(1, h).c[1], cotes(-1, h).c[1]) + 18;
  const hip0: P = [p.x ?? 0, 0], hip: P = [hip0[0], p.h !== undefined ? -p.h : -sol(hip0)];
  const t = p.torse ?? 0, e0 = va(hip, 180 - t, L.torse) as P;
  const brasDe = (s: 1 | -1) => {
    const b = s > 0 ? p.bd ?? [6, 8] : p.bg ?? [6, 8], sg = vue === 'dos' ? s : 1;
    const a: P = vue === 'dos' ? [e0[0] + s * larg * Math.cos(t * R), e0[1] + 18 + s * larg * Math.sin(t * R)] : [e0[0], e0[1] + 16];
    const k = va(a, sg * b[0], L.bras), m = va(k, sg * (b[0] + b[1]), L.avant * (p.av ?? 1)), main = va(m, sg * (b[0] + b[1]), 16);
    return { a, k, m, main };
  };
  const cou = va(e0, 180 - t - (p.cou ?? 0), L.cou), tete = va(cou, 180 - t - (p.cou ?? 0) - (p.tete ?? 0) * 0.3, 44);
  return { hip, epaules: e0, cou, tete, inclTete: t + (p.cou ?? 0) + (p.tete ?? 0), jd: cotes(1, hip), jg: cotes(-1, hip), bd: brasDe(1), bg: brasDe(-1) };
};

// Tête et cheveux : des points dans le repère de la tête (centre 0, 0), pour que les cheveux longs tombent toujours
// vers le bas, même quand la tête se penche ou se renverse.
const TETE_P: P[] = [[-8, -53], [16, -55], [35, -42], [42, -22], [41, -6], [51, 11], [49, 17], [43, 19], [46, 26], [42, 31], [43, 37], [40, 44], [28, 52], [12, 48], [-2, 40], [-26, 40], [-42, 18], [-45, -10], [-34, -40]];
const TETE_D: P[] = [[0, -54], [28, -46], [41, -18], [38, 14], [24, 40], [0, 49], [-24, 40], [-38, 14], [-41, -18], [-28, -46]];
const CHEV: Record<string, P[]> = {
  courtP: [[-10, -60], [16, -63], [38, -50], [44, -33], [30, -37], [15, -33], [8, -20], [0, -9], [-7, -2], [-13, 14], [-22, 30], [-36, 32], [-49, 8], [-51, -18], [-40, -46]],
  longP: [[-8, -61], [20, -62], [40, -46], [45, -26], [34, -32], [20, -22], [12, -4], [8, 18], [2, 40], [-10, 54], [-36, 56], [-52, 30], [-55, -6], [-44, -42]],
  carreP: [[-8, -61], [20, -62], [40, -46], [45, -26], [34, -32], [21, -20], [16, 6], [16, 34], [12, 60], [-14, 68], [-46, 62], [-57, 30], [-56, -8], [-44, -42]],
  tireP: [[-8, -59], [20, -60], [39, -44], [43, -28], [26, -32], [10, -22], [-2, -4], [-12, 16], [-26, 30], [-42, 22], [-50, -4], [-40, -42]],
  courtD: [[0, -61], [32, -50], [46, -20], [43, 10], [33, 31], [14, 39], [-14, 39], [-33, 31], [-43, 10], [-46, -20], [-32, -50]],
  longD: [[0, -62], [36, -52], [52, -20], [52, 20], [50, 60], [0, 70], [-50, 60], [-52, 20], [-52, -20], [-36, -52]],
  carreD: [[0, -62], [38, -52], [55, -18], [56, 24], [53, 62], [24, 70], [-24, 70], [-53, 62], [-56, 24], [-55, -18], [-38, -52]],
};
type Rep = (p: P) => P;
const cheveux = (vue: 'profil' | 'dos', st: Style, tete: Rep, vent: number, t: number): { arriere?: string; avant: string } => {
  const k = st.cheveux ?? (st.sexe === 'h' ? 'court' : 'long'), S = vue === 'dos' ? 'D' : 'P';
  const L_ = (n: string) => lisse(CHEV[n].map(tete));
  // mèche qui pend depuis un point de la tête : dans le repère du monde, pas dans celui de la tête
  const pend = (a: P, b: P, l: number, ouv: number, ondule = 0) => {
    const A = tete(a), B = tete(b), v = -vent;
    const w = (y: number, d: number): P => [d, y];
    return lisse([A, B, w(B[1] + l * 0.4, B[0] + ouv * 0.5 + v * 0.4), w(B[1] + l * 0.75, B[0] + ouv + v * 0.9 + ondule), w(B[1] + l, (A[0] + B[0]) / 2 + ouv * 0.3 + v * 1.3 + ondule), w(A[1] + l * 0.78, A[0] - ouv + v * 1.1 + ondule), w(A[1] + l * 0.4, A[0] - ouv * 0.6 + v * 0.5)]);
  };
  const on = Math.sin(t * 0.05) * 3;
  if (k === 'court') return { avant: L_('court' + S) };
  if (k === 'carre') return { avant: L_('carre' + S) };
  if (k === 'chignon') return vue === 'dos'
    ? { avant: L_('courtD') + lisse(([[0, -36], [22, -24], [22, -4], [0, 6], [-22, -4], [-22, -24]] as P[]).map(tete)) }
    : { avant: L_('tireP') + lisse(([[-40, -44], [-62, -52], [-80, -34], [-76, -10], [-54, -2], [-40, -14]] as P[]).map(tete)) };
  if (k === 'queue') return vue === 'dos'
    ? { avant: L_('courtD') + pend([-14, -14], [14, -14], 150, 8, on) }
    : { arriere: pend([-58, -30], [-36, -34], 150, 9, on), avant: L_('tireP') };
  return vue === 'dos'
    ? { avant: L_('longD') + pend([-50, 10], [50, 10], 150, 10, on) }
    : { avant: L_('longP') + pend([-54, -4], [-4, 26], 150, 6, on) };
};

/** De face : la masse des cheveux derrière la tête, une frange devant. */
const chevFace = (st: Style, tete: Rep, t: number): { arriere?: string; avant: string } => {
  const k = st.cheveux ?? (st.sexe === 'h' ? 'court' : 'long'), on = Math.sin(t * 0.05) * 3, L_ = (p: P[]) => lisse(p.map(tete));
  const frange = L_(k === 'court' ? [[0, -64], [32, -54], [47, -24], [43, 2], [36, -8], [32, -30], [8, -38], [-20, -34], [-34, -26], [-37, -8], [-43, 2], [-47, -24], [-32, -54]] : [[0, -64], [36, -54], [51, -20], [47, 14], [39, -2], [26, -32], [4, -44], [-20, -34], [-38, -2], [-47, 14], [-51, -20], [-36, -54]]);
  if (k === 'court') return { avant: frange };
  if (k === 'chignon' || k === 'queue') return { arriere: L_(k === 'chignon' ? [[0, -104], [24, -94], [28, -72], [0, -58], [-28, -72], [-24, -94]] : [[0, -84], [22, -78], [22, -60], [0, -54], [-22, -60], [-22, -78]]), avant: frange };
  const bas = k === 'carre' ? 66 : 130;
  return { arriere: lisse([[0, -60], [44, -46], [57, 0], [k === 'carre' ? 58 : 60 + on, bas * 0.6], [48 + on, bas], [0, bas - 14], [-48 + on, bas], [k === 'carre' ? -58 : -60 + on, bas * 0.6], [-57, 0], [-44, -46]].map((q) => tete(q as P))), avant: frange };
};
export type PropsPerso = Style & { pose?: Pose; vue?: 'profil' | 'dos' | 'face'; miroir?: boolean; l?: Lum; vent?: number; temps?: number; ombre?: number; s?: number; x?: number; y?: number; tient?: React.ReactNode; sansJambes?: boolean };

/** Le personnage, à placer dans un Svg ou un groupe : (x, y) = le point au sol entre ses pieds. */
export const Perso: React.FC<PropsPerso> = ({ pose = {}, vue: vue0 = 'profil', miroir, l = { c: '#FFC58A', f: '#5D78B8' }, vent = 0, temps = 0, ombre = 0, s = 1, x = 0, y = 0, tient, sansJambes, ...st }) => {
  const sexe = st.sexe ?? 'f', f = sexe === 'f', T = { ...TEINTES[sexe], ...Object.fromEntries(Object.entries({ haut: st.haut, bas: st.bas, peau: st.peau, poil: st.poil ?? (st.age ? '#6E7287' : undefined) }).filter(([, v]) => v)) } as Required<Pick<Style, 'haut' | 'bas' | 'peau' | 'poil'>>;
  const face = vue0 === 'face', vue: 'profil' | 'dos' = face ? 'dos' : vue0; // de face : la carrure du dos, et une tête sans traits
  const q = squelette(pose, vue, st);
  // miroir : la lumière reste du même côté de l'image quand le personnage se retourne
  const lu: Lum = miroir ? { ...l, dx: -(l.dx ?? 4) } : l;
  const P_ = (d: string, c: string, o = ombre) => <Partie d={d} c={c} l={lu} ombre={o} />;
  const Bras = ({ b, o = ombre, fin = 1 }: { b: typeof q.bd; o?: number; fin?: number }) => (
    <>
      <Partie d={membre(b.m, b.main, 12.5, 11)} c={T.peau} l={lu} ombre={o} fin={fin} />
      <Partie d={membre(b.a, b.k, f ? 21 : 27, f ? 16.500 : 21) + membre(b.k, b.m, f ? 16.500 : 21, f ? 12.500 : 15)} c={T.haut} l={lu} ombre={o} fin={fin} />
    </>
  );
  const pied = (c: P, g: P, a: number, s1: number) => {
    if (vue === 'dos') return membre([c[0], c[1] + 4], [c[0] + s1 * 8, c[1] + 10], 15, 14);
    const base = Math.atan2(c[0] - g[0], c[1] - g[1]) / R; // le pied suit la jambe, à plat quand elle est droite
    const ang = 90 + base * 0.35 + a;
    return membre([c[0] - 4, c[1] + 6], va([c[0], c[1] + 7], ang, 42), 15, 9);
  };
  const Jambe = ({ j, s1, a = 0, o = ombre }: { j: typeof q.jd; s1: number; a?: number; o?: number }) => (
    <>
      {P_(pied(j.c, j.g, a, s1), '#12142A', o)}
      {st.robe
        ? P_(membre(j.g, j.c, 20, 12), T.peau, o)
        : P_(membre(j.a, j.g, 34, f ? 22 : 26) + membre(j.g, j.c, f ? 22 : 26, f ? 14 : 17), T.bas, o)}
    </>
  );
  // torse, dans son repère : u le long du dos (0 bassin, 1 épaules), v vers l'avant (profil) ou la droite (dos)
  const t = pose.torse ?? 0, [hx, hy] = q.hip;
  const loc = ([v, u]: P): P => [hx + Math.sin(t * R) * u * L.torse + Math.cos(t * R) * v, hy - Math.cos(t * R) * u * L.torse + Math.sin(t * R) * v];
  const lt = (pts: P[]) => lisse(pts.map(loc));
  let torse = vue === 'profil'
    ? f ? lt([[-38, -0.06], [-34, 0.12], [-21, 0.42], [-27, 0.75], [-20, 0.98], [0, 1.06], [18, 0.98], [36, 0.72], [22, 0.44], [28, 0.12], [30, -0.06], [0, -0.16]])
        : lt([[-37, -0.06], [-31, 0.14], [-26, 0.45], [-34, 0.78], [-24, 1.0], [0, 1.07], [20, 1.0], [37, 0.76], [30, 0.42], [31, 0.12], [31, -0.06], [0, -0.16]])
    : f ? lt([[-52, -0.1], [-50, 0.08], [-37, 0.42], [-46, 0.72], [-55, 0.9], [-36, 1.0], [-13, 1.07], [13, 1.07], [36, 1.0], [55, 0.9], [46, 0.72], [37, 0.42], [50, 0.08], [52, -0.1], [0, -0.16]])
        : lt([[-48, -0.1], [-47, 0.08], [-50, 0.42], [-60, 0.74], [-68, 0.9], [-46, 1.01], [-15, 1.08], [15, 1.08], [46, 1.01], [68, 0.9], [60, 0.74], [50, 0.42], [47, 0.08], [48, -0.1], [0, -0.16]]);
  // jupe ou pan de manteau : l'enveloppe des hanches et des genoux, debout comme assis
  const pan = (k: number, r0: number, r1: number) => {
    const pt = (j: typeof q.jd): [number, number, number] => [j.a[0] + (j.g[0] - j.a[0]) * k, j.a[1] + (j.g[1] - j.a[1]) * k, r1];
    return enveloppe([[q.jg.a[0], q.jg.a[1], r0], [q.jd.a[0], q.jd.a[1], r0], pt(q.jg), pt(q.jd), ...(vent ? [[q.jg.g[0] - vent * 0.7, q.jg.g[1] - 14, 16] as [number, number, number]] : [])]);
  };
  if (st.robe && !sansJambes) torse += pan(0.98, 38, vue === 'dos' ? 34 : 36);
  else if (st.manteau && !sansJambes) torse += pan(0.72, 37, 34);
  if (vue === 'dos') for (const b of [q.bg, q.bd]) torse += membre(b.a, b.k, f ? 21 : 27, f ? 16.500 : 21) + membre(b.k, b.m, f ? 16.500 : 21, f ? 12.500 : 15);
  const e = st.enfant ? 0.62 : 1, tt = st.enfant ? 1.22 : 1;
  const kt = (f ? 0.96 : 1) * tt, ia = q.inclTete * R;
  const rep: Rep = ([a, b]) => [q.tete[0] + (a * Math.cos(ia) - b * Math.sin(ia)) * kt, q.tete[1] + (a * Math.sin(ia) + b * Math.cos(ia)) * kt];
  const ch = face ? chevFace({ ...st, sexe }, rep, temps) : cheveux(vue, { ...st, sexe }, rep, vent, temps);
  const Tete = (
    <>
      {ch.arriere && P_(ch.arriere, T.poil)}
      {P_(lisse((vue === 'dos' ? TETE_D : TETE_P).map(rep), vue === 'dos' ? 0.18 : 0.15), T.peau)}
      {P_(ch.avant, T.poil)}
    </>
  );
  const Cou = P_(membre([q.epaules[0], q.epaules[1] + 4], [q.cou[0], q.cou[1] - 14], f ? 18 : 24, f ? 15 : 20), T.peau);
  const loin = Math.min(0.9, ombre + 0.35);
  return (
    <g transform={`translate(${x} ${y}) scale(${(miroir ? -1 : 1) * s * e} ${s * e})`}>
      <Volumes cs={[T.haut, T.bas, T.peau, T.poil, '#12142A']} l={lu} />
      {vue === 'profil' && <Bras b={q.bg} o={loin} />}
      {!sansJambes && <Jambe j={q.jg} s1={-1} a={pose.pg} o={vue === 'profil' ? loin : ombre} />}
      {!sansJambes && <Jambe j={q.jd} s1={1} a={pose.pd} />}
      {vue === 'dos' && [q.bg, q.bd].map((b, i) => <Partie key={i} d={membre(b.m, b.main, 12.5, 11)} c={T.peau} l={lu} ombre={ombre} />)}
      {Cou}
      {P_(torse, T.haut)}
      {Tete}
      {vue === 'profil' && <Bras b={q.bd} fin={0.6} />}
      {tient && <g transform={`translate(${n1(q.bd.main[0])} ${n1(q.bd.main[1])})`}>{tient}</g>}
    </g>
  );
};

// ---------------------------------------------------------------------------------------------------------
// Poses. Mélanger deux poses : melangePose(A, B, t) ; faire respirer : souffle(f).
export const POSES: Record<string, Pose> = {
  debout: { bd: [4, 10], bg: [-4, 12], jd: [2, 2], jg: [-3, 2] },
  dosDroit: { bd: [8, 4], bg: [8, 4], jd: [2, 0], jg: [2, 0] },
  tendMain: { torse: 6, bd: [62, 14], bg: [-6, 14], jd: [12, 4], jg: [-12, 6], tete: 4 },
  baisseTete: { torse: 8, cou: 18, tete: 26, bd: [6, 12], bg: [2, 14], jd: [2, 2], jg: [-3, 4] },
  leveTete: { torse: -4, cou: -8, tete: -22, bd: [-4, 10], bg: [-10, 12], jd: [2, 0], jg: [-3, 2] },
  assis: { h: 190, torse: 4, bd: [32, 52], bg: [28, 56], jd: [86, 86], jg: [82, 84] },
  assisPenche: { h: 190, torse: 34, cou: 14, tete: 20, bd: [36, 78], bg: [32, 82], jd: [86, 88], jg: [80, 82] },
  assisSol: { h: 40, torse: 16, cou: 10, tete: 14, bd: [-12, 104], bg: [-4, 100], jd: [138, 132], jg: [130, 124] },
  telephone: { torse: 8, cou: 20, tete: 24, bd: [26, 96], bg: [20, 100], jd: [2, 2], jg: [-3, 4] },
  assisTelephone: { h: 190, torse: 14, cou: 18, tete: 22, bd: [22, 92], bg: [18, 96], jd: [86, 86], jg: [82, 84] },
  mainVisage: { torse: 14, cou: 22, tete: 24, bd: [46, 128], bg: [6, 20], jd: [2, 2], jg: [-3, 4] },
  brasCroises: { torse: -2, bd: [-4, 104], bg: [16, 84], av: 0.52, jd: [2, 0], jg: [-6, 4] },
  genou: { h: 200, torse: 4, bd: [54, 40], bg: [4, 22], jd: [88, 88], jg: [-6, 84], pg: 60 },
  etreint: { torse: 7, cou: 6, tete: 12, bd: [-2, 112], bg: [0, 118], jd: [6, 4], jg: [-6, 6] },
  porte: { torse: 4, bd: [4, 6], bg: [30, 60], jd: [10, 6], jg: [-12, 10] },
};
const m2 = (a: [number, number] | undefined, b: [number, number] | undefined, t: number, d: [number, number]): [number, number] => {
  const [p, q] = [a ?? d, b ?? d];
  return [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
};
export const melangePose = (a: Pose, b: Pose, t: number): Pose => {
  const n = (k: 'x' | 'torse' | 'cou' | 'tete' | 'pg' | 'pd') => (a[k] ?? 0) + ((b[k] ?? 0) - (a[k] ?? 0)) * t;
  const ha = a.h ?? squelette({ ...a, h: undefined }, 'profil').hip[1] * -1, hb = b.h ?? squelette({ ...b, h: undefined }, 'profil').hip[1] * -1;
  return {
    av: a.av === undefined && b.av === undefined ? undefined : (a.av ?? 1) + ((b.av ?? 1) - (a.av ?? 1)) * t,
    x: n('x'), torse: n('torse'), cou: n('cou'), tete: n('tete'), pg: n('pg'), pd: n('pd'), h: a.h === undefined && b.h === undefined ? undefined : ha + (hb - ha) * t,
    bg: m2(a.bg, b.bg, t, [6, 8]), bd: m2(a.bd, b.bd, t, [6, 8]), jg: m2(a.jg, b.jg, t, [0, 0]), jd: m2(a.jd, b.jd, t, [0, 0]),
  };
};
/** Respiration : jamais tout à fait immobile. */
export const souffle = (p: Pose, f: number, g = 0, k = 1): Pose => {
  const s = Math.sin(f * 0.075 + g * 2.1) * k, r = Math.sin(f * 0.043 + g) * k;
  const a = (b: [number, number] | undefined, d: number): [number, number] => [(b?.[0] ?? 6) + s * d, (b?.[1] ?? 8) + r * d * 0.8];
  return { ...p, torse: (p.torse ?? 0) + s * 0.6, tete: (p.tete ?? 0) + r * 1.6, bd: a(p.bd, 1), bg: a(p.bg, -0.9) };
};
/** Marche : foulée calculée sur l'image. v = cycles par seconde. */
export const marche = (f: number, v = 0.9, k = 1): Pose => {
  const a = f / 30 * v * Math.PI * 2, s = Math.sin(a), c = Math.cos(a);
  return {
    torse: 4, tete: 2, bd: [-24 * s * k, 14 + 8 * (1 - s)], bg: [24 * s * k, 14 + 8 * (1 + s)],
    jd: [26 * s * k, 6 + 34 * Math.max(0, -c) * k], jg: [-26 * s * k, 6 + 34 * Math.max(0, c) * k], pd: s > 0 ? -10 : 14, pg: s < 0 ? -10 : 14,
  };
};
