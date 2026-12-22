import React from 'react';
import * as q from './cues';
import { T, X } from './cues';
import { bosse, ease, Film, Lieu, mix, Ob, prog, type PropsCadre } from '../../nuit/film';
import { ciel, CIELS } from '../../nuit/tournage';
import { Etoiles, Flaque, Lueur, Poussieres } from '../../nuit/ambiance';
import { Bus } from '../../nuit/objets4';
import { Arbre, Immeubles, Lampadaire } from '../../nuit/exterieur';
import { VoitureFace } from '../../nuit/objets2';
import { Canne, FeuPieton, Passage, Vitrine } from '../../nuit/objets8';
import { marche, melangePose, Perso, POSES, souffle, type Pose, type PropsPerso } from '../../nuit/perso';
import { Forme, LUM, LUMG, LUNE, rect } from '../../nuit/trait';

const ELLE = { sexe: 'f', cheveux: 'chignon', haut: '#8A6A9E' } satisfies PropsPerso;
const LUI = { sexe: 'h', haut: '#5E7A6A' } satisfies PropsPerso;
/** Le pas lent, le dos un peu courbé. */
const lent = (f: number, g = 0): Pose => { const p = marche(f + g, 0.42); return { ...p, torse: 12, cou: 8, tete: 6 }; };
const course = (f: number): Pose => ({ ...marche(f, 1.9), torse: 20, tete: -8, bd: [40 * Math.sin(f * 0.5), 80], bg: [-40 * Math.sin(f * 0.5), 80] });

export const Video: React.FC<PropsCadre> = (p) => (
  <Film {...p} q={q} ciel={(f) => ciel(f, [[0, CIELS.crepuscule], [T.bus, CIELS.or], [T.marches, CIELS.chaud], [T.temps, CIELS.crepuscule], [T.rien, CIELS.nuit], [T.fin, CIELS.or]])} derriere={(f, cam) => <Etoiles cam={cam} f={f} o={0.6 * (1 - prog(f, T.bus - 8, 10) + prog(f, T.rien - 8, 10) - prog(f, T.fin - 8, 10))} />}>
    {(f, cam) => {
      const part = prog(f, T.vite - 2, 34, ease.std) * (1 - prog(f, T.non - 4, 20, ease.std)), monte = prog(f, T.marches - 6, T.court - T.marches + 6, ease.std), n = 8, larg = 118, haut = 84, pasN = Math.min(n, monte * n);
      const vieil = prog(f, T.temps + 34, 40, (t) => t), mal = bosse(f, T.genou + 4, 16) + bosse(f, T.genou + 34, 16), x4 = mix(-620, 430, prog(f, T.temps - 14, T.rien - T.temps + 14, (t) => Math.pow(t, 0.72)));
      return (
        <>
          {/* un vieux couple traverse ; elle pourrait aller plus vite */}
          <Lieu cam={cam} x={X.rue} portee={2000}>
            <Ob z={-900} y={20}><Immeubles w={3600} g={17} haut={760} allumees={0.4} f={f} c="#33305E" l={LUM} /></Ob><Ob x={420} z={-220}><FeuPieton t={Math.max(2, 14 - Math.floor(f / 30))} /></Ob><Ob x={-470} z={-140} s={0.86}><VoitureFace f={f} phares={0.7} c="#5A4A7E" /></Ob>
            <Ob y={16} z={-10}><Passage n={13} /></Ob>
            {part > 0.01 && <Ob x={mix(-190, -170, 1) + 400 * part} z={6} o={0.62 * Math.min(1, part * 3)}><Perso {...ELLE} age temps={f} pose={marche(f, 1.2)} l={LUNE} /></Ob>}
            <Ob x={-190 + f * 0.5} z={20}><Perso {...ELLE} age temps={f} pose={{ ...lent(f, 8), bd: [40, 34] }} l={LUM} /></Ob><Ob x={-66 + f * 0.5} z={40}><Perso {...LUI} age pose={{ ...lent(f), bd: [30, 30] }} l={LUM} tient={<g transform="rotate(-7)"><Canne h={330} /></g>} /></Ob>
          </Lieu>
          {/* il y a cinquante ans, il courait après son bus */}
          <Lieu cam={cam} x={X.bus} portee={2400}>
            <Ob x={300} y={-200} z={-1300}><circle r={120} fill="#FFE0A8" /></Ob><Lueur x={300} y={-200} z={-1290} r={900} o={0.45} /><Ob z={-900} y={20}><Immeubles w={4600} g={23} haut={520} allumees={0.15} f={f} c="#5A3E5E" l={LUM} /></Ob>
            {[-1100, -300, 500, 1300].map((x, i) => <Ob key={x} x={x - (f - T.bus) * 3} z={-300}><Arbre f={f} g={i} s={0.8} feuille="#7A7A4E" /></Ob>)}
            <Ob x={330 + (f - T.bus) * 1.4} z={-60}><Bus f={f} c="#C2475E" /></Ob><Ob x={330 + (f - T.bus) * 1.4 - 216} y={-66} z={-50} s={0.42}><Perso sexe="f" cheveux="queue" haut="#D9964A" miroir sansJambes temps={f} pose={{ ...POSES.debout, bd: [100 + 14 * Math.sin(f * 0.4), 30] }} l={LUMG} /></Ob>
            <Ob x={mix(-620, -190, prog(f, T.bus - 8, 90, ease.out)) + (f - T.bus) * 1.1} z={30}><Perso {...LUI} haut="#3E6A8A" pose={course(f)} l={LUM} /></Ob>
            {[0, 1, 2].map((i) => <Ob key={i} x={-560 + i * 130} y={-240 - i * 110} z={20} o={0.5}><path d={`M${-160 - ((f * 14 + i * 60) % 180)} 0h130`} stroke="#FFE3BF" strokeWidth={8} strokeLinecap="round" /></Ob>)}
          </Lieu>
          {/* l'escalier, deux marches à la fois */}
          <Lieu cam={cam} x={X.marches} portee={1700} sol={<Flaque x={-300} r={420} o={0.24} />}>
            <Ob z={-120}><Forme d={rect(-900, -1700, 1900, 1700, 0)} c="#4E3040" l={LUM} /></Ob><Lueur x={420} y={-1060} z={-100} r={560} o={0.6} />
            <Ob x={-470} z={-10}><Forme d={'M0 0' + Array.from({ length: n }, (_, i) => `V${-(i + 1) * haut}H${(i + 1) * larg}`).join('') + `H1300V0Z`} c="#7A4E46" l={LUM} />{Array.from({ length: n }, (_, i) => <path key={i} d={`M${i * larg + 60} ${-(i + 1) * haut}v-190`} stroke="#C98A5A" strokeWidth={8} />)}<path d={`M60 ${-haut - 190}L${(n - 1) * larg + 60} ${-n * haut - 190}H1200`} stroke="#E0A878" strokeWidth={15} fill="none" strokeLinecap="round" /></Ob>
            <Ob x={590} y={-n * haut} z={0}><Perso {...ELLE} cheveux="queue" haut="#D9964A" miroir temps={f} pose={souffle({ ...POSES.debout, torse: 6, bd: [60, 20] }, f, 1)} l={LUM} /></Ob>
            <Ob x={-470 - 60 + pasN * larg} y={-Math.max(0, pasN - 0.3) * haut - 46 * Math.abs(Math.sin(monte * Math.PI * 4))} z={20}><Perso {...LUI} haut="#3E6A8A" pose={{ ...course(f * 1.05), torse: 26, jd: [70 * Math.abs(Math.sin(monte * Math.PI * 4)) + 10, 60 * Math.abs(Math.sin(monte * Math.PI * 4))], jg: [-24, 30] }} l={LUM} /></Ob>
          </Lieu>
          {/* le temps passe d'un lampadaire à l'autre, et le genou lâche */}
          <Lieu cam={cam} x={X.temps} portee={2200}>
            <Ob z={-900} y={20}><Immeubles w={4600} g={29} haut={640} allumees={0.3} f={f} c="#33305E" l={LUM} /></Ob>{[-700, -100, 500].map((x) => <Ob key={x} x={x} z={-160}><Lampadaire /></Ob>)}
            <Ob x={x4} z={20} o={1 - vieil}><Perso {...LUI} haut="#3E6A8A" pose={marche(f, 1)} l={LUM} /></Ob>
            <Ob x={x4} z={22} o={vieil}><Perso {...LUI} age pose={{ ...lent(f), torse: 14 + 10 * mal, bd: [30, 30], jd: [16 * Math.sin(f * 0.2) + 10 * mal, 10 + 30 * mal] }} l={LUM} tient={<g transform="rotate(-7)"><Canne h={330} /></g>} /></Ob>
            <Lueur x={x4 + 14} y={-170} z={30} r={110 + 60 * mal} o={0.85 * Math.min(1, mal)} c="#FF6A5A" />
          </Lieu>
          {/* elle s'arrête devant les vitrines, tous les quelques pas */}
          <Lieu cam={cam} x={X.vitrine} portee={1800} sol={<Flaque r={680} o={0.5} />}>
            <Ob z={-200}><Vitrine id="vi49" w={820} /></Ob><Lueur y={-380} z={-190} r={620} o={0.3} />
            <Ob x={mix(-120, 60, prog(f, T.vitre - 6, 30, ease.std))} z={10}><Perso {...ELLE} age temps={f} vue={f > T.vitre + 16 ? 'dos' : 'profil'} pose={f < T.vitre - 6 ? lent(f) : f < T.vitre + 16 ? lent(f) : souffle({ ...POSES.debout, tete: 6 }, f, 1)} l={LUM} /></Ob>
            <Ob x={-270} z={30}><Perso {...LUI} age pose={souffle({ ...POSES.debout, torse: 16 + 5 * Math.sin(f * 0.13), cou: 10, tete: 14, bd: [26, 24], bg: [16, 40] }, f, 2)} l={LUM} tient={<g transform="rotate(-7)"><Canne h={330} /></g>} /></Ob>
          </Lieu>
          {/* comme si les chaussures l'intéressaient : dans la vitre, c'est lui qu'elle regarde */}
          <Lieu cam={cam} x={X.souliers} portee={1500}>
            <Ob z={-100} s={1.06}><Vitrine id="vj49" w={820} reflet={<g transform="translate(210 -90) scale(0.86)"><Perso {...LUI} age miroir pose={souffle({ ...POSES.debout, torse: 16, cou: 10, tete: 12, bd: [26, 24], bg: [16, 40] }, f, 2)} l={LUMG} /></g>} /></Ob>
            <Ob x={-210} y={90} z={60} s={1.05}><Perso {...ELLE} age temps={f} pose={souffle({ ...POSES.debout, torse: 4, tete: 2 }, f, 1)} l={LUM} /></Ob>
          </Lieu>
          {/* au mur, leurs ombres courent encore */}
          <Lieu cam={cam} x={X.mur} portee={1900} sol={<Flaque x={-60} r={760} o={0.5} />}>
            <Ob z={-240}><Forme d={rect(-1100, -1300, 2200, 1300, 0)} c="#9A5E3E" l={LUM} />{Array.from({ length: 10 }, (_, r) => <path key={r} d={`M-1100 ${-1240 + r * 130}H1100`} stroke="#6A3E2E" strokeWidth={7} opacity={0.45} />)}</Ob><Lueur x={-60} y={-430} z={-230} r={800} o={0.44} />
            <Ob x={-250 + (f - T.fin) * 0.5} z={-200} s={1.16} o={0.5} b={0}><Perso {...LUI} pose={melangePose(course(f), marche(f, 0.8), prog(f, T.lent - 6, 20))} ombre={1} /></Ob><Ob x={150 + (f - T.fin) * 0.5} z={-200} s={1.16} o={0.5} b={0}><Perso {...ELLE} cheveux="queue" temps={f} vent={10} pose={melangePose(course(f + 6), marche(f + 6, 0.8), prog(f, T.lent - 6, 20))} ombre={1} /></Ob>
            <Ob x={-90 + (f - T.fin) * 0.45} z={10}><Perso {...ELLE} age temps={f} pose={{ ...lent(f, 8), bd: [44, 40] }} l={LUM} /></Ob><Ob x={40 + (f - T.fin) * 0.45} z={24}><Perso {...LUI} age pose={{ ...lent(f), bd: [30, 30] }} l={LUM} tient={<g transform="rotate(-7)"><Canne h={330} /></g>} /></Ob>
          </Lieu>
          <Poussieres cam={cam} f={f} x={cam.x} o={0.35} />
        </>
      );
    }}
  </Film>
);
