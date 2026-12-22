import React from 'react';
import * as q from './cues';
import { T, X } from './cues';
import { borne, ease, fenetre, Film, Lieu, mix, Ob, prog, type PropsCadre } from '../../nuit/film';
import { ciel, CIELS, type Ciel } from '../../nuit/tournage';
import { Etoiles, Flaque, Lueur, Neige, Poussieres, vacille } from '../../nuit/ambiance';
import { Ampoule, Assiette, Bougie, Chaise, Fenetre, Sapin, Table } from '../../nuit/interieur';
import { Piece, Vapeur } from '../../nuit/pieces';
import { melangePose, Perso, POSES, souffle, type PropsPerso } from '../../nuit/perso';
import { Forme, LUM, rect } from '../../nuit/trait';

const FETE: Ciel = ['#1A0E1A', '#6A3530', '#1E121C'];
const Verre: React.FC<{ s?: number }> = ({ s = 1 }) => <g transform={`scale(${s})`}><path d="M-22 -90H22C22 -50 10 -40 3 -36V-8H18V0H-18V-8H-3V-36C-10 -40 -22 -50 -22 -90Z" fill="#E8DCEB" opacity={0.55} /><path d="M-20 -72H20C18 -48 8 -42 0 -40C-8 -42 -18 -48 -20 -72Z" fill="#9A2F48" /></g>;
const Guirlande: React.FC<{ f: number; w: number }> = ({ f, w }) => <g><path d={`M${-w / 2} 0Q${-w / 4} 90 0 10Q${w / 4} 90 ${w / 2} 0`} fill="none" stroke="#3E6A50" strokeWidth={16} /><path d={`M${-w / 2} 0Q${-w / 4} 90 0 10Q${w / 4} 90 ${w / 2} 0`} fill="none" stroke="#2A4A3A" strokeWidth={8} strokeDasharray="10 12" />{Array.from({ length: 13 }, (_, i) => { const u = i / 12, x = (u - 0.5) * w, y = u < 0.5 ? 4 * 48 * (u * 2) * (1 - u * 2) + 6 : 4 * 48 * ((u - 0.5) * 2) * (1 - (u - 0.5) * 2) + 6; return <circle key={i} cx={x} cy={y} r={9} fill={['#FFC36B', '#E0505E', '#8FB4FF'][i % 3]} opacity={0.65 + 0.35 * Math.sin(f * 0.12 + i * 1.7)} />; })}</g>;
// la famille, de gauche à droite : la grand-mère, un enfant, le père, la mère, (une place), l'oncle qui raconte, la cousine
type Convive = PropsPerso & { px: number; g: number; e?: number };
const TABLEE: Convive[] = [
  { px: -560, g: 1, sexe: 'f', age: true, cheveux: 'chignon', haut: '#6E4A7A' },
  { px: -370, g: 2, sexe: 'h', haut: '#3E6E5A', e: 0.74 },
  { px: -190, g: 3, sexe: 'h', haut: '#34588E' },
  { px: 0, g: 4, sexe: 'f', cheveux: 'long', haut: '#A8485E' },
  { px: 380, g: 6, sexe: 'h', age: true, haut: '#8A4A3A' },
  { px: 570, g: 7, sexe: 'f', cheveux: 'carre', haut: '#4A5A9A' },
];
export const Video: React.FC<PropsCadre> = (p) => (
  <Film {...p} q={q} ciel={(f) => ciel(f, [[0, CIELS.chambre], [T.bruit, FETE], [T.tous, CIELS.neige]])} derriere={(f, cam) => <Etoiles cam={cam} f={f} o={f > T.tous - 4 ? 0.9 : 0} />}>
    {(f, cam) => {
      const v = vacille(f), ote = prog(f, T.chaise + 10, 60, ease.std), un = fenetre(f, T.vide - 10, T.tous + 10, 20), leve = prog(f, T.verre - 4, 20, ease.std), bruit = f < T.vide ? 1 : 0.25;
      const g = (k: number, a: number, s = 0.2) => a * Math.sin(f * s + k * 2.3) * bruit;
      return (
        <>
          {/* quelqu'un, ce soir, met la table avec une chaise de moins */}
          <Lieu cam={cam} x={X.seul} sol={<Flaque r={600} o={0.36} />}>
            <Piece id="s14" papier="rayures" c="#2A2840" ly={-700} k={0.5} />
            <Ob x={-400} y={-560} z={-440} s={0.85}><Fenetre id="f14" w={360} h={480} ciel={['#101A3C', '#33457E']} rideau={0.4} cr="#4A3450" /></Ob>
            <Lueur y={-740} z={-60} r={680} o={0.42 * v} /><Ob y={-900}><Ampoule abat fil={900} k={v} /></Ob>
            <Ob x={-270} z={-30}><Chaise /></Ob>
            <Ob x={mix(270, 520, ote)} y={-60 * Math.sin(Math.PI * ote)} z={mix(-30, -260, ote)} o={mix(1, 0.75, ote)}><Chaise dossier="d" /></Ob>
            <Ob x={mix(150, 390, ote)} z={mix(40, -200, ote)}><Perso sexe="f" age cheveux="chignon" haut="#6E4A7A" temps={f} pose={souffle(melangePose({ ...POSES.debout, torse: 10, tete: 12, bd: [52, 26], bg: [44, 30] }, { ...POSES.baisseTete, bd: [40, 24] }, ote), f, 1)} l={LUM} /></Ob>
            <Ob z={70}><Table w={430} h={262} /></Ob><Ob x={-110} y={-276} z={90}><Assiette w={170} /></Ob><Ob y={-276} z={84} s={0.75}><Bougie f={f} h={110} /></Ob>
          </Lieu>
          <Lieu cam={cam} x={X.table} portee={1700} sol={<Lueur y={-700} z={-300} r={1300} o={0.42 * v} c="#FFB870" />}>
            <Piece id="t14" w={2300} papier="panneaux" c="#4A2630" ly={-700} k={0.95} r={1150} lum="#FFB870" />
            <Ob y={-1080} z={-430}><Guirlande f={f} w={1500} /></Ob>
            <Ob x={-790} z={-330} s={1.05}><Sapin f={f} /></Ob>
            <Ob x={790} y={-520} z={-430}><Fenetre id="n14" w={330} h={480} ciel={['#16224A', '#5A74B8']} carreaux={[2, 3]} /></Ob>
            {TABLEE.map(({ px, g: k, e = 1, ...st }, i) => { const rire = Math.abs(Math.sin(f * 0.16 + k)) * 6 * bruit, conte = k === 6 ? 1 : 0; return <Ob key={i} x={px + g(k, 5, 0.07)} y={(1 - e) * -40 - rire * 0.5} z={-60} s={e}><Perso vue="face" sansJambes temps={f} {...st} pose={souffle({ h: 214, torse: g(k, 3.4, 0.11), tete: g(k + 4, 9, 0.13) + (un > 0.5 ? (px < 190 ? -7 : 7) : 0), bd: [mix(20 + conte * (46 + g(1, 30, 0.23)), 124, un * leve), mix(40 + conte * 40, 34, un * leve)], bg: [18 + conte * (40 + g(5, 26, 0.19)), 40 + conte * 30], jd: [60, 70], jg: [60, 70] }, f, k)} l={LUM} tient={un > 0 && leve > 0.1 ? <g transform="translate(0 14)"><Verre s={0.9} /></g> : undefined} /></Ob>; })}
            {/* la place vide : une bougie allumée devant */}
            <Lueur x={190} y={-430} z={-40} r={300} o={0.4 * un} c="#FFE3BF" />
            <Ob x={190} z={-90}><Forme d={rect(-70, -520, 140, 380, 22)} c="#5A3A34" l={LUM} />{[-34, 0, 34].map((x) => <rect key={x} x={x - 5} y={-490} width={10} height={320} rx={4} fill="#2A1820" opacity={0.6} />)}</Ob>
            <Ob z={40}><Forme d={rect(-760, -276, 1520, 34, 10)} c="#C8B8B0" l={LUM} /><Forme d={`M-760 -250H760L774 -26C700 -8 660 -44 590 -24C520 -4 470 -40 400 -22C330 -4 270 -42 200 -22C130 -4 70 -42 0 -22C-70 -4 -130 -42 -200 -22C-270 -4 -330 -42 -400 -22C-470 -4 -520 -40 -590 -24C-660 -8 -700 -44 -774 -26Z`} c="#A89AA0" l={LUM} fin={0.5} />{[-560, -330, -110, 120, 340, 560].map((x) => <path key={x} d={`M${x} -236C${x + 8} -160 ${x - 6} -90 ${x + 4} -30`} stroke="#6E6272" strokeWidth={7} fill="none" opacity={0.35} />)}</Ob>
            {[-560, -370, -190, 0, 190, 380, 570].map((x, i) => <Ob key={x} x={x} y={-280} z={62}><Assiette w={136} />{i % 2 === 0 && <g transform="translate(74 0)"><Verre s={0.72} /></g>}</Ob>)}
            <Ob x={-96} y={-282} z={70}><Assiette w={210} /><Forme d="M-74 -16C-70 -74 70 -74 74 -16Z" c={f < T.regarde ? '#2A1A18' : '#8A5A36'} l={LUM} /><g transform="translate(0 -60)"><Vapeur f={f} n={4} h={260} o={0.36 * borne(prog(f, T.brule - 20, 20) - 0.7 * prog(f, T.donne, 30))} c="#B8ACB8" /></g></Ob>
            <Ob x={280} y={-282} z={72}><Forme d="M-70 -14C-74 -44 70 -50 74 -20C76 2 -66 6 -70 -14Z" c="#B8783C" l={LUM} />{[-30, 4, 38].map((x) => <path key={x} d={`M${x} -40L${x + 12} -14`} stroke="#6E4020" strokeWidth={5} />)}</Ob>
            {[-460, 90, 480].map((x, i) => <Ob key={x} x={x} y={-280} z={76} s={0.62}><Bougie f={f} g={i} h={120 + i * 20} k={i === 1 ? 1 : 0.9} /></Ob>)}
          </Lieu>
          {/* vu de dehors : tout ce qui compte tient dans une fenêtre */}
          <Lieu cam={cam} x={X.dehors} portee={1700} sol={<Flaque x={-20} z={60} r={620} o={0.42} />}>
            <Piece id="d14" w={2300} papier="briques" c="#2A3158" lum="#8FA9E6" k={0.35} motif={0.3} z={-60} />
            <Ob y={-330} z={-30}><Fenetre id="v14" w={680} h={560} ciel={['#8A4A2E', '#FFC27A']} carreaux={[3, 2]}>
              <g transform="translate(-250 30) scale(0.86)"><path d="M0 -470L90 -250H50L120 -90H-120L-50 -250H-90Z" fill="#5A3A24" /></g>
              {TABLEE.map(({ px, e = 1, age, cheveux, sexe }, i) => <g key={i} transform={`translate(${px * 0.5} ${66 + (1 - e) * 90 + 3 * Math.sin(f * 0.14 + i)}) scale(0.74)`}><Perso vue="face" sansJambes sexe={sexe} age={age} cheveux={cheveux} haut="#5A3024" peau="#4A2820" poil="#3A2018" pose={{ h: 60, torse: 3 * Math.sin(f * 0.09 + i), tete: 8 * Math.sin(f * 0.11 + i * 2), bd: [20 + (i === 4 ? 50 + 26 * Math.sin(f * 0.2) : 0), 40], bg: [20, 40] }} l={{ c: '#FFE3BF', f: '#8A4A2E' }} /></g>)}
              <rect x={-340} y={-46} width={680} height={60} fill="#6E4030" />
            </Fenetre><path d="M-392 14C-300 -22 -180 -4 -60 -16C80 -28 240 -4 392 14V34H-392Z" fill="#E4ECFF" /></Ob>
            <Lueur y={-560} z={10} r={760} o={0.42 * v} /><Ob y={-960} z={-40}><Guirlande f={f} w={900} /></Ob>
            <Ob y={16} z={20}><Forme d="M-1500 60C-900 -10 -500 24 0 10C500 -6 900 26 1500 -10V500H-1500Z" c="#8FA3D6" l={{ c: '#E4ECFF', f: '#5D78B8' }} fin={0.6} /></Ob>
          </Lieu>
          {f > T.tous - 10 ? <Neige cam={cam} f={f} x={cam.x} n={110} v={0.8} /> : <Poussieres cam={cam} f={f} x={cam.x} n={40} />}
        </>
      );
    }}
  </Film>
);
