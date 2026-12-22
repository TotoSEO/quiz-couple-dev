import React from 'react';
import * as q from './cues';
import { T, X } from './cues';
import { ease, Film, Lieu, mix, Ob, prog, type PropsCadre } from '../../nuit/film';
import { ciel, CIELS } from '../../nuit/tournage';
import { Etoiles, Flaque, Lueur, Poussieres } from '../../nuit/ambiance';
import { Ampoule, Chaise, Fenetre, Gouttes, Horloge, Table, Tasse, Tel } from '../../nuit/interieur';
import { Piece, Vapeur } from '../../nuit/pieces';
import { Frigo } from '../../nuit/objets';
import { Ephemeride } from '../../nuit/symboles';
import { Cuisiniere } from '../../nuit/objets3';
import { Plaid } from '../../nuit/objets4';
import { Morcele, Pizza, Poulie } from '../../nuit/objets7';
import { melangePose, Perso, POSES, souffle, type Pose, type PropsPerso } from '../../nuit/perso';
import { Forme, LUM, LUMG, LUNE, rect } from '../../nuit/trait';

const TOI = { sexe: 'f', cheveux: 'queue', haut: '#C2606E' } satisfies PropsPerso;
const LUI = { sexe: 'h', haut: '#4A6A9A' } satisfies PropsPerso;
const TIRE: Pose = { ...POSES.debout, torse: -8, tete: -6, bd: [142, 16], bg: [126, 30], jd: [16, 4], jg: [-18, 8] };
const PORTE: Pose = { ...POSES.assis, torse: 16, cou: 16, tete: 24, bd: [150, 10], bg: [40, 40], jd: [74, 62], jg: [70, 66] };

export const Video: React.FC<PropsCadre> = (p) => (
  <Film {...p} q={q} ciel={(f) => ciel(f, [[0, CIELS.braise], [T.lundi, CIELS.chaud], [T.jeudi, CIELS.orage], [T.secret, CIELS.crepuscule], [T.tombe, CIELS.chambre], [T.demain, CIELS.aube]])} derriere={(f, cam) => <Etoiles cam={cam} f={f} o={0.7 * prog(f, T.secret - 6, 12) * (1 - prog(f, T.tombe - 6, 10))} />}>
    {(f, cam) => {
      const change = prog(f, T.autre - 6, 30, ease.std), ka = 1 - change, kb = change, va = prog(f, T.dit - 8, 22, ease.std);
      const chute = prog(f, T.tombe + 2, 26, ease.std), plaid = prog(f, T.plaid + 4, 20, ease.out), leve = prog(f, T.demain + 6, 34, ease.std);
      const tour = ease.std(0.5 - 0.5 * Math.cos(Math.PI * Math.min(2, Math.max(0, (f - T.semaine + 6) / 46)))), ua = f < T.semaine - 6 ? 0 : tour, ub = 1 - ua; // qui porte, qui est porté
      const arrive = prog(f, T.pizza - 14, 16, ease.out);
      return (
        <>
          {/* l'un s'effondre, l'autre tient ; puis l'inverse */}
          <Lieu cam={cam} x={X.eux} sol={<Flaque r={600} o={0.44} />}>
            <Lueur y={-400} z={-120} r={760} o={0.4} />
            <Ob x={-210}><Morcele id="ma" k={ka} f={f}><Perso {...TOI} temps={f} pose={souffle(melangePose({ ...POSES.baisseTete }, { ...POSES.debout, bd: [66, 20] }, change), f, 1)} l={LUM} /></Morcele></Ob>
            <Ob x={210}><Morcele id="mb" k={kb} f={f}><Perso {...LUI} miroir pose={souffle(melangePose({ ...POSES.debout, bd: [66, 20] }, { ...POSES.baisseTete }, change), f, 2)} l={LUMG} /></Morcele></Ob>
            {[0, 1, 2, 3, 4, 5, 6].map((i) => { const u = ((f * 0.02 + i * 0.37) % 1), g = f < T.autre + 8; return <Ob key={i} x={(g ? -210 : 210) + 90 * Math.sin(i * 9)} y={-560 + 540 * u * u} z={30} rz={i * 50 + u * 160} o={0.9 * (1 - u) * (g ? ka : kb)}><path d="M-12 -9L10 -13L14 8L-9 12Z" fill={g ? '#C2606E' : '#4A6A9A'} /></Ob>; })}
          </Lieu>
          {/* lundi : c'est toi qui tiens la maison */}
          <Lieu cam={cam} x={X.lundi}>
            <Piece id="b45" papier="carrelage" c="#5A4038" ly={-620} k={1} /><Ob y={-800} z={-30}><Ampoule abat fil={400} /></Ob>
            <Ob x={-60} y={-560} z={-200} s={0.86}><Ephemeride t="9" h="MONDAY" /></Ob>
            <Ob x={330} z={-60}><Cuisiniere f={f} /></Ob><Ob x={300} y={-420} z={-50}><Vapeur f={f} /></Ob>
            <Ob x={-290} z={-30}><Chaise /></Ob><Ob x={-290} z={-20}><Perso {...LUI} pose={souffle({ ...POSES.assisPenche, tete: 26 - 14 * va }, f, 2)} l={LUM} /></Ob>
            <Ob x={mix(120, -86, va)} z={20}><Perso {...TOI} miroir={va > 0.3} temps={f} pose={souffle(melangePose({ ...POSES.debout, torse: 8, bd: [58 + 8 * Math.sin(f * 0.24), 28], bg: [44, 128], tete: 6 }, { ...POSES.debout, torse: 14, cou: 8, tete: 12, bd: [64, 6], bg: [50, 16] }, va), f, 1)} l={LUM} /></Ob>
          </Lieu>
          {/* jeudi : c'est l'autre qui apporte la couverture */}
          <Lieu cam={cam} x={X.jeudi} sol={<Flaque x={-120} r={460} o={0.24} c="#9FB8FF" />}>
            <Piece id="c45" papier="uni" c="#26324E" lum="#9FB8FF" lx={170} ly={-560} k={0.8} />
            <Ob x={210} y={-560} z={-200}><Fenetre w={320} h={400} ciel={['#1A2440', '#33415E']} id="fc45"><Gouttes f={f} w={320} h={400} /></Fenetre></Ob><Ob x={-90} y={-600} z={-200} s={0.86}><Ephemeride t="12" h="THURSDAY" l={LUNE} /></Ob>
            <Ob x={-190} z={0}><Perso {...TOI} temps={f} pose={souffle({ ...POSES.assisSol, torse: mix(26, 14, plaid), cou: 16, tete: mix(28, 12, plaid) }, f, 1)} l={LUNE} /><g opacity={plaid}><Forme d={`M-96 -30C-120 -160 -96 -300 -24 -330C40 -324 76 -270 84 -200C96 -130 110 -70 118 -14H-96Z`} c="#C98A4A" l={LUM} /><path d="M-92 -90C-30 -76 60 -78 104 -90M-98 -190C-40 -176 40 -178 88 -190M-10 -326V-16M54 -290C64 -200 70 -100 72 -16" stroke="#8A4A3A" strokeWidth={9} fill="none" opacity={0.7} /><path d="M-24 -330C-50 -346 -12 -366 26 -352C46 -340 40 -318 20 -316Z" fill="#C98A4A" /></g></Ob>
            <Ob x={mix(520, 70, prog(f, T.sol + 10, T.plaid - T.sol + 4, ease.std))} z={20}><Perso {...LUI} miroir pose={souffle(melangePose({ ...POSES.debout, bd: [60, 40], bg: [56, 44], jd: [12, 6], jg: [-12, 8] }, { ...POSES.genou, torse: 22, cou: 8, tete: 14, bd: [70, 10], bg: [60, 16] }, prog(f, T.plaid - 4, 18, ease.std)), f, 2)} l={LUM} />{plaid < 0.4 && <g transform="translate(-170 -390)" opacity={1 - plaid * 2.5}><Plaid c="#C98A4A" w={210} /></g>}</Ob>
          </Lieu>
          {/* la corde : chacun son tour */}
          <Lieu cam={cam} x={X.corde} portee={1800} sol={<Flaque r={640} o={0.36} />}>
            <Lueur y={-400} z={-300} r={800} o={0.32} /><Ob y={-770} z={-10}><Forme d={rect(-520, -110, 1040, 34, 10)} c="#6A4A3A" /></Ob>
            {[-1, 1].map((s) => <Ob key={s} x={s * 150} y={-690} z={0}><Poulie a={s * ua * 360} r={62} /></Ob>)}
            {(() => { const g = mix(-520, -650, ua), d = mix(-520, -650, ub); return <Ob z={6}><path d={`M-212 ${g}V-690A62 62 0 0 1 -150 -752H150A62 62 0 0 1 212 -690V${d}`} stroke="#E0B87A" strokeWidth={13} fill="none" strokeLinecap="round" /></Ob>; })()}
            {([[-1, ua, TOI, LUM], [1, ub, LUI, LUMG]] as const).map(([s, u, st, l], i) => <Ob key={i} x={s * mix(300, 212, u)} y={mix(0, -96, u)} z={16}>{u > 0.05 && <g opacity={u}><path d="M0 -556L-96 -204M0 -556L110 -204" stroke="#E0B87A" strokeWidth={9} /><Forme d={rect(-116, -206, 246, 26, 10)} c="#8A5B48" /></g>}<Perso {...st} miroir={s > 0} temps={f} pose={souffle(melangePose(TIRE, PORTE, u), f, i, 0.6)} l={l} /></Ob>)}
          </Lieu>
          {/* le jour où vous tombez tous les deux */}
          <Lieu cam={cam} x={X.tombe} sol={<Flaque r={560} o={0.3} c="#BFD0FF" />}>
            <Piece id="e45" papier="carrelage" c="#2E3A5A" lum="#C9D6FF" ly={-660} k={0.85} />
            <Ob y={-690} z={-200}><Horloge r={78} heure={18.6} l={LUNE} /></Ob><Ob x={0} z={-70}><Forme d={rect(-520, -300, 1040, 300, 10)} c="#3E4A72" l={LUNE} /><path d="M-260 -290V-10M0 -290V-10M260 -290V-10" stroke="#161C34" strokeWidth={7} /><Forme d={rect(-540, -330, 1080, 40, 8)} c="#5A6694" l={LUNE} /></Ob><Ob x={-420} z={-60} o={0}><Frigo /></Ob>
            <Ob x={-150} z={10}><Perso {...TOI} temps={f} pose={souffle(melangePose({ ...POSES.baisseTete, torse: -2 }, { ...POSES.assisSol, torse: 2, cou: 20, tete: 30 }, chute), f, 1)} l={LUNE} /></Ob>
            <Ob x={170} z={10}><Perso {...LUI} miroir pose={souffle(melangePose({ ...POSES.baisseTete, torse: -2 }, { ...POSES.assisSol, torse: 2, cou: 20, tete: 30 }, prog(f, T.tombe + 4, 26, ease.std)), f, 2)} l={LUMG} /></Ob>
          </Lieu>
          {/* couchés sur le carrelage, vus d'en haut ; puis une pizza */}
          <Lieu cam={cam} x={X.sol} portee={1700}>
            <Ob y={-330} z={-30}><rect x={-1100} y={-1500} width={2200} height={3000} fill="#26304E" />{Array.from({ length: 110 }, (_, i) => { const c = i % 10, r = Math.floor(i / 10); return (c + r) % 2 ? <rect key={i} x={-1100 + c * 220} y={-1210 + r * 220} width={220} height={220} fill="#37446C" /> : null; })}</Ob>
            <Lueur y={-300} z={-20} r={760} o={0.4} />
            <Ob x={-230} y={60} z={10} rz={-5}><Perso {...TOI} vue="face" temps={f} pose={souffle({ ...POSES.debout, bd: [26, 20], bg: [-20, -10] }, f, 1)} l={LUM} s={1.12} /></Ob>
            <Ob x={230} y={70} z={10} rz={5}><Perso {...LUI} vue="face" pose={souffle({ ...POSES.debout, bd: [26, 20], bg: [-20, -10] }, f, 2)} l={LUMG} s={1.12} /></Ob>
            <Ob x={0} y={-330} z={24} rz={8} s={0.2} o={(1 - arrive) * prog(f, T.couche + 10, 12)}><Tel><rect x={-120} y={-120} width={240} height={90} rx={40} fill="#4F7BE8" /></Tel></Ob>
            <Ob x={0} y={mix(1000, -40, arrive)} z={30} rz={mix(20, -4, arrive)} s={0.78}><Pizza n={8} /></Ob>
          </Lieu>
          {/* et demain, on se relève */}
          <Lieu cam={cam} x={X.matin} sol={<Flaque r={600} o={0.44} />}>
            <Piece id="g45" papier="carrelage" c="#5E4A48" lx={0} ly={-600} k={1.05} /><Ob y={-560} z={-200}><Fenetre w={420} h={460} ciel={['#4A4A7E', '#FFB878']} id="fg45"><circle cx={0} cy={90} r={62} fill="#FFE6B8" /></Fenetre></Ob><Lueur y={-500} z={-190} r={620} o={0.5} />
            <Ob x={330} y={0} z={-60}><Table w={220} h={280} /><g transform="translate(-20 -282)"><Tasse f={f} /></g></Ob>
            <Ob x={-150} z={10}><Perso {...LUI} pose={souffle(melangePose({ ...POSES.debout, torse: 20, cou: 6, tete: 14, bd: [58, 6], jd: [10, 4], jg: [-10, 8] }, { ...POSES.debout, bd: [56, 24] }, leve), f, 2)} l={LUM} /></Ob>
            <Ob x={mix(170, 130, leve)} z={14}><Perso {...TOI} miroir temps={f} pose={souffle(melangePose({ ...POSES.assisSol, cou: 0, tete: -6, bd: [88, 10] }, { ...POSES.debout, bd: [56, 24] }, leve), f, 1)} l={LUMG} /></Ob>
          </Lieu>
          <Poussieres cam={cam} f={f} x={cam.x} o={0.4} />
        </>
      );
    }}
  </Film>
);
