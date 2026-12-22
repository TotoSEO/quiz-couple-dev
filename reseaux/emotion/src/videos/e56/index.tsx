import React from 'react';
import * as q from './cues';
import { T, X } from './cues';
import { ease, Film, Lieu, mix, Ob, prog, type PropsCadre } from '../../nuit/film';
import { ciel, CIELS } from '../../nuit/tournage';
import { Chute, Etoiles, Flaque, Lueur, Pluie, Poussieres } from '../../nuit/ambiance';
import { Ampoule, Bougie, Chaise, Plante, Table } from '../../nuit/interieur';
import { Piece } from '../../nuit/pieces';
import { Arbre, Parapluie, Relief } from '../../nuit/exterieur';
import { Verre } from '../../nuit/objets2';
import { Parole } from '../../nuit/objets3';
import { LivreOuvert } from '../../nuit/objets4';
import { Arche, Inconnu } from '../../nuit/objets9';
import { marche, Perso, POSES, souffle, type PropsPerso } from '../../nuit/perso';
import { Forme, LUM, LUMG, LUNE, rect } from '../../nuit/trait';

const ELLE = { sexe: 'f', cheveux: 'queue', haut: '#F1ECE6', robe: true } satisfies PropsPerso;
/** Lui, à chaque âge ; elle, à chaque âge. */
const LUIS: PropsPerso[] = [{ sexe: 'h', haut: '#2E3A66' }, { sexe: 'h', haut: '#5E8A6A' }, { sexe: 'h', haut: '#7A4A3E' }, { sexe: 'h', haut: '#5E6A8A', age: true }];
const ELLES: PropsPerso[] = [{ sexe: 'f', cheveux: 'queue', haut: '#C2606E' }, { sexe: 'f', cheveux: 'carre', haut: '#7A5A8E' }, { sexe: 'f', cheveux: 'long', haut: '#C89A4A' }, { sexe: 'f', cheveux: 'chignon', haut: '#8A6A9E', age: true }];

export const Video: React.FC<PropsCadre> = (p) => (
  <Film {...p} q={q} ciel={(f) => ciel(f, [[0, CIELS.crepuscule], [T.trente, CIELS.chaud], [T.perd, CIELS.orage], [T.toi, CIELS.chaud], [T.quatre, CIELS.aube], [T.ronde, CIELS.nuit], [T.regarde, CIELS.chaud], [T.plaire, CIELS.crepuscule]])} derriere={(f, cam) => <Etoiles cam={cam} f={f} o={0.8 * (1 - prog(f, T.trente - 8, 10) + prog(f, T.ronde - 8, 10) - prog(f, T.regarde - 8, 10) + prog(f, T.plaire - 8, 10))} />}>
    {(f, cam) => {
      const passages = [T.trente + 6, T.quarante - 6, T.metier, T.avis], n = passages.filter((t) => f >= t).length - 1, i0 = Math.max(0, n), u0 = Math.min(1, (f - passages[i0]) / (((passages[i0 + 1] ?? T.perd) as number) - passages[i0]));
      const part = prog(f, T.perd + 6, 18, ease.std), rev = prog(f, T.revient - 4, 34, ease.out), reflet = Math.min(3, Math.floor(Math.max(0, f - T.toi) / 11)), tourne = (f - T.ronde) * 0.0425, demi = Math.floor(tourne / Math.PI + 0.5), devoile = prog(f, T.plaire + 8, 30, ease.std), q0 = prog(f, T.demande + 10, 14, ease.back);
      return (
        <>
          {/* sous l'arche, un inconnu */}
          <Lieu cam={cam} x={X.arche} portee={1800} sol={<Flaque r={600} o={0.5} />}>
            <Ob z={-1000} y={30}><Relief w={4400} h={300} g={4} pic={0.5} c="#4A4070" l={LUM} /></Ob><Lueur y={-430} z={-160} r={760} o={0.4} /><Ob y={0} z={-120} s={1.12}><Arche f={f} /></Ob>
            <Ob x={-108} z={10}><Perso {...ELLE} temps={f} pose={souffle({ ...POSES.debout, bd: [48, 26], tete: 2 }, f, 1)} l={LUM} /></Ob><Ob x={112} z={12}><Inconnu id="ia56" k={1} f={f}><Perso {...LUIS[0]} miroir pose={souffle({ ...POSES.debout, bd: [48, 26], tete: 2 }, f, 2)} l={LUMG} /></Inconnu></Ob>
            <Chute cam={cam} f={f} x={X.arche} n={26} o={0.7} cs={['#E4637C', '#FFC9D4', '#FFE3BF']} />
          </Lieu>
          {/* la même porte, quelqu'un d'autre en sort à chaque fois */}
          <Lieu cam={cam} x={X.porte} sol={<Flaque r={560} o={0.4} />}>
            <Piece id="b56" papier="lambris" c="#4E3A44" ly={-520} k={0.95} />
            {[-330, 330].map((x) => <Ob key={x} x={x} z={-60}><rect x={-120} y={-760} width={240} height={760} fill="#1A1020" /><Forme d={rect(-160, -800, 320, 44, 6) + rect(-160, -800, 40, 800, 4) + rect(120, -800, 40, 800, 4)} c="#7A4A4E" /></Ob>)}
            <Ob x={mix(-330, 330, u0)} z={0} o={Math.min(1, Math.sin(Math.PI * Math.min(1, Math.max(0, u0))) * 5)}><Perso {...LUIS[Math.min(2, i0)]} pose={marche(f, 1.05)} l={LUM} />{i0 === 2 && <g transform="translate(70 -250)"><Forme d={rect(-54, -20, 108, 80, 8)} c="#8A5B2E" /><path d="M-20 -20V-40H20V-20" stroke="#8A5B2E" strokeWidth={9} fill="none" /></g>}{i0 >= 3 && <g transform="translate(130 -640)"><path d="M-50 0A50 50 0 1 1 40 30" stroke="#FFC36B" strokeWidth={11} fill="none" strokeLinecap="round" /><path d="M58 14L40 34L22 14" stroke="#FFC36B" strokeWidth={11} fill="none" strokeLinecap="round" strokeLinejoin="round" /></g>}</Ob>
          </Lieu>
          {/* une chaise se vide ; ils reviennent un peu différents */}
          <Lieu cam={cam} x={X.chaise} sol={<Flaque x={-140} r={420} o={0.34} c="#BFD0FF" />}>
            <Ob x={-170} z={-10}><Chaise l={LUNE} /></Ob>{part < 1 && <Ob x={-170} z={0} o={1 - part}><Perso sexe="f" cheveux="chignon" haut="#7A6A8E" age pose={souffle(POSES.assis, f, 3)} l={LUNE} /></Ob>}
            {part > 0.6 && <Ob x={-150} y={-196} z={4} rz={-6} o={part} s={0.5}><path d="M0 0C-10 -60 10 -120 0 -190" stroke="#5A7A5E" strokeWidth={9} fill="none" /><circle cy={-200} r={36} fill="#F1ECE6" /><circle cy={-200} r={13} fill="#FFC98A" /></Ob>}
            <Ob x={mix(560, 170, rev)} z={20}><Perso {...LUIS[2]} haut="#2A3048" manteau pose={rev < 0.97 ? { ...marche(f, 0.7), tete: 12, bd: [60, 70] } : souffle({ ...POSES.debout, cou: 10, tete: 14, bd: [60, 70] }, f, 2)} miroir l={LUNE} /><g transform="translate(-104 -450)"><Parapluie r={190} manche={280} c="#2A3560" l={LUNE} /></g></Ob>
            <Pluie cam={cam} f={f} x={X.chaise} o={0.7} />
          </Lieu>
          {/* et toi aussi : le miroir change de personne */}
          <Lieu cam={cam} x={X.miroir} sol={<Flaque r={460} o={0.44} />}>
            <Piece id="d56" papier="pois" c="#5A3E44" ly={-560} lx={90} k={1} />
            <Ob x={150} y={-370} z={-120}><Forme d="M-190 -360A190 190 0 0 1 190 -360V360H-190Z" c="#8A5B48" /><clipPath id="mi56"><path d="M-160 -350A160 160 0 0 1 160 -350V335H-160Z" /></clipPath><g clipPath="url(#mi56)"><rect x={-200} y={-560} width={400} height={920} fill="#3E4C86" /><g transform="translate(20 350) scale(0.98)"><Perso {...ELLES[reflet]} miroir temps={f} pose={souffle({ ...POSES.debout, bd: [40, 100] }, f, 1)} l={LUMG} /></g><path d="M-150 300L20 -520H100L-70 300Z" fill="#FFFFFF" opacity={0.08} /></g></Ob>
            <Ob x={-190} z={20}><Perso {...ELLES[0]} temps={f} pose={souffle({ ...POSES.debout, bd: [40, 100] }, f, 1)} l={LUM} /></Ob>
          </Lieu>
          {/* quatre mariages, avec la même personne */}
          <Lieu cam={cam} x={X.arches} portee={2700} sol={<><Flaque x={-900} r={460} o={0.4} /><Flaque x={-300} r={460} o={0.4} /><Flaque x={300} r={460} o={0.4} /><Flaque x={900} r={460} o={0.4} /></>}>
            <Ob z={-1000} y={30}><Relief w={6400} h={300} g={6} pic={0.5} c="#5A4A72" l={LUM} /></Ob>{[-1200, 0, 1200].map((x, i) => <Ob key={x} x={x} z={-420}><Arbre f={f} g={i} feuille={['#5E8A56', '#8A8A4E', '#B0743E'][i]} /></Ob>)}
            {[-900, -300, 300, 900].map((x, i) => <React.Fragment key={x}><Ob x={x} z={-100} s={0.98}><Arche f={f} c={['#E4637C', '#F0A24E', '#8FB8FF', '#D8B8F0'][i]} /></Ob><Ob x={x - 100} z={10}><Perso {...ELLES[i]} robe={i === 0} temps={f} pose={souffle({ ...POSES.debout, bd: [46, 28], tete: 4 }, f, i)} l={LUM} s={0.92} /></Ob><Ob x={x + 100} z={12}><Perso {...LUIS[i]} miroir pose={souffle({ ...POSES.debout, bd: [46, 28], tete: 4 }, f, i + 2)} l={LUMG} s={0.92} /></Ob></React.Fragment>)}
          </Lieu>
          {/* ils n'arrêtent pas de se rencontrer : deux chemins en rond */}
          <Lieu cam={cam} x={X.ronde} portee={1700}>
            <Lueur y={-130} z={-40} r={760} o={0.34} /><Ob y={20} z={-30}><ellipse rx={470} ry={150} fill="#2A3560" /><ellipse rx={470} ry={150} fill="none" stroke="#FFC98A" strokeWidth={6} opacity={0.6} /><ellipse rx={330} ry={98} fill="#1B2348" /></Ob>
            {[0, 1].map((k) => { const a = k ? Math.PI - tourne : tourne, sin = Math.sin(a), x = 400 * Math.cos(a), y = 20 + 124 * sin, i = Math.min(3, Math.max(0, demi)), sens = k ? Math.sin(a) < 0 : Math.sin(a) > 0; return <Ob key={k} x={x + (k ? 26 : -26)} y={y} z={sin * 60 + k} s={0.86 + 0.14 * sin}><Perso {...(k ? LUIS : ELLES)[i]} temps={f} miroir={sens} pose={{ ...marche(f, 0.9), bd: [Math.abs(Math.cos(a)) < 0.35 ? 60 : 14, 24] }} l={k ? LUMG : LUM} /></Ob>; })}
          </Lieu>
          {/* un livre dont on n'a pas lu la fin */}
          <Lieu cam={cam} x={X.livre}>
            <Ob y={-330} z={-40}><Forme d={rect(-900, -900, 1800, 1900, 0)} c="#4E3630" l={LUM} /></Ob><Lueur y={-340} z={-30} r={680} o={0.6} />
            <Ob y={-330} z={0} rz={-3} s={1.5}><LivreOuvert g={<g transform="translate(0 -14) scale(0.25)"><g transform="translate(-110 0)"><Perso {...ELLES[0]} temps={f} pose={{ ...POSES.debout, bd: [46, 28] }} l={LUM} /></g><g transform="translate(110 0)"><Perso {...LUIS[1]} miroir pose={{ ...POSES.debout, bd: [46, 28] }} l={LUMG} /></g></g>} d={<text y={-110} textAnchor="middle" fontFamily="Fraunces" fontWeight={600} fontSize={130} fill="#C9A878" opacity={0.35 + 0.65 * prog(f, T.fin, 20)}>…</text>} /></Ob>
          </Lieu>
          {/* une question jamais posée */}
          <Lieu cam={cam} x={X.table} sol={<Flaque r={560} o={0.44} />}>
            <Piece id="h56" papier="panneaux" c="#4E3440" ly={-600} k={0.95} /><Ob y={-820} z={-30}><Ampoule abat fil={420} /></Ob><Ob x={-460} z={-160}><Plante f={f} /></Ob>
            <Ob x={-250} z={-20}><Chaise /><Perso {...ELLES[1]} temps={f} pose={souffle({ ...POSES.assis, torse: 10, bd: [58, 40], bg: [40, 60], tete: 0 }, f, 1)} l={LUM} /></Ob><Ob x={250} z={-20}><Chaise dossier="d" /><Perso {...LUIS[1]} miroir pose={souffle({ ...POSES.assis, torse: mix(14, 4, q0), cou: mix(10, 0, q0), tete: mix(18, -6, q0), bd: [44, 60] }, f, 2)} l={LUMG} /></Ob>
            <Ob z={30}><Table w={380} h={270} /></Ob><Ob x={0} y={-272} z={34}><Bougie f={f} h={110} /></Ob>{[-120, 120].map((x) => <Ob key={x} x={x} y={-272} z={36} s={0.76}><Verre /></Ob>)}
            <Ob x={-70} y={-640} z={40} s={0.92 * q0} rz={-3 + 3 * Math.sin(f * 0.08)}><Parole t="?" c="#FFC98A" /></Ob>
          </Lieu>
          {/* et sous l'arche, l'inconnu se dévoile */}
          <Lieu cam={cam} x={X.fin} portee={1800} sol={<Flaque r={620} o={0.5 + 0.2 * devoile} />}>
            <Lueur y={-430} z={-160} r={760} o={0.3 + 0.35 * devoile} /><Ob y={0} z={-120} s={1.12}><Arche f={f} c="#F0A24E" /></Ob>
            <Ob x={-108} z={10}><Perso {...ELLES[2]} temps={f} pose={souffle({ ...POSES.debout, bd: [48, 26], tete: 2 }, f, 1)} l={LUM} /></Ob><Ob x={112} z={12}><Inconnu id="ib56" k={1 - devoile} f={f}><Perso {...LUIS[2]} miroir pose={souffle({ ...POSES.debout, bd: [48, 26], tete: 2 }, f, 2)} l={LUMG} /></Inconnu></Ob>
          </Lieu>
          <Poussieres cam={cam} f={f} x={cam.x} o={0.35} />
        </>
      );
    }}
  </Film>
);
