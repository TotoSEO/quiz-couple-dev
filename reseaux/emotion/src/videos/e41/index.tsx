import React from 'react';
import * as q from './cues';
import { T, X } from './cues';
import { ease, Film, Lieu, mix, Ob, prog, type PropsCadre } from '../../nuit/film';
import { ciel, CIELS } from '../../nuit/tournage';
import { Etoiles, Flaque, Lueur, Poussieres } from '../../nuit/ambiance';
import { Ampoule, Table, Tasse } from '../../nuit/interieur';
import { Piece } from '../../nuit/pieces';
import { Immeubles, Lampadaire } from '../../nuit/exterieur';
import { Verre } from '../../nuit/objets2';
import { Note, Parole } from '../../nuit/objets3';
import { VesteTendue } from '../../nuit/objets4';
import { BouleNeige, Jukebox, Oeufs, Pull } from '../../nuit/objets6';
import { marche, melangePose, Perso, POSES, souffle, type PropsPerso } from '../../nuit/perso';
import { Forme, LUM, LUMG, LUNE, rect } from '../../nuit/trait';

const TOI = { sexe: 'f', cheveux: 'queue', haut: '#D9964A' } satisfies PropsPerso;
const EUX = { sexe: 'h', haut: '#4A6A8A' } satisfies PropsPerso;
const Pas: React.FC<{ g: number; o: number }> = ({ g, o }) => <g opacity={o} fill="#FFD08A"><ellipse rx={34} ry={10} /><ellipse rx={60} ry={18} opacity={0.2} /><circle cx={g ? 30 : 32} cy={-3} r={5} /></g>;

export const Video: React.FC<PropsCadre> = (p) => (
  <Film {...p} q={q} ciel={(f) => ciel(f, [[0, CIELS.braise], [T.toi, CIELS.crepuscule], [T.rue, CIELS.nuit], [T.pull, CIELS.chaud], [T.passe, CIELS.profond], [T.blague, CIELS.chaud], [T.mot, CIELS.crepuscule], [T.doux, CIELS.aube], [T.boule, CIELS.chambre]])} derriere={(f, cam) => <Etoiles cam={cam} f={f} o={0.7 * prog(f, T.toi - 6, 12) * (1 - prog(f, T.rue - 6, 10))} />}>
    {(f, cam) => {
      const traj = prog(f, T.rue + 6, 56, ease.std), sort = prog(f, T.fin - 6, 30, ease.std), n = Math.floor(9 * prog(f, T.passe, T.blague - T.passe - 10, (t) => t));
      return (
        <>
          {/* une chanson qu'il ne peut plus entendre */}
          <Lieu cam={cam} x={X.juke} sol={<Flaque x={150} r={520} o={0.44} c="#FFB070" />}>
            <Piece id="a41" papier="losanges" c="#4A2634" lx={160} ly={-520} k={0.95} lum="#FFB070" />
            <Ob x={170} z={-60}><Jukebox f={f} s={1.06} /></Ob><Lueur x={170} y={-400} z={-50} r={480} o={0.5} />
            <Ob x={-210} z={20}><Perso {...EUX} miroir pose={souffle({ ...POSES.debout, torse: 10, cou: 18, tete: 24, bd: [52, 128], bg: [48, 130] }, f, 1)} l={LUMG} /></Ob>
            {[0, 1, 2, 3, 4].map((i) => { const u = ((f + i * 28) % 140) / 140; return <Ob key={i} x={mix(130, -200, u)} y={-560 - 130 * Math.sin(Math.PI * u * 0.9) + 20 * Math.sin(f * 0.06 + i)} z={40} s={0.7} rz={-12 + 20 * Math.sin(f * 0.04 + i)} o={Math.sin(Math.PI * u)}><Note double={i % 2 === 0} /></Ob>; })}
          </Lieu>
          {/* et toi, tu marches, sans rien savoir */}
          <Lieu cam={cam} x={X.toi} portee={1700} sol={<Flaque r={520} o={0.34} />}>
            <Ob z={-900} y={20}><Immeubles w={3400} g={11} haut={900} allumees={0.4} f={f} c="#2A2450" l={LUM} /></Ob><Ob x={420} z={-180}><Lampadaire /></Ob>
            <Ob x={mix(-150, 190, prog(f, T.toi - 10, T.rue - T.toi + 10, (t) => t))}><Perso {...TOI} manteau temps={f} pose={{ ...marche(f, 0.9), tete: -6 }} l={LUM} />
              {/* la mélodie la suit, derrière elle */}
              <path d={`M-60 -520C-160 ${-560 + 20 * Math.sin(f * 0.1)} -240 -470 -340 ${-520 + 24 * Math.sin(f * 0.1 + 1)}S-520 -470 -620 -520`} stroke="#FFC36B" strokeWidth={6} fill="none" opacity={0.6} />{[0, 1, 2].map((i) => <g key={i} transform={`translate(${-190 - i * 150} ${-530 + 22 * Math.sin(f * 0.1 + i)}) scale(0.62)`}><Note double={i === 1} /></g>)}</Ob>
          </Lieu>
          {/* la rue qu'ils évitent, vue sur le plan */}
          <Lieu cam={cam} x={X.plan} portee={1700}>
            <Ob y={-430} z={-20}><Forme d={rect(-560, -760, 1120, 1520, 20)} c="#24305A" l={LUNE} />
              {[[-540, -480, 300, 260], [-190, -480, 300, 260], [160, -480, 380, 260], [-540, -170, 300, 300], [-190, -170, 300, 300], [160, -170, 380, 300], [-540, 180, 300, 340], [-190, 180, 300, 340], [160, 180, 380, 340]].map(([x, y, w, h], i) => <g key={i}><rect x={x} y={y} width={w} height={h} rx={14} fill="#3A4A7E" opacity={0.75} />{i === 4 && <><circle cx={-40} cy={-20} r={62} fill="#4F8A5E" /><circle cx={30} cy={40} r={40} fill="#3E6A4E" /></>}</g>)}
              {/* la rue barrée */}
              <path d="M135 -470V500" stroke="#E4485E" strokeWidth={26} opacity={0.5} /><g transform="translate(135 -20)"><circle r={54} fill="#1B1026" stroke="#E4485E" strokeWidth={10} /><path d="M-22 -22L22 22M22 -22L-22 22" stroke="#E4485E" strokeWidth={12} strokeLinecap="round" /></g>
              <path d="M135 520H-215V-195H-215V-505H135" stroke="#FFD9A0" strokeWidth={13} fill="none" strokeLinejoin="round" strokeLinecap="round" strokeDasharray="4 30" /><path d="M135 520H-215V-505H135" stroke="#FFC36B" strokeWidth={13} fill="none" strokeLinejoin="round" strokeLinecap="round" pathLength={1} strokeDasharray={`${traj} 2`} />
              <circle cx={135} cy={520} r={26} fill="#FFD9A0" /><path d="M135 -505m0 26c-44 -44 -30 -96 0 -96s44 52 0 96Z" fill="#E8A04A" /></Ob>
          </Lieu>
          {/* le pull jamais rendu */}
          <Lieu cam={cam} x={X.pull}>
            <Piece id="d41" papier="rayures" c="#4A3440" lx={60} ly={-600} k={0.95} motif={0.16} />
            <Ob x={-280} z={-430}><Forme d={rect(-20, -800, 330, 800, 6)} c="#6A3E48" /><path d={rect(30, -740, 230, 300, 6) + rect(30, -390, 230, 340, 6)} fill="#000000" opacity={0.22} /><circle cx={282} cy={-390} r={13} fill="#FFC58A" /></Ob>
            <Ob x={180} y={-690} z={-400}><Forme d={rect(-150, -26, 300, 44, 10)} c="#8A5B48" />{[-90, 0, 90].map((x) => <path key={x} d={`M${x} 4v34q0 18 -18 18`} stroke="#C9A878" strokeWidth={11} fill="none" strokeLinecap="round" />)}<g transform="translate(-4 34)"><Pull f={f} c="#D9964A" s={1.02} /></g></Ob><Lueur x={180} y={-470} z={-390} r={420} o={0.44} />
          </Lieu>
          {/* tu croyais passer : tes pas sont restés allumés */}
          <Lieu cam={cam} x={X.portes} portee={2200}>
            {[-600, -200, 200, 600].map((x, i) => <Ob key={x} x={x} z={-120}><Forme d={rect(-170, -840, 340, 40, 8) + rect(-170, -840, 34, 840, 6) + rect(136, -840, 34, 840, 6)} c={['#5A3E5A', '#3E5A6A', '#6A4A3E', '#4A4A7A'][i]} /><rect x={-136} y={-800} width={272} height={800} fill={['#C98AA8', '#8AC0D0', '#E0A878', '#A8A8E8'][i]} opacity={0.16 + 0.24 * prog(f, T.non - 6 + i * 6, 16)} /></Ob>)}
            {Array.from({ length: 15 }, (_, i) => <Ob key={i} x={-700 + i * 96} y={10 + (i % 2) * 22} z={30} o={Math.max(prog(f, T.passe - 10 + i * 5, 6) * 0.6, prog(f, T.non, 16))}><Pas g={i % 2} o={0.9} /></Ob>)}
            <Ob x={mix(-560, 620, prog(f, T.passe - 14, T.blague - T.passe + 10, (t) => t))} z={20} o={n >= 0 ? 1 : 0}><Perso {...TOI} manteau temps={f} pose={marche(f, 1)} l={LUM} /></Ob>
          </Lieu>
          {/* une blague qu'ils racontent encore */}
          <Lieu cam={cam} x={X.blague} sol={<Flaque r={620} o={0.42} />}>
            <Piece id="f41" papier="pois" c="#5A3440" ly={-640} k={1} /><Ob y={-770} z={-30}><Ampoule abat fil={500} /></Ob>
            {([[-250, EUX, 0], [0, { sexe: 'f', cheveux: 'carre', haut: '#7A5A8E' } satisfies PropsPerso, 1.4], [250, { sexe: 'h', haut: '#5E8A6A' } satisfies PropsPerso, 2.6]] as const).map(([x, st, g], i) => <Ob key={i} x={x} z={-20}><Perso {...st} miroir={i > 0} temps={f} pose={{ ...POSES.assis, torse: i ? -6 + 2.4 * Math.sin(f * 0.7 + g) : 10, cou: i ? -8 : 2, tete: i ? -16 + 3 * Math.sin(f * 0.7 + g) : -4, bd: i ? [30, 60] : [70 + 12 * Math.sin(f * 0.25), 40] }} l={i ? LUMG : LUM} /></Ob>)}
            <Ob z={50}><Table w={820} h={276} /></Ob>{[-160, 60, 280].map((x) => <Ob key={x} x={x} y={-290} z={56}><Verre s={0.8} /></Ob>)}
          </Lieu>
          {/* leurs œufs, comme tu les aimais */}
          <Lieu cam={cam} x={X.oeufs}>
            <Piece id="g41" papier="carrelage" c="#5E4038" ly={-480} k={1} motif={0.2} /><Lueur y={-340} z={-40} r={420} o={0.4} /><Ob y={-230} z={-40}><Forme d={rect(-700, 0, 1400, 46, 10)} c="#6A4A3A" /></Ob>
            <Ob y={-252} z={10} s={1.24}><Oeufs /></Ob><Ob x={-330} y={-236} z={14}><path d="M0 0V-20M0 -20" stroke="#C9D2F2" strokeWidth={10} /><rect x={-60} y={-14} width={110} height={12} rx={6} fill="#C9D2F2" /></Ob><Ob x={330} y={-236} z={6} s={1.05}><Tasse f={f} /></Ob>
          </Lieu>
          {/* un mot qui passe d'une bouche à l'autre */}
          <Lieu cam={cam} x={X.mot}>
            <Lueur y={-440} z={-200} r={760} o={0.34} />
            {([[-320, TOI, 0], [-110, EUX, 1], [110, { sexe: 'f', cheveux: 'chignon', haut: '#7A5A8E' } satisfies PropsPerso, 2], [320, { sexe: 'h', haut: '#5E8A6A' } satisfies PropsPerso, 3]] as const).map(([x, st, i]) => { const premier = i === 0 ? f > T.premier - 10 : true, k = i === 0 ? prog(f, T.premier - 8, 12, ease.back) : prog(f, T.mot + 4 + (i - 1) * 12, 12, ease.back); return <Ob key={i} x={x} z={0} o={i === 0 ? 0.2 + 0.8 * prog(f, T.premier - 14, 14) : 1}><Perso {...st} temps={f} pose={souffle({ ...POSES.debout, bd: [30, 40] }, f, i)} l={LUM} s={0.86} /><g transform={`translate(${30} ${-690 - (i % 2) * 70}) scale(${0.44 * k * (premier ? 1 : 0)})`}><Parole t="howdy" c={i === 0 ? '#FFB36B' : '#FFE3BF'} /></g></Ob>; })}
          </Lieu>
          {/* sois douce, même à la fin : rendre la veste, sur les épaules */}
          <Lieu cam={cam} x={X.adieu} sol={<Flaque r={560} o={0.4} />}>
            <Ob z={-900} y={20}><Immeubles w={3200} g={5} haut={560} allumees={0.2} f={f} c="#3A2E5A" l={LUM} /></Ob><Lueur x={0} y={-300} z={-880} r={900} o={0.4} />
            <Ob x={mix(140, 170, sort)}><Perso {...EUX} pose={souffle({ ...POSES.debout, cou: 8, tete: 14 }, f, 2)} l={LUM} /></Ob>
            <Ob x={mix(-60, -70, sort)}><Perso {...TOI} temps={f} pose={souffle(melangePose({ ...POSES.debout, torse: 6, bd: [72, 14], bg: [66, 20] }, { ...POSES.debout, torse: 4, tete: 8, bd: [70, 10], bg: [8, 14] }, sort), f, 1)} l={LUM} /></Ob>
            <Ob x={136} y={-556} z={-10} s={0.84}><VesteTendue c="#3E4A7A" f={f} /></Ob>
          </Lieu>
          {/* une boule à neige, sur l'étagère de quelqu'un */}
          <Lieu cam={cam} x={X.boule} portee={1900}>
            <Piece id="j41" papier="lambris" c="#33304E" ly={-560} k={0.85} lum="#FFD9A0" />
            {[-470, -90].map((y) => <Ob key={y} y={y} z={-300}><Forme d={rect(-620, 0, 1240, 34, 6)} c="#6A4A3A" /></Ob>)}
            <Ob x={0} y={-472} z={-200}><BouleNeige f={f} r={150} id="bn0"><g transform="scale(0.24)"><Perso {...TOI} manteau temps={f} pose={souffle({ ...POSES.debout, tete: -6, bd: [40, 100] }, f, 1)} l={LUM} /></g></BouleNeige></Ob><Lueur x={0} y={-660} z={-190} r={360} o={0.44} />
            {([[-330, -472, 104], [330, -472, 112], [-250, -92, 96], [60, -92, 106], [360, -92, 92]] as const).map(([x, y, r], i) => <Ob key={i} x={x} y={y} z={-240} o={0.9}><BouleNeige f={f + i * 60} r={r} id={`bn${i + 1}`} k={0.4}><g transform={`scale(${r / 640})`}><Perso sexe={i % 2 ? 'f' : 'h'} haut={['#5E8A6A', '#A8485E', '#7A5A8E', '#4A7A8A', '#C89A4A'][i]} pose={souffle(POSES.debout, f, i)} l={LUNE} /></g></BouleNeige></Ob>)}
          </Lieu>
          <Poussieres cam={cam} f={f} x={cam.x} o={0.45} />
        </>
      );
    }}
  </Film>
);
