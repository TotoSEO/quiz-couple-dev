import React from 'react';
import * as q from './cues';
import { T, X } from './cues';
import { ease, Film, Lieu, mix, Ob, prog, type PropsCadre } from '../../nuit/film';
import { ciel, CIELS, type Ciel } from '../../nuit/tournage';
import { Chute, Faisceau, Flaque, Lueur, Poussieres } from '../../nuit/ambiance';
import { Fauteuil, Fenetre, Lampe, Table } from '../../nuit/interieur';
import { Arbre } from '../../nuit/exterieur';
import { Cle } from '../../nuit/symboles';
import { Fleurs } from '../../nuit/objets';
import { PhotoCouple, Piece } from '../../nuit/pieces';
import { melangePose, Perso, POSES, souffle } from '../../nuit/perso';
import { Forme, LUM, rect } from '../../nuit/trait';

const MATIN: Ciel = ['#1E2350', '#A06A62', '#2A2036'];
export const Video: React.FC<PropsCadre> = (p) => (
  <Film {...p} q={q} ciel={(f) => ciel(f, [[0, CIELS.chaud], [T.matin, MATIN]])}>
    {(f, cam) => {
      const s = (g: number) => 1 - prog(f, T.noms - 6 + g * 7, 20, ease.in), chute = prog(f, T.cles + 4, 26, ease.in), leve = prog(f, T.homme - 10, 34, ease.std), main = prog(f, T.main - 4, 34, ease.std), oui = prog(f, T.oui, 30, ease.out), joue = prog(f, T.yeux - 14, 30, ease.std) * (1 - prog(f, T.main - 14, 26, ease.std));
      const l0 = { c: '#FFD9A8', f: '#7E86C8' };
      return (
        <>
          {/* le mur des souvenirs : les clés d'abord, puis les visages */}
          <Lieu cam={cam} x={X.mur} sol={<Flaque x={330} r={560} o={0.36} />}>
            <Piece id="m7" papier="feuilles" c="#2E2A3E" ly={-560} lx={330} soubassement="#3A2C36" motif={0.2} />
            <Lueur x={360} y={-640} z={-60} r={560} o={0.42} />
            {[0, 1, 2, 3, 4, 5].map((i) => <Ob key={i} x={-330 + (i % 3) * 250} y={-930 + Math.floor(i / 3) * 310 + (i % 2) * 26} z={-440} s={0.86}><g opacity={0.3 + 0.7 * s(i)}><PhotoCouple i={i} id="p7" age={i > 3} /></g><rect x={-110} y={-135} width={220} height={270} fill="#1A1C30" opacity={0.86 * (1 - s(i))} /></Ob>)}
            <Ob x={420} z={-120} s={0.94}><Table w={260} h={300} /></Ob><Ob x={450} y={-312} z={-110} s={0.52}><Lampe pied={false} /></Ob>
            <Ob x={380} y={mix(-690, -30, chute)} z={-60} rz={70 + 200 * chute} o={1 - prog(f, T.cles + 26, 10)}><Cle s={0.8} /></Ob>
            <Ob x={380} y={-730} z={-440}><Forme d={rect(-90, -24, 180, 48, 10)} c="#5A4038" l={LUM} />{[-54, 0, 54].map((x) => <circle key={x} cx={x} cy={8} r={7} fill="#C9A878" />)}</Ob>
            <Ob x={-60} z={60}><Perso sexe="f" age cheveux="chignon" haut="#7E3A54" robe temps={f} pose={souffle(melangePose({ ...POSES.leveTete, bd: [60, 40] }, { ...POSES.mainVisage }, prog(f, T.cles + 20, 30)), f, 1)} l={LUM} /></Ob>
          </Lieu>
          {/* sa chambre, au matin */}
          <Lieu cam={cam} x={X.chambre} sol={<><Flaque x={-160} r={760} o={0.44} c="#FFCFA0" /><Lueur x={-330} y={-700} z={-330} r={980} c="#FFC08A" o={0.42} /></>}>
            <Piece id="c7" papier="rayures" c="#3E3448" lx={-330} ly={-700} lum="#FFC08A" k={0.75} />
            <Ob x={-300} y={-400} z={-440}><Fenetre id="f7" w={430} h={640} ciel={['#6E78B8', '#F2B27A']} rideau={0.75} cr="#7A5560"><g transform="translate(60 40) scale(0.72)"><Arbre f={f} feuille="#8A9A6A" g={2} /></g></Fenetre></Ob>
            <Faisceau x={-290} y={-880} z={-380} h={1000} a={380} b={860} rz={-16} c="#FFD9A0" o={0.24} />
            <Ob x={430} y={-820} z={-440} s={0.95}><PhotoCouple i={1} id="w7" w={250} h={310} k={mix(0.4, 1, oui)} /></Ob><Lueur x={430} y={-820} z={-420} r={330} o={0.5 * oui} />
            <Ob x={470} z={-200}><Table w={230} h={280} /></Ob><Ob x={470} y={-352} z={-190} s={0.95}><Fleurs c="#C24A66" /></Ob>
            <Ob x={-190} z={-30}><Fauteuil c="#4A3A5E" l={l0} /></Ob>
            <Ob x={-170} z={20}><Perso sexe="f" age cheveux="chignon" haut="#8E4A62" temps={f} pose={souffle({ ...POSES.assis, h: 206, torse: 2 + 6 * main, tete: mix(4, -6, prog(f, T.pense, 40)) + 6 * main, bd: [mix(32, 60, main) + 62 * joue, mix(56, 18, main) - 30 * joue] }, f, 1)} l={l0} /></Ob>
            <Ob x={mix(300, 128, leve)} z={34}><Perso sexe="h" age miroir haut="#34508A" pose={souffle(melangePose(melangePose({ ...POSES.debout, tete: 12, bd: [40, 74] }, { h: 190, torse: 6, tete: 6, bd: [44, 48], bg: [30, 60], jd: [90, 90], jg: [2, 86], pg: 60 }, leve), { h: 190, torse: 12, tete: 8, bd: [62, 14], bg: [56, 24], jd: [90, 90], jg: [2, 86], pg: 60 }, main), f, 2)} l={{ ...l0, dx: -4 }} tient={leve < 0.4 ? <g transform="translate(4 -30) rotate(16)"><Fleurs s={0.8} c="#D8923A" /></g> : undefined} /></Ob>
            <Lueur x={-10} y={-318} z={60} r={300} o={0.55 * oui} />
          </Lieu>
          {oui > 0 && <Chute cam={cam} f={f} x={X.chambre} cs={['#FFD9A0', '#FFB98A', '#F2C4C8']} n={26} taille={0.55} v={0.5} o={oui} />}
          <Poussieres cam={cam} f={f} x={cam.x} n={46} />
        </>
      );
    }}
  </Film>
);
