import React from 'react';
import * as q from './cues';
import { T, TENUES, X } from './cues';
import { bosse, ease, Film, hasard, Lieu, mix, Ob, prog, type PropsCadre } from '../../nuit/film';
import { ciel, CIELS } from '../../nuit/tournage';
import { Etoiles, Lueur, Lune, Nuage, Poussieres } from '../../nuit/ambiance';
import { Falaise, Relief } from '../../nuit/exterieur';
import { Fleurs, Micro } from '../../nuit/objets';
import { Planche } from '../../nuit/objets6';
import { melangePose, Perso, POSES, souffle, type PropsPerso } from '../../nuit/perso';
import { Forme, LUM, LUMG, rect } from '../../nuit/trait';

const ELLE = { sexe: 'f', cheveux: 'carre', haut: '#B8584E' } satisfies PropsPerso;
const LUI = { sexe: 'h', haut: '#3E6A8A' } satisfies PropsPerso;
const NUES: [number, number, number, number, number][] = [[-560, 160, -200, 1.7, 1], [420, 240, -160, 1.9, 3], [-60, 380, -100, 2.2, 5], [620, 90, -420, 1.4, 2], [-760, 320, -60, 1.8, 6]];
const Nues: React.FC<{ f: number; c?: string }> = ({ f, c = '#4A4A7E' }) => <>{NUES.map(([x, y, z, s, g], i) => <Nuage key={i} x={x + 24 * Math.sin(f * 0.008 + i)} y={y} z={z} s={s} c={c} g={g} o={0.92} />)}</>;
/** Les deux câbles et leurs suspentes, de x0 à x1. */
const Cables: React.FC<{ x0: number; x1: number; n: number }> = ({ x0, x1, n }) => { const y = (u: number) => -190 + 96 * (1 - (2 * u - 1) ** 2); return <g><path d={'M' + Array.from({ length: 31 }, (_, i) => `${mix(x0, x1, i / 30)} ${y(i / 30).toFixed(1)}`).join('L')} stroke="#C9A878" strokeWidth={8} fill="none" />{Array.from({ length: n + 1 }, (_, i) => <path key={i} d={`M${mix(x0, x1, i / n)} ${y(i / n)}V-12`} stroke="#A9805A" strokeWidth={4} />)}</g>; };

export const Video: React.FC<PropsCadre> = (p) => (
  <Film {...p} q={q} ciel={(f) => ciel(f, [[0, CIELS.crepuscule], [T.un, CIELS.aube], [T.mensonge, CIELS.orage], [T.repare, CIELS.nuit], [T.planches, CIELS.aube]], 24)} derriere={(f, cam) => <Etoiles cam={cam} f={f} o={0.7} />}>
    {(f, cam) => {
      const tombe = prog(f, T.ennui - 18, 26, ease.in), casse = prog(f, T.seul - 2, 34, ease.in), micro = prog(f, T.discours, 14, ease.back), jette = prog(f, T.fleurs + 4, 34, ease.std), pose = prog(f, T.planches - 2, 18, ease.in);
      return (
        <>
          {/* deux falaises ; la grande promesse tombe dans le vide, les petites tiennent */}
          <Lieu cam={cam} x={X.vide} portee={2300}>
            <Lune x={-60} y={-760} z={-1500} r={90} /><Ob z={-1000} y={120}><Relief w={4600} h={420} g={5} pic={0.8} c="#2E2A54" /></Ob><Nues f={f} />
            <Ob x={-306} y={0} z={-20}><Falaise w={700} l={LUM} c="#3A3458" /></Ob><Ob x={306} y={0} z={-20}><Falaise w={700} cote="d" l={LUMG} c="#3A3458" /></Ob>
            <Ob x={-392} z={20}><Perso {...ELLE} temps={f} pose={souffle(f < T.ennui - 14 ? { ...POSES.debout, tete: -10, bd: [26, 60] } : { ...POSES.debout, cou: 10, tete: 18, bd: [30, 30] }, f, 1)} l={LUM} /></Ob>
            <Ob x={392} z={20}><Perso {...LUI} miroir pose={souffle(f < T.ennui - 14 ? { ...POSES.debout, bd: [26, 60] } : { ...POSES.debout, cou: 10, tete: 18, bd: [30, 30] }, f, 2)} l={LUMG} /></Ob>
            <Ob x={0} y={mix(-560, 900, tombe)} z={30} s={0.72} rz={mix(-3 + 2 * Math.sin(f * 0.12), 46, tombe)}><Forme d={rect(-330, -90, 660, 170, 26)} c="#B23F56" /><path d={rect(-306, -66, 612, 122, 16)} fill="none" stroke="#FFD9A0" strokeWidth={6} strokeDasharray="12 16" /><text y={30} textAnchor="middle" fontFamily="Fraunces" fontWeight={700} fontSize={104} fill="#FFF1D8">FOREVER</text></Ob>
            <Ob y={0} z={0} o={prog(f, T.ennui + 14, 20)}><Cables x0={-306} x1={306} n={6} /></Ob>
            {TENUES.map(([t, k], i) => { const u = prog(f, k - 12, 14, ease.in); return u <= 0 ? null : <Ob key={t} x={-206 + i * 206} y={mix(-460, 14, u) + 10 * bosse(f, k + 5, 4)} z={14} rz={mix(-14, 0, u)}><Planche t={t} w={198} g={i} /></Ob>; })}
          </Lieu>
          {/* au milieu d'un pont, très haut, et pas peur */}
          <Lieu cam={cam} x={X.pont} portee={2800}>
            <Ob z={-1000} y={420}><Relief w={5200} h={620} g={7} pic={0.9} c="#4A4070" l={LUM} /></Ob><Lueur x={200} y={-160} z={-990} r={900} o={0.5} />
            {NUES.map(([x, y, z, s, g], i) => <Nuage key={i} x={x * 1.3} y={y + 260} z={z} s={s * 1.2} c="#6A5A8A" g={g} />)}
            <Ob x={-820} z={-20}><Falaise w={800} h={1500} l={LUM} c="#3A3458" /></Ob><Ob x={820} z={-20}><Falaise w={800} h={1500} cote="d" l={LUMG} c="#3A3458" /></Ob>
            <Ob z={0}><Cables x0={-820} x1={820} n={14} /></Ob>{Array.from({ length: 13 }, (_, i) => <Ob key={i} x={-756 + i * 126} y={14} z={14}><Planche w={120} g={i} /></Ob>)}
            <Ob x={-60} y={-12} z={30}><Perso {...ELLE} temps={f} vent={10} pose={souffle({ ...POSES.debout, cou: 12, tete: 22, bd: [40, 26] }, f, 1)} l={LUM} /></Ob><Ob x={80} y={-12} z={34}><Perso {...LUI} miroir pose={souffle({ ...POSES.debout, tete: 2, bd: [36, 30] }, f, 2)} l={LUMG} /></Ob>
          </Lieu>
          {/* un mensonge, un seul : le même trou, sous leurs yeux */}
          <Lieu cam={cam} x={X.trou} portee={2300}>
            {NUES.map(([x, y, z, s, g], i) => <Nuage key={i} x={x} y={y + 120} z={z} s={s} c="#2A3050" g={g} />)}
            <Ob z={0}><Cables x0={-760} x1={760} n={10} /></Ob>{[-3, -2, -1, 0, 1, 2, 3].map((i) => { const mal = i === 0; return <Ob key={i} x={i * 226} y={14 + (mal ? 1100 * casse * casse : 0)} z={14} rz={mal ? 70 * casse : 0}><Planche w={216} g={i + 3} t={mal ? 'I was at work' : undefined} /></Ob>; })}
            {f > T.seul - 4 && [0, 1, 2, 3, 4, 5].map((i) => { const u = prog(f, T.seul - 2 + i, 36, ease.in); return u >= 1 ? null : <Ob key={i} x={(hasard(i) - 0.5) * 240} y={10 + 700 * u} z={20} rz={200 * u * (hasard(i + 3) - 0.5)} o={1 - u}><path d="M-22 -5L20 -8L24 4L-18 7Z" fill="#8A5B48" /></Ob>; })}
            <Ob x={-250} y={-12} z={30}><Perso {...ELLE} temps={f} pose={souffle({ ...POSES.debout, torse: 8, cou: 14, tete: 24 }, f, 1)} l={LUM} /></Ob>
            <Ob x={250} y={-12} z={30}><Perso {...LUI} miroir pose={souffle(f < T.discours - 4 ? { ...POSES.debout, torse: 8, cou: 14, tete: 24 } : f < T.fleurs - 2 ? { ...POSES.debout, bd: [70 + 10 * Math.sin(f * 0.3), 40], bg: [30, 60] } : melangePose({ ...POSES.debout, bd: [70, 20] }, { ...POSES.debout, torse: 10, bd: [50, 6] }, jette), f, 2)} l={LUMG} /></Ob>
            <Ob x={150} y={-10} z={26} s={0.9 * micro} o={1 - prog(f, T.fleurs - 6, 10)}><Micro /></Ob>
            <Ob x={mix(150, 0, jette)} y={mix(-400, 700, jette * jette) - 90 * Math.sin(Math.PI * Math.min(1, jette * 1.6))} z={26} rz={-160 * jette} o={prog(f, T.fleurs - 4, 6) * (1 - prog(f, T.fleurs + 34, 6))} s={1.1}><Fleurs c="#E4637C" /></Ob>
          </Lieu>
          {/* avec des planches */}
          <Lieu cam={cam} x={X.quai} portee={2100}>
            <Ob x={180} y={-200} z={-1300}><circle r={120} fill="#FFE0A8" /></Ob><Lueur x={180} y={-200} z={-1290} r={800} o={0.5} />{NUES.map(([x, y, z, s, g], i) => <Nuage key={i} x={x} y={y + 160} z={z} s={s} c="#5E4E7E" g={g} />)}
            <Ob z={0}><Cables x0={-760} x1={760} n={10} /></Ob>{[-3, -2, -1, 1, 2, 3].map((i) => <Ob key={i} x={i * 226} y={14} z={14}><Planche w={216} g={i + 3} /></Ob>)}
            <Ob x={0} y={mix(-330, 14, pose)} z={16} rz={mix(-10, 0, pose)}><Planche w={216} g={2} t="I'm here" /></Ob>
            <Ob x={-200} y={-12} z={34}><Perso {...LUI} pose={souffle({ ...POSES.genou, torse: 22, cou: 8, tete: 16, bd: [mix(60, 34, pose) - 16 * bosse(f, T.planches + 20, 6), 20], bg: [50, 24] }, f, 2, 0.6)} l={LUM} /></Ob>
            <Ob x={210} y={-12} z={34}><Perso {...ELLE} miroir temps={f} pose={souffle({ ...POSES.genou, torse: 22, cou: 8, tete: 16, bd: [mix(60, 36, pose), 20], bg: [50, 24] }, f, 1, 0.6)} l={LUMG} /></Ob>
          </Lieu>
          <Poussieres cam={cam} f={f} x={cam.x} o={0.4} />
        </>
      );
    }}
  </Film>
);
