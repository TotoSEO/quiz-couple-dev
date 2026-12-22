import React from 'react';
import * as q from './cues';
import { T } from './cues';
import { bosse, ease, Film, Lieu, mix, Ob, prog, type PropsCadre } from '../../nuit/film';
import { ciel, type Ciel } from '../../nuit/tournage';
import { Chute, Etoiles, Flaque, Lueur, Lune, Neige, Nuage, Pluie, Poussieres } from '../../nuit/ambiance';
import { Arbre, Banc, Lampadaire, Parapluie, Relief } from '../../nuit/exterieur';
import { Poussette, Velo } from '../../nuit/objets';
import { marche, melangePose, Perso, POSES, souffle, type Pose } from '../../nuit/perso';
import { LUM, LUMG, LUNE } from '../../nuit/trait';

const PRINTEMPS: Ciel = ['#1A1C48', '#A85A6E', '#241B38'], ETE: Ciel = ['#142048', '#C07A48', '#1E2038'], AUTOMNE: Ciel = ['#1A1838', '#8A4A3A', '#20182C'], ORAGE: Ciel = ['#080B16', '#28324C', '#0B0F1C'], HIVER: Ciel = ['#0E1636', '#4C5C98', '#26305A'];
const A: Pose = { ...POSES.assis, h: 196 };
export const Video: React.FC<PropsCadre> = (p) => (
  <Film {...p} q={q} ciel={(f) => ciel(f, [[0, PRINTEMPS], [T.b, ETE], [T.c, AUTOMNE], [T.d, ORAGE], [T.e, HIVER]], 20)} derriere={(f, cam) => <><Etoiles cam={cam} f={f} o={0.25 + 0.6 * prog(f, T.e, 30) - 0.2 * prog(f, T.d - 8, 16) * (1 - prog(f, T.e - 6, 10))} /></>}>
    {(f, cam) => {
      // chaque âge entre et sort dans une bourrasque
      const age = (a: number, b: number) => Math.min(a <= 0 ? 1 : prog(f, a - 5, 12, ease.out), 1 - prog(f, b - 9, 9, ease.in));
      const v = [age(0, T.b), age(T.b, T.c), age(T.c, T.d), age(T.d, T.e), age(T.e, 1e6)];
      const feuille = f < T.b ? '#B8607E' : f < T.c ? '#3E7A5A' : f < T.d ? '#B8622E' : f < T.e ? '#4A3A44' : '#8FA3D6';
      const parle = (g: number, k = 1) => Math.sin(f * 0.21 + g) * 0.5 + Math.sin(f * 0.13 + g * 2) * 0.5 * k;
      const colere = prog(f, T.d + 40, 30), passe = prog(f, T.fille - 16, T.triste - T.fille + 90, (t) => t), main = prog(f, T.non, 40, ease.std), stop = bosse(f, T.triste - 24, 90);
      return (
        <>
          <Lieu cam={cam} sol={<Flaque x={250} r={720} o={0.34 + 0.12 * v[4]} />}>
            <Lune x={-420} y={-1150} z={-1700} r={90} o={v[4] * 0.9} />
            <Ob z={-1500}><Relief w={4600} h={360} g={7} c="#1A2040" /></Ob>
            <Nuage x={-300} y={-1050} z={-1000} s={1.3} o={0.5 + 0.4 * v[3]} c={f >= T.d - 6 && f < T.e ? '#1A2036' : '#3A3458'} /><Nuage x={480} y={-900} z={-1100} g={3} s={1.1} o={0.5} c={f >= T.d - 6 && f < T.e ? '#1A2036' : '#443A5E'} />
            <Ob x={-430} z={-260} s={0.9 + 0.12 * prog(f, 0, T.e, (t) => t)}><Arbre f={f} p={f < T.d - 6 ? 1 : 0.25} feuille={feuille} vent={f > T.d - 8 && f < T.e ? 22 : 6} g={3} l={v[3] > 0.5 ? LUNE : LUM} /></Ob>
            <Ob x={420} z={-150}><Lampadaire h={840} k={0.4 + 0.6 * (v[3] + v[4])} /></Ob><Lueur x={370} y={-800} z={-140} r={420} o={0.3 + 0.2 * v[4]} />
            <Ob x={-560} z={-120} o={v[0]}><Velo l={LUM} /></Ob>
            <Ob z={-6}><Banc w={680} /></Ob>
            {/* vingt ans */}
            <Ob x={-150} z={30} o={v[0]}><Perso sexe="f" cheveux="long" haut="#A8485E" temps={f} pose={souffle({ ...A, torse: 10 + 3 * parle(0), tete: 6 + 8 * parle(2), bd: [40 + 20 * parle(1), 48 + 24 * parle(3)], bg: [30, 60] }, f, 1)} l={LUM} /></Ob>
            <Ob x={158} z={30} o={v[0]}><Perso sexe="h" miroir haut="#3E62A0" pose={souffle({ ...A, torse: 8 + 3 * parle(4), tete: 4 + 6 * parle(5), bd: [36 + 18 * parle(6), 58 + 14 * parle(2)], bg: [26, 60] }, f, 2)} l={LUMG} /></Ob>
            {/* trente ans */}
            <Ob x={-110} z={30} o={v[1]}><Perso sexe="f" cheveux="queue" haut="#8E4A6A" temps={f} pose={souffle({ ...A, tete: 12 + 5 * parle(0) }, f, 1)} l={LUM} /></Ob>
            <Ob x={-280} z={70} o={v[1]} rz={1.2 * Math.sin(f * 0.16)}><Poussette /></Ob>
            <Ob x={116} z={30} o={v[1]}><Perso sexe="h" miroir haut="#3C5A8E" pose={souffle({ ...A, bd: [40 + 14 * parle(3), 50] }, f, 2)} l={LUMG} /></Ob>
            <Ob x={330 + 26 * Math.sin(f * 0.09)} z={110} o={v[1]} y={-Math.abs(Math.sin(f * 0.28)) * 26}><Perso sexe="h" enfant miroir={Math.cos(f * 0.09) < 0} haut="#C9743C" pose={marche(f, 1.6)} l={LUM} /></Ob>
            {/* quarante : elle s'assoit à peine, il est déjà reparti */}
            <Ob x={-130} z={30} o={v[2]}><Perso sexe="f" cheveux="carre" haut="#7A3E5A" manteau pose={souffle(melangePose({ ...A, torse: 14, tete: 16, bd: [30, 92] }, { ...POSES.debout, torse: 10 }, prog(f, T.c + 52, 24)), f, 1)} l={LUM} /></Ob>
            <Ob x={mix(-20, 560, prog(f, T.c, 88, ease.std))} z={90} o={v[2]}><Perso sexe="h" manteau haut="#33507E" pose={{ ...marche(f, 1.15), bg: [34, 92], tete: 16 }} l={LUM} /></Ob>
            {/* cinquante : la dispute sous la pluie */}
            <Ob x={-210 - 30 * colere} z={50} o={v[3]}><Perso sexe="f" cheveux="carre" manteau haut="#6E3450" vent={16} temps={f} pose={souffle({ torse: 12 + 5 * parle(1), tete: 6, bd: [64 + 30 * parle(2), 24], bg: [30, 60], jd: [8, 4], jg: [-10, 6] }, f, 1)} l={LUNE} /></Ob>
            <Ob x={220 + 40 * colere} z={50} o={v[3]}><Perso sexe="h" manteau miroir={f < T.d + 80} haut="#2C4470" vent={f < T.d + 80 ? -16 : 16} pose={souffle(f < T.d + 80 ? { torse: 8 + 4 * parle(5), bd: [54 + 30 * parle(4), 40], bg: [20, 50], jd: [8, 4], jg: [-8, 6] } : { ...POSES.baisseTete, bd: [10, 40] }, f, 2)} l={LUNE} /></Ob>
            <Ob x={10} y={-170} z={40} rz={104} s={0.7} o={v[3]}><Parapluie /></Ob>
            {/* soixante-dix : plus rien à dire */}
            <Ob x={mix(-92, -76, main)} z={30} o={v[4]}><Perso sexe="f" age cheveux="chignon" manteau haut="#7E3A54" temps={f} pose={souffle({ ...A, torse: 6 + 5 * main, tete: 6 + 12 * main, bd: [mix(32, 58, main), mix(56, 20, main)] }, f, 1)} l={LUM} /></Ob>
            <Ob x={96} z={26} o={v[4]}><Perso sexe="h" age manteau haut="#33507E" pose={souffle({ ...A, torse: 2, tete: 2 - 6 * main, bg: [mix(28, 12, main), 60] }, f, 2)} l={LUM} /></Ob>
            {/* la fille qui passe */}
            {f > T.fille - 16 && <Ob x={mix(-900, 900, passe)} z={210} o={v[4]}><Perso sexe="f" cheveux="queue" manteau haut="#3C6A6E" temps={f} vent={8} miroir={false} pose={{ ...marche(f, 0.95), tete: 2 - 6 * stop }} l={LUM} /></Ob>}
          </Lieu>
          {f < T.b + 12 && <Chute cam={cam} f={f} cs={['#E090AA', '#F0B4C4', '#C86A88']} n={24} taille={0.7} v={0.6} o={v[0]} />}
          {f > T.c - 10 && f < T.d + 10 && <Chute cam={cam} f={f} n={40} vent={2.4} o={v[2]} />}
          {f > T.d - 10 && f < T.e + 8 && <Pluie cam={cam} f={f} n={110} o={0.6 * v[3]} />}
          {f > T.e - 10 && <Neige cam={cam} f={f} n={70} o={0.85 * v[4]} v={0.7} />}
          <Poussieres cam={cam} f={f} o={0.5 * (v[0] + v[1])} n={24} />
        </>
      );
    }}
  </Film>
);
