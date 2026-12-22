import React from 'react';
import * as q from './cues';
import { PHOTOS, T } from './cues';
import { AbsoluteFill } from 'remotion';
import { bosse, ease, Film, hasard, Lieu, mix, Ob, prog, type PropsCadre } from '../../nuit/film';
import { ciel, CIELS } from '../../nuit/tournage';
import { Lueur, Nuage, Pluie, Poussieres } from '../../nuit/ambiance';
import { Herbes, Relief } from '../../nuit/exterieur';
import { Eclair } from '../../nuit/objets2';
import { ArbreVie, Trepied } from '../../nuit/objets6';
import { melangePose, Perso, POSES, souffle, type Pose, type PropsPerso } from '../../nuit/perso';
import { Forme, LUM, LUMG, LUNE } from '../../nuit/trait';

const ELLE = { sexe: 'f', cheveux: 'carre' } satisfies PropsPerso;
/** L'éclair de l'appareil, et le cadre blanc du tirage qui reste un instant. */
const Flash: React.FC<{ k: number; c: number }> = ({ k, c }) => <AbsoluteFill><AbsoluteFill style={{ boxShadow: 'inset 0 0 0 26px #F4EFE6', opacity: c * 0.9 }} /><AbsoluteFill style={{ background: '#FFFFFF', opacity: 0.8 * Math.min(1, k) }} /></AbsoluteFill>;
const LUI = { sexe: 'h' } satisfies PropsPerso;
/** L'âge de l'arbre au fil de la voix : il pousse entre deux photos. */
const age = (f: number) => { const pas: [number, number][] = [[0, 0], [T.un - 10, 0], [T.un + 4, 0.035], [T.sept - 12, 0.035], [T.sept + 6, 0.32], [T.huit + 20, 0.36], [T.vingt - 14, 0.36], [T.vingt + 8, 0.74], [T.quarante - 14, 0.76], [T.quarante + 8, 1], [99999, 1]]; const i = pas.findIndex(([t]) => t > f) - 1, [[a, u], [b, v]] = [pas[i], pas[i + 1]]; return mix(u, v, ease.std((f - a) / (b - a))); };

export const Video: React.FC<PropsCadre> = (p) => (
  <Film {...p} q={q} devant={(f) => <Flash k={Math.max(0, ...PHOTOS.map((t) => bosse(f, t, 5)))} c={Math.max(0, ...PHOTOS.map((t) => (f > t - 2 ? 1 - prog(f, t + 16, 22) : 0)))} />} ciel={(f) => ciel(f, [[0, CIELS.aube], [T.un, CIELS.or], [T.sept, CIELS.crepuscule], [T.huit, CIELS.orage], [T.vingt, CIELS.aube], [T.quarante, CIELS.or]], 20)}>
    {(f, cam) => {
      const a = age(f), orage = prog(f, T.huit, 14) * (1 - prog(f, T.vingt - 14, 14)), fend = prog(f, T.fend, 16, ease.out), or = prog(f, T.autour - 4, 30), ecart = f < T.sept - 6 ? 0 : f < T.vingt - 8 ? 1 : 0;
      const vieux = f > T.quarante - 4, mari = f < T.un - 6, zoom = prog(f, T.fente - 10, 20) * (1 - prog(f, T.fin - 4, 24));
      const leve = prog(f, T.photo - 14, 24, ease.std), plante: Pose = { ...POSES.genou, torse: 24, cou: 10, tete: 18, bd: [44, 18], bg: [56, 22] }, pMari = melangePose(plante, { ...POSES.debout, bd: [30, 30], tete: 10 }, leve);
      return (
        <Lieu cam={cam} portee={4000}>
          <Ob x={260} y={-190} z={-1500} o={1 - orage}><circle r={130} fill="#FFE0A8" opacity={0.95} /></Ob><Lueur x={260} y={-190} z={-1490} r={1100} o={0.55 * (1 - orage)} />
          <Ob z={-1200} y={40}><Relief w={5200} h={340} g={8} pic={0.45} c="#4A4070" l={LUM} /></Ob>
          {([[-620, -760, 1.3, 1], [540, -820, 1.5, 4], [-60, -900, 1.7, 7]] as const).map(([x, y, s, g], i) => <Nuage key={i} x={x + ((f * 0.5) % 200)} y={y} z={-900} s={s} g={g} c="#2A3048" o={0.95 * orage} />)}
          {/* la colline, toujours la même */}
          <Ob y={0} z={-60}><Forme d="M-1700 700V40C-1100 -30 -500 -52 0 -44S1100 -20 1700 50V700Z" c="#33304E" l={LUM} /></Ob><Ob y={-34} z={-40}><Herbes f={f} w={2400} n={60} h={44} g={2} c="#4A4870" /></Ob>
          <Ob x={0} y={-30} z={0} rz={orage * 3 * Math.sin(f * 0.21)}><ArbreVie a={a} f={f} vent={0.6 + 3.2 * orage} fente={fend} or={or} feuille={f < T.un ? '#6FA86A' : f < T.vingt ? '#4E7E58' : '#5E8A56'} /></Ob>
          {f > T.fend - 4 && f < T.fend + 12 && <Ob x={-120} y={-820} z={-20} s={2.6}><Eclair o={1 - prog(f, T.fend + 2, 10)} /></Ob>}
          {/* les enfants dans les branches, puis partis */}
          {!vieux && <Ob x={-150} y={mix(-626, -640, 0.5 + 0.5 * Math.sin(f * 0.09))} z={16} s={0.9 * prog(f, T.vingt + 8, 14, ease.back)}><Perso sexe="h" enfant haut="#D98A4A" pose={{ ...POSES.assis, bd: [120 + 14 * Math.sin(f * 0.3), 20], jd: [80, 70 + 16 * Math.sin(f * 0.14)], jg: [78, 70 - 16 * Math.sin(f * 0.14)] }} l={LUM} /></Ob>}
          {!vieux && <Ob x={170} y={-650} z={16} s={0.86 * prog(f, T.vingt + 14, 14, ease.back)}><Perso sexe="f" cheveux="queue" enfant miroir haut="#7A9AC8" temps={f} pose={{ ...POSES.assis, bd: [30, 40], jd: [80, 74 - 14 * Math.sin(f * 0.12)], jg: [78, 74 + 14 * Math.sin(f * 0.12)] }} l={LUMG} /></Ob>}
          {/* eux deux, année après année */}
          <Ob x={mix(mix(-262, -150, leve), -290, ecart * prog(f, T.sept - 6, 14))} y={-18} z={40} o={1 - zoom} b={1 - 0.5 * prog(f, T.quarante + 20, 30)}><Perso {...ELLE} robe={mari} haut={mari ? '#F1ECE6' : f < T.sept - 6 ? '#D9964A' : f < T.vingt - 8 ? '#7A5A8E' : vieux ? '#8A6A9E' : '#B8584E'} age={vieux} temps={f} pose={souffle(vieux ? { ...POSES.debout, torse: 6 } : ecart ? melangePose(POSES.debout, POSES.baisseTete, 0.4 + 0.5 * orage) : mari ? pMari : POSES.debout, f, 1)} miroir={ecart === 1} l={LUM} /></Ob>
          <Ob x={mix(mix(262, 150, leve), 300, ecart * prog(f, T.sept - 6, 14))} y={-18} z={40} o={1 - zoom} b={1 - 0.5 * prog(f, T.quarante + 20, 30)}><Perso {...LUI} haut={mari ? '#2E3A66' : f < T.sept - 6 ? '#3E7A8A' : f < T.vingt - 8 ? '#4A5A7E' : vieux ? '#5E7A6A' : '#3E6A8A'} age={vieux} miroir={ecart !== 1} pose={souffle(ecart ? { ...POSES.brasCroises } : mari ? pMari : POSES.debout, f, 2)} l={LUMG} /></Ob>
          {/* l'ombre du grand arbre, au bout de quarante ans */}
          <Ob x={0} y={-22} z={60} o={0.5 * prog(f, T.ombre - 4, 24) * (1 - zoom)}><ellipse rx={420} ry={60} fill="#0A0C1C" /></Ob>
          {/* l'appareil sur son trépied, au premier plan */}
          <Ob x={250} y={130} z={330} s={0.62} o={prog(f, T.photo - 6, 14) * (1 - prog(f, T.un - 14, 12))}><Trepied l={LUNE} /></Ob>
          <Pluie cam={cam} f={f} x={0} o={0.85 * orage} />
          {f > T.vingt && Array.from({ length: 9 }, (_, i) => { const u = (f * 0.005 + hasard(i)) % 1; return <Ob key={i} x={-420 + 840 * hasard(i + 4) + 60 * Math.sin(f * 0.03 + i)} y={-900 + 860 * u} z={70} rz={f * 2 + i * 40} o={0.8 * Math.sin(Math.PI * u) * (1 - zoom)}><path d="M0 -12C10 -6 10 6 0 12C-10 6 -10 -6 0 -12Z" fill="#E8A04A" /></Ob>; })}
          <Poussieres cam={cam} f={f} x={cam.x} o={0.35} />
        </Lieu>
      );
    }}
  </Film>
);
