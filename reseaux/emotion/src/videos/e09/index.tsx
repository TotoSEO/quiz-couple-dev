import React from 'react';
import * as q from './cues';
import { T, X } from './cues';
import { ease, fenetre, Film, hasard, Lieu, mix, Ob, prog, type PropsCadre } from '../../nuit/film';
import { ciel, CIELS, type Ciel } from '../../nuit/tournage';
import { Etoiles, Flaque, Lueur, Poussieres } from '../../nuit/ambiance';
import { Canape, Fenetre, Plante, Tel } from '../../nuit/interieur';
import { Relief } from '../../nuit/exterieur';
import { Fil } from '../../nuit/symboles';
import { Oiseau } from '../../nuit/objets';
import { Piece } from '../../nuit/pieces';
import { melangePose, Perso, POSES, souffle } from '../../nuit/perso';
import { Forme, LUM, LUMG, LUNE } from '../../nuit/trait';

const SOIR: Ciel = ['#17183C', '#8A5668', '#241B34'];
// un arbre à cent branches : chaque oiseau posé est une fois où l'un s'est tourné vers l'autre
const BRANCHES = Array.from({ length: 100 }, (_, i) => { const e = Math.floor(i / 12), a = (i % 12) / 11 - 0.5; return [a * (640 - Math.abs(e - 4) * 74) + (hasard(i) - 0.5) * 34, -470 - e * 86 + (hasard(i + 40) - 0.5) * 34 + Math.abs(a) * 60] as [number, number]; });
const Cent: React.FC<{ f: number; t: number; n: number; seche?: boolean; id: number }> = ({ f, t, n, seche, id }) => (
  <g>
    <Forme d="M-26 0C-14 -160 -30 -300 -12 -430L14 -430C30 -300 16 -160 30 0Z" c={seche ? '#2A2430' : '#3A2A33'} l={seche ? LUNE : LUM} />
    {[-300, -200, -96, 96, 200, 300].map((x, i) => <path key={x} d={`M0 ${-380 + (i % 3) * 30}C${x * 0.2} ${-560 - i * 16} ${x * 0.7} ${-640 - (i % 3) * 90} ${x} ${-760 - (i % 3) * 130}`} fill="none" stroke={seche ? '#3A3448' : '#4A3440'} strokeWidth={13 - (i % 3) * 2} strokeLinecap="round" />)}
    <path d="M0 -420C10 -640 -10 -860 6 -1090" stroke={seche ? '#3A3448' : '#4A3440'} strokeWidth={14} fill="none" strokeLinecap="round" />
    {BRANCHES.map(([x, y], i) => { const rang = (i * 37 + id * 11) % 100, la = rang < n ? prog(f, t + rang * 0.42, 9, ease.back) : 0; return <g key={i} transform={`translate(${x} ${y})`}><circle r={4} fill={seche ? '#4A4660' : '#5A4A5E'} />{la > 0 && <><circle r={24 * la} fill="#FFB067" opacity={0.22} /><g transform={`translate(0 -8) scale(${0.34 * la * (i % 2 ? 1 : -1)} ${0.34 * la})`}><Oiseau c="#D8923A" /></g></>}</g>; })}
  </g>
);

export const Video: React.FC<PropsCadre> = (p) => (
  <Film {...p} q={q} ciel={(f) => ciel(f, [[0, SOIR], [T.etude, CIELS.nuit], [T.jamais, SOIR]])} derriere={(f, cam) => <Etoiles cam={cam} f={f} o={0.8 * fenetre(f, T.etude - 6, T.jamais, 14)} />}>
    {(f, cam) => {
      const montre = prog(f, 4, 26, ease.std) * (1 - 0.7 * prog(f, T.reste + 10, 40)), leve = fenetre(f, T.leve, T.reste + 6, 14) * 0.7, fini = prog(f, T.regarde - 4, 26, ease.std), k = Math.max(leve, fini), fil = prog(f, T.demande, 40, ease.std), tel = 1 - fini;
      return (
        <>
          <Lieu cam={cam} x={X.salon} sol={<><Flaque x={180} r={720} o={0.34} c="#FFC08A" /><Lueur x={330} y={-720} z={-360} r={900} c="#F2A06A" o={0.32} /></>}>
            <Piece id="s9" papier="lambris" c="#33283E" lx={330} ly={-700} lum="#FFB07A" k={0.7} />
            <Ob x={300} y={-420} z={-440}><Fenetre id="f9" w={560} h={720} ciel={['#2E3A7A', '#F0A070']} carreaux={[2, 2]}>
              <g transform="translate(0 30) scale(0.5)"><Relief w={1600} h={300} g={5} c="#3A3A66" /></g>
              <path d="M300 -330C200 -350 120 -330 -60 -372M120 -340C90 -400 70 -420 30 -440" stroke="#3A2A3E" strokeWidth={16} fill="none" strokeLinecap="round" />
              {f < T.etude + 10 || f > T.jamais - 10 ? <g transform={`translate(${mix(420, 30, prog(f, T.oiseau - 16, 24, ease.out))} ${mix(-560, -408, prog(f, T.oiseau - 16, 24, ease.out))}) scale(${f > T.oiseau + 8 && f % 90 > 60 ? 0.9 : -0.9} 0.9)`}><Oiseau f={f} vol={f < T.oiseau + 8} c="#D8923A" /></g> : null}
              {fini > 0 && Array.from({ length: 14 }, (_, i) => <g key={i} transform={`translate(${mix(-380 - hasard(i) * 260, 420, prog(f, T.regarde - 10 + i * 2, 74, (t) => t))} ${-300 - hasard(i + 9) * 320 - 60 * fini}) scale(${0.45 + hasard(i + 4) * 0.4})`}><Oiseau f={f} vol g={i * 1.7} c="#1E2446" /></g>)}
            </Fenetre></Ob>
            <Ob x={-520} z={-300}><Plante f={f} p={0.9} /></Ob>
            <Ob x={-250} z={-40}><Canape w={620} c="#33406E" /></Ob>
            <Ob x={-270} y={-14} z={20}><Perso sexe="h" haut="#34588E" pose={souffle(melangePose({ ...POSES.assisTelephone, h: 200, tete: 26 }, { ...POSES.assis, h: 200, torse: -2, cou: -8, tete: -14, bd: [26, 60] }, k), f, 1)} l={LUM} tient={tel > 0.4 ? <g transform="rotate(-26)"><Tel s={0.13} k={tel} fond="#DCE8FF" /></g> : undefined} /></Ob>
            <Lueur x={-190} y={-350} z={40} r={210} c="#BFD6FF" o={0.42 * tel * (1 - 0.6 * k)} />
            <Ob x={180} z={30}><Perso sexe="f" cheveux="long" haut="#A8485E" temps={f} miroir={f > T.jamais + 6 && f < T.prochaine} pose={souffle(f > T.jamais + 6 && f < T.prochaine ? melangePose(POSES.debout, { ...POSES.tendMain, bd: [44, 20] }, fil) : melangePose(POSES.debout, { torse: 3, tete: -10, bd: [108, 2], bg: [-6, 14], jd: [6, 3], jg: [-6, 4] }, f > T.prochaine ? 1 : montre), f, 2)} l={f > T.jamais + 6 && f < T.prochaine ? LUMG : LUM} /></Ob>
            {fil > 0 && f < T.prochaine + 10 && <Ob z={60}><Fil a={[92, -412]} b={[mix(92, -196, fil), mix(-412, -420, fil)]} f={f} mou={0.3} o={1 - prog(f, T.prochaine - 6, 14)} /></Ob>}
            {/* vingt petites façons de demander : elles tournent autour de lui */}
            {f > T.vingt - 6 && f < T.regarde && Array.from({ length: 20 }, (_, i) => { const u = prog(f, T.vingt + i * 4, 16, ease.out), a = i * 0.94 + f * 0.022, s = 1 - prog(f, T.prochaine + i, 16, ease.in); return <Ob key={i} x={mix(120, -250 + Math.cos(a) * (170 + (i % 4) * 52), u)} y={mix(-420, -560 + Math.sin(a) * 190 - (i % 3) * 40, u)} z={90 + Math.sin(a * 1.3) * 60} s={0.36 * u * s} sx={Math.sin(a) > 0 ? -1 : 1}><Oiseau f={f} vol g={i} c={['#D8923A', '#C9743C', '#E0A860'][i % 3]} /></Ob>; })}
          </Lieu>
          <Lieu cam={cam} x={X.arbre} sol={<><Flaque x={-260} r={640} o={0.4} /><Flaque x={340} r={460} o={0.14} c="#8FA9E6" /></>}>
            <Ob z={-1100}><Relief w={3400} h={300} g={9} /></Ob>
            <Ob x={-260} z={-60}><Cent f={f} t={T.ensemble} n={86} id={1} /></Ob>
            <Ob x={340} z={-60} s={0.96}><Cent f={f} t={T.divorce} n={33} seche id={2} /></Ob>
            <Ob x={-250} z={60} s={0.62}><Perso sexe="f" x={-52} vue="dos" haut="#A8485E" pose={{ ...POSES.dosDroit, tete: 10 }} /><Perso sexe="h" x={52} vue="dos" haut="#34588E" pose={{ ...POSES.dosDroit, tete: -8 }} /></Ob>
            <Ob x={340} z={60} s={0.62}><Perso sexe="f" x={-190} miroir haut="#6E3450" pose={POSES.baisseTete} l={LUNE} /><Perso sexe="h" x={190} haut="#2C4470" pose={POSES.baisseTete} l={LUNE} /></Ob>
          </Lieu>
          <Poussieres cam={cam} f={f} x={cam.x} />
        </>
      );
    }}
  </Film>
);
