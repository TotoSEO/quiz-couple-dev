import React from 'react';
import * as q from './cues';
import { T, X } from './cues';
import { ease, Film, hasard, Lieu, Ob, prog, type PropsCadre } from '../../nuit/film';
import { ciel, CIELS, type Ciel } from '../../nuit/tournage';
import { Faisceau, Flaque, Lueur, Poussieres } from '../../nuit/ambiance';
import { Canape, Fenetre, Miroir, Porte } from '../../nuit/interieur';
import { Baignoire, Preuve, Trophee } from '../../nuit/objets';
import { PhotoCouple, Piece, Tele, tele } from '../../nuit/pieces';
import { melangePose, Perso, POSES, souffle } from '../../nuit/perso';
import { Forme, LUM, LUMG, LUNE, rect } from '../../nuit/trait';

const BLEU: Ciel = ['#070A18', '#1A2448', '#0C1124'];
export const Video: React.FC<PropsCadre> = (p) => (
  <Film {...p} q={q} ciel={(f) => ciel(f, [[0, CIELS.or], [T.dates, CIELS.chaud], [T.seul, BLEU], [T.bain, CIELS.chambre], [T.cent, CIELS.braise], [T.dernier, BLEU]])}>
    {(f, cam) => {
      const gloire = 1 - prog(f, T.raison + 10, 26, ease.std), assis = prog(f, T.seul - 14, 26, ease.std), t = tele(f), vide = f > T.dernier - 8, part = prog(f, T.dernier + 4, 60, ease.std), P = f < T.seul - 14 ? 1 : 0;
      return (
        <>
          <Lieu cam={cam} x={X.salon} sol={<><Flaque r={620} o={0.5 * gloire + 0.12} c={gloire > 0.5 ? '#FFC36B' : '#8FA9E6'} />{!vide && <Lueur x={330} y={-360} z={-40} r={620} c="#8FB4FF" o={0.34 * t * (1 - gloire)} />}</>}>
            <Piece id="s10" papier="panneaux" c={vide ? '#1E2238' : '#2A2238'} lum={gloire > 0.5 ? '#FFC36B' : '#6E8AD0'} k={0.3 + 0.4 * gloire} ly={-640} />
            {/* des cadres, puis seulement leurs traces */}
            {[-480, -250, 250, 480].map((x, i) => <Ob key={x} x={x} y={-960 + (i % 2) * 60} z={-450} s={0.8}>{vide && <rect x={-124} y={-149} width={248} height={298} fill="#4A5078" opacity={0.35} />}<g opacity={vide ? 1 - prog(f, T.dernier + 6 + i * 7, 14) : 1}><PhotoCouple i={i} id="s10p" /></g></Ob>)}
            {vide && <Ob x={520} z={-300}><Porte ouv={0.7} lum="#8FA9E6" l={LUNE} /></Ob>}
            {P > 0 && <><Faisceau y={-1500} z={-60} h={1540} a={120} b={760} o={0.3 * gloire} c="#FFE0A8" />
              <Ob><Forme d={rect(-170, -120, 340, 120, 8)} c="#4A3448" l={LUM} /><Forme d={rect(-420, -66, 250, 66, 8) + rect(170, -44, 250, 44, 8)} c="#33263A" l={LUM} /><text y={-36} textAnchor="middle" fontSize={70} fontWeight={700} fontFamily="serif" fill="#FFC58A">1</text></Ob>
              <Ob y={-120} z={14}><Perso sexe="h" haut="#34588E" pose={souffle(melangePose({ torse: -3, cou: -4, tete: -8, bd: [150, 14], bg: [-14, 24], jd: [6, 2], jg: [-6, 2] }, POSES.debout, 1 - gloire), f, 1)} l={LUM} tient={<g transform="translate(6 20)"><Trophee s={0.72} /></g>} /></Ob>
              {Array.from({ length: 34 }, (_, i) => { const y = ((hasard(i) * 1500 + f * (3 + hasard(i + 3) * 4)) % 1500) - 1450; return <Ob key={i} x={(hasard(i + 9) - 0.5) * 1100 + 24 * Math.sin(f * 0.06 + i)} y={y} z={(hasard(i + 20) - 0.5) * 400} rz={f * 5 + i * 40} o={gloire * 0.9}><rect x={-11} y={-5} width={22} height={10} fill={['#FFC36B', '#D8738A', '#8FB4FF', '#F5F2FA'][i % 4]} /></Ob>; })}
              {[0, 1, 2, 3, 4, 5].map((i) => { const u = prog(f, (i < 3 ? T.dates : T.captures) - 4 + (i % 3) * 5, 14, ease.back); return <Ob key={i} x={[-370, 370, -300, 330, -400, 400][i]} y={[-560, -640, -300, -330, -820, -860][i] + 8 * Math.sin(f * 0.06 + i)} z={80} rz={[-8, 7, 5, -6, 4, -5][i]} s={0.95 * u}><Preuve g={[2, 5, 0, 1, 4, 1][i]} /></Ob>; })}</>}
            {f >= T.seul - 14 && !vide && <>
              <Ob x={-150} z={-40}><Canape w={700} c="#2C3862" l={LUNE} /></Ob>
              <Ob x={-150} y={-14} z={16}><Perso sexe="h" haut="#34588E" pose={souffle(melangePose(POSES.debout, { ...POSES.assis, h: 200, torse: 10, tete: 12, bd: [34, 46] }, assis), f, 1)} l={{ c: '#A8C4FF', f: '#33406B' }} /></Ob>
              <Ob x={-400} y={-214} z={10} s={0.72}><Trophee l={LUNE} /></Ob>
              <Ob x={420} z={30} s={1}><Forme d={rect(-190, -190, 380, 40, 8) + rect(-170, -150, 20, 150) + rect(150, -150, 20, 150)} c="#3A2A33" l={LUNE} /><g transform="translate(0 -190)"><Tele f={f} w={360} /></g></Ob>
            </>}
            {vide && <Ob x={0} z={10}><Perso sexe="h" haut="#34588E" pose={souffle(melangePose({ ...POSES.debout, bd: [30, 40] }, { ...POSES.baisseTete, bd: [24, 40] }, part), f, 1)} l={LUNE} tient={<g transform="translate(4 40)"><Trophee s={0.6} l={LUNE} /></g>} /></Ob>}
          </Lieu>
          <Lieu cam={cam} x={X.bain} sol={<Flaque x={-60} r={520} o={0.32} c="#A9BEEC" />}>
            <Piece id="b10" papier="carrelage" c="#2A3458" lx={-60} ly={-820} lum="#A9C4FF" k={0.55} motif={0.24} />
            <Ob x={-330} y={-560} z={-440} s={0.8}><Miroir id="m10" /></Ob><Ob x={380} y={-860} z={-440}><Fenetre id="f10" w={230} h={260} carreaux={[1, 2]} /></Ob>
            <Lueur x={-60} y={-900} z={-100} r={560} c="#C9DAFF" o={0.34} />
            <Ob x={120} z={-90}><Baignoire f={f} /></Ob>
            <Ob x={-120} z={40}><Perso sexe="f" cheveux="long" haut="#A8485E" temps={f} pose={souffle({ ...POSES.assisSol, torse: 24 + 1.6 * Math.sin(f * 0.4) * prog(f, T.pleure, 20), cou: 16, tete: 28, bd: [62, 96] }, f, 2)} l={{ c: '#C9DAFF', f: '#4A5A8A' }} /></Ob>
          </Lieu>
          <Lieu cam={cam} x={X.etagere}>
            <Lueur y={-640} z={-300} r={1000} o={0.36} c="#FFB870" />
            {[0, 1, 2, 3].map((r) => <Ob key={r} y={-140 - r * 330} z={-200}><Forme d={rect(-760, 0, 1520, 26, 6)} c="#4A3038" l={LUM} />{Array.from({ length: 9 }, (_, i) => <g key={i} transform={`translate(${-640 + i * 160} 0) scale(${Math.min(1, prog(f, T.cent - 20 + (Math.abs(i - 4) + Math.abs(r - 1)) * 5, 12, ease.back))})`}><Trophee s={0.62 + 0.16 * hasard(i + r * 9)} c={['#C08A3A', '#A8763A', '#8A8AA0'][(i + r) % 3]} l={i > 4 ? LUMG : LUM} /></g>)}</Ob>)}
          </Lieu>
          <Poussieres cam={cam} f={f} x={cam.x} o={0.5} c={vide ? '#A9BEEC' : '#FFDDB0'} />
        </>
      );
    }}
  </Film>
);
