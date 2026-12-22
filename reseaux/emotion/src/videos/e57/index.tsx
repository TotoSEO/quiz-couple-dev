import React from 'react';
import * as q from './cues';
import { T, X } from './cues';
import { bosse, ease, Film, Lieu, mix, Ob, prog, type PropsCadre } from '../../nuit/film';
import { ciel, CIELS } from '../../nuit/tournage';
import { Etoiles, Flaque, Lueur, Nuage, Poussieres } from '../../nuit/ambiance';
import { Ampoule, Chaise, Disque, Lampe, Table, Tasse } from '../../nuit/interieur';
import { Piece } from '../../nuit/pieces';
import { Panneau } from '../../nuit/exterieur';
import { Buste, Habitacle } from '../../nuit/objets2';
import { Sablier } from '../../nuit/symboles';
import { Cuillere, Gateau } from '../../nuit/objets10';
import { TelPlat } from '../../nuit/objets7';
import { GESTES, Main } from '../../nuit/mains';
import { marche, melangePose, Perso, POSES, souffle, type Pose, type PropsPerso } from '../../nuit/perso';
import { Forme, LUM, LUMG, LUNE, rect } from '../../nuit/trait';

const PAPA = { sexe: 'h', haut: '#4A6A8A' } satisfies PropsPerso;
const VIEUX = { sexe: 'h', haut: '#5E7A6A', age: true } satisfies PropsPerso;
const TOI = { sexe: 'f', cheveux: 'queue', haut: '#D9964A' } satisfies PropsPerso;
const DORT: Pose = { ...POSES.debout, bd: [10, 10], bg: [-6, 8], jd: [12, 20], jg: [6, 24], tete: 16, cou: 8 };
/** L'histoire du poisson : grand comme ça. */
const Poisson: React.FC<{ s?: number; o?: number }> = ({ s = 1, o = 1 }) => <g transform={`scale(${s})`} opacity={o}><path d="M-150 -70H150Q190 -70 190 -30V50Q190 90 150 90H-20L-70 134L-64 90H-150Q-190 90 -190 50V-30Q-190 -70 -150 -70Z" fill="#FFF1D8" /><path d="M-120 10C-70 -44 40 -44 96 10C40 60 -70 60 -120 10ZM86 10L140 -30V48Z" fill="#3E7A8A" /><circle cx={-74} cy={0} r={9} fill="#12142A" /></g>;

export const Video: React.FC<PropsCadre> = (p) => (
  <Film {...p} q={q} ciel={(f) => ciel(f, [[0, CIELS.chambre], [T.jamais, CIELS.chaud], [T.marche, CIELS.nuit], [T.auto, CIELS.crepuscule], [T.dessert, CIELS.chaud], [T.rien, CIELS.orage], [T.histoire, CIELS.chaud]])} derriere={(f, cam) => <Etoiles cam={cam} f={f} o={0.7 * (prog(f, T.marche - 8, 10) - prog(f, T.dessert - 8, 10))} />}>
    {(f, cam) => {
      const pose = prog(f, T.pose - 2, 28, ease.std), grandit = prog(f, T.jamais - 2, T.marche - T.jamais - 8, (t) => t), rit = 6 * Math.sin(f * 0.9), mange = prog(f, T.dessert + 8, 30, (t) => t), arrete = prog(f, T.musique - 4, 24, ease.out), dix = prog(f, T.dix - 2, 40, (t) => t), pt = prog(f, T.tel + 4, 16, ease.in), rireF = prog(f, T.rire - 16, 16);
      return (
        <>
          {/* porté jusqu'au lit, au bout du couloir */}
          <Lieu cam={cam} x={X.couloir} sol={<Flaque x={200} r={520} o={0.4} />}>
            <Piece id="a57" papier="rayures" c="#33365A" lum="#FFC98A" lx={330} ly={-460} k={0.9} />
            <Ob x={340} z={-280}><rect x={-140} y={-720} width={280} height={720} fill="#FFD9A0" opacity={0.85} /><Forme d={rect(-176, -760, 352, 44, 6) + rect(-176, -760, 36, 760, 4) + rect(140, -760, 36, 760, 4)} c="#5A4A6E" /></Ob><Lueur x={340} y={-380} z={-260} r={560} o={0.5} />
            <Ob x={-150 + f * 0.9} z={10}><g transform="translate(66 -196) rotate(8)"><Perso sexe="f" enfant cheveux="queue" haut="#E0A84A" miroir temps={f} pose={{ ...POSES.debout, torse: 10, cou: 14, tete: 20, bd: [70, 60], bg: [60, 70], jd: [26, 40], jg: [10, 30] }} l={LUMG} /></g><Perso {...PAPA} pose={{ ...marche(f, 0.6), torse: -6, tete: 10, bd: [34, 78], bg: [24, 84] }} l={LUM} /></Ob>
          </Lieu>
          {/* posé, bordé */}
          <Lieu cam={cam} x={X.lit} sol={<Flaque x={60} r={460} o={0.4} />}>
            <Piece id="b57" papier="pois" c="#2E3A66" lum="#FFD9A0" lx={330} ly={-420} k={0.85} motif={0.3} /><Ob x={380} z={-90}><Lampe h={420} /></Ob>
            {[[-230, -700], [-60, -760], [130, -690]].map(([x, y], i) => <Ob key={i} x={x} y={y + 6 * Math.sin(f * 0.05 + i)} z={-150}><path d="M0 -300V-30" stroke="#8A93C0" strokeWidth={3} /><path d="M0 -34L9 -10L34 -8L14 8L20 33L0 19L-20 33L-14 8L-34 -8L-9 -10Z" fill="#FFD9A0" opacity={0.85} /></Ob>)}
            <Ob x={130} z={0}><Forme d={rect(-250, -300, 34, 300, 8) + rect(216, -240, 30, 240, 8)} c="#8A5B48" /><Forme d={rect(-236, -170, 470, 80, 14)} c="#E4E9FA" /><g transform={`translate(-190 ${mix(-222, -196, pose)}) rotate(86) scale(0.92)`}><Perso sexe="f" enfant cheveux="queue" haut="#E0A84A" pose={DORT} l={LUM} /></g><g opacity={prog(f, T.pose + 14, 14)}><Forme d="M-120 -214C-40 -250 120 -240 226 -190L234 -84H-130Z" c="#C2606E" l={LUM} /></g></Ob>
            <Ob x={-210} z={20}><Perso {...PAPA} pose={souffle(melangePose({ ...POSES.debout, torse: 20, cou: 10, tete: 18, bd: [62, 14], bg: [54, 22] }, { ...POSES.debout, cou: 8, tete: 14 }, prog(f, T.pose + 26, 24, ease.std)), f, 1)} l={LUM} /></Ob>
          </Lieu>
          {/* et puis tu as grandi : les traits au crayon sur le chambranle */}
          <Lieu cam={cam} x={X.toise} sol={<Flaque r={420} o={0.44} />}>
            <Piece id="c57" papier="lambris" c="#5A4438" ly={-520} k={1} />
            <Ob x={170} z={-120}><Forme d={rect(-70, -900, 140, 900, 4)} c="#E4D3B8" />{[0, 1, 2, 3, 4, 5, 6].map((i) => { const y = -300 - i * 52, o = prog(grandit, i / 8, 0.1, (t) => t); return <g key={i} opacity={o}><path d={`M-62 ${y}H20`} stroke="#5A3A2E" strokeWidth={7} strokeLinecap="round" /><text x={34} y={y + 13} fontFamily="Fraunces" fontWeight={600} fontSize={36} fill="#8A4A3A">{4 + i * 2}</text></g>; })}</Ob>
            <Ob x={-20} z={20} s={mix(0.56, 1, grandit)}><Perso {...TOI} enfant={grandit < 0.4} temps={f} pose={souffle(POSES.dosDroit, f, 1)} l={LUM} s={grandit < 0.4 ? 1.24 : 1} /></Ob>
          </Lieu>
          {/* avec tous ceux que tu aimes */}
          <Lieu cam={cam} x={X.gens} portee={1800} sol={<Flaque r={680} o={0.36} />}>
            {([[-360, VIEUX], [-120, { sexe: 'f', cheveux: 'chignon', haut: '#8A6A9E', age: true }], [120, PAPA], [360, { sexe: 'f', cheveux: 'long', haut: '#A8485E' }]] as [number, PropsPerso][]).map(([x, st], i) => <Ob key={i} x={x} z={0}><Perso {...st} temps={f} miroir={i > 1} pose={souffle({ ...POSES.debout, tete: -4 }, f, i)} l={i > 1 ? LUMG : LUM} s={0.88} /><g transform="translate(0 -772) scale(0.34)"><Sablier p={Math.min(1, [0.62, 0.5, 0.3, 0.2][i] + f * 0.0002)} f={f} /></g></Ob>)}
          </Lieu>
          {/* un fou rire en voiture */}
          <Lieu cam={cam} x={X.auto} portee={1700}>
            <Ob y={-500} z={0} s={0.94}><Habitacle f={f} v={1.1} heure="19:47" ciel={['#3E2E5E', '#D07A5A']} chauffeur={<Buste vue="dos" {...VIEUX} y={430} s={0.96} pose={{ torse: 0.6 * rit, tete: 6 + rit, bd: [30, -10], bg: [58, 60] }} l={LUM} />} passager={<Buste vue="dos" {...TOI} temps={f} y={420} s={0.92} pose={{ torse: -rit, tete: -10 - 1.6 * rit, bd: [30, 90], bg: [16, 20] }} l={LUM} />} /></Ob>
          </Lieu>
          {/* un dessert, deux cuillères */}
          <Lieu cam={cam} x={X.dessert}>
            <Ob y={-330} z={-40}><Forme d={rect(-900, -900, 1800, 1000, 0)} c="#4E3038" l={LUM} /><Forme d={rect(-900, 60, 1800, 1000, 0)} c="#8A4A4E" l={LUM} /></Ob><Lueur y={-380} z={-30} r={620} o={0.5} />
            <Ob x={0} y={-180} z={0} s={1.15}><Gateau reste={1 - 0.62 * mange} /></Ob>
            <Ob x={-430 + 160 * bosse(f, T.dessert + 14, 8)} y={-250} z={30} rz={-6}><g transform="translate(290 -30) rotate(180)"><Cuillere /></g><Main g={GESTES.pince} manche="#D9964A" c="#A8766A" s={0.8} l={LUM} /></Ob><Ob x={440 - 160 * bosse(f, T.dessert + 28, 8)} y={-290} z={34} rz={6}><g transform="translate(-290 -30)"><Cuillere /></g><Main g={GESTES.pince} miroir manche="#5E7A6A" age={1} s={0.8} l={LUMG} /></Ob>
          </Lieu>
          {/* ni musique, ni panneau pour prévenir */}
          <Lieu cam={cam} x={X.rien} portee={1700} sol={<Flaque x={-240} r={340} o={0.34} c="#BFD0FF" />}>
            {[0, 1, 2, 3].map((i) => <Nuage key={i} x={-600 + i * 400 + ((f * 0.4) % 100)} y={-40 - (i % 2) * 60} z={-200 + i * 40} s={1.6} c="#3E4A66" g={i + 2} o={0.6} />)}
            <Ob x={-230} z={0}><Table w={300} h={260} l={LUNE} /><g transform="translate(0 -286) scale(0.62)"><g transform={`scale(1 0.34)`}><Disque f={f < T.musique ? f : T.musique + 14 * arrete} /></g><path d={`M190 -40L${mix(70, 150, arrete)} ${mix(6, -90, arrete)}`} stroke="#C9D2F2" strokeWidth={15} strokeLinecap="round" /><circle cx={196} cy={-40} r={24} fill="#8A93C0" /></g></Ob>
            <Ob x={240} z={-20} o={0.35 + 0.65 * prog(f, T.signe - 10, 16)}><Panneau t="" h={620} w={330} /></Ob>
          </Lieu>
          {/* l'histoire qu'il raconte pour la dixième fois */}
          <Lieu cam={cam} x={X.histoire} sol={<Flaque r={580} o={0.46} />}>
            <Piece id="h57" papier="losanges" c="#5A4038" ly={-640} k={1} /><Ob y={-820} z={-30}><Ampoule abat fil={420} /></Ob>
            <Ob x={-240} z={-20}><Chaise /><Perso {...VIEUX} pose={{ ...POSES.assis, torse: -4 + 2 * Math.sin(f * 0.2), tete: -8, bd: [84 + 10 * Math.sin(f * 0.2), 26], bg: [100 + 10 * Math.sin(f * 0.2), 30] }} l={LUM} /></Ob><Ob x={250} z={-20}><Chaise dossier="d" /><Perso {...TOI} miroir temps={f} pose={souffle(POSES.assisTelephone, f, 2)} l={LUMG} tient={<rect x={-15} y={-54} width={30} height={60} rx={7} fill="#CFE0FF" />} /></Ob><Ob z={30}><Table w={330} h={270} /></Ob><Ob x={40} y={-272} z={34} s={0.9}><Tasse f={f} /></Ob>
            {Array.from({ length: 9 }, (_, i) => { const o = prog(dix, 0.1 + i * 0.09, 0.06, (t) => t); return <Ob key={i} x={-90 + (i + 1) * 38} y={-650 - (i + 1) * 5} z={20 - i * 4} s={0.7 - 0.02 * i} o={o * (0.7 - i * 0.06)}><Poisson /></Ob>; })}<Ob x={-90} y={-640} z={30} s={0.74 * prog(f, T.histoire + 10, 14, ease.back)}><Poisson /></Ob>
          </Lieu>
          {/* pose ce téléphone */}
          <Lieu cam={cam} x={X.tel}>
            <Ob y={-330} z={-40}><Forme d={rect(-900, -900, 1800, 1050, 0)} c="#4E3834" l={LUM} /><Forme d={rect(-900, 100, 1800, 1000, 0)} c="#8A5E48" l={LUM} /></Ob><Lueur y={-300} z={-30} r={600} o={0.5} />
            <Ob x={60} y={mix(-460, -150, pt)} z={10} rz={mix(-10, 0, pt)} s={1.5}><TelPlat k={0.9 * (1 - prog(f, T.tel + 16, 8))} /></Ob>
            <Ob x={mix(-330, -430, prog(f, T.tel + 24, 20))} y={mix(-430, -190, pt) - 90 * prog(f, T.tel + 24, 20)} z={30} rz={mix(-8, 6, pt)}><Main g={GESTES.detendue} manche="#D9964A" c="#A8766A" l={LUM} s={1.02} /></Ob>
          </Lieu>
          {/* et ris au même endroit */}
          <Lieu cam={cam} x={X.rire} sol={<Flaque r={600} o={0.5} />}>
            <Piece id="j57" papier="losanges" c="#6A4638" ly={-600} k={1.1} /><Ob y={-820} z={-30}><Ampoule abat fil={420} /></Ob>
            <Ob x={-240} z={-20}><Chaise /><Perso {...VIEUX} pose={{ ...POSES.assis, torse: -4 - 10 * rireF + 0.5 * rit * rireF, tete: -8 - 16 * rireF + rit * rireF, bd: [84 - 40 * rireF, 26 + 20 * rireF], bg: [100 - 60 * rireF, 30] }} l={LUM} /></Ob><Ob x={250} z={-20}><Chaise dossier="d" /><Perso {...TOI} miroir temps={f} pose={{ ...POSES.assis, torse: 6 - 14 * rireF - 0.5 * rit * rireF, tete: 4 - 26 * rireF - rit * rireF, bd: [40, 60 + 66 * rireF], bg: [34, 60] }} l={LUMG} /></Ob><Ob z={30}><Table w={330} h={270} /></Ob><Ob x={40} y={-272} z={34} s={0.9}><Tasse f={f} /></Ob>
            <Ob x={-70} y={-650} z={30} s={0.8 + 0.05 * bosse(f, T.rire, 8)}><Poisson /></Ob>
          </Lieu>
          <Poussieres cam={cam} f={f} x={cam.x} o={0.35} />
        </>
      );
    }}
  </Film>
);
