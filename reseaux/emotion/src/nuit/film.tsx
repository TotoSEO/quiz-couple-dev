// L'enveloppe de chaque reel : le ciel, les lieux, la phrase dite, la carte de fin. C'est ce qui ne change jamais ;
// tout le reste (décors, lumières, gestes) est écrit pour la vidéo.
import React from 'react';
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from 'remotion';
import { Cadre, type PropsCadre } from '../lib/Cadre';
import { retardTexte, type Cam, type Camera } from '../lib/camera';
import { Grain } from '../lib/effets';
import { FlouBouge, Plan, Scene, Svg, useFormat } from '../lib/moteur';
import { AVANCE, ENTREE, SORTIE, type LignePlan, type Mot } from '../lib/mots';
import { borne, ease, prog } from '../lib/motion';
import { C, MARQUE, POLICE } from '../lib/theme';
import { Bords, Fond } from './ambiance';
import type { Ciel } from './tournage';

export { C } from '../lib/theme';
export { borne, bosse, ease, fenetre, flotte, hasard, mix, prog, ressort, RESSORT, balance } from '../lib/motion';
export { Plan, Scene, Svg, Bloc } from '../lib/moteur';
export type { Cam } from '../lib/camera';
export type { PropsCadre } from '../lib/Cadre';

/** Un lieu du monde, dessiné seulement quand la caméra en est proche. sol : ce qui a sa propre couche, derrière (flaques de lumière, halos qui croiseraient des plans tournés). */
export const Lieu: React.FC<{ cam: Cam; x?: number; y?: number; z?: number; portee?: number; sol?: React.ReactNode; children: React.ReactNode }> = ({ cam, x = 0, y = 0, z = 0, portee = 1400, sol, children }) =>
  Math.abs(cam.x - x) > portee || Math.abs(cam.y + 430 - y) > portee * 1.3 || z - cam.z > 1100 || cam.z - z > 5200 ? null : (
    <>
      {/* les flaques de lumière ont leur couche : un plan couché qui croise un personnage debout le ferait disparaître */}
      {sol && <Scene cam={cam}><Plan x={x} y={y} z={z}>{sol}</Plan></Scene>}
      <Scene cam={cam}><Plan x={x} y={y} z={z}>{children}</Plan></Scene>
    </>
  );
/** Un objet posé dans un lieu : ses dessins partent de son point au sol. */
export const Ob: React.FC<{ x?: number; y?: number; z?: number; rx?: number; ry?: number; rz?: number; s?: number; sx?: number; sy?: number; o?: number; flou?: number; b?: number; children: React.ReactNode }> = ({ children, ...p }) => (
  <Plan {...p}><Svg w={10} h={10}>{children}</Svg></Plan>
);

const taille = (n: number) => (n <= 13 ? 122 : n <= 22 ? 108 : n <= 34 ? 94 : n <= 48 ? 82 : 72);
/** La phrase dite, mot à mot avec la voix. */
const Dit: React.FC<{ f: number; MOTS: Mot[]; plan: LignePlan[]; retard: { x: number; y: number } }> = ({ f, MOTS, plan, retard }) => {
  const F = useFormat();
  return (
    <>
      {plan.map((l, k) => {
        if ((k > 0 && f < l.debut - 1) || f > l.fin + SORTIE) return null; // la première ligne est là dès la première image
        const e = Number.isFinite(l.fin) ? prog(f, l.fin, SORTIE, ease.in) : 0, idx = Array.from({ length: l.a - l.de + 1 }, (_, i) => l.de + i);
        const s = l.taille ?? taille(idx.reduce((n, i) => n + MOTS[i].t.length + 1, 0));
        return (
          <div key={k} style={{ position: 'absolute', left: 110, right: 110, top: l.haut ?? F.texte.haut + 6, transform: `translate(${retard.x}px, ${retard.y - 34 * e}px)`, opacity: 1 - e, filter: e > 0.01 ? `blur(${(e * 12).toFixed(1)}px)` : undefined }}>
            <div style={{ textAlign: 'center', textWrap: 'balance', fontFamily: POLICE.titre, fontWeight: 600, fontSize: s, lineHeight: 1.12, letterSpacing: -s * 0.012 }}>
              {idx.map((i) => {
                const p = k === 0 ? 1 : prog(f, Math.max(MOTS[i].f - AVANCE, l.debut), ENTREE + 2, ease.out), hl = !!l.accent?.includes(i);
                return (
                  <React.Fragment key={i}>
                    <span style={{ display: 'inline-block', whiteSpace: 'pre', color: hl ? C.a : C.blanc, fontStyle: hl ? 'italic' : 'normal', opacity: Math.min(1, p * 1.4), transform: `translateY(${(1 - p) * 20}px)`, filter: p < 0.99 ? `blur(${(10 * (1 - p)).toFixed(1)}px)` : undefined, textShadow: `0 0 ${s * 0.34}px rgba(6,8,18,0.95), 0 0 ${s * 0.12}px rgba(6,8,18,0.9)${hl ? `, 0 0 ${s * 0.6}px rgba(255,160,80,${0.5 * p})` : ''}` }}>{MOTS[i].t}</span>{' '}
                  </React.Fragment>
                );
              })}
            </div>
          </div>
        );
      })}
    </>
  );
};

/** Fin : moins de deux secondes, écrite et jamais dite. */
const Fin: React.FC<{ f: number; t: number }> = ({ f, t }) => {
  if (f < t - 6) return null;
  const v = prog(f, t - 6, 9, ease.std), a = prog(f, t, 8, ease.out), b = prog(f, t + 4, 8, ease.out);
  return (
    <AbsoluteFill style={{ textAlign: 'center', fontFamily: POLICE.titre, color: C.blanc }}>
      <AbsoluteFill style={{ background: `radial-gradient(ellipse 70% 40% at 50% 44%, rgba(58,30,30,0.93), rgba(7,8,18,0.97) 78%)`, opacity: v }} />
      <Img src={staticFile('marque/logo.png')} style={{ position: 'absolute', left: 480, top: 520, width: 120, opacity: a, transform: `translateY(${(1 - a) * 18}px)` }} />
      <div style={{ position: 'absolute', left: 90, right: 90, top: 676, fontSize: 104, lineHeight: 1.08, fontWeight: 600, letterSpacing: -1.5, opacity: a, transform: `translateY(${(1 - a) * 24}px)` }}>{MARQUE.ligne}</div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 960, opacity: b, transform: `translateY(${(1 - b) * 20}px)` }}>
        <span style={{ display: 'inline-block', background: C.a, color: '#2A1408', borderRadius: 60, padding: '20px 50px 26px', fontSize: 66, fontWeight: 600, letterSpacing: -0.5, boxShadow: '0 0 90px rgba(255,160,80,0.45)' }}>{MARQUE.url}</span>
      </div>
    </AbsoluteFill>
  );
};

export type Cues = { CAM: Camera; MOTS: Mot[]; PLAN: LignePlan[]; T_FIN: number };
export const Film: React.FC<PropsCadre & { q: Cues; ciel: (f: number) => Ciel; horizon?: number; derriere?: (f: number, cam: Cam) => React.ReactNode; bords?: number; voile?: number; children: (f: number, cam: Cam) => React.ReactNode; devant?: (f: number, cam: Cam) => React.ReactNode }> = ({ q, ciel, horizon, derriere, bords = 1, voile = 1, children, devant, ...p }) => {
  const f = useCurrentFrame(), cam = q.CAM.a(f), [haut, bas, sol] = ciel(f), flou = 1 - borne((f - q.T_FIN + 2) / 4);
  return (
    <Cadre {...p}>
      {flou > 0 && (
        <FlouBouge id="fb" v={q.CAM.vitesse(f)}>
          <Fond cam={cam} haut={haut} bas={bas} sol={sol} horizon={horizon} />
          {derriere?.(f, cam)}
          {children(f, cam)}
        </FlouBouge>
      )}
      {devant?.(f, cam)}
      <Bords k={bords} />
      {/* voile derrière la phrase : aucun objet du décor ne la rend difficile à lire */}
      <AbsoluteFill style={{ background: 'radial-gradient(ellipse 78% 17% at 50% 21.5%, rgba(6,8,18,0.72), rgba(6,8,18,0.5) 45%, rgba(6,8,18,0) 100%)', opacity: voile }} />
      <Dit f={f} MOTS={q.MOTS} plan={q.PLAN} retard={retardTexte(q.CAM, f, 0.1)} />
      <Fin f={f} t={q.T_FIN} />
      <Grain f={f} o={0.07} />
    </Cadre>
  );
};
