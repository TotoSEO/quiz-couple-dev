import React from 'react';
import * as q from './cues';
import { T, X } from './cues';
import { ease, Film, Lieu, mix, Ob, prog, type PropsCadre } from '../../nuit/film';
import { ciel, CIELS } from '../../nuit/tournage';
import { Flaque, Lueur, Poussieres } from '../../nuit/ambiance';
import { Canape, Lampe, Table, Tasse, Valise } from '../../nuit/interieur';
import { Piece, Tele } from '../../nuit/pieces';
import { AvionSol, Pancarte, PortesHall, Serrure, Vols } from '../../nuit/objets7';
import { marche, melangePose, Perso, POSES, souffle, type PropsPerso } from '../../nuit/perso';
import { Forme, LUM, LUMG, LUNE, rect } from '../../nuit/trait';

const TOI = { sexe: 'f', cheveux: 'carre', haut: '#C2606E' } satisfies PropsPerso;
const EUX = { sexe: 'h', haut: '#3E7A8A' } satisfies PropsPerso;
const Hall: React.FC<{ g?: number }> = ({ g = 0 }) => <Ob y={0} z={-420}><Forme d={rect(-1300, -1300, 2600, 1300, 0)} c="#26305A" l={LUNE} />{[-900, -450, 0, 450, 900].map((x) => <path key={x} d={`M${x + g} -1300V0`} stroke="#1A2244" strokeWidth={12} />)}<path d="M-1300 -980H1300" stroke="#8FA8E8" strokeWidth={14} opacity={0.35} /></Ob>;
const DOS: PropsPerso[] = [{ sexe: 'f', cheveux: 'queue', haut: '#7A5A8E' }, { sexe: 'h', haut: '#5E8A6A' }, { sexe: 'f', cheveux: 'chignon', haut: '#D9964A' }, { sexe: 'h', haut: '#A8623E' }, { sexe: 'f', cheveux: 'long', haut: '#4A6A9A' }];

export const Video: React.FC<PropsCadre> = (p) => (
  <Film {...p} q={q} ciel={(f) => ciel(f, [[0, CIELS.crepuscule], [T.portes, CIELS.nuit], [T.soir, CIELS.chaud]])}>
    {(f, cam) => {
      const ouvre = prog(f, T.portes + 8, 26, ease.std) * (1 - 0.7 * prog(f, T.dix + 10, 26, ease.std)), foule = prog(f, T.une - 4, 28, ease.std), sort = prog(f, T.avion - 10, 60, ease.out), sait = prog(f, T.coeur - 4, 16);
      const tourne = prog(f, T.cle - 8, 16, ease.std), leve = prog(f, T.leve, 20, ease.std), va = prog(f, T.laisse - 4, 44, (t) => t * t), rentre = prog(f, T.porte + 8, 20, ease.std), bras = prog(f, T.porte + 14, 20, ease.std);
      return (
        <>
          {/* l'avion derrière la vitre : ce n'est pas ça */}
          <Lieu cam={cam} x={X.vitre} sol={<Flaque r={600} o={0.24} c="#FFC98A" />}>
            <Ob x={60} y={-60} z={-560} s={0.94}><AvionSol l={LUM} /></Ob><Lueur x={120} y={-120} z={-600} r={900} o={0.4} />
            <Ob z={-300}><path d="M-1200 -1200V0M-560 -1200V0M80 -1200V0M720 -1200V0M-1200 -640H1200M-1200 -20H1200" stroke="#3E4C86" strokeWidth={20} /><path d="M-500 -1100L-260 -200M200 -1100L420 -240" stroke="#FFFFFF" strokeWidth={26} opacity={0.07} /></Ob>
            <Ob x={-190} z={0}><Perso {...TOI} manteau temps={f} pose={souffle({ ...POSES.debout, tete: -4, bg: [-14, 8] }, f, 1)} l={LUM} /></Ob><Ob x={-310} z={10}><Valise s={0.8} c="#8A5A3E" /></Ob>
          </Lieu>
          {/* la porte des arrivées */}
          <Lieu cam={cam} x={X.portes} portee={1800} sol={<Flaque r={760} o={0.3 + 0.4 * ouvre} />}>
            <Hall /><Ob z={-60}><PortesHall id="pa48" ouv={ouvre} /></Ob><Lueur y={-370} z={-40} r={620} o={0.6 * ouvre} c="#FFE0A8" />
          </Lieu>
          {/* une pancarte, une faute */}
          <Lieu cam={cam} x={X.panneau} sol={<Flaque r={460} o={0.36} />}>
            <Hall g={60} /><Ob x={-60} z={0}><Perso sexe="f" cheveux="chignon" haut="#D9964A" pose={{ ...souffle({ ...POSES.debout, tete: -8, bd: [126, 12], bg: [108, 24] }, f, 1), x: 0 }} l={LUM} /></Ob>
            <Ob x={120} y={-690 + 10 * Math.sin(f * 0.16)} z={20} s={0.98}><Pancarte a="WELCOM" b="HOME" rz={-4 + 3 * Math.sin(f * 0.11)} /></Ob>
          </Lieu>
          {/* un enfant sur des épaules */}
          <Lieu cam={cam} x={X.gosse} sol={<Flaque r={460} o={0.36} />}>
            <Hall g={-80} /><Ob x={0} z={0}><Perso sexe="h" haut="#4A6A9A" pose={souffle({ ...POSES.debout, bd: [30, 110], bg: [24, 116] }, f, 1)} l={LUM} /></Ob>
            <Ob x={-10} y={-556} z={6}><Perso sexe="h" enfant haut="#E0A84A" pose={{ ...POSES.assis, h: 118, torse: 4, tete: -8, bd: [118 + 22 * Math.sin(f * 0.34), 20], bg: [100, 30], jd: [64, 88], jg: [58, 84] }} l={LUM} /></Ob>
            <Ob x={-280} z={-120}><Perso sexe="f" cheveux="long" haut="#7A5A8E" pose={souffle(POSES.debout, f, 2)} l={LUM} /></Ob>
          </Lieu>
          {/* un costaud, avec quelque chose dans l'œil */}
          <Lieu cam={cam} x={X.costaud} sol={<Flaque r={480} o={0.36} />}>
            <Hall g={30} /><Ob x={-270} z={-90}><Perso sexe="f" cheveux="chignon" haut="#8A6A9E" age pose={souffle({ ...POSES.debout, tete: -6 }, f, 3)} l={LUM} s={0.76} /></Ob><Ob x={270} z={-90}><Perso sexe="f" cheveux="queue" haut="#5E8A6A" miroir temps={f} pose={souffle(POSES.debout, f, 4)} l={LUMG} s={0.82} /></Ob><Ob x={0} z={0} sx={1.62} sy={1.2}><Perso sexe="h" haut="#5E3A3E" pose={souffle(melangePose({ ...POSES.brasCroises }, { ...POSES.debout, cou: 8, tete: 12, bd: [44 + 3 * Math.sin(f * 0.5), 134], bg: [6, 20] }, prog(f, T.oeil - 6, 16, ease.std)), f, 1)} l={LUM} /></Ob>
            {f > T.oeil + 16 && [0, 1].map((i) => { const u = ((f - T.oeil - 16 + i * 24) % 48) / 48; return <Ob key={i} x={112} y={-660 + 190 * u * u} z={20} o={Math.sin(Math.PI * u)}><path d="M0 -13C9 0 9 11 0 12C-9 11 -9 0 0 -13Z" fill="#BFE0FF" /></Ob>; })}
          </Lieu>
          {/* tous regardent la même porte ; une seule personne sort */}
          <Lieu cam={cam} x={X.foule} portee={2000} sol={<Flaque z={-300} r={760} o={0.3 + 0.44 * foule} />}>
            <Hall g={10} /><Ob z={-330}><PortesHall id="pb48" ouv={foule}><g transform={`translate(0 0) scale(${mix(0.6, 0.94, sort)})`} opacity={prog(f, T.avion - 12, 10)}><Perso {...EUX} vue="face" manteau pose={{ ...POSES.debout, bd: [10, 4], bg: [-10, -4], jd: [5 * Math.sin(f * 0.3), 4], jg: [-5 * Math.sin(f * 0.3), 4] }} l={LUM} /><g transform="translate(120 0) scale(0.66)"><Valise c="#8A5A3E" /></g></g></PortesHall></Ob>
            <Lueur y={-370} z={-300} r={560} o={0.6 * foule} c="#FFE0A8" />
            {DOS.map((st, i) => <Ob key={i} x={-440 + i * 220} y={90} z={120 + (i % 2) * 60}><Perso {...st} vue="dos" temps={f} pose={souffle({ ...POSES.debout, tete: (2 - i) * 5 }, f, i)} l={LUM} s={0.94} ombre={0.5} /></Ob>)}
          </Lieu>
          {/* quelqu'un connaissait ton vol par cœur */}
          <Lieu cam={cam} x={X.vols} sol={<Flaque r={520} o={0.34} />}>
            <Hall g={-30} /><Ob x={0} y={-860} z={-60} s={0.92}><Vols moi={2} k={sait} lignes={[['18:20', 'AX 308', 'LANDED'], ['18:35', 'NV 951', 'LANDED'], ['18:50', 'QC 214', 'ON TIME'], ['19:05', 'LT 672', 'DELAYED']]} /></Ob>
            <Ob x={0} z={20}><Perso {...EUX} pose={souffle({ ...POSES.leveTete, bd: [20, 96], bg: [16, 100] }, f, 1)} l={LUM} s={0.72} /></Ob>
          </Lieu>
          {/* la clé dans la serrure */}
          <Lieu cam={cam} x={X.serrure}>
            <Ob y={-330} z={-30}><Forme d={rect(-900, -900, 1800, 1900, 0)} c="#5E3440" l={LUM} /><path d={rect(-700, -760, 520, 700, 10) + rect(180, -760, 520, 700, 10) + rect(-700, 60, 520, 800, 10) + rect(180, 60, 520, 800, 10)} fill="none" stroke="#331A24" strokeWidth={14} opacity={0.7} /></Ob>
            <Lueur y={-300} z={-20} r={600} o={0.5} /><Ob y={-330} z={0} s={1.3}><Serrure a={tourne} f={f} /></Ob>
          </Lieu>
          {/* lève-toi, laisse la série */}
          <Lieu cam={cam} x={X.canape} sol={<Flaque x={-160} r={460} o={0.34} c="#9FC0FF" />}>
            <Piece id="i48" papier="rayures" c="#4A3440" ly={-560} lx={-160} k={0.9} /><Ob x={-330} z={-70}><Lampe h={600} /></Ob><Ob x={340} z={-60}><Forme d={rect(-210, -120, 420, 120, 10)} c="#5A3B38" l={LUM} /><g transform="translate(0 -120)"><Tele f={f} w={400} /></g></Ob>
            <Ob x={-190} z={-10}><Canape w={440} c="#5A4A6E" /></Ob><Ob x={90} z={10}><g transform="scale(0.7)"><Table w={200} h={200} /><g transform="translate(0 -202)"><Tasse f={f} /></g></g></Ob>
            <Ob x={mix(-190, 330, va)} z={30}><Perso {...TOI} temps={f} pose={va > 0.02 ? marche(f, 1.1) : souffle(melangePose({ ...POSES.assis, torse: -6 }, { ...POSES.debout, torse: 10 }, leve), f, 1)} l={LUM} /></Ob>
          </Lieu>
          {/* et la porte de chez toi devient la porte des arrivées */}
          <Lieu cam={cam} x={X.porte} portee={1800} sol={<Flaque x={80} r={640} o={0.3 + 0.4 * rentre} />}>
            <Piece id="j48" papier="lambris" c="#5A3E48" ly={-520} lx={130} k={0.95} />
            <Ob x={130} z={-190}><rect x={-170} y={-760} width={340} height={760} fill="#FFE0A8" opacity={0.25 + 0.75 * rentre} /><Forme d={rect(-206, -800, 412, 40, 6) + rect(-206, -800, 36, 800, 4) + rect(170, -800, 36, 800, 4)} c="#7A4A4E" /><g transform={`translate(170 0) scale(${1 - 0.86 * rentre} 1)`}><Forme d={rect(-340, -760, 340, 760, 4)} c="#8A4A56" /><circle cx={-300} cy={-370} r={16} fill="#FFD27A" /></g></Ob>
            <Ob x={130} y={-892} z={-180} s={0.72} o={prog(f, T.porte + 24, 16)}><Forme d={rect(-250, -52, 500, 104, 8)} c="#1B2348" /><text y={24} textAnchor="middle" fontFamily="Texte" fontWeight={700} fontSize={64} letterSpacing={7} fill="#FFD36B">ARRIVALS</text></Ob>
            <Lueur x={130} y={-380} z={-170} r={560} o={0.7 * rentre} c="#FFE0A8" />
            <Ob x={150} z={0} o={rentre}><Perso {...EUX} manteau miroir pose={souffle({ ...POSES.debout, bd: [mix(4, 74, bras), 14], bg: [mix(4, 60, bras), 20] }, f, 2)} l={LUMG} /></Ob><Ob x={330} z={10} o={rentre}><Valise s={0.74} c="#8A5A3E" /></Ob>
            <Ob x={mix(-420, -96, prog(f, T.porte - 6, 44, ease.out))} z={20}><Perso {...TOI} temps={f} pose={bras < 0.05 ? marche(f, 1.1) : souffle({ ...POSES.debout, torse: 6, bd: [mix(4, 78, bras), 14], bg: [mix(4, 66, bras), 20] }, f, 1)} l={LUM} /></Ob>
          </Lieu>
          <Poussieres cam={cam} f={f} x={cam.x} o={0.35} />
        </>
      );
    }}
  </Film>
);
