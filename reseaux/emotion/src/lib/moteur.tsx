// Monde 3D en CSS (vraie perspective), flou de bougé, volumes simples, sol et ciel.
// Pièges de Chrome évités ici, à garder si l'on ajoute des objets :
//  - une opacité ou un filtre sur une boîte de taille nulle rogne l'objet → Plan les porte sur une boîte réelle ;
//  - deux plans qui se croisent se découpent ou disparaissent → une <Scene> par couche (sol, volumes, textes) ;
//  - un sol immense près de la caméra vide toute l'image → Sol se découpe en dalles et saute celles trop proches.
import React from 'react';
import { AbsoluteFill, useVideoConfig } from 'remotion';
import { dansLeChamp, oeil, projette, type Cam, type Vitesse } from './camera';
import { formatDe, type Format } from './formats';
import { melange, voile } from './theme';

export const useFormat = (): Format => {
  const { width, height } = useVideoConfig();
  return formatDe(width, height);
};

/** Une couche du monde. Superposer plusieurs Scene (même caméra) pour maîtriser qui passe devant qui. */
export const Scene: React.FC<{ cam: Cam; children: React.ReactNode; style?: React.CSSProperties }> = ({ cam, children, style }) => {
  const F = useFormat();
  return (
    <AbsoluteFill style={{ perspective: F.focale, perspectiveOrigin: `${F.cx}px ${F.cy}px`, overflow: 'hidden', ...style }}>
      <div
        style={{
          position: 'absolute', left: F.cx, top: F.cy, width: 0, height: 0, transformStyle: 'preserve-3d',
          transform: `translateZ(${F.focale * (1 - 1 / cam.zoom)}px) rotateZ(${-cam.rz}deg) rotateX(${cam.rx}deg) rotateY(${cam.ry}deg) translate3d(${-cam.x}px, ${-cam.y}px, ${-cam.z}px)`,
        }}
      >
        {children}
      </div>
    </AbsoluteFill>
  );
};

/** Plan posé dans le monde ; ses enfants sont centrés sur (x, y, z). b : demi-taille de la boîte quand o < 1 ou flou > 0. */
export const Plan: React.FC<{
  x?: number; y?: number; z?: number; rx?: number; ry?: number; rz?: number; s?: number; sx?: number; sy?: number;
  o?: number; flou?: number; b?: number; children?: React.ReactNode;
}> = ({ x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, s = 1, sx = 1, sy = 1, o = 1, flou = 0, b = 1100, children }) => {
  if (o <= 0.004 || s * sx === 0 || s * sy === 0) return null;
  const opaque = o >= 0.996 && flou <= 0.3;
  return (
    <div
      style={{
        position: 'absolute', left: 0, top: 0, width: 0, height: 0, transformStyle: opaque ? 'preserve-3d' : 'flat', transformOrigin: '0 0',
        transform: `translate3d(${x}px, ${y}px, ${z}px) rotateZ(${rz}deg) rotateY(${ry}deg) rotateX(${rx}deg) scale3d(${s * sx}, ${s * sy}, 1)`,
      }}
    >
      {opaque ? children : (
        <div style={{ position: 'absolute', left: -b, top: -b, width: 2 * b, height: 2 * b, opacity: Math.min(1, o), filter: flou > 0.3 ? `blur(${flou.toFixed(1)}px)` : undefined }}>
          <div style={{ position: 'absolute', left: b, top: b }}>{children}</div>
        </div>
      )}
    </div>
  );
};

/** Rotation qui garde un plan face à la caméra : <Plan x… {...face(cam)}>. */
export const face = (cam: Cam) => ({ rx: -cam.rx, ry: -cam.ry });

/** Dessin SVG centré sur l'origine du plan. Dessiné à sa taille réelle : au-delà de s = 1,5, agrandir w et h plutôt que s. */
export const Svg: React.FC<{ w: number; h: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ w, h, children, style }) => (
  <svg width={w} height={h} viewBox={`${-w / 2} ${-h / 2} ${w} ${h}`} style={{ position: 'absolute', left: -w / 2, top: -h / 2, overflow: 'visible', ...style }}>
    {children}
  </svg>
);

/** Bloc HTML centré sur l'origine du plan. */
export const Bloc: React.FC<{ w: number; h: number; children?: React.ReactNode; style?: React.CSSProperties }> = ({ w, h, children, style }) => (
  <div style={{ position: 'absolute', left: -w / 2, top: -h / 2, width: w, height: h, boxSizing: 'border-box', ...style }}>{children}</div>
);

/**
 * Flou de bougé dans l'axe du mouvement ; image nette sous un seuil. k ≈ 0,16 à 0,22.
 * Mettre le fond (`Ciel` ou un aplat) DEDANS : l'image nette reste dessous pour que les bords ne s'assombrissent pas à
 * chaque fouet ; avec un contenu transparent, elle se verrait en double.
 */
export const FlouBouge: React.FC<{ id: string; v: Vitesse; k?: number; children: React.ReactNode }> = ({ id, v, k = 0.2, children }) => {
  const F = useFormat();
  const le = Math.min(48, Math.max(0, Math.hypot(v.vx, v.vy) * k - 5));
  const radial = Math.min(9, Math.max(0, (Math.abs(v.vz) + Math.abs(v.vr)) * 0.06 - 2));
  if (le < 0.6 && radial < 0.6) return <AbsoluteFill>{children}</AbsoluteFill>;
  const ang = (Math.atan2(v.vy, v.vx) * 180) / Math.PI;
  const S = Math.ceil(Math.hypot(F.L, F.H)) + 100;
  return (
    <AbsoluteFill>
      <AbsoluteFill>{children}</AbsoluteFill>
      <svg width={0} height={0} style={{ position: 'absolute' }}>
        <filter id={id} x="-10%" y="-10%" width="120%" height="120%" colorInterpolationFilters="sRGB">
          <feGaussianBlur stdDeviation={`${(le + radial).toFixed(2)} ${radial.toFixed(2)}`} edgeMode="duplicate" />
        </filter>
      </svg>
      <div style={{ position: 'absolute', left: F.cx - S / 2, top: F.cy - S / 2, width: S, height: S, transform: `rotate(${ang}deg)`, filter: `url(#${id})` }}>
        <div style={{ position: 'absolute', left: S / 2 - F.cx, top: S / 2 - F.cy, width: F.L, height: F.H, transform: `rotate(${-ang}deg)` }}>{children}</div>
      </div>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------------------------------------
// Décor
const horizon = (cam: Cam, F: Format) => F.cy - F.focale * Math.tan((-cam.rx * Math.PI) / 180);

/** Ciel dont le dégradé suit l'horizon de la caméra. */
export const Ciel: React.FC<{ cam: Cam; haut: string; bas: string }> = ({ cam, haut, bas }) => {
  const F = useFormat();
  const hy = horizon(cam, F), W = Math.hypot(F.L, F.H) + 400, x0 = F.cx - W / 2;
  return (
    <AbsoluteFill style={{ background: bas, overflow: 'hidden' }}>
      <div
        style={{
          position: 'absolute', left: x0, width: W, top: hy - 1400, height: 4800, transform: `rotate(${-cam.rz}deg)`, transformOrigin: `${W / 2}px ${F.cy - (hy - 1400)}px`,
          background: `linear-gradient(to bottom, ${haut} 0px, ${melange(haut, bas, 0.6)} 900px, ${bas} 1400px, ${bas} 100%)`,
        }}
      />
    </AbsoluteFill>
  );
};

/** Brume posée sur l'horizon : fond le bout du sol dans le ciel. À poser au-dessus du sol, sous les objets. */
export const Brume: React.FC<{ cam: Cam; couleur: string }> = ({ cam, couleur }) => {
  const F = useFormat();
  const hy = horizon(cam, F), W = Math.hypot(F.L, F.H) + 400;
  if (hy < -400 || hy > F.H + 200) return null;
  const c = (o: number) => voile(couleur, o);
  return (
    <div
      style={{
        position: 'absolute', left: F.cx - W / 2, width: W, top: hy - 120, height: 320, transform: `rotate(${-cam.rz}deg)`, transformOrigin: `${W / 2}px ${F.cy - (hy - 120)}px`,
        background: `linear-gradient(to bottom, ${c(0)} 0%, ${c(0.95)} 40%, ${c(0.85)} 55%, ${c(0)} 100%)`,
      }}
    />
  );
};

const DALLE = 1000;
const PROCHE = 300; // en dessous de cette distance à l'œil, un morceau de sol est hors champ et ferait échouer Chrome
type Morceau = { x: number; z: number; T: number };
/** Sol à y = 0, de x0 à x1 et de z0 à z1. dessin : SVG en coordonnées du monde (x = x, y du dessin = z du monde). */
export const Sol: React.FC<{ cam: Cam; x0: number; x1: number; z0: number; z1: number; dessin: (x: number, z: number, T: number) => React.ReactNode }> = ({ cam, x0, x1, z0, z1, dessin }) => {
  const F = useFormat();
  const out: Morceau[] = [];
  const decoupe = (x: number, z: number, T: number) => {
    const pts: [number, number, number][] = [[x, 0, z], [x + T, 0, z], [x, 0, z + T], [x + T, 0, z + T]];
    if (!dansLeChamp(cam, F, pts)) return;
    if (Math.min(...pts.map(([a, b, c]) => projette(cam, F, a, b, c).w)) >= PROCHE) {
      out.push({ x, z, T });
      return;
    }
    if (T <= 125) return;
    for (const i of [0, 1]) for (const j of [0, 1]) decoupe(x + (i * T) / 2, z + (j * T) / 2, T / 2);
  };
  for (let x = x0; x < x1; x += DALLE) for (let z = z0; z < z1; z += DALLE) decoupe(x, z, DALLE);
  return (
    <>
      {out.map(({ x, z, T }) => (
        <Plan key={`${x},${z},${T}`} x={x + T / 2} z={z + T / 2} rx={90}>
          <svg width={T + 1} height={T + 1} viewBox={`${x} ${z} ${T} ${T}`} style={{ position: 'absolute', left: -T / 2, top: -T / 2 }}>
            {dessin(x, z, T)}
          </svg>
        </Plan>
      ))}
    </>
  );
};

/** Sol quadrillé discret : donne la vitesse et la profondeur sans attirer l'œil. */
export const quadrillage = (fond: string, trait: string, pas = 250) => (x: number, z: number, T: number) => (
  <>
    <rect x={x} y={z} width={T} height={T} fill={fond} />
    {Array.from({ length: Math.ceil(T / pas) + 1 }, (_, i) => (
      <g key={i} stroke={trait} strokeWidth={4}>
        <line x1={x + i * pas} y1={z} x2={x + i * pas} y2={z + T} />
        <line x1={x} y1={z + i * pas} x2={x + T} y2={z + i * pas} />
      </g>
    ))}
  </>
);

/**
 * Volume posé sur le sol, centré sur (x, z). Seules les faces vues par la caméra sont dessinées (sinon elles se
 * battent). avant : contenu de la face avant (repère centré), sinon la couleur seule.
 */
export const Boite: React.FC<{
  cam: Cam; x: number; z: number; y?: number; w: number; h: number; d: number; couleur: string; rayon?: number; pousse?: number;
  avant?: React.ReactNode; dessus?: React.ReactNode;
}> = ({ cam, x, z, y = 0, w, h, d, couleur, rayon = 0, pousse = 1, avant, dessus }) => {
  const F = useFormat();
  if (pousse <= 0.004) return null;
  const pts: [number, number, number][] = [];
  for (const u of [-1, 1]) for (const v of [-1, 1]) for (const k of [0, -h]) pts.push([x + (u * w) / 2, y + k, z + (v * d) / 2]);
  if (!dansLeChamp(cam, F, pts)) return null;
  const e = oeil(cam, F);
  const mur = (c: string, L: number, H: number, contenu?: React.ReactNode) => (
    <Bloc w={L} h={H} style={{ background: c, borderRadius: rayon, overflow: 'hidden' }}>
      <div style={{ position: 'absolute', left: L / 2, top: H / 2 }}>{contenu}</div>
    </Bloc>
  );
  const ombre = (t: number) => melange(couleur, '#000000', t);
  return (
    <Plan x={x} y={y} z={z} sy={pousse}>
      {e.z > z + d / 2 && <Plan y={-h / 2} z={d / 2}>{mur(couleur, w, h, avant)}</Plan>}
      {e.z < z - d / 2 && <Plan y={-h / 2} z={-d / 2} ry={180}>{mur(ombre(0.3), w, h)}</Plan>}
      {e.x > x + w / 2 && <Plan x={w / 2} y={-h / 2} ry={90}>{mur(ombre(0.18), d, h)}</Plan>}
      {e.x < x - w / 2 && <Plan x={-w / 2} y={-h / 2} ry={-90}>{mur(ombre(0.24), d, h)}</Plan>}
      {e.y < y - h * pousse && <Plan y={-h} rx={90}>{mur(melange(couleur, '#FFFFFF', 0.18), w, d, dessus)}</Plan>}
    </Plan>
  );
};

/** Ombre douce au sol sous un objet qui flotte. */
export const Ombre: React.FC<{ x: number; z: number; r: number; o?: number }> = ({ x, z, r, o = 0.28 }) => (
  <Plan x={x} y={-2} z={z} rx={90}>
    <Bloc w={r * 2} h={r * 1.2} style={{ background: `radial-gradient(closest-side, rgba(10,12,30,${o}), rgba(10,12,30,0))` }} />
  </Plan>
);
