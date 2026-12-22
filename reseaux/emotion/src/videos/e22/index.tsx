import React from 'react';
import * as q from './cues';
import { T, X } from './cues';
import { ease, Film, hasard, Lieu, mix, Ob, prog, type PropsCadre } from '../../nuit/film';
import { ciel, CIELS, type Ciel } from '../../nuit/tournage';
import { Chute, Etoiles, Flaque, Lueur, Poussieres, vacille } from '../../nuit/ambiance';
import { Assiette, Bougie } from '../../nuit/interieur';
import { Arbre } from '../../nuit/exterieur';
import { Bulle, Fleurs } from '../../nuit/objets';
import { Guirlande, MainLevee, Verre } from '../../nuit/objets2';
import { PhotoCouple } from '../../nuit/pieces';
import { Trace } from '../../nuit/symboles';
import { melangePose, Perso, POSES, souffle, type PropsPerso } from '../../nuit/perso';
import { Forme, LUM, LUMG, LUNE, rect } from '../../nuit/trait';

const FETE: Ciel = ['#0C1030', '#3A2A58', '#141229'];
const INVITES: PropsPerso[] = [{ sexe: 'f', cheveux: 'long', haut: '#5E7A6A' }, { sexe: 'h', haut: '#4A5A9A' }, { sexe: 'f', cheveux: 'chignon', haut: '#8A5A7E' }, { sexe: 'h', haut: '#6A5040' }, { sexe: 'f', cheveux: 'carre', haut: '#4A6A8A' }];

export const Video: React.FC<PropsCadre> = (p) => (
  <Film {...p} q={q} ciel={(f) => ciel(f, [[0, FETE], [T.doigts, CIELS.braise], [T.arrete, FETE], [T.souvient, CIELS.chaud], [T.rire, FETE]], 10)} derriere={(f, cam) => <Etoiles cam={cam} f={f} o={0.8} />}>
    {(f, cam) => {
      const v = vacille(f), debout = prog(f, T.leve - 2, 26, ease.std), rit = prog(f, T.rire - 4, 8) * (1 - prog(f, T.mais - 4, 20)), nuit = prog(f, T.mais - 8, 30, ease.std), sourit = prog(f, T.sourit - 4, 12, ease.std);
      const elleRit = prog(f, T.voir + 6, 14) , lien = prog(f, T.regarde, 40, ease.std), h = (i: number) => Math.max(0, Math.sin(f * 0.62 + i * 1.7));
      return (
        <>
          {/* le repas de mariage */}
          <Lieu cam={cam} x={X.salle} portee={1900} sol={<Flaque r={1100} o={0.34} />}>
            <Ob x={-760} z={-700} s={1.3}><Arbre f={f} g={2} /></Ob><Ob x={800} z={-760} s={1.4}><Arbre f={f} g={7} /></Ob>
            <Ob y={-1130} z={-260}><Guirlande f={f} w={1900} n={17} /></Ob><Ob y={-1010} z={-420}><Guirlande f={f + 40} w={2100} n={19} creux={90} /></Ob>
            <Lueur y={-620} z={-200} r={1100} o={0.4 * v} />
            {/* les invités, derrière la table */}
            {INVITES.map((s, i) => <Ob key={i} x={-250 + i * 125} y={6} z={-70} o={1}><Perso {...s} sansJambes vue="face" ombre={mix(0.06, 0.74, nuit)} pose={souffle({ h: 190, torse: (i - 2) * -2 + 5 * rit * (h(i) - 0.3), tete: (i < 2 ? -8 : i > 2 ? 8 : 0) * (f > T.leve ? 1 : -0.4) + 9 * rit * h(i + 2), bd: [14, 70 + 40 * rit * h(i)], bg: [14, 70], av: 0.7 }, f, i)} l={nuit > 0.5 ? LUNE : LUM} /></Ob>)}
            {/* lui, à un bout */}
            <Ob x={-440} z={0}><Perso sexe="h" age haut="#3A4A7E" pose={souffle(melangePose({ ...POSES.assis, bd: [36, 50] }, { ...POSES.debout, h: undefined, torse: 5, cou: 4, tete: mix(4, mix(-3, 3, nuit), sourit), bd: [f > T.oublie - 6 && f < T.rire ? 70 + 8 * Math.sin(f * 0.2) : 34, f > T.oublie - 6 && f < T.rire ? 60 : 66] }, debout), f, 1)} l={LUM} tient={f < T.oublie - 6 && debout > 0.5 ? <g transform="translate(0 30)"><Verre s={0.62} /></g> : undefined} /></Ob>
            {/* elle, à l'autre */}
            <Ob x={440} z={0}><Perso sexe="f" age cheveux="chignon" robe miroir haut="#B0506A" temps={f} pose={souffle({ ...POSES.assis, torse: 2 - 8 * elleRit * (0.6 + 0.4 * h(1)) - 5 * rit * h(3), cou: 2 - 6 * elleRit, tete: 2 - 12 * elleRit * (0.6 + 0.4 * h(1)), bd: [mix(36, 48, elleRit), mix(50, 112, elleRit)] }, f, 2)} l={LUMG} /></Ob>
            {/* la grande table */}
            <Ob z={60}><Forme d={rect(-390, -300, 780, 40, 10)} c="#E3D8C8" l={LUM} /><Forme d="M-390 -262H390L372 -40Q300 -70 240 -40T110 -40T-20 -40T-150 -40T-280 -40T-372 -40Z" c="#B9AEB8" l={LUM} /></Ob>
            {[-300, -150, 0, 150, 300].map((x, i) => <React.Fragment key={x}><Ob x={x} y={-300} z={80} s={0.7}><Assiette w={150} /></Ob><Ob x={x + 62} y={-300} z={84}><Verre s={0.66} plein={0.3 + 0.5 * hasard(i)} /></Ob></React.Fragment>)}
            {[-220, 80, 230].map((x, i) => <Ob key={x} x={x} y={-300} z={76} s={0.44}><Bougie f={f} g={i} h={130} /></Ob>)}<Ob x={-66} y={-336} z={78} s={0.72}><Fleurs c="#E7A0AE" /></Ob>
            {/* ce qu'il regarde, par-dessus tout le monde */}
            {lien > 0 && <Ob z={96}><Trace d="M-380 -640C-180 -800 180 -800 372 -520" p={lien} e={6} o={0.9 * (1 - 0.5 * prog(f, T.fin, 30))} /></Ob>}
            <Lueur x={-440} y={-560} z={40} r={320} o={0.55 * nuit} /><Lueur x={440} y={-420} z={40} r={mix(260, 400, elleRit)} o={0.6 * nuit * lien} />
          </Lieu>
          {/* deux doigts */}
          <Lieu cam={cam} x={X.main}>
            <Lueur y={-430} z={-200} r={800} o={0.42} />
            <Ob x={-40} y={-240} s={1.7} rz={-4 + 2 * Math.sin(f * 0.05)}><MainLevee n={f < T.un - 6 ? 2 * prog(f, T.doigts - 4, 10, ease.back) : f < T.deux - 6 ? 1 + (1 - prog(f, T.un - 6, 8)) : 1 + prog(f, T.deux - 6, 9, ease.back)} manche="#3A4A7E" /></Ob>
            <Ob x={190} y={-690} z={60} s={prog(f, T.raison - 8, 12, ease.back) * (1 - prog(f, T.deux - 6, 8))} rz={3}><Bulle t="you're right" w={390} h={112} taille={54} /></Ob>
            <Ob x={196} y={-690} z={62} s={prog(f, T.deux, 12, ease.back)} rz={3}><Bulle points={f} w={220} h={112} /></Ob>
          </Lieu>
          {/* elle se souvient de tout */}
          <Lieu cam={cam} x={X.elle} portee={1300} sol={<Flaque r={460} o={0.4} />}>
            <Lueur y={-480} z={-200} r={860} o={0.42} />
            {Array.from({ length: 9 }, (_, i) => { const a = -2.75 + i * 0.3 * 0.98, u = prog(f, T.souvient - 10 + i * 4, 16, ease.back), R = i % 2 ? 500 : 390; return <Ob key={i} x={Math.cos(a) * R * u} y={-420 + Math.sin(a) * R * 0.92 * u + 6 * Math.sin(f * 0.05 + i)} z={-60 + 60 * hasard(i)} rz={(hasard(i) - 0.5) * 16} s={0.6 * u} o={u}><PhotoCouple i={i} id={`r${i}`} age={i > 5} /></Ob>; })}
            <Ob y={-10} s={1.06}><Perso sexe="f" age cheveux="chignon" robe vue="face" haut="#B0506A" temps={f} pose={souffle({ ...POSES.dosDroit, tete: 5 * Math.sin(f * 0.07), bd: [12, 90], bg: [12, 90], av: 0.6 }, f, 1)} l={LUM} /></Ob>
          </Lieu>
          {rit > 0 && <Chute cam={cam} f={f} x={X.salle} n={30} o={rit} cs={['#FFD9A0', '#F08AA0', '#BFD6FF']} taille={0.7} />}
          <Poussieres cam={cam} f={f} x={cam.x} o={0.55} />
        </>
      );
    }}
  </Film>
);
