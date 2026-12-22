import React from 'react';
import * as q from './cues';
import { T, X } from './cues';
import { ease, Film, hasard, Lieu, mix, Ob, prog, type PropsCadre } from '../../nuit/film';
import { ciel, CIELS } from '../../nuit/tournage';
import { Faisceau, Flaque, Lueur, Nuage, Poussieres } from '../../nuit/ambiance';
import { Fenetre, Table } from '../../nuit/interieur';
import { Piece } from '../../nuit/pieces';
import { Eclair } from '../../nuit/objets2';
import { Coeur, Ephemeride } from '../../nuit/symboles';
import { Paris, PotCoupe, Tige } from '../../nuit/objets10';
import { GESTES, Main } from '../../nuit/mains';
import { marche, Perso, POSES, souffle, type PropsPerso } from '../../nuit/perso';
import { Forme, LUM, LUMG, rect } from '../../nuit/trait';

const TOI = { sexe: 'h', haut: '#4A6A8A' } satisfies PropsPerso;
const Pot: React.FC<{ s?: number }> = ({ s = 1 }) => <g transform={`scale(${s})`}><Forme d="M-120 0L-92 180H92L120 0Z" c="#C2704A" /><Forme d={rect(-134, -30, 268, 44, 10)} c="#D07E56" /><ellipse cy={-28} rx={116} ry={13} fill="#3E2620" /></g>;

export const Video: React.FC<PropsCadre> = (p) => (
  <Film {...p} q={q} ciel={(f) => { const jour = f > T.juste && f < T.printemps ? 0.5 - 0.5 * Math.cos((f - T.juste) * 0.16) : 0; return ciel(f, [[0, CIELS.braise], [T.plante, CIELS.aube], [T.juste, jour > 0.5 ? CIELS.chaud : CIELS.nuit], [T.printemps, CIELS.aube], [T.mais, CIELS.chaud], [T.racines, CIELS.foret], [T.miracle, CIELS.crepuscule], [T.eau, CIELS.chambre]]); }}>
    {(f, cam) => {
      const vol = prog(f, T.jete + 2, 22, ease.out) * (1 - prog(f, T.jete + 28, 14, ease.std)), fane = 0.12 + 0.4 * prog(f, T.lundi, T.jeudi - T.lundi, (t) => t) + 0.3 * prog(f, T.jeudi, T.printemps - T.jeudi, (t) => t) + 0.18 * prog(f, T.printemps, 30), sc = f < T.jeudi - 4 ? 0 : f < T.printemps - 4 ? 1 : 2;
      const vie = prog(f, T.racines + 20, 34), mir = 1 - prog(f, T.paris - 8, 12), carte = prog(f, T.paris - 6, 14, ease.back), glisse = prog(f, T.paris + 26, 18, ease.in), verse = prog(f, T.eau + 6, 12, ease.std) * (1 - prog(f, T.demain - 14, 12)), encore = prog(f, T.demain + 4, 12, ease.std), pousse = prog(f, T.demain - 2, 34, ease.back), nuit = f > T.demain - 6 ? 1 : 0;
      const Filet: React.FC<{ k: number; x: number; y0: number; y1: number }> = ({ k, x, y0, y1 }) => (k < 0.3 ? null : <g opacity={Math.min(1, (k - 0.3) * 3)}><path d={`M${x} ${y0}C${x - 14} ${y0 + 60} ${x - 18} ${y1 - 80} ${x - 18} ${y1}`} stroke="#BFE0FF" strokeWidth={15} fill="none" strokeLinecap="round" opacity={0.85} />{[0, 1, 2, 3].map((i) => { const u = ((f * 0.07 + i / 4) % 1); return <circle key={i} cx={x - 18 + (i - 1.5) * 26 * u} cy={y1 - 34 * Math.sin(Math.PI * u)} r={6} fill="#DCEEFF" opacity={1 - u} />; })}</g>);
      return (
        <>
          {/* pas d'un coup, pas dans un grand fracas */}
          <Lieu cam={cam} x={X.coeur} portee={1700} sol={<Flaque r={520} o={0.4} />}>
            <Nuage x={0} y={-880} z={-140} s={1.7} c="#2E2030" g={4} /><Ob x={70} y={-760 + 4 * Math.sin(f * 0.9)} z={-60} s={1.5} o={0.55 + 0.45 * Math.abs(Math.sin(f * 0.4))}><Eclair /></Ob><Lueur y={-400} z={-40} r={560} o={0.5} />
            <Ob y={-330 + 6 * Math.sin(f * 0.06)} z={20} s={2.1}><Coeur bat={0.5 + 0.5 * Math.sin(f * 0.2)} k={1} c="#D2475E" /></Ob>
          </Lieu>
          {/* comme une plante : personne ne l'a tuée, ni jetée */}
          <Lieu cam={cam} x={X.fenetre} sol={<Flaque r={460} o={0.4} />}>
            <Piece id="b58" papier="pois" c="#5E4A44" ly={-560} k={1} /><Ob y={-540} z={-220}><Fenetre w={560} h={560} ciel={['#6A6AA8', '#FFC98A']} id="fb58"><circle cx={110} cy={90} r={60} fill="#FFE9BC" /></Fenetre></Ob><Ob y={-216} z={-190}><Forme d={rect(-330, 0, 660, 40, 8)} c="#8A5E48" /></Ob>
            <Ob x={-40 + 330 * vol} y={-398 - 330 * vol + 220 * vol * vol} z={mix(-150, -420, vol)} rz={230 * vol} s={1 - 0.5 * vol}><Pot /><g transform="translate(0 -30)"><Tige fane={0.1} f={f} h={400} /></g></Ob>
          </Lieu>
          {/* lundi, jeudi, le printemps ; puis les racines, sous la terre */}
          <Lieu cam={cam} x={X.jours} portee={1700}>
            <Piece id="c58" papier="rayures" c="#4E4044" ly={-560} k={0.95} />
            <Ob x={-300} y={-600} z={-200} s={0.92}><Ephemeride t={['7', '10', '3'][sc]} h={['MONDAY', 'THURSDAY', 'APRIL'][sc]} /></Ob>
            <Ob x={0} y={-216} z={-60}><Forme d={rect(-900, 0, 1800, 44, 6)} c="#8A5E48" /></Ob><Ob x={0} y={-172} z={-58}><rect x={-900} y={0} width={1800} height={1100} fill="#2A1C22" /></Ob>
            {/* le pot, entier puis coupé */}
            <Ob x={60} y={-398} z={-20} o={1 - prog(f, T.racines - 4, 10)}><Pot /></Ob><Ob x={60} y={-428} z={-18}><Tige fane={fane} f={f} h={440} /></Ob>
            <Ob x={60} y={-130} z={0} s={1.05}><g opacity={prog(f, T.racines - 6, 14)}><PotCoupe vie={vie} f={f} /></g></Ob><Lueur x={60} y={60} z={-10} r={420} o={0.4 * vie} c="#BFF0B0" />
            {f > T.quand && f < T.racines && Array.from({ length: 7 }, (_, i) => { const u = ((f * 0.009 * (0.7 + hasard(i)) + hasard(i + 20)) % 1); return <Ob key={i} x={110 + 170 * hasard(i + 3) + 30 * Math.sin(u * 7 + i)} y={-740 + 520 * u} z={20} rz={u * 260 + i * 50} o={0.9 * Math.sin(Math.PI * u)}><path d="M0 -26C14 -10 14 12 0 26C-14 12 -14 -10 0 -26Z" fill="#8A6238" /></Ob>; })}
            {/* quelqu'un passe, repasse, puis s'arrête */}
            {f < T.passe - 10 && <Ob x={((f - T.juste) * 11) % 1700 - 850} z={110} o={0.5} b={0}><Perso {...TOI} pose={marche(f, 1.1)} ombre={1} /></Ob>}
            {f >= T.passe - 24 && f < T.mais + 30 && <Ob x={mix(-760, -230, prog(f, T.passe - 24, 40, ease.out))} y={60} z={70} o={1 - prog(f, T.mais + 6, 20)}><Perso {...TOI} pose={f < T.passe + 12 ? marche(f, 1) : souffle({ ...POSES.debout, torse: mix(0, 14, prog(f, T.quand - 8, 16)), cou: 8, tete: 6, bd: [mix(4, 40, prog(f, T.quand - 8, 16)), 110] }, f, 1)} l={LUM} /></Ob>}
          </Lieu>
          {/* ni miracle, ni Paris */}
          <Lieu cam={cam} x={X.miracle} sol={<Flaque r={460} o={0.36} />}>
            <Ob o={mir} z={-60}><Nuage x={-250} y={-900} z={0} s={1.3} c="#8A7AA8" g={1} /></Ob><Faisceau x={0} y={-1100} z={-30} h={900} a={60} b={360} o={0.5 * mir} c="#FFE9BC" />
            {[-230, 230].map((x) => <Ob key={x} x={x} y={-720} z={-20} o={mir} rz={x < 0 ? 18 : -18}><path d={`M${x < 0 ? -70 : 70} -20L${x < 0 ? 60 : -60} 0L${x < 0 ? -70 : 70} 20Z`} fill="#FFD27A" /><path d={`M${x < 0 ? 60 : -60} -34V34`} stroke="#FFD27A" strokeWidth={15} strokeLinecap="round" /></Ob>)}
            <Ob x={0} y={-180} z={0}><Pot /><g transform="translate(0 -30)"><Tige fane={1} f={f} h={420} /></g></Ob>
            <Ob x={mix(420, 170, carte) + 60 * glisse} y={-520 + 900 * glisse} z={50} rz={mix(20, 7, carte) + 50 * glisse} s={0.92 * carte}><Paris /></Ob>
          </Lieu>
          {/* un verre d'eau ce soir, un autre demain */}
          <Lieu cam={cam} x={X.verre} sol={<Flaque r={520} o={0.44} />}>
            <Piece id="e58" papier="pois" c={nuit ? '#6A564A' : '#33365A'} lum={nuit ? '#FFE3BF' : '#FFC98A'} ly={-560} k={1} /><Ob x={-230} y={-600} z={-220}><Fenetre w={300} h={380} ciel={nuit ? ['#8A9AD8', '#FFD9A0'] : ['#0E1638', '#2E3E72']} id="fe58"><circle cx={50} cy={-60} r={34} fill={nuit ? '#FFF1CC' : '#F3EBD8'} /></Fenetre></Ob>
            <Ob y={0} z={-20}><Table w={620} h={190} /></Ob><Ob x={-40} y={-372} z={0}><Pot /><g transform="translate(0 -30)"><Tige fane={1 - 0.1 * pousse} pousse={1.35 * pousse} f={f} h={400} /></g></Ob>
            {[verse, encore].map((k, i) => <React.Fragment key={i}><Ob x={mix(620, 330, k)} y={mix(-760, -690, k)} z={30} rz={mix(0, -4, k)} o={k > 0.01 ? 1 : 0}><g transform={`translate(-190 -20) rotate(${-62 * k})`}><path d="M-56 -100L-46 90H46L56 -100Z" fill="#BFE0FF" opacity={0.3} /><path d={`M-50 ${mix(-60, 0, k)}L-46 90H46L52 ${mix(-60, -90, k)}Z`} fill="#8FC4F0" opacity={0.7} /><path d="M-56 -100L-46 90H46L56 -100" stroke="#E6F2FF" strokeWidth={7} fill="none" strokeLinejoin="round" strokeLinecap="round" /></g><Main g={GESTES.tient} miroir manche="#4A6A8A" s={0.72} l={LUMG} /></Ob><Ob z={24}><Filet k={k} x={40} y0={-680} y1={-420} /></Ob></React.Fragment>)}
            <Lueur x={-70} y={-450} z={20} r={200} o={0.7 * pousse} c="#BFF0B0" />
          </Lieu>
          <Poussieres cam={cam} f={f} x={cam.x} o={0.35} />
        </>
      );
    }}
  </Film>
);
