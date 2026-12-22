import React from 'react';
import * as q from './cues';
import { T, X } from './cues';
import { ease, Film, Lieu, mix, Ob, prog, type PropsCadre } from '../../nuit/film';
import { ciel, CIELS, type Ciel } from '../../nuit/tournage';
import { allume, Etoiles, Faisceau, Flaque, Lueur, Lune, Poussieres, vacille } from '../../nuit/ambiance';
import { Escalier, Lampe, Porte, Table } from '../../nuit/interieur';
import { Lampadaire, Maison } from '../../nuit/exterieur';
import { Artifice, Micro } from '../../nuit/objets';
import { PhotoCouple, Piece } from '../../nuit/pieces';
import { marche, melangePose, Perso, POSES, souffle } from '../../nuit/perso';
import { Forme, LUM, LUMG, LUNE } from '../../nuit/trait';

const HALL: Ciel = ['#0E0B18', '#33222E', '#19111E'];
export const Video: React.FC<PropsCadre> = (p) => (
  <Film {...p} q={q} ciel={(f) => ciel(f, [[0, CIELS.profond], [T.lampe, HALL], [T.feux, CIELS.nuit], [T.discours, CIELS.braise], [T.trouve, HALL]], 10)} derriere={(f, cam) => <Etoiles cam={cam} f={f} o={f < T.lampe ? 0.8 : f > T.feux - 4 && f < T.discours ? 0.6 : 0} />}>
    {(f, cam) => {
      const v = vacille(f, 0, 0.03), retour = f >= T.trouve - 6, passe = f >= T.passe - 8 && f < T.feux + 6, k = f < T.lampe - 4 ? 0 : f < T.passe - 8 ? allume(f, T.lampe - 4) : 1 - 0.94 * prog(f, T.reste + 10, 9);
      const tend = prog(f, T.eteindre - 6, 24, ease.std) * (1 - prog(f, T.pense + 16, 30, ease.std)), va = prog(f, T.passe - 8, T.eteindre - T.passe, (t) => t), monte = prog(f, T.sais + 26, 74, (t) => t), rentre = prog(f, T.trouve - 6, 62, ease.out), haut = prog(f, T.reste - 26, 40, ease.std);
      return (
        <>
          <Lieu cam={cam} x={X.rue} sol={<Flaque x={40} r={520} o={0.24} c="#A9BEEC" />}>
            <Lune x={330} y={-1020} r={64} />
            {[-900, -360, 180, 720].map((x, i) => <Ob key={x} x={x} z={-420 - (i % 2) * 120} s={1.02}><Maison k={i === 3 ? 0.5 : 0} c={['#1E2446', '#242A50', '#1B2140', '#262C54'][i]} /></Ob>)}
            <Ob x={-560} z={-80}><Lampadaire k={0.12} l={LUNE} /></Ob>
            <Ob x={mix(-420, 330, prog(f, -20, T.lampe + 20, (t) => t))} z={80}><Perso sexe="h" manteau haut="#2F4676" pose={{ ...marche(f, 0.85), cou: 8, tete: 14 }} l={LUNE} /></Ob>
          </Lieu>
          <Lieu cam={cam} x={X.hall} sol={<Flaque x={-70} r={620} o={0.46 * k} />}>
            <Piece id="h8" papier="rayures" c="#3A2632" soubassement="#2E2234" lx={-90} ly={-520} k={0.75 * k * v} r={820} />
            <Lueur x={-90} y={-520} z={-120} r={640} o={0.6 * k * v} />
            <Ob x={120} z={-240} s={0.98}><Escalier n={10} m={82} e={104} c="#5A4258" /></Ob>
            {[0, 1, 2].map((i) => <Ob key={i} x={90 + i * 200} y={-930 - i * 120} z={-460} s={0.72}><PhotoCouple i={i + 1} id="h8p" age={i === 2} /></Ob>)}
            <Ob x={-420} z={-300}><Porte ouv={retour ? 0.12 : f < T.passe ? 0.34 - 0.3 * prog(f, T.personne, 40) : 0.02} lum="#7F9BE0" l={LUMG} /></Ob>
            <Ob x={-90} z={-140}><Table w={250} h={300} /></Ob><Ob x={-90} y={-310} z={-130} s={0.66}><Lampe pied={false} k={k * v} /></Ob>
            {f > T.lampe - 10 && f < T.passe - 4 && <Ob x={mix(-380, -270, prog(f, T.lampe, 40, ease.out))} z={60}><Perso sexe="h" manteau haut="#2F4676" pose={souffle({ ...POSES.debout, tete: 2 }, f, 1)} l={LUM} /></Ob>}
            {passe && <Ob x={monte > 0 ? mix(100, 640, monte) : mix(-560, 100, va)} y={-Math.max(0, mix(100, 640, monte) - 170) * 0.79 * (monte > 0 ? 1 : 0)} z={monte > 0.08 ? -190 : 40}><Perso sexe="f" robe haut="#B07A86" cheveux="long" temps={f} miroir={tend > 0.02 || (va >= 1 && monte <= 0)} pose={monte > 0 ? marche(f, 0.8) : va < 1 ? marche(f, 0.8) : souffle(melangePose(POSES.debout, { ...POSES.tendMain, bd: [54, 26] }, tend), f, 3)} l={LUM} /></Ob>}
            {retour && <Ob x={mix(-420, 0, rentre) + 90 * haut} z={60}><Perso sexe="h" manteau haut="#2F4676" miroir={haut > 0.05} pose={souffle(rentre < 0.96 ? melangePose(marche(f, 0.9), POSES.debout, prog(f, T.trouve + 40, 14)) : melangePose(POSES.debout, { ...POSES.tendMain, bd: [50, 30] }, haut), f, 1)} l={LUM} /></Ob>}
          </Lieu>
          <Lieu cam={cam} x={X.ciel}>
            <Ob y={-900} z={-200}><Artifice f={f} t={T.feux + 2} r={360} /><Artifice f={f} t={T.feux + 14} x={260} y={-190} r={250} c="#F08AA0" g={2} /><Artifice f={f} t={T.feux + 22} x={-270} y={150} r={230} c="#8FB4FF" g={4} /></Ob>
            <Lueur y={-900} z={-260} r={900} o={0.3 * prog(f, T.feux, 8) * (1 - prog(f, T.feux + 20, 30))} />
            {[-420, -150, 90, 380].map((x, i) => <Ob key={x} x={x} z={100 + (i % 2) * 40} y={90}><Perso sexe={i % 2 ? 'f' : 'h'} vue="dos" ombre={0.5} pose={{ ...POSES.dosDroit, tete: 4 - i * 3, ...(i === 2 ? { bd: [150, 10] } : {}) }} l={LUNE} /></Ob>)}
          </Lieu>
          <Lieu cam={cam} x={X.scene} sol={<Flaque r={420} o={0.6} />}>
            <Faisceau y={-1350} h={1400} a={90} b={620} o={0.34} /><Lueur y={-420} z={-60} r={520} o={0.3} />
            <Ob x={70} z={20}><Micro /></Ob>
            <Ob x={-70}><Perso sexe="h" haut="#5A2A3E" pose={souffle({ ...POSES.debout, torse: 4, bd: [70 + 26 * Math.sin(f * 0.2), 40], bg: [40, 70] }, f, 1)} l={LUM} /></Ob>
            <Ob z={260} y={120}>{[-460, -300, -140, 20, 180, 340, 490].map((x, i) => <Forme key={x} d={`M${x - 58} 60C${x - 60} -20 ${x + 60} -20 ${x + 58} 60Z M${x - 40} -60a40 46 0 1 0 80 0a40 46 0 1 0 -80 0Z`} c={i % 2 ? '#141222' : '#1A1628'} l={LUM} />)}</Ob>
          </Lieu>
          <Poussieres cam={cam} f={f} x={cam.x} o={f > T.feux && f < T.discours ? 0 : 0.7} />
        </>
      );
    }}
  </Film>
);
