// Ce que chaque cues.ts partage : les lignes à l'écran, la fin, et le ciel qui change d'un lieu à l'autre.
import { creerCamera, type Cam, type Camera } from '../lib/camera';
import { FORMATS } from '../lib/formats';
import { borne, ease } from '../lib/motion';
import { lignes, planLignes, voix, SORTIE, type Ligne } from '../lib/mots';
import { melange } from '../lib/theme';

export const FIN_IMAGES = 58; // carte de fin : moins de deux secondes, jamais dite à l'oral
export type Texte = string | [string, string?, Partial<Ligne>?];

/**
 * Coupe la voix en lignes toute seule : aux phrases, aux virgules, aux respirations, jamais après un petit mot, et
 * jamais au milieu d'un accent. accents : les mots en couleur, dans l'ordre, séparés par « | ». avant : coupes imposées.
 */
const PETITS = new Set("a an the of to in on at and or but for with my your his her their our its is are was were be that who when if as so not never isn't don't you're they're it's he's she's i'll i'm from into by you i he she they we it's".split(' '));
export const couper = (V: ReturnType<typeof voix>, accents: string, avant: string[] = [], max = 50): Ligne[] => {
  const W = V.MOTS, n = W.length, nu = (s: string) => s.toLowerCase().replace(/[^a-z0-9']/g, '');
  const acc: [number, number][] = [];
  let i0 = 0;
  for (const p of accents.split('|').map((x) => x.trim()).filter(Boolean)) {
    const c = p.split(/\s+/).map(nu);
    let i = i0;
    while (i + c.length <= n && !c.every((w, j) => nu(W[i + j].t) === w)) i++;
    if (i + c.length > n) throw new Error(`Accent introuvable après « ${W[i0]?.t} » : « ${p} »`);
    acc.push([i, i + c.length - 1]); i0 = i + c.length;
  }
  const force = new Set(avant.map((p) => V.at(p)));
  const lien = (i: number) => { // coût d'une coupe après le mot i
    const t = W[i].t, trou = W[i + 1].s - W[i].e;
    if (/[.?!…]["”]?$/.test(t)) return 0;
    if (acc.some(([a, b]) => i >= a && i < b)) return 60;
    if (/[,;:]$/.test(t)) return 1.5;
    return (PETITS.has(nu(t)) ? 22 : /^(and|but|because|who|that|when|if|on|in|at|to|with|for|from|of|so|than|the|a|you|they)$/.test(nu(W[i + 1].t)) ? 5 : 9) - Math.min(5, trou * 12);
  };
  const C = [0, ...Array(n).fill(Infinity)], P = Array(n + 1).fill(0);
  for (let b = 0; b < n; b++) for (let a = b; a >= 0 && b - a < 11; a--) {
    if (Array.from({ length: b - a }, (_, k) => a + 1 + k).some((k) => force.has(k))) break;
    const t = W.slice(a, b + 1).map((m) => m.t).join(' '), nc = t.length, fin = b + 1 < n ? W[b + 1].s - 0.33 : W[b].e + 0.5, d = Math.max(fin, W[b].s + 0.53) - Math.max(W[a].s - 0.1, a ? W[a - 1].s + 0.77 : 0);
    if (nc > max) break;
    let c = nc > 26 * d ? 40 : 0;
    c += d < 0.8 ? 14 : d < 1.05 ? 4 : 0;
    c += nc > 38 ? (nc - 38) * 1.4 : nc < 9 ? 3 : 0;
    for (let k = a; k < b; k++) { if (/[.?!…]["”]?$/.test(W[k].t)) c += 9; if (W[k + 1].s - W[k].e > 0.55) c += 8; }
    c += 2 + (b + 1 < n ? lien(b) : 0);
    if (C[a] + c < C[b + 1]) { C[b + 1] = C[a] + c; P[b + 1] = a; }
  }
  const out: Ligne[] = [];
  for (let b = n; b > 0; b = P[b]) out.unshift({ de: P[b], a: b - 1, accent: acc.flatMap(([a, z]) => (a >= P[b] && a < b ? Array.from({ length: z - a + 1 }, (_, k) => a + k) : [])) });
  return out;
};

export const tourner = (data: Parameters<typeof voix>[0], textes: Texte[] | string, { silence = 12, avant, max }: { silence?: number; avant?: string[]; max?: number } = {}) => {
  const V = voix(data), PLAN = planLignes(V.MOTS, typeof textes === 'string' ? couper(V, textes, avant, max) : lignes(V, textes));
  const T_FIN = V.FIN + silence, der = PLAN[PLAN.length - 1];
  der.fin = Math.min(der.fin, T_FIN - SORTIE + 2);
  if (der.a !== V.MOTS.length - 1) throw new Error(`Il manque des mots à l'écran après « ${V.MOTS[der.a].t} »`);
  return { V, M: V.M, E: V.E, MOTS: V.MOTS, PLAN, T_FIN, IMAGES: T_FIN + FIN_IMAGES };
};
export type Tournage = ReturnType<typeof tourner>;

export type Ciel = [haut: string, bas: string, sol: string];
/** Ciels de référence. */
export const CIELS = {
  nuit: ['#070A18', '#1E2A55', '#0B0F20'], profond: ['#04060F', '#121A38', '#070A16'], chambre: ['#0B0D1C', '#1C2142', '#12152B'], chaud: ['#120C18', '#3A2434', '#1A1220'],
  aube: ['#141B40', '#8A5060', '#1A1730'], crepuscule: ['#10143A', '#6E3F5E', '#141329'], orage: ['#080B14', '#2A3348', '#0C101C'], neige: ['#0E1530', '#3C4C80', '#222C52'],
  mer: ['#060A1C', '#22366E', '#0A1226'], foret: ['#060C14', '#1A3440', '#0A141A'], or: ['#1C1226', '#B0683E', '#241828'], braise: ['#0C0812', '#4A2430', '#170E18'],
} satisfies Record<string, Ciel>;
/** Ciel à l'image f : suite de [image, ciel], fondus sur d images. */
export const ciel = (f: number, etapes: [number, Ciel][], d = 16): Ciel => {
  let r = etapes[0][1];
  for (const [t, c] of etapes.slice(1)) { const p = ease.std(borne((f - t + d / 2) / d)); if (p > 0) r = r.map((x, i) => melange(x, c[i], p)) as Ciel; }
  return r;
};

type Point = Partial<Cam>;
/**
 * Voyage de la caméra d'un lieu à l'autre. Chaque station : l'image où la voix y arrive, le cadrage d'arrivée, puis
 * celui vers lequel elle dérive lentement jusqu'au départ. `via` : [image, cadrage] entre les deux.
 * mode : 'glisse' (voyage continu), 'fouet' (coup de fouet), 'coupe' (coupe raccordée par le mouvement).
 */
export type Station = { t: number; a: Point; vers?: Point; via?: [number, Point][]; mode?: 'glisse' | 'fouet' | 'coupe'; d?: number; sens?: 1 | -1 };
export const voyage = (stations: Station[], fin: number): Camera => {
  const base: Point = { x: 0, y: -430, z: 0, zoom: 1, rx: -4, ry: 0, rz: 0 };
  const cam = creerCamera(FORMATS['9:16'], { ...base, ...stations[0].a }, { amp: 0.9, glisse: 0 });
  let libre = 0;
  stations.forEach((s, i) => {
    const suite = stations[i + 1], d = s.d ?? (s.mode === 'fouet' ? 14 : 26);
    if (i > 0) {
      const but = { ...base, ...s.a };
      if (s.mode === 'coupe') { cam.coupe(Math.max(s.t - 4, libre + 11), but, { sens: s.sens ?? 1, elan: 360, roulis: 3 }); libre = Math.max(s.t - 4, libre + 11) + 14; }
      else { const a = Math.max(libre, s.t - Math.round(d * 0.62)), b = a + d; if (s.mode === 'fouet') cam.fouet(a, b, but); else cam.vers(a, b, but); libre = b; }
    }
    const depart = suite ? (suite.mode === 'coupe' ? suite.t - 15 : suite.t - Math.round((suite.d ?? (suite.mode === 'fouet' ? 14 : 26)) * 0.62)) : fin;
    for (const [t, p] of [...(s.via ?? []), ...(s.vers ? [[depart, s.vers] as [number, Point]] : [])]) if (t > libre + 4) { cam.vers(libre, t, p, ease.doux); libre = t; }
  });
  return cam;
};
