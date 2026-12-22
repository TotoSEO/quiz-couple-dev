import React from 'react';
import * as q from './cues';
import { T, TROIS, X } from './cues';
import { bosse, ease, Film, hasard, Lieu, mix, Ob, prog, type PropsCadre } from '../../nuit/film';
import { ciel, CIELS } from '../../nuit/tournage';
import { Etoiles, Flaque, Lueur, Poussieres } from '../../nuit/ambiance';
import { Chaise, Fauteuil, Fenetre, Horloge, Lit, LitDessus, Table, Valise } from '../../nuit/interieur';
import { Boite, Piece } from '../../nuit/pieces';
import { Immeubles, Mer } from '../../nuit/exterieur';
import { Bol, Parole } from '../../nuit/objets3';
import { TeleFace } from '../../nuit/objets4';
import { Case } from '../../nuit/objets10';
import { marche, melangePose, Perso, POSES, souffle, type PropsPerso } from '../../nuit/perso';
import { Forme, LUM, LUMG, LUNE, rect } from '../../nuit/trait';
import { POLICE } from '../../lib/theme';

const ELLE = { sexe: 'f', cheveux: 'long', haut: '#C2606E' } satisfies PropsPerso;
const LUI = { sexe: 'h', haut: '#3E7A8A' } satisfies PropsPerso;
const FILM: React.FC<{ f: number; k: number; mot: string }> = ({ f, k, mot }) => <g>{k > 0 ? <g><rect x={-300} y={-300} width={600} height={600} fill="#8A4A5E" /><circle cx={70} cy={-20} r={46} fill="#FFD9A0" /><path d="M-300 60C-160 10 -40 40 60 20S220 50 300 20V300H-300Z" fill="#4A2E52" /><g transform={`translate(${-60 + (f % 200) * 0.3} 70) scale(0.16)`}><Perso {...ELLE} pose={POSES.debout} /></g></g> : <text y={44} textAnchor="middle" fontFamily={POLICE.titre} fontWeight={700} fontSize={130} fill="#FFE9CE">{mot}</text>}</g>;

export const Video: React.FC<PropsCadre> = (p) => (
  <Film {...p} q={q} ciel={(f) => ciel(f, [[0, CIELS.crepuscule], [T.nuit, CIELS.chambre], [T.film, CIELS.mer], [T.dort, CIELS.chambre], [T.demandent, CIELS.chaud], [T.quatre, CIELS.aube], [T.verite, CIELS.profond], [T.seuls, CIELS.chaud]])} derriere={(f, cam) => <Etoiles cam={cam} f={f} o={0.8 * (1 - prog(f, T.nuit - 8, 10) + prog(f, T.film - 8, 10) - prog(f, T.dort - 8, 10) + prog(f, T.verite - 8, 10) - prog(f, T.seuls - 8, 10))} />}>
    {(f, cam) => {
      const iMot = TROIS.filter((t) => f >= t).length, joue = prog(f, TROIS[3] + 2, 4), questions = (i: number) => prog(f, T.demandent + 4 + i * 7, 12, ease.back), arrive = prog(f, T.quatre - 6, 40, ease.out), jour = (i: number) => prog(f, T.quatre + 16 + i * 12, 14), orage = prog(f, T.colere + 22, 14) * (1 - prog(f, T.verite - 26, 14)), craie = prog(f, T.comptent, 12);
      return (
        <>
          {/* deux villes, deux horloges */}
          <Lieu cam={cam} x={X.horloges} portee={1800}>
            <Ob z={-700} y={-330}><Forme d={rect(-1500, -1200, 1500, 1700, 0)} c="#141C44" l={LUNE} /><Forme d={rect(0, -1200, 1500, 1700, 0)} c="#E0956A" l={LUM} /></Ob>
            <Ob x={-420} y={20} z={-500}><Immeubles w={900} g={5} haut={560} allumees={0.5} f={f} c="#1E2750" /></Ob><Ob x={480} y={20} z={-500}><Immeubles w={900} g={8} haut={620} allumees={0.05} f={f} c="#A8623E" l={LUM} /></Ob><Ob x={-330} y={-760} z={-600}><circle r={50} fill="#F3EBD8" /></Ob><Ob x={380} y={-760} z={-600}><circle r={86} fill="#FFE9BC" /></Ob>
            {([[-250, 23, '#C9D2F2'], [250, 12.02, '#FFE3BF']] as const).map(([x, h, c]) => <Ob key={x} x={x} y={-470} z={0}><circle r={222} fill={c} opacity={0.14} /><Horloge r={190} heure={h + f * 0.004} /></Ob>)}
            <Ob z={10}><path d="M0 -1200V500" stroke="#0A0C18" strokeWidth={20} /></Ob>
          </Lieu>
          {/* bonne nuit ; bon appétit */}
          <Lieu cam={cam} x={X.pieces} portee={1700}>
            <Ob x={-330} z={0}><Boite id="pa59" w={620} h={880} c="#26305E" lum="#9FB8FF" ly={-560} papier="uni" k={0.8}><g transform="translate(140 -540)"><Fenetre w={200} h={260} ciel={['#0E1638', '#2E3E72']} id="fpa59"><circle cx={30} cy={-50} r={26} fill="#F3EBD8" /></Fenetre></g><g transform="translate(20 0) scale(0.92)"><Lit w={460} couette="#6A4A6E" f={f} /></g><g transform="translate(-60 -40) scale(0.92)"><Perso {...ELLE} temps={f} pose={souffle({ ...POSES.assis, h: 150, torse: -8, tete: 4, bd: [30, 88], jd: [94, 4], jg: [90, 4] }, f, 1)} l={LUNE} tient={<rect x={-15} y={-54} width={30} height={60} rx={7} fill="#CFE0FF" />} /></g></Boite></Ob>
            <Ob x={330} z={0}><Boite id="pb59" w={620} h={880} c="#7A5236" lum="#FFE3BF" ly={-560} papier="carrelage"><g transform="translate(-140 -540)"><Fenetre w={200} h={260} ciel={['#7AA8E0', '#FFE3BF']} id="fpb59"><circle cx={-20} cy={-50} r={34} fill="#FFF1CC" /></Fenetre></g><g transform="translate(-60 0) scale(0.92)"><Chaise /><Perso {...LUI} pose={souffle({ ...POSES.assis, torse: 10, bd: [46 + 10 * Math.sin(f * 0.18), 96 + 14 * Math.sin(f * 0.18)], bg: [40, 50] }, f, 2)} l={LUM} /></g><g transform="translate(140 0) scale(0.9)"><Table w={260} h={270} /><g transform="translate(-20 -274)"><Bol s={0.36} /></g></g></Boite></Ob>
          </Lieu>
          {/* le même film, des deux côtés d'un océan */}
          <Lieu cam={cam} x={X.ocean} portee={2100}>
            <Ob y={-40} z={-260}><Mer f={f} w={3600} h={700} c="#1E3A72" reflet="#BFD6FF" /></Ob>
            {([[-390, ELLE], [390, LUI]] as const).map(([x, st], i) => <Ob key={x} x={x} y={-60} z={0}><Forme d="M-270 0C-250 -40 250 -44 280 0C240 70 -230 74 -270 0Z" c={i ? '#7A5A48' : '#3E4A7E'} l={LUM} /><g transform={`translate(${i ? 90 : -90} -20) scale(${i ? -0.62 : 0.62} 0.62)`}><Fauteuil c={i ? '#8A5A3E' : '#5A4A7E'} /><Perso {...st} temps={f} pose={souffle({ ...POSES.assis, torse: -4, bd: [40, 60] }, f, i)} l={LUM} /></g><g transform={`translate(${i ? -120 : 120} -250)`}><TeleFace f={f} w={250} k={1}><g transform="translate(0 -128) scale(0.42)"><FILM f={f} k={joue} mot={['', '3', '2', '1', '1'][iMot]} /></g></TeleFace></g></Ob>)}
            {TROIS.map((t, i) => <Ob key={t} x={0} y={-330} z={30} s={0.6 + 0.5 * prog(f, t - 2, 8, ease.back)} o={prog(f, t - 2, 4) * (1 - prog(f, (TROIS[i + 1] ?? t + 26) - 4, 5))}>{i < 3 ? <text y={90} textAnchor="middle" fontFamily={POLICE.titre} fontWeight={700} fontSize={260} fill="#FFC36B">{3 - i}</text> : <path d="M-60 -90L100 0L-60 90Z" fill="#FFC36B" stroke="#FFC36B" strokeWidth={26} strokeLinejoin="round" />}</Ob>)}
          </Lieu>
          {/* endormis au téléphone, personne ne raccroche */}
          <Lieu cam={cam} x={X.lits}>
            <Ob y={-330} z={-30}><rect x={-1100} y={-1000} width={1100} height={2100} fill="#1A2248" /><rect x={0} y={-1000} width={1100} height={2100} fill="#8A5A44" /></Ob><Lueur x={270} y={-430} z={-20} r={460} o={0.3} />
            {([[-262, 0], [262, 1]] as const).map(([x, i]) => <Ob key={x} x={x} y={-300} z={0} s={0.56}><LitDessus f={f} ecart={1} vide={i ? 'g' : 'd'} dos={i === 1} couette={i ? '#3E7A8A' : '#C2606E'} l={i ? LUM : LUNE} /></Ob>)}
            {[-60, 60].map((x) => <Ob key={x} x={x * 2.4} y={-430} z={30} rz={x < 0 ? 12 : -12}><rect x={-26} y={-50} width={52} height={100} rx={12} fill="#0A0C16" stroke="#CFE0FF" strokeWidth={4} /><rect x={-19} y={-42} width={38} height={84} rx={8} fill="#6FD0A0" opacity={0.9} /></Ob>)}
            <Ob y={-430} z={28}><path d={`M-116 0C-60 ${-90 - 6 * Math.sin(f * 0.1)} 60 ${-90 - 6 * Math.sin(f * 0.1)} 116 0`} stroke="#8FE0B8" strokeWidth={7} fill="none" strokeDasharray="4 18" strokeDashoffset={-f} strokeLinecap="round" /></Ob>
            <Ob y={-560} z={32} s={1 + 0.06 * bosse(f, T.raccroche + 6, 8)}><Forme d={rect(-132, -46, 264, 82, 41)} c="#16283A" /><text y={12} textAnchor="middle" fontFamily={POLICE.texte} fontWeight={700} fontSize={48} fill="#8FE0B8">{`6:42:${String(10 + Math.floor((f - T.dort) / 30 + 30) % 50).padStart(2, '0')}`}</text></Ob>
          </Lieu>
          {/* tout le monde demande */}
          <Lieu cam={cam} x={X.foule} portee={1700} sol={<Flaque r={600} o={0.4} />}>
            <Piece id="e59" papier="panneaux" c="#4E3A40" ly={-600} k={0.95} />
            {([[-420, { sexe: 'f', cheveux: 'chignon', haut: '#5E8A6A' }, "how??"], [-250, { sexe: 'h', haut: '#7A5A8E' }, 'hard?'], [260, { sexe: 'f', cheveux: 'carre', haut: '#C89A4A' }, 'really?'], [420, { sexe: 'h', haut: '#A8485E', age: true }, 'why?']] as [number, PropsPerso, string][]).map(([x, st, t], i) => <Ob key={i} x={x} z={-80 + (i % 2) * 30}><Perso {...st} temps={f} miroir={x > 0} pose={souffle({ ...POSES.debout, torse: 6, bd: [48, 60], tete: 4 }, f, i)} l={x > 0 ? LUMG : LUM} s={0.86} /><g transform={`translate(${x < 0 ? 50 : -50} ${-640 - (i === 1 || i === 2 ? 120 : 20)}) scale(${0.74 * questions(i)})`}><Parole t={t} queue={x > 0 ? 'd' : 'g'} c={i % 2 ? '#FFC98A' : '#FFE9CE'} /></g></Ob>)}
            <Ob x={-60} z={40}><Perso {...ELLE} temps={f} pose={souffle({ ...POSES.debout, bd: [30, 60], tete: 4 }, f, 1)} l={LUM} s={0.94} /></Ob><Ob x={64} z={42}><Perso {...LUI} miroir pose={souffle({ ...POSES.debout, bd: [30, 60], tete: 4 }, f, 2)} l={LUMG} s={0.94} /></Ob>
          </Lieu>
          {/* quatre jours ensemble : aucun à gâcher */}
          <Lieu cam={cam} x={X.jours} portee={1900} sol={<Flaque x={0} r={760} o={0.36} />}>
            {[0, 1, 2, 3].map((i) => <Ob key={i} x={-420 + i * 280} y={-430} z={-120} rz={i % 2 ? 2 : -2}><Case t={String(i + 1)} k={jour(i)} orage={i === 3 ? orage : 0} w={236} /></Ob>)}
            <Ob x={420} y={-640} z={-60} o={orage}><path d="M-110 0C-150 -60 -70 -110 -30 -76C0 -130 90 -110 84 -54C140 -54 140 10 90 10H-84C-100 10 -108 6 -110 0Z" fill="#4A5470" />{[-60, 0, 60].map((x, i) => <path key={x} d={`M${x} ${30 + ((f * 6 + i * 14) % 40)}l-8 30`} stroke="#8FB0E0" strokeWidth={7} strokeLinecap="round" />)}</Ob>
            <Ob x={mix(-720, -70, arrive) + 150 * prog(f, T.colere, 60, ease.std)} z={20}><Perso {...ELLE} temps={f} pose={arrive < 0.96 ? marche(f, 1.2) : souffle(melangePose(POSES.debout, { ...POSES.debout, torse: 6, bd: [76, 14], bg: [64, 20] }, 0.9), f, 1)} l={LUM} s={0.9} /></Ob><Ob x={mix(620, 90, arrive) + 150 * prog(f, T.colere, 60, ease.std)} z={22}><Perso {...LUI} miroir pose={arrive < 0.96 ? marche(f, 1.2) : souffle({ ...POSES.debout, torse: 6, bd: [76, 14], bg: [64, 20] }, f, 2)} l={LUMG} s={0.9} /></Ob><Ob x={mix(-820, -230, arrive)} z={10}><Valise s={0.7} /></Ob>
          </Lieu>
          {/* personne n'en a tant que ça : le champ des jours a un bord */}
          <Lieu cam={cam} x={X.champ} portee={1900}>
            <Lueur y={-330} z={-40} r={760} o={0.4} /><Ob y={-330} z={0}>{Array.from({ length: 15 * 21 }, (_, i) => { const c = i % 15, r = Math.floor(i / 15), d = Math.hypot((c - 7) / 1.05, (r - 10) / 1.5) + 1.6 * hasard(i), passe = i < 15 * 21 * 0.42, k = d > 7.4 ? 0 : passe ? 0.16 : 0.75 + 0.25 * Math.sin(f * 0.08 + i); return <g key={i} transform={`translate(${(c - 7) * 92} ${(r - 10) * 92})`} opacity={d > 8.6 ? 0.12 : 1}><rect x={-34} y={-34} width={68} height={68} rx={8} fill={k > 0.5 ? '#FFC36B' : '#33406E'} opacity={k > 0.5 ? k : 0.7} /></g>; })}</Ob>
          </Lieu>
          {/* eux, ils comptent */}
          <Lieu cam={cam} x={X.mur} sol={<Flaque r={520} o={0.46} />}>
            <Piece id="h59" papier="briques" c="#6A463A" ly={-560} k={1} />
            <Ob y={-620} z={-250}>{Array.from({ length: 7 }, (_, g) => <g key={g} transform={`translate(${-300 + (g % 4) * 190} ${Math.floor(g / 4) * 170 - 60})`} stroke="#F1E4D2" strokeWidth={11} strokeLinecap="round" fill="none">{[0, 1, 2, 3].map((i) => <path key={i} d={`M${i * 30} ${4 * hasard(g + i)}v96`} opacity={g === 6 && i === 3 ? craie : 0.9} pathLength={1} strokeDasharray={g === 6 && i === 3 ? `${craie} 2` : undefined} stroke={g === 6 && i === 3 ? '#FFC36B' : '#F1E4D2'} />)}{g < 6 && <path d="M-22 78L112 20" opacity={0.9} />}</g>)}</Ob><Lueur x={170} y={-510} z={-240} r={190} o={0.7 * craie} />
            <Ob x={-40} z={20}><Perso {...ELLE} temps={f} pose={souffle({ ...POSES.debout, tete: -10, bd: [mix(100, 116, craie), 10], bg: [-8, 14] }, f, 1)} l={LUM} s={0.9} /></Ob><Ob x={-230} z={26}><Perso {...LUI} pose={souffle({ ...POSES.debout, tete: -10, bd: [64, 8] }, f, 2)} l={LUM} s={0.9} /></Ob>
          </Lieu>
          <Poussieres cam={cam} f={f} x={cam.x} o={0.35} />
        </>
      );
    }}
  </Film>
);
