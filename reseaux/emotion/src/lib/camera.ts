// Caméra : elle vise un point du monde (x, y, z), à une distance focale / zoom, et tourne autour de lui.
// Repère : x à droite, y vers le BAS (négatif = en l'air), z vers la caméra.
// rx négatif = l'œil est au-dessus et regarde vers le bas ; ry = on tourne autour du sujet ; rz = roulis.
// Fichier sans React : la piste de la caméra sert à la fois à l'image et aux bruitages (whooshes automatiques).
import type { Format } from './formats';
import { borne, ease, mix, type Courbe } from './motion';

export type Cam = { x: number; y: number; z: number; zoom: number; rx: number; ry: number; rz: number };
type Cle = Cam & { f: number; e?: Courbe };
export type OptsCoupe = {
  /** +1 : la caméra file vers la droite. Garder le même sens des deux côtés de la coupe. */
  sens?: 1 | -1;
  avant?: number;
  apres?: number;
  roulis?: number;
  /** Déplacement à l'écran (px) pendant l'élan. */
  elan?: number;
  pousse?: number;
};

const ZERO: Cam = { x: 0, y: 0, z: 0, zoom: 1, rx: 0, ry: 0, rz: 0 };
const CH = ['x', 'y', 'z', 'rx', 'ry', 'rz'] as const;

const interp = (a: Cam, b: Cam, t: number): Cam => {
  const o = {} as Cam;
  for (const k of CH) o[k] = mix(a[k], b[k], t);
  o.zoom = Math.exp(mix(Math.log(a.zoom), Math.log(b.zoom), t)); // zoom régulier pour l'œil : échelle logarithmique
  return o;
};

/** Respiration permanente : une caméra parfaitement fixe donne une image morte. */
const respiration = (f: number, amp: number): Cam => ({
  x: amp * (7 * Math.sin(f / 37) + 4 * Math.sin(f / 23 + 1)),
  y: amp * (6 * Math.sin(f / 41 + 2) + 3 * Math.sin(f / 19)),
  z: 0,
  zoom: 1 + amp * 0.012 * Math.sin(f / 47),
  rx: 0,
  ry: amp * 0.5 * Math.sin(f / 61),
  rz: amp * 0.35 * Math.sin(f / 53 + 0.5),
});

/** Position à l'écran d'un point du monde ; w = distance à l'œil (≤ 0 : derrière la caméra). */
export const projette = (c: Cam, fmt: Format, X: number, Y: number, Z: number) => {
  const r = Math.PI / 180;
  const x = X - c.x, y = Y - c.y, z = Z - c.z;
  const x1 = x * Math.cos(c.ry * r) + z * Math.sin(c.ry * r), z1 = -x * Math.sin(c.ry * r) + z * Math.cos(c.ry * r);
  const y2 = y * Math.cos(c.rx * r) - z1 * Math.sin(c.rx * r), z2 = y * Math.sin(c.rx * r) + z1 * Math.cos(c.rx * r);
  const x3 = x1 * Math.cos(-c.rz * r) - y2 * Math.sin(-c.rz * r), y3 = x1 * Math.sin(-c.rz * r) + y2 * Math.cos(-c.rz * r);
  const w = fmt.focale / c.zoom - z2;
  const s = fmt.focale / Math.max(1, w);
  return { sx: fmt.cx + x3 * s, sy: fmt.cy + y3 * s, w };
};

/** Position de l'œil dans le monde. */
export const oeil = (c: Cam, fmt: Format) => {
  const D = fmt.focale / c.zoom, r = Math.PI / 180;
  return { x: c.x - D * Math.cos(c.rx * r) * Math.sin(c.ry * r), y: c.y + D * Math.sin(c.rx * r), z: c.z + D * Math.cos(c.rx * r) * Math.cos(c.ry * r) };
};

/** Vrai si une partie de la boîte (coins donnés) peut se voir : ce qui est hors champ n'est pas dessiné. */
export const dansLeChamp = (c: Cam, fmt: Format, pts: [number, number, number][], M = 160) => {
  const p = pts.map(([x, y, z]) => projette(c, fmt, x, y, z));
  const vus = p.filter((q) => q.w >= 40);
  if (!vus.length) return false;
  if (vus.length < p.length) return true;
  if (vus.every((q) => q.sx < -M) || vus.every((q) => q.sx > fmt.L + M)) return false;
  return !(vus.every((q) => q.sy < -M) || vus.every((q) => q.sy > fmt.H + M));
};

export type Vitesse = { vx: number; vy: number; vz: number; vr: number };

/**
 * Piste de caméra. Entre deux mouvements, elle avance très lentement (glisse : part de zoom gagnée par seconde).
 *   const CAM = creerCamera(FMT, { zoom: 1.2, rx: -14 }).fouet(60, 74, { x: 900 }).coupe(150, { x: 0, zoom: 0.8 }).secousse(152);
 */
export const creerCamera = (fmt: Format, depart: Partial<Cam> = {}, { amp = 0.7, glisse = 0.012 } = {}) => {
  const cles: Cle[] = [{ ...ZERO, ...depart, f: 0 }];
  const coups: [number, number][] = [];
  const coupes: number[] = [];
  const fin = () => cles[cles.length - 1];
  const nu = ({ x, y, z, zoom, rx, ry, rz }: Cam): Cam => ({ x, y, z, zoom, rx, ry, rz });
  const tenir = (f: number) => {
    const p = fin();
    if (f < p.f - 0.01) throw new Error(`Caméra : le mouvement de l'image ${Math.round(f)} commence avant la fin du précédent (image ${Math.round(p.f)}).`);
    if (f - p.f >= 1) cles.push({ ...nu(p), f, zoom: p.zoom * (1 + (glisse * (f - p.f)) / 30), e: ease.lin });
  };

  const brut = (f: number): Cam => {
    if (f <= cles[0].f) return cles[0];
    const d = fin();
    if (f >= d.f) return { ...nu(d), zoom: d.zoom * (1 + (glisse * (f - d.f)) / 30) };
    let i = 0;
    while (cles[i + 1].f <= f) i++;
    const a = cles[i], b = cles[i + 1];
    return interp(a, b, (b.e ?? ease.std)(borne((f - a.f) / Math.max(1e-6, b.f - a.f))));
  };

  const api = {
    /** Mouvement de f0 à f1 ; les valeurs absentes ne changent pas. */
    vers(f0: number, f1: number, o: Partial<Cam>, e: Courbe = ease.std) {
      tenir(f0);
      cles.push({ ...nu(fin()), ...o, f: f1, e });
      return api;
    },
    /** Coup de fouet : 10 à 16 images, accélère puis freine, flou de bougé au milieu. */
    fouet(f0: number, f1: number, o: Partial<Cam>) {
      return api.vers(f0, f1, o, ease.fouet);
    },
    /** Coupe raccordée par le mouvement : la caméra part, on change de lieu en pleine vitesse, elle se pose. */
    coupe(f: number, o: Partial<Cam>, { sens = 1, avant = 10, apres = 14, roulis = 8, elan = 420, pousse = 1.1 }: OptsCoupe = {}) {
      tenir(f - avant);
      const p = nu(fin());
      cles.push({ ...p, f: f - 0.001, x: p.x + (sens * elan) / p.zoom, zoom: p.zoom * pousse, rz: p.rz + sens * roulis, e: ease.in });
      const q = { ...p, ...o };
      cles.push({ ...q, f, x: q.x - (sens * elan * 0.7) / q.zoom, zoom: q.zoom * pousse, rz: q.rz - sens * roulis * 0.75 });
      cles.push({ ...q, f: f + apres, e: ease.out });
      coupes.push(f);
      return api;
    },
    /** Secousse amortie (impact). force en px : 8 discret, 14 net, 24 violent. */
    secousse(f: number, force = 14) {
      coups.push([f, force]);
      return api;
    },
    coupes,
    a(f: number): Cam {
      const c = brut(f), d = respiration(f, amp);
      let sx = 0, sy = 0, sr = 0;
      for (const [at, force] of coups) {
        const t = f - at;
        if (t < 0 || t > 24) continue;
        const k = force * Math.exp(-t / 5);
        sx += k * Math.sin(t * 2.9 + at);
        sy += k * Math.cos(t * 3.7 + at * 0.7);
        sr += k * 0.04 * Math.sin(t * 2.3);
      }
      return {
        x: c.x + (d.x + sx) / c.zoom, y: c.y + (d.y + sy) / c.zoom, z: c.z, zoom: c.zoom * d.zoom,
        rx: c.rx, ry: c.ry + d.ry, rz: c.rz + d.rz + sr,
      };
    },
    /** Vitesse à l'écran (px par image) : pilote le flou de bougé. Mesurée d'un seul côté d'une coupe.
     * nette : sans la respiration ni les secousses (sert à placer les whooshes). */
    vitesse(f: number, nette = false): Vitesse {
      const cam = nette ? brut : api.a;
      const c = coupes.find((k) => k > f - 0.5 && k <= f + 0.5);
      const f0 = c !== undefined && c <= f ? f : f - 0.5;
      const f1 = c !== undefined && c > f ? f : f + 0.5;
      const A = cam(f0), B = cam(f1), m = cam(f), k = 1 / (f1 - f0);
      const p = projette(A, fmt, m.x, m.y, m.z), q = projette(B, fmt, m.x, m.y, m.z);
      const rayon = Math.max(fmt.L, fmt.H) * 0.47;
      return {
        vx: (q.sx - p.sx) * k, vy: (q.sy - p.sy) * k,
        vz: Math.log(B.zoom / A.zoom) * rayon * k,
        vr: (((B.rz - A.rz) * Math.PI) / 180) * rayon * k,
      };
    },
  };
  return api;
};
export type Camera = ReturnType<typeof creerCamera>;

/** Léger retard du texte sur la caméra (px) : il semble porté par la scène. Nul autour d'une coupe. */
export const retardTexte = (cam: Camera, f: number, k = 0.16) => {
  if (cam.coupes.some((c) => f >= c - 1 && f <= c + 4)) return { x: 0, y: 0 };
  let x = 0, y = 0;
  for (let i = 0; i < 4; i++) {
    const v = cam.vitesse(f - i);
    x += v.vx / 4;
    y += v.vy / 4;
  }
  return { x: borne(x * k, -44, 44), y: borne(y * k * 0.6, -26, 26) };
};
