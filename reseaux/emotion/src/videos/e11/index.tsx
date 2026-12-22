import React from 'react';
import * as q from './cues';
import { T, X } from './cues';
import { ease, Film, hasard, Lieu, Ob, prog, type PropsCadre } from '../../nuit/film';
import { ciel, CIELS, type Ciel } from '../../nuit/tournage';
import { Etoiles, Flaque, Lueur, Poussieres } from '../../nuit/ambiance';
import { Fenetre, Gouttes, Lampe, Porte } from '../../nuit/interieur';
import { Herbes, Lampadaire, Relief, Voiture } from '../../nuit/exterieur';
import { Lanterne } from '../../nuit/symboles';
import { CanapeDos, DeuxDos, Piece } from '../../nuit/pieces';
import { Perso, POSES, souffle } from '../../nuit/perso';
import { Forme, LUM, LUMG, LUNE, rect } from '../../nuit/trait';

const COLLINE: Ciel = ['#080B1E', '#2A2F62', '#10142C'];
// 2 500 petites lumières, une par samedi : 50 rangées de 50, dessinées en quatre tracés
const N = 50, PAS = 34;
const place = (i: number): [number, number] => [((i % N) - (N - 1) / 2) * PAS + (hasard(i) - 0.5) * 12, -330 - Math.floor(i / N) * PAS + (hasard(i + 5000) - 0.5) * 12];
const Samedis: React.FC<{ eteints: number; f: number }> = ({ eteints, f }) => {
  const d = ['', '', '', '', ''];
  for (let i = 0; i < N * N; i++) { const [x, y] = place(i), mort = (N * N - 1 - i) / (N * N) < eteints, g = mort ? 4 : (i * 7) % 4; d[g] += `M${x.toFixed(0)} ${(y - 7).toFixed(0)}v14`; }
  return <g>{d.map((p, i) => <path key={i} d={p} stroke={i === 4 ? '#2C3158' : ['#FFC98A', '#FFB067', '#FFDDB0', '#F29A5A'][i]} strokeWidth={i === 4 ? 9 : 13} strokeLinecap="round" opacity={i === 4 ? 0.8 : 0.62 + 0.34 * Math.sin(f * (0.05 + i * 0.013) + i * 1.9)} />)}</g>;
};

export const Video: React.FC<PropsCadre> = (p) => (
  <Film {...p} q={q} ciel={(f) => ciel(f, [[0, COLLINE], [T.auto, CIELS.nuit], [T.pardon, CIELS.chaud], [T.recu, COLLINE], [T.pluie, CIELS.chambre], [T.donne, COLLINE]])} derriere={(f, cam) => <Etoiles cam={cam} f={f} o={Math.abs(cam.x) < 900 ? 0.5 : 0} />}>
    {(f, cam) => {
      const ete = f < T.partis ? 0 : 0.34 * prog(f, T.partis, 40, ease.std) + 0.1 * prog(f, T.recu, 60), un = prog(f, T.un - 6, 26, ease.out);
      return (
        <>
          <Lieu cam={cam} x={X.lampions} portee={1700} sol={<><Lueur y={-1150} z={-420} r={1300} o={0.3 * (1 - ete)} /><Flaque r={520} o={0.3} /></>}>
            <Ob z={-1300}><Relief w={3400} h={260} g={3} /></Ob>
            <Ob z={-380}><Samedis eteints={ete} f={f} /></Ob>
            <Ob y={40} z={-60}><Forme d="M-1500 80C-700 -60 -300 -90 0 -90C300 -90 700 -60 1500 80V600H-1500Z" c="#141936" l={LUNE} /></Ob>
            <Ob y={-34} z={-40}><Herbes f={f} w={1700} n={70} h={70} /></Ob>
            <Ob y={-40} z={20}><DeuxDos f={f} rapproche={f > T.donne - 10 ? 1 : 0.5 + 0.5 * prog(f, T.vie, 60)} assis h={64} /></Ob>
            {un > 0 && f < T.pluie + 20 && <><Lueur x={150} y={-800} z={-200} r={330 * un} o={0.6} /><Ob x={150} y={-770 - 30 * un} z={-190} s={0.62 * un}><Lanterne f={f} s={1.1} /></Ob></>}
            {f > T.donne - 10 && <><Lueur x={0} y={-640} z={-190} r={300} o={0.45} /><Ob x={10} y={-600 - 0.9 * (f - T.donne)} z={-180} s={0.5}><Lanterne f={f} s={1.1} /></Ob></>}
          </Lieu>
          <Lieu cam={cam} x={X.parking} sol={<><Flaque x={300} z={60} r={560} o={0.4} /><Flaque x={-260} r={400} o={0.2} c="#8FA9E6" /></>}>
            <Ob x={420} z={-240}><Lampadaire h={860} /></Ob><Lueur x={370} y={-820} z={-230} r={460} o={0.42} />
            <Ob x={-40} z={-160}><g>{[-420, -20, 380].map((x) => <path key={x} d={`M${x} 40L${x + 70} -40`} stroke="#A9B4DC" strokeWidth={9} opacity={0.6} />)}</g></Ob>
            <Ob x={-60} z={-120} s={1.02}><Voiture f={0} phares={1} v={0} c="#3E5A7E" /></Ob>
            <Ob x={-250} z={80}><Perso sexe="f" cheveux="queue" haut="#A8485E" temps={f} pose={souffle({ torse: 8, tete: 4, bd: [70 + 24 * Math.sin(f * 0.24), 26], bg: [40, 50], jd: [8, 4], jg: [-8, 6] }, f, 1)} l={LUM} /></Ob>
            <Ob x={250} z={80}><Perso sexe="h" miroir haut="#34588E" pose={souffle({ torse: 4, tete: 2, bd: [44 + 30 * Math.sin(f * 0.2 + 2), 62], bg: [30, 80], jd: [8, 4], jg: [-8, 6] }, f, 2)} l={LUMG} /></Ob>
          </Lieu>
          {/* chacun d'un côté de la porte */}
          <Lieu cam={cam} x={X.attente} sol={<><Flaque x={-240} r={420} o={0.42} /><Flaque x={260} r={420} o={0.34} c="#A9BEEC" /></>}>
            <Piece id="a11" papier="rayures" c="#3A2836" lx={-260} ly={-600} k={0.6} r={620} />
            <Lueur x={270} y={-520} z={-300} r={640} c="#5D78B8" o={0.4} />
            <Ob z={-40}><Forme d={rect(-26, -1300, 52, 1300)} c="#2A2036" l={LUM} /></Ob>
            <Ob x={-250} z={-300}><Porte ouv={0.02} /></Ob>
            <Ob x={-120} z={30}><Perso sexe="f" miroir cheveux="long" haut="#A8485E" temps={f} pose={souffle({ ...POSES.assisSol, torse: -4, cou: 4, tete: -8 + 5 * Math.sin(f * 0.05) }, f, 1)} l={LUM} /></Ob>
            <Ob x={120} z={30}><Perso sexe="h" haut="#34588E" pose={souffle({ ...POSES.assisSol, torse: -4, cou: 4, tete: 12 }, f, 2)} l={LUNE} /></Ob>
          </Lieu>
          <Lieu cam={cam} x={X.pluie} sol={<Flaque x={-300} r={620} o={0.4} />}>
            <Piece id="p11" papier="losanges" c="#2C2A48" lx={-420} ly={-560} k={0.7} r={760} />
            <Ob y={-430} z={-440}><Fenetre id="f11" w={620} h={620} ciel={['#1C2A5A', '#5A74B8']} rideau={0.5} cr="#4A3A5E" carreaux={[3, 2]}><Gouttes f={f} w={620} h={620} n={44} /></Fenetre></Ob>
            <Ob x={-470} z={-120}><Lampe /></Ob><Lueur x={-470} y={-700} z={-130} r={520} o={0.5} />
            <Ob z={20}><CanapeDos w={760} c="#4A3A6A"><DeuxDos f={f} assis h={236} rapproche={prog(f, T.pluie, 60, ease.std)} /><Forme d="M-190 -300C-150 -430 -70 -440 0 -400C70 -440 150 -430 190 -300Z" c="#8A4A52" l={LUM} fin={0.8} /></CanapeDos></Ob>
          </Lieu>
          <Poussieres cam={cam} f={f} x={cam.x} o={0.5} />
        </>
      );
    }}
  </Film>
);
