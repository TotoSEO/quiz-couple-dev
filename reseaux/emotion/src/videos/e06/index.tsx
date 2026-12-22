import React from 'react';
import * as q from './cues';
import { EAU, FOND, T, X } from './cues';
import { ease, Film, Lieu, mix, Ob, prog, type PropsCadre } from '../../nuit/film';
import { ciel, CIELS, type Ciel } from '../../nuit/tournage';
import { Flaque, Lueur, Poussieres, vacille } from '../../nuit/ambiance';
import { Ampoule, Fenetre, Horloge } from '../../nuit/interieur';
import { Echelle, Evier, Iceberg, Vaisselle } from '../../nuit/objets';
import { Piece } from '../../nuit/pieces';
import { melangePose, Perso, POSES, souffle } from '../../nuit/perso';
import { Forme, LUM, LUMG, rect } from '../../nuit/trait';

const ABYSSE: Ciel = ['#0A1A44', '#16356E', '#081230'];
export const Video: React.FC<PropsCadre> = (p) => (
  <Film {...p} q={q} ciel={(f) => ciel(f, [[0, CIELS.chaud], [T.fatigue, ABYSSE], [T.dix, CIELS.chaud], [T.court, ['#05060E', '#0E1022', '#07080F']], [T.essaie, CIELS.chaud]])}>
    {(f, cam) => {
      const v = vacille(f), dispute = f < T.fatigue ? 1 : 0, vite = prog(f, T.dix, T.court - T.dix, (t) => t), fin = f > T.essaie - 6, range = prog(f, T.essaie, 60, ease.std), p = 5 + 2.2 * Math.sin(f * 0.07) + 5 * vite;
      const lourd = 4 * Math.sin(f * 0.09), voit = prog(f, T.lui - 58, 30), dehors = Math.abs(cam.y + 430) < 760;
      return (
        <>
          {dehors && <Lieu cam={cam} sol={<><Flaque r={620} o={0.36} /><Lueur y={-760} z={-60} r={780} o={0.46 * v} /></>}>
            <Piece id="k6" papier="carrelage" c="#2B2740" soubassement="#33263A" ly={-740} />
            <Ob y={-600} z={-440}><Fenetre id="f6" w={500} h={330} ciel={fin ? ['#1A2450', '#8A5A6E'] : ['#0C1230', '#26346A']} carreaux={[3, 1]} /></Ob>
            <Ob x={-420} y={-800} z={-440}><Horloge r={80} heure={9 + vite * 40} /></Ob>
            <Ob y={-930}><Ampoule abat fil={900} k={v} /></Ob>
            <Ob z={-40}><Evier w={620} f={f} eau={fin ? 1 - range : 0.7} /></Ob>
            <Ob x={-172} y={-318} z={-34}><Vaisselle n={Math.round(mix(f < T.dix ? 11 : 11 + 5 * vite, 3, fin ? range : 0))} p={fin ? 1 : p} /></Ob>
            {(!fin || range < 0.6) && <Ob x={176} y={-318} z={-30}><Vaisselle n={fin ? 3 : 7} p={fin ? 0 : -p * 0.8} g={3} /></Ob>}
            {!fin ? <>
              <Ob x={-390} z={50}><Perso sexe="f" cheveux="queue" haut="#8E3A50" temps={f} pose={souffle(melangePose({ torse: 14, tete: 8, bd: [66 + 14 * Math.sin(f * 0.23), 30], bg: [44, 40], jd: [8, 6], jg: [-8, 6] }, POSES.brasCroises, 1 - dispute), f, 1)} l={LUM} /></Ob>
              <Ob x={390} z={50}><Perso sexe="h" miroir haut="#30508A" pose={souffle(melangePose({ torse: 8, tete: 4, bd: [50 + 16 * Math.sin(f * 0.19 + 2), 48], bg: [30, 60], jd: [8, 4], jg: [-8, 6] }, POSES.brasCroises, 1 - dispute), f, 2)} l={LUMG} /></Ob>
            </> : <>
              <Ob x={-96} z={60}><Perso sexe="f" vue="dos" cheveux="queue" haut="#8E3A50" temps={f} pose={souffle({ ...POSES.dosDroit, torse: 5 * range, tete: 13 * range, bd: [22, -30], bg: [26, -34] }, f, 1)} l={LUM} /></Ob>
              <Ob x={mix(330, 100, prog(f, T.essaie - 4, 44, ease.std))} z={56}><Perso sexe="h" vue="dos" haut="#30508A" pose={souffle({ ...POSES.dosDroit, torse: -4 * range, tete: -9 * range, bd: [26, -34], bg: [24, -30] }, f, 2)} l={LUM} /></Ob>
            </>}
          </Lieu>}
          {/* sous la surface : ce dont ils parlaient vraiment */}
          {!dehors && <Lieu cam={cam} y={0} portee={6000} sol={<><Lueur x={0} y={EAU} z={-300} r={1100} c="#7FB0F0" o={0.35} /><Lueur x={-330} y={FOND - 380} z={-40} r={560} o={0.12 + 0.34 * voit} /><Lueur x={360} y={FOND - 700} z={-60} r={480} o={0.4} c="#FFD9A0" /></>}>
            <Ob y={EAU} z={-240} s={1.15}><Iceberg /></Ob>
            <Ob y={EAU} z={-100}><rect x={-1400} y={-6} width={2800} height={6} fill="#BFD6FF" opacity={0.5} /></Ob>
            <Ob x={-330} y={FOND}>
              <g transform={`rotate(${lourd * 0.3})`}><Perso sexe="f" cheveux="queue" haut="#8E3A50" temps={f} pose={souffle({ torse: 32 - 10 * voit, cou: 8, tete: 20 - 26 * voit, bd: [150, 20], bg: [144, 26], jd: [18 + lourd, 26], jg: [-14, 22] }, f, 1)} l={LUM} />
                <g transform={`translate(66 ${-560 + 3 * Math.sin(f * 0.09)}) rotate(${6 + lourd * 0.5})`}><Forme d={rect(-150, -40, 300, 40, 8)} c="#5A4038" l={LUM} />{[[-96, 88, 90], [10, 104, 76], [100, 84, 64]].map(([x, w, h], i) => <Forme key={i} d={rect(x - w / 2, -40 - h, w, h, 8)} c={['#7A563C', '#4A5A8A', '#6B4452'][i]} l={LUM} />)}<g transform="translate(-20 -140)"><Vaisselle n={6} p={6} /></g></g></g>
            </Ob>
            <Ob x={360} y={FOND}><Echelle n={6} /><g transform="translate(0 -286)"><Perso sexe="h" haut="#30508A" pose={souffle({ torse: 8, cou: -8, tete: -20, bd: [164 + 5 * Math.sin(f * 0.13), 4], bg: [74, 40], jd: [30, 40], jg: [-4, 4] }, f, 2)} l={LUM} /></g></Ob>
            <Ob x={436} y={FOND - 1130} s={0.9 + 0.05 * Math.sin(f * 0.1)}><path d="M0 -60L16 -18L62 -16L26 12L38 56L0 30L-38 56L-26 12L-62 -16L-16 -18Z" fill="#FFD9A0" /></Ob>
          </Lieu>}
          <Lieu cam={cam} x={X.vide} sol={<Flaque r={430} o={0.5} />}>
            <Lueur y={-420} z={-60} r={560} o={0.34} />
            <Ob><Perso sexe="f" cheveux="long" haut="#8E3A50" temps={f} pose={souffle({ ...POSES.assisSol, torse: 26, cou: 14, tete: 24 }, f, 1)} l={LUM} /></Ob>
          </Lieu>
          <Poussieres cam={cam} f={f} x={cam.x} g={2} c={dehors ? '#FFDDB0' : '#BFD6FF'} />
        </>
      );
    }}
  </Film>
);
