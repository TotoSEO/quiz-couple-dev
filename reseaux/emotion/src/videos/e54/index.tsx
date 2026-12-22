import React from 'react';
import * as q from './cues';
import { T, X } from './cues';
import { bosse, ease, Film, Lieu, mix, Ob, prog, type PropsCadre } from '../../nuit/film';
import { ciel, CIELS } from '../../nuit/tournage';
import { Etoiles, Flaque, Lueur, Poussieres } from '../../nuit/ambiance';
import { Canape, Chaise, Fenetre, Gouttes, Lampe, Lit, Tasse, Tel } from '../../nuit/interieur';
import { Boite } from '../../nuit/pieces';
import { Falot, Parole } from '../../nuit/objets3';
import { Etincelle } from '../../nuit/objets2';
import { marche, melangePose, Perso, POSES, souffle, type Pose, type PropsPerso } from '../../nuit/perso';
import { Forme, LUM, LUMG, LUNE, rect } from '../../nuit/trait';

const ELLE = { sexe: 'f', cheveux: 'long', haut: '#A8485E' } satisfies PropsPerso;
const LUI = { sexe: 'h', haut: '#3E6A8A' } satisfies PropsPerso;
const REPLI: Pose = { ...POSES.assisSol, torse: 34, cou: 22, tete: 34, bd: [30, 116], bg: [36, 110] };
/** Une voix en barres : amp = ampleur, vite = débit. */
const Voix: React.FC<{ f: number; w?: number; n?: number; amp?: number; c?: string; g?: number }> = ({ f, w = 420, n = 27, amp = 1, c = '#FFC36B', g = 0 }) => <g>{Array.from({ length: n }, (_, i) => { const u = (i / (n - 1) - 0.5) * 2, h = 12 + 92 * amp * Math.exp(-((u * 1.5) ** 2)) * (0.35 + 0.65 * Math.abs(Math.sin(f * 0.19 + i * 1.7 + g) * Math.cos(f * 0.07 + i * 0.6))); return <rect key={i} x={(i / (n - 1) - 0.5) * w - 5} y={-h} width={10} height={h * 2} rx={5} fill={c} />; })}</g>;

export const Video: React.FC<PropsCadre> = (p) => (
  <Film {...p} q={q} ciel={(f) => ciel(f, [[0, CIELS.chambre], [T.pas, CIELS.nuit], [T.calme, CIELS.chaud], [T.savais, CIELS.profond], [T.crie, CIELS.chaud], [T.rien, CIELS.chambre]])} derriere={(f, cam) => <Etoiles cam={cam} f={f} o={0.8 * (prog(f, T.pas - 8, 10) - prog(f, T.calme - 8, 10) + prog(f, T.savais - 8, 10) - prog(f, T.crie - 8, 10))} />}>
    {(f, cam) => {
      const dit = prog(f, T.bien - 4, 12, ease.back), balaye = (f - T.teste) * 0.03, crie = prog(f, T.sure - 2, 12, ease.back) * (1 - prog(f, T.leve - 6, 12)), leve = prog(f, T.leve - 4, 18, ease.std), va = prog(f, T.leve + 10, T.assis - T.leve - 4, (t) => t), pose = prog(f, T.assis - 2, 18, ease.std), appui = prog(f, T.diront - 6, 34, ease.std);
      return (
        <>
          {/* droite et souriante ; mais son ombre, au mur */}
          <Lieu cam={cam} x={X.ombre} portee={1700} sol={<Flaque x={-120} r={460} o={0.5} />}>
            <Ob z={-240}><Forme d={rect(-900, -1200, 1800, 1200, 0)} c="#6A5048" l={LUM} /></Ob><Lueur x={60} y={-430} z={-230} r={720} o={0.5} />
            <Ob x={130} y={0} z={-200} s={1.36} o={0.62} b={0}><Perso {...ELLE} temps={f} pose={souffle(REPLI, f, 1)} ombre={1} /></Ob>
            <Ob x={-190} z={10}><Perso {...ELLE} temps={f} pose={souffle({ ...POSES.debout, tete: -4, bd: [10, 20] }, f, 1)} l={LUM} /></Ob><Ob x={-50} y={-664} z={40} s={0.74 * dit}><Parole t="I'm fine" /></Ob>
          </Lieu>
          {/* elle envoie un signal, pour voir si on le lit encore */}
          <Lieu cam={cam} x={X.signal} portee={1700} sol={<Flaque x={-240} r={360} o={0.4} />}>
            <Ob x={-240} z={0}><Perso {...ELLE} temps={f} pose={souffle({ ...POSES.debout, bd: [104, 14], bg: [6, 14] }, f, 1)} l={LUM} /></Ob><Ob x={-14} y={-606} z={10}><Falot f={f} k={0.4 + 0.6 * (Math.floor(f / 9) % 3 === 0 ? 1 : 0.2)} s={0.9} /></Ob>
            {[0, 1, 2].map((i) => { const u = ((balaye + i / 3) % 1 + 1) % 1; return <Ob key={i} x={-14} y={-540} z={20} s={0.5 + 3.2 * u} o={0.6 * (1 - u) * prog(f, T.teste - 6, 10)}><path d="M60 -110A124 124 0 0 1 60 110" stroke="#FFC36B" strokeWidth={6} fill="none" strokeLinecap="round" /></Ob>; })}
            <Ob x={310} z={0}><Perso {...LUI} miroir pose={souffle(melangePose({ ...POSES.telephone }, { ...POSES.debout, cou: 12, tete: 14, bd: [26, 96], bg: [20, 100] }, prog(f, T.encore, 30)), f, 2)} l={LUNE} tient={<rect x={-15} y={-54} width={30} height={60} rx={7} fill="#CFE0FF" />} /></Ob>
          </Lieu>
          {/* son calme, et sa fatigue : presque la même chose */}
          <Lieu cam={cam} x={(X.calme + X.fatigue) / 2} portee={1500}>
            <Ob x={-280} z={0}><Boite id="ca54" w={520} h={760} c="#4E4A5E" lum="#FFD9A0" ly={-520} papier="uni"><g transform="translate(120 -420)"><Fenetre w={200} h={300} ciel={['#5A5A8E', '#FFC98A']} id="fca54" /></g><g transform="translate(-60 0) scale(0.92)"><Chaise /><Perso {...ELLE} temps={f} pose={souffle({ ...POSES.assis, torse: -2, tete: -4, bd: [36, 72], bg: [30, 78] }, f, 1)} l={LUM} tient={<g transform="translate(-6 -8) scale(0.44)"><Tasse f={f} /></g>} /></g></Boite></Ob>
            <Ob x={280} z={0}><Boite id="cb54" w={520} h={760} c="#4E4A5E" lum="#BFD0F0" ly={-520} papier="uni" k={0.7}><g transform="translate(120 -420)"><Fenetre w={200} h={300} ciel={['#1A2440', '#33415E']} id="fcb54"><Gouttes f={f} w={200} h={300} /></Fenetre></g><g transform="translate(-60 0) scale(0.92)"><Chaise /><Perso {...ELLE} temps={f} pose={souffle({ ...POSES.assis, torse: 20, cou: 18, tete: 26, bd: [36, 72], bg: [30, 78] }, f, 1)} l={LUNE} tient={<g transform="translate(-6 -8) scale(0.44)"><Tasse f={f} k={0} /></g>} /></g></Boite></Ob>
          </Lieu>
          {/* son vrai rire, et celui pour les autres */}
          <Lieu cam={cam} x={(X.rire + X.masque) / 2} portee={1500}>
            <Ob x={-280} z={0}><Boite id="ra54" w={520} h={820} c="#6A4438" lum="#FFC98A" ly={-560} papier="pois"><g transform="translate(-20 0) scale(0.94)"><Perso {...ELLE} temps={f} vent={6 * Math.sin(f * 0.5)} pose={{ ...POSES.debout, torse: -10 + 3 * Math.sin(f * 0.7), cou: -8, tete: -26 + 3 * Math.sin(f * 0.7), bd: [40, 128], bg: [20, 40] }} l={LUM} /></g>{[[-170, -600, 0.7], [160, -640, 0.9], [180, -380, 0.6]].map(([x, y, s], i) => <g key={i} transform={`translate(${x} ${y})`}><Etincelle f={f + i * 12} s={s} /></g>)}</Boite></Ob>
            <Ob x={280} z={0}><Boite id="rb54" w={520} h={820} c="#33405E" lum="#CFE0FF" ly={-560} papier="pois" k={0.8}><g transform="translate(-40 0) scale(0.94)"><Perso {...ELLE} pose={souffle({ ...POSES.debout, torse: 0, tete: 2, bd: [58, 104], bg: [8, 12] }, f, 1, 0.3)} l={LUNE} /><g transform="translate(74 -590) rotate(8)"><Forme d="M-46 -58C-20 -74 30 -72 50 -54C58 0 40 54 0 70C-38 54 -56 0 -46 -58Z" c="#F1E4D2" l={LUNE} /><path d="M-26 -18Q-14 -30 -4 -18M12 -18Q24 -30 34 -18" stroke="#2A1614" strokeWidth={7} fill="none" strokeLinecap="round" /><path d="M-28 14Q4 60 36 14Z" fill="#2A1614" /></g></g></Boite></Ob>
          </Lieu>
          {/* avant, tu l'entendais en un mot, au téléphone */}
          <Lieu cam={cam} x={X.fil}>
            <Lueur y={-360} z={-60} r={700} o={0.4} c="#7F9BE0" /><Ob x={-20} y={-350} z={0} rz={-7} s={1.3}><Tel fond="#141C3C"><circle cy={-150} r={66} fill="#A8485E" /><path d="M-34 -108C-34 -140 34 -140 34 -108" fill="#5A2436" /><circle cy={-164} r={24} fill="#8A5E52" /><rect x={-60} y={-60} width={120} height={14} rx={7} fill="#8FA8E8" /><circle cx={0} cy={228} r={40} fill="#E4485E" /></Tel></Ob>
            <Ob x={20} y={-280} z={60} s={1 + 0.1 * bosse(f, T.mot + 6, 10)} o={prog(f, T.tel - 4, 16)}><Voix f={f} w={920} n={43} amp={0.5 + 1 * bosse(f, T.mot + 8, 14)} c="#FFC36B" g={2} /></Ob><Lueur x={20} y={-280} z={50} r={420} o={0.5 * bosse(f, T.mot + 8, 16)} />
          </Lieu>
          {/* ne crie pas depuis l'autre pièce : lève-toi, entre, assieds-toi */}
          <Lieu cam={cam} x={X.murs} portee={2000}>
            <Ob x={-330} z={-60}><Boite id="ma54" w={640} h={860} c="#5E4438" lum="#FFC98A" ly={-560} papier="rayures"><g transform="translate(-60 0)"><Canape w={330} c="#4A5A7E" /></g><g transform="translate(-250 0) scale(0.8)"><Lampe h={560} /></g></Boite></Ob>
            <Ob x={330} z={-60}><Boite id="mb54" w={640} h={860} c="#2E3A5E" lum="#BFD0F0" ly={-560} papier="uni" k={0.8}><g transform="translate(110 -520)"><Fenetre w={200} h={260} ciel={['#141C38', '#2E3E62']} id="fmb54"><Gouttes f={f} w={200} h={260} /></Fenetre></g></Boite></Ob>
            <Ob x={400} z={-20}><g transform="scale(0.86)"><Lit w={400} couette="#6A4A6E" f={f} /></g></Ob><Ob x={410} y={-10} z={10}><Perso {...ELLE} miroir temps={f} pose={souffle({ ...POSES.assis, torse: 18, cou: 16, tete: 24, bd: [30, 40], bg: [24, 46] }, f, 1)} l={LUNE} s={0.94} /></Ob>
            <Ob x={-170} y={-650} z={40} s={0.7 * crie}><Parole t="you sure?" c="#FFC98A" /></Ob>
            <Ob x={0} z={20}><Forme d={rect(-20, -860, 40, 170, 2)} c="#6A4A5E" l={LUM} /><path d="M-20 -690H20M-20 0H20" stroke="#8A6A7E" strokeWidth={8} /></Ob>
            <Ob x={mix(-390, 250, va)} z={30}><Perso {...LUI} pose={pose > 0.02 ? souffle(melangePose(POSES.debout, { ...POSES.assis, torse: 6, tete: 8, bd: [44, 30] }, pose), f, 2) : va > 0.02 && va < 0.98 ? marche(f, 0.9) : souffle(melangePose({ ...POSES.assis, torse: -4 }, POSES.debout, leve), f, 2)} l={LUM} s={0.94} /></Ob>
          </Lieu>
          {/* et les ombres, au mur, se penchent l'une vers l'autre */}
          <Lieu cam={cam} x={X.lit} portee={1700} sol={<Flaque r={520} o={0.44} />}>
            <Ob z={-240}><Forme d={rect(-900, -1200, 1800, 1200, 0)} c="#6A5048" l={LUM} /></Ob><Lueur x={0} y={-430} z={-230} r={760} o={0.5} />
            <Ob x={mix(-170, -96, appui)} y={-30} z={-200} s={1.34} o={0.62} b={0} rz={9 * appui}><Perso {...LUI} vue="dos" pose={souffle({ ...POSES.debout, h: 130, tete: 10 * appui }, f, 2)} sansJambes ombre={1} /></Ob><Ob x={mix(170, 96, appui)} y={-30} z={-200} s={1.34} o={0.62} b={0} rz={-9 * appui}><Perso {...ELLE} vue="dos" temps={f} pose={souffle({ ...POSES.debout, h: 130, tete: -14 * appui }, f, 1)} sansJambes ombre={1} /></Ob>
            <Ob z={20}><Forme d={rect(-420, -190, 840, 190, 26)} c="#4A4A6E" l={LUM} /><path d="M-400 -120C-200 -150 160 -90 400 -130" stroke="#2A2A48" strokeWidth={9} fill="none" opacity={0.6} /></Ob>
            <Ob x={mix(-130, -76, appui)} y={-70} z={10} rz={6 * appui}><Perso {...LUI} vue="dos" pose={souffle({ ...POSES.debout, h: 120, tete: 8 * appui }, f, 2)} sansJambes l={LUM} /></Ob><Ob x={mix(130, 76, appui)} y={-70} z={12} rz={-7 * appui}><Perso {...ELLE} vue="dos" temps={f} pose={souffle({ ...POSES.debout, h: 120, tete: -14 * appui }, f, 1)} sansJambes l={LUMG} /></Ob>
          </Lieu>
          <Poussieres cam={cam} f={f} x={cam.x} o={0.35} />
        </>
      );
    }}
  </Film>
);
