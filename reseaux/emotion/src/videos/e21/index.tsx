import React from 'react';
import * as q from './cues';
import { T, X } from './cues';
import { ease, Film, hasard, Lieu, mix, Ob, prog, type PropsCadre } from '../../nuit/film';
import { ciel, CIELS } from '../../nuit/tournage';
import { Flaque, Lueur, Poussieres } from '../../nuit/ambiance';
import { Canape, Lampe, Porte, Table, Tasse, Valise } from '../../nuit/interieur';
import { Bulle } from '../../nuit/objets';
import { Piece } from '../../nuit/pieces';
import { Trace, Vase } from '../../nuit/symboles';
import { melangePose, Perso, POSES, souffle, type PropsPerso } from '../../nuit/perso';
import { Forme, LUM, LUMG, LUNE, rect } from '../../nuit/trait';

const NOIR = { ombre: 0.96, haut: '#120C1C', bas: '#120C1C', peau: '#120C1C', poil: '#120C1C', l: { c: '#4A3454', f: '#2A2040' } } satisfies PropsPerso;
const ELLE = { sexe: 'f', cheveux: 'queue', haut: '#C2606E' } satisfies PropsPerso;

export const Video: React.FC<PropsCadre> = (p) => (
  <Film {...p} q={q} ciel={(f) => ciel(f, [[0, CIELS.chaud], [T.pardon, CIELS.profond], [T.cles, CIELS.orage], [T.amies, CIELS.braise], [T.patience, CIELS.chambre], [T.gentil, CIELS.profond], [T.valise, CIELS.chaud], [T.bon, CIELS.aube]], 14)}>
    {(f, cam) => {
      const colle = prog(f, 14, T.pardon - 10, ease.std), frappe = 0.5 + 0.5 * Math.sin(f * 0.09), petit = prog(f, T.petit + 6, 66, ease.std), arret = prog(f, T.limite, 24, ease.out), trait = prog(f, T.gentil + 8, T.limite - T.gentil, ease.std);
      const range = prog(f, T.valise - 6, 40, ease.std), ferme = prog(f, T.valise + 40, 16, ease.in), plein = prog(f, T.bon - 4, 60, ease.std), cote = prog(f, T.grand - 10, 34, ease.std), serre = prog(f, T.bruit, 14, ease.out);
      return (
        <>
          {/* toujours la même personne, par terre, avec la colle */}
          <Lieu cam={cam} x={X.colle} sol={<Flaque x={-40} r={620} o={0.44} />}>
            <Piece id="c21" papier="feuilles" c="#33263E" lx={-320} ly={-560} k={0.7} />
            <Ob x={330} z={-420}><Porte ouv={0.85} w={320} h={780} c="#4A3048" lum="#FFD9A0" /></Ob>
            <Ob x={330} z={-390} o={0.94}><Perso sexe="h" vue="dos" {...NOIR} pose={souffle({ ...POSES.dosDroit, tete: 6 }, f, 3)} /></Ob>
            <Ob x={-420} z={-60} s={0.9}><Lampe /></Ob><Lueur x={-420} y={-540} z={-50} r={460} o={0.42} />
            <Ob x={-170} z={20}><Perso {...ELLE} temps={f} pose={souffle({ ...POSES.assisSol, torse: 22, cou: 14, tete: 16, bd: [44 + 4 * frappe, 44], bg: [36, 58] }, f, 1)} l={LUM} tient={<g transform="rotate(38)"><rect x={-9} y={-52} width={18} height={56} rx={6} fill="#E9E2D2" /><path d="M-7 4L0 26L7 4Z" fill="#FFB067" /></g>} /></Ob>
            <Ob x={136} z={30} s={0.7}><Vase e={0.55 * (1 - colle)} or={colle} /></Ob>
            {/* tout ce qui a déjà été recollé */}
            {[0, 1, 2].map((i) => <Ob key={i} x={-330 + i * 86} z={150 - i * 10} s={0.3 + 0.05 * i}><Vase or={1} c={['#7A4A5E', '#3E6A6A', '#6A5A8A'][i]} /></Ob>)}
          </Lieu>
          {/* s'excuser, encore */}
          <Lieu cam={cam} x={X.pardon} sol={<Flaque x={-160} r={420} o={0.36} />}>
            <Ob x={240} y={10} z={-260} s={1.5}><Perso sexe="h" miroir {...NOIR} pose={souffle({ ...POSES.brasCroises, tete: 10, cou: 4 }, f, 1, 1.3)} /></Ob>
            <Ob x={-200}><Perso {...ELLE} temps={f} pose={souffle({ ...POSES.debout, torse: 10, cou: 14, tete: 16, bd: [40, 80], bg: [36, 80], av: 0.8 }, f, 2)} l={LUM} /></Ob>
            {[0, 1, 2, 3, 4].map((i) => { const u = prog(f, T.pardon - 4 + i * 13, 12, ease.back); return <Ob key={i} x={-390 + (i % 2) * 74 + 8 * Math.sin(f * 0.05 + i)} y={-500 - i * 100} z={40 + i * 12} s={(0.74 - 0.05 * i) * u} rz={(i % 2 ? 1 : -1) * 3} o={Math.min(1, u * 2) * (1 - 0.12 * i)}><Bulle t="sorry" moi w={210} h={96} taille={50} /></Ob>; })}
          </Lieu>
          {/* le bruit des clés */}
          <Lieu cam={cam} x={X.cles} sol={<Flaque x={300} r={420} o={0.24} c="#BFD6FF" />}>
            <Piece id="k21" papier="lambris" c="#1C2142" lum="#7F9BE0" lx={260} ly={-420} k={0.5} />
            <Ob x={270} z={-400}><Porte ouv={0} w={360} h={800} c="#33304E" l={LUNE} /></Ob><Ob x={270} y={-6} z={-392}><rect x={-176} y={-4} width={352} height={11} fill="#BFD6FF" /><rect x={-90 + 6 * Math.sin(f * 0.3)} y={-6} width={52} height={15} fill="#0B0F22" /><rect x={20 + 6 * Math.sin(f * 0.3)} y={-6} width={52} height={15} fill="#0B0F22" /></Ob><Lueur x={270} y={0} z={-380} r={320} e={0.4} c="#BFD6FF" o={0.6} />
            {/* la serrure qui tourne */}
            <Ob x={394} y={-392} z={-388} s={1.25}><circle r={27} fill="#8A6A48" /><g transform={`rotate(${90 * prog(f, T.bruit + 8, 8, ease.std) + 90 * prog(f, T.bruit + 17, 8, ease.std)})`}><path d="M0 -13a9 9 0 1 1 -0.1 0ZM-5 2H5L8 18H-8Z" fill="#140F1E" /></g></Ob><Lueur x={394} y={-392} z={-370} r={mix(90, 170, serre)} o={0.8} />
            <Ob x={-250} z={-30}><Canape w={560} l={LUNE} /></Ob>
            <Ob x={-190} y={-10} z={20}><Perso {...ELLE} temps={f} pose={souffle(melangePose({ ...POSES.assisTelephone }, { ...POSES.assis, torse: -3, cou: -2, tete: -4, bd: [36, 60], bg: [34, 62] }, serre), f, 1, 0.3)} l={LUNE} /></Ob>
          </Lieu>
          {/* tout va très bien */}
          <Lieu cam={cam} x={X.amies} sol={<Flaque r={620} o={0.4} />}>
            <Piece id="a21" papier="briques" c="#43262C" ly={-560} lx={-140} k={1} lum="#FFB067" motif={0.18} r={820} />
            {/* son ombre, elle, ne ment pas */}
            <Ob x={-90} y={0} z={-440} s={1.12} o={0.72}><Perso {...ELLE} {...NOIR} pose={souffle({ ...POSES.assisPenche, torse: 40, cou: 26, tete: 30 }, f, 1)} /></Ob>
            <Ob x={-240} z={0}><Perso {...ELLE} temps={f} pose={souffle({ ...POSES.assis, torse: -4, tete: -8, bd: [70, 50] }, f, 1)} l={LUM} /></Ob>
            <Ob x={250} z={-10}><Perso sexe="f" cheveux="carre" miroir haut="#4A6A9A" pose={souffle({ ...POSES.assis, torse: 8, tete: 4 }, f, 2)} l={LUMG} /></Ob><Ob x={360} z={-80} o={0.9}><Perso sexe="f" cheveux="chignon" miroir haut="#5E7A6A" ombre={0.2} pose={souffle({ ...POSES.assis, torse: 4, tete: 2 }, f, 3)} l={LUMG} /></Ob>
            <Ob x={30} z={70}><Table w={400} h={270} ronde /></Ob><Ob x={-50} y={-282} z={86}><Tasse f={f} s={0.7} /></Ob><Ob x={110} y={-282} z={86}><Tasse f={f + 9} s={0.7} c="#4A6A8A" /></Ob>
            <Ob x={-100} y={-690} z={60} s={prog(f, T.bien - 10, 12, ease.back)}><Bulle t="so good!" moi w={300} h={104} taille={52} /></Ob>
          </Lieu>
          {/* de plus en plus petite */}
          <Lieu cam={cam} x={X.petit} sol={<Flaque x={-160} r={mix(380, 200, petit)} o={0.44} />}>
            <Piece id="p21" papier="rayures" c="#241F42" lx={-160} ly={-500} k={0.6} r={800} />
            <Ob x={-330} z={-420}><path d="M0 0V-760" stroke="#8E97B8" strokeWidth={5} opacity={0.6} />{Array.from({ length: 13 }, (_, i) => <path key={i} d={`M0 ${-i * 60}h${i % 2 ? 26 : 46}`} stroke="#8E97B8" strokeWidth={5} opacity={0.6} />)}</Ob>
            {[0.12, 0.42, 0.72].map((k, i) => <Ob key={i} x={-160} z={-60 - i * 4} s={mix(1, 0.4, k)} o={0.16 * Math.max(0, Math.min(1, (petit - k) * 8))}><Perso {...ELLE} pose={POSES.debout} l={LUNE} /></Ob>)}
            <Ob x={-160} s={mix(1, 0.4, petit)}><Perso {...ELLE} temps={f} pose={souffle(melangePose(POSES.debout, { ...POSES.baisseTete, bd: [10, 70], bg: [8, 70], av: 0.7 }, petit), f, 1)} l={LUM} /></Ob>
            <Ob x={210} z={-80} s={mix(0.98, 1.42, petit)}><Perso sexe="h" miroir {...NOIR} pose={souffle({ ...POSES.brasCroises, tete: mix(0, 14, petit) }, f, 2)} /></Ob>
          </Lieu>
          {/* une limite, tracée par terre */}
          <Lieu cam={cam} x={X.ligne} sol={<Flaque x={-160} r={480} o={0.42} />}>
            <Lueur x={60} y={-300} z={-40} r={mix(100, 560, trait)} o={0.5 * trait} />
            <Ob x={70} z={-20}><path d={`M0 6V${-1040 * trait}`} stroke="#FFE3BF" strokeWidth={7} opacity={0.85} strokeLinecap="round" /><path d={`M0 6V${-1040 * trait}`} stroke="#FFB067" strokeWidth={54} opacity={0.14} strokeLinecap="round" /></Ob>
            <Ob x={-180}><Perso {...ELLE} temps={f} pose={souffle(melangePose({ ...POSES.debout, torse: 34, cou: 10, tete: 12, bd: [30, 6], jd: [26, 40], jg: [-10, 20] }, { ...POSES.debout, torse: 0, tete: -2, bd: [84, 8] }, arret), f, 1)} l={LUM} /></Ob>
            <Ob x={mix(520, 260, arret)} z={-60} s={1.16}><Perso sexe="h" miroir {...NOIR} pose={souffle(melangePose({ ...POSES.tendMain, bd: [60, 20] }, { ...POSES.debout, torse: -6, tete: 6 }, arret), f, 2)} /></Ob>
          </Lieu>
          {/* une valise à son nom */}
          <Lieu cam={cam} x={X.valise} sol={<Flaque r={560} o={0.46} />}>
            <Piece id="v21" papier="pois" c="#3A2838" ly={-520} k={0.8} />
            <Ob y={-10} z={0}><Forme d={rect(-470, -170, 940, 170, 30)} c="#4A4F75" l={LUM} /><Forme d={rect(-470, -196, 940, 60, 28)} c="#5A3F66" l={LUM} /></Ob>
            <Ob x={0} y={-186} z={40} s={1.4}>
              {ferme < 1 && <g transform={`translate(0 -150) scale(1 ${1 - ferme})`}><Forme d={rect(-150, -190, 300, 190, 18)} c="#7A4E3C" l={LUM} /><rect x={-128} y={-172} width={256} height={160} rx={10} fill="#C9A878" opacity={0.6} /></g>}
              <Forme d={rect(-150, -150, 300, 150, 18)} c="#8A5A44" l={LUM} />
              {ferme < 1 && ['#A8485E', '#4A6A9A', '#C9BBA8', '#5E7A6A'].map((c, i) => { const u = prog(f, T.valise - 8 + i * 9, 14, ease.in); return <g key={i} transform={`translate(${-90 + i * 60} ${mix(-420, -150 + 18 * hasard(i), u)})`} opacity={(u > 0 ? 1 : 0) * (1 - ferme)}><Forme d={rect(-34, -34, 68, 40, 8)} c={c} l={LUM} /></g>; })}
              {ferme > 0.6 && <g><path d="M-36 -150v-26q0 -14 14 -14h44q14 0 14 14v26" fill="none" stroke="#5A3A34" strokeWidth={12} /><rect x={-104} y={-150} width={20} height={150} fill="#5A3A34" /><rect x={84} y={-150} width={20} height={150} fill="#5A3A34" /></g>}
            </Ob>
            {/* l'étiquette */}
            <Ob x={20} y={-390 + 6 * Math.sin(f * 0.06)} z={90} rz={6 + 3 * Math.sin(f * 0.05)} s={prog(f, T.nom - 14, 12, ease.back)}><path d="M-120 -56H104L132 0L104 56H-120Z" fill="#F0E2C8" stroke="#C08A4A" strokeWidth={5} /><circle cx={104} r={11} fill="#5A3A34" /><Trace d="M-96 14C-84 -40 -66 -40 -70 6C-74 34 -44 20 -36 -6C-30 -26 -14 -22 -18 4C-20 26 4 20 10 -4C14 -20 30 -18 28 4C28 22 50 16 66 -8" p={prog(f, T.nom - 6, 24, ease.std)} c="#8A2F3E" e={6} /></Ob>
          </Lieu>
          {/* la bonne personne : même taille, même lumière */}
          <Lieu cam={cam} x={X.deux} portee={1600} sol={<Flaque r={mix(300, 720, cote)} o={0.46} />}>
            <Lueur y={-420} z={-300} r={mix(500, 1100, cote)} o={0.5 * plein} c="#FFB88A" />
            <Ob x={mix(0, -96, cote)} o={mix(0.16, 1, plein)}><Perso {...ELLE} temps={f} vent={6} pose={souffle(melangePose({ ...POSES.baisseTete }, { ...POSES.debout, tete: -2, bd: [18, 14] }, plein), f, 1)} l={LUM} /></Ob>
            <Ob x={mix(760, 104, cote)} z={-10} o={cote > 0 ? 1 : 0}><Perso sexe="h" miroir haut="#4A7A8A" pose={souffle({ ...POSES.debout, tete: 2, bd: [18, 14] }, f, 2)} l={LUMG} /></Ob>
            <Ob x={-420 + 60 * plein} z={-90} o={0.9 * plein} s={0.8}><Valise /></Ob>
          </Lieu>
          <Poussieres cam={cam} f={f} x={cam.x} o={0.55} />
        </>
      );
    }}
  </Film>
);
