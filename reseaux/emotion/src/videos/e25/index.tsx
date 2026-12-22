import React from 'react';
import * as q from './cues';
import { T, X } from './cues';
import { ease, Film, hasard, Lieu, mix, Ob, prog, type PropsCadre } from '../../nuit/film';
import { ciel, CIELS } from '../../nuit/tournage';
import { Etoiles, Faisceau, Flaque, Lueur, Pluie, Poussieres } from '../../nuit/ambiance';
import { Ampoule, Bougie, Chaise, Escalier, Fenetre, Gouttes, Porte, Table, Tasse, Valise } from '../../nuit/interieur';
import { Foule, Piece } from '../../nuit/pieces';
import { Verre } from '../../nuit/objets2';
import { Bol, Pinceau, Trefle } from '../../nuit/objets3';
import { marche, melangePose, Perso, POSES, souffle, squelette, type Pose, type PropsPerso } from '../../nuit/perso';
import { Trace } from '../../nuit/symboles';
import { Forme, LUM, LUMG, LUNE, LUNEG, rect } from '../../nuit/trait';

const ELLE = { sexe: 'f', cheveux: 'chignon', age: true, haut: '#8E3B52' } satisfies PropsPerso;
const LUI = { sexe: 'h', age: true, haut: '#34466E' } satisfies PropsPerso;
/** Rire : la tête part en arrière, les épaules sautent. */
const rire = (f: number, k: number, g = 0): Pose => ({ ...POSES.assis, torse: mix(6, -7, k) + 1.6 * k * Math.sin(f * 0.75 + g), cou: mix(4, -10, k), tete: mix(4, -22, k) + 2 * k * Math.sin(f * 0.75 + g), bd: [mix(40, 22, k), mix(56, 76, k)] });

export const Video: React.FC<PropsCadre> = (p) => (
  <Film {...p} q={q} ciel={(f) => ciel(f, [[0, CIELS.chaud], [T.jette, CIELS.profond], [T.remet, CIELS.chaud], [T.cache, CIELS.braise], [T.nuit, CIELS.orage], [T.diner, CIELS.or], [T.chaise, CIELS.chaud], [T.pas, CIELS.braise]])} derriere={(f, cam) => <Etoiles cam={cam} f={f} o={0.5 * prog(f, T.pas, 20)} />}>
    {(f, cam) => {
      const chute = prog(f, T.casse - 22, 26, ease.in), eclat = prog(f, T.casse + 4, 12, ease.out), revient = prog(f, T.remet - 2, 40, ease.std), or = prog(f, T.or - 14, 44, ease.std), br = prog(f, T.cache + 10, 60);
      const rit = prog(f, T.rit + 12, 14, ease.out), bouge = prog(f, T.chaise + 16, 40, ease.std), vu = prog(f, T.porte - 2, 26), main = squelette({ ...POSES.debout, torse: 4, bd: [30, 46] }, 'profil', LUI).bd.main;
      return (
        <>
          {/* le bol bascule du bord de la table, puis se brise */}
          <Lieu cam={cam} x={X.bol} sol={<Flaque r={560} o={0.44} />}>
            <Piece id="a25" papier="lambris" c="#3A2430" ly={-760} k={0.8} />
            <Ob x={-420} y={-330} z={-120}><Forme d={rect(-260, -30, 520, 36, 10) + rect(200, 0, 32, 330, 6)} c="#5A3A34" /></Ob><Ob x={-420} y={-360} z={-100}><Bougie f={f} h={120} /></Ob><Lueur x={-420} y={-520} z={-90} r={460} o={0.5} />
            <Ob x={mix(-150, 20, prog(f, 0, T.casse + 4, ease.doux))} y={mix(-356, -10, chute)} rz={mix(mix(12, 30, prog(f, 0, T.casse - 20)), 4, eclat) + 24 * chute * (1 - chute)}><Bol e={0.92 * eclat} s={1.05} id="b1" l={LUMG} /></Ob>
            {eclat > 0 && eclat < 1 && <Ob x={20} y={-30} z={20} o={1 - eclat}>{Array.from({ length: 16 }, (_, i) => <circle key={i} cx={(hasard(i) - 0.5) * 760 * eclat} cy={-230 * eclat * hasard(i + 3) + 60 * eclat * eclat} r={3 + 4 * hasard(i + 7)} fill="#BFD6FF" />)}</Ob>}
          </Lieu>
          {/* la poubelle est là, il ramasse quand même */}
          <Lieu cam={cam} x={X.ramasse} sol={<Flaque x={-80} r={480} o={0.36} />}>
            <Ob x={330} z={-60}><Forme d="M-100 -300H100L82 0H-82Z" c="#3A4468" l={LUM} /><Forme d={rect(-118, -330, 236, 36, 12)} c="#5A6694" l={LUM} /><path d="M-50 -250L-42 -40M0 -250V-40M50 -250L42 -40" stroke="#0B0D17" strokeWidth={8} opacity={0.4} /></Ob>
            <Ob x={-150}><Perso {...LUI} pose={souffle({ ...POSES.genou, torse: 38, cou: 14, tete: 22, bd: [44 + 10 * Math.sin(f * 0.12), 26], bg: [30, 40] }, f, 1)} l={LUM} /></Ob>
            {[[40, 0, 14], [130, 10, -40], [200, -4, 70], [-10, 14, 100]].map(([x, y, r], i) => { const u = prog(f, T.jette + 6 + i * 9, 16, ease.std); return <Ob key={i} x={mix(x, -10, u)} y={mix(-14 + y, -212, u)} z={20} rz={r * (1 - u)} s={mix(1, 0.6, u)}><Forme d={['M-46 10L-20 -34L40 -22L30 18Z', 'M-34 14L-40 -20L10 -40L42 6Z', 'M-30 10L0 -44L36 8Z', 'M-44 8L-14 -26L34 -18L46 12Z'][i]} c="#4A6CA8" /></Ob>; })}
          </Lieu>
          {/* recollé, veine après veine */}
          <Lieu cam={cam} x={X.recolle}>
            <Piece id="c25" papier="uni" c="#34202C" ly={-560} k={0.75 + 0.35 * br} lum="#FFC070" />
            <Lueur y={-430} z={-40} r={mix(380, 760, br)} o={0.5 + 0.2 * br} />
            {/* la lumière passe par les fêlures */}
            {[-64, -36, -12, 14, 40, 66].map((a, i) => <Faisceau key={i} x={0} y={-420} z={-20} h={900} a={12} b={150} rz={180 + a + 3 * Math.sin(f * 0.02 + i)} c="#FFD08A" o={0.26 * prog(f, T.brille - 6 + i * 4, 30)} />)}
            <Ob y={-180} z={-20}><Table w={760} h={180} /></Ob>
            <Ob y={-196 - 26 * Math.sin(f * 0.035) * br - 60 * br} s={1.32}><Bol e={0.62 * (1 - revient)} or={or} brille={br} id="b2" /></Ob>
            <Ob x={mix(-90, 170, or)} y={mix(-450, -330, or) + 14 * Math.sin(f * 0.3)} z={40} o={prog(f, T.or - 22, 12) * (1 - prog(f, T.cache - 6, 12))}><Pinceau s={0.9} /></Ob>
          </Lieu>
          {/* la nuit où ils ont failli ne pas tenir */}
          <Lieu cam={cam} x={X.nuit} sol={<Flaque x={330} r={420} o={0.3} />}>
            <Piece id="d25" papier="rayures" c="#232A48" lx={330} ly={-560} k={0.6} lum="#A9BEEC" motif={0.14} />
            <Ob x={-420} z={-300}><Escalier n={7} m={74} e={92} l={LUNE} c="#2A2F50" /></Ob>
            <Ob x={-250} y={-148} z={-190}><Perso {...ELLE} age={false} cheveux="long" temps={f} pose={souffle({ ...POSES.assisPenche, h: 150, torse: 26, cou: 20, tete: 22 }, f, 1)} l={LUNE} /></Ob>
            <Ob x={370} z={-130}><Porte ouv={0.12 + 0.16 * prog(f, T.nuit, 70)} c="#4A3448" lum="#8FA6DC" l={LUNEG} /></Ob>
            <Ob x={150} z={0}><Perso {...LUI} age={false} pose={souffle(melangePose({ ...POSES.debout, cou: 8, tete: 14, bd: [44, 24] }, { ...POSES.debout, cou: 14, tete: 26, torse: 6, bd: [20, 16] }, prog(f, T.passe + 14, 30, ease.std)), f, 2)} l={LUM} /></Ob>
            <Ob x={40} y={0} z={50} s={0.95}><Valise /></Ob>
          </Lieu>
          {f > T.nuit - 24 && f < T.diner + 6 && <Pluie cam={cam} f={f} x={cam.x} o={0.24} />}
          {/* le dîner, des années après : personne ne raconte cette nuit-là */}
          <Lieu cam={cam} x={X.diner} portee={1700} sol={<Flaque r={900} o={0.4} />}>
            <Piece id="e25" w={2100} papier="lambris" c="#4A2C34" ly={-820} k={0.95} lum="#FFC080" />
            <Ob x={-40} y={-760} z={-30}><Ampoule abat fil={700} /></Ob><Lueur x={-40} y={-700} z={-20} r={620} o={0.44} />
            <Ob x={-470} z={-40}><Chaise /></Ob><Ob x={-180} z={-60}><Chaise /></Ob><Ob x={430} z={-60}><Chaise dossier="d" /></Ob>
            <Ob x={-450} z={-20}><Perso sexe="h" haut="#5E7A6A" pose={souffle({ ...POSES.assis, tete: 6 }, f, 5)} l={LUM} /></Ob>
            <Ob x={-190} z={-30}><Perso sexe="f" cheveux="carre" haut="#6A4A86" temps={f} pose={souffle({ ...POSES.assis, tete: 2, bd: [46, 40] }, f, 6)} l={LUM} /></Ob>
            <Ob x={180} z={-30}><Perso {...ELLE} miroir temps={f} pose={rire(f, rit)} l={LUMG} /></Ob>
            <Ob x={440} z={-20}><Perso {...LUI} miroir pose={rire(f, rit, 1.1)} l={LUMG} /></Ob>
            <Ob z={60}><Table w={1000} h={286} /></Ob>
            {[-300, -60, 170, 330].map((x, i) => <Ob key={x} x={x} y={-300} z={70}><Verre s={0.9} plein={0.5 + 0.1 * i} c="#A83A4E" /></Ob>)}<Ob x={40} y={-300} z={74}><Bougie f={f} h={90} /></Ob>
            {/* de la chance, croit-on */}
            <Ob x={310} y={-830 + 8 * Math.sin(f * 0.07)} z={40} s={prog(f, T.chance - 4, 14, ease.back) * 0.8} o={1 - prog(f, T.pres - 4, 14)} rz={8 * Math.sin(f * 0.05)}><Trefle /></Ob>
          </Lieu>
          {/* il décale sa chaise : elle voit la porte */}
          <Lieu cam={cam} x={X.chaise} sol={<Flaque x={-60} r={620} o={0.4} />}>
            <Piece id="f25" papier="pois" c="#3E2632" lx={300} ly={-620} k={0.75} />
            <Ob x={390} z={-420} s={0.86}><Porte ouv={0.5} c="#5A3440" /></Ob><Lueur x={390} y={-360} z={-400} r={520} o={0.24 + 0.4 * vu} />
            {f > T.chaise - 20 && <Ob x={390} y={-690} z={-380} s={0.7}><Forme d={rect(-90, -44, 180, 70, 12)} c="#2E5A4A" /><text y={12} textAnchor="middle" fontFamily="Fraunces" fontWeight={700} fontSize={50} fill="#D6FFE4">EXIT</text></Ob>}
            <Ob x={-330} z={-20}><Chaise /></Ob><Ob x={-330}><Perso {...ELLE} temps={f} pose={souffle({ ...POSES.assis, tete: mix(10, -2, vu), cou: mix(6, 0, vu), bd: [44, 44] }, f, 1)} l={LUM} /></Ob>
            <Ob x={-120} z={40}><Table w={300} h={280} ronde /></Ob><Ob x={-160} y={-292} z={50}><Bougie f={f} h={80} /></Ob><Ob x={-50} y={-292} z={50}><Verre s={0.8} c="#A83A4E" /></Ob>
            <Ob x={mix(150, 30, bouge)} y={mix(0, 34, bouge)} z={mix(-60, 190, bouge)}><Chaise dossier="d" /></Ob>
            <Ob x={mix(150, 30, bouge)} y={mix(0, 34, bouge) - 16 * Math.sin(Math.PI * bouge)} z={mix(-40, 200, bouge)}><Perso {...LUI} miroir pose={souffle({ ...POSES.assis, torse: mix(4, 12, Math.sin(Math.PI * bouge)), bd: [mix(40, 10, Math.sin(Math.PI * bouge)), 50] }, f, 2)} l={LUMG} /></Ob>
            {/* son regard, jusqu'à la porte */}
            <Ob z={-50} o={vu}><path d="M-270 -480L300 -440" stroke="#FFE3BF" strokeWidth={6} strokeDasharray="6 26" strokeDashoffset={-f * 1.6} strokeLinecap="round" opacity={0.8} /></Ob>
          </Lieu>
          {/* elle attend la fin de sa phrase */}
          <Lieu cam={cam} x={X.phrase} sol={<Flaque r={520} o={0.4} />}>
            <Ob x={0} y={-520} z={-420}><Fenetre id="w25" w={820} h={520} carreaux={[4, 1]} ciel={['#141B40', '#5A3F5E']}><g transform="translate(0 0) scale(0.6)" opacity={0.45}><Foule f={f} n={4} w={1500} v={1} graine={3} marche={marche} ombre={0.8} /></g><Gouttes f={f} w={820} h={520} n={18} /></Fenetre></Ob>
            <Ob x={-230}><Chaise /></Ob><Ob x={-230}><Perso {...ELLE} temps={f} pose={souffle({ ...POSES.assis, torse: 8, cou: 6, tete: 2, bd: [58, 72], bg: [48, 52] }, f, 1)} l={LUM} tient={<g transform="translate(0 20)"><Tasse f={f} s={0.62} /></g>} /></Ob>
            <Ob x={240} z={-10}><Chaise dossier="d" /></Ob><Ob x={240}><Perso {...LUI} miroir pose={souffle({ ...POSES.assis, torse: 10, tete: 4 + 3 * Math.sin(f * 0.2), bd: [50 + 8 * Math.sin(f * 0.11), 62 + 16 * Math.sin(f * 0.09)] }, f, 2)} l={LUMG} /></Ob>
            <Ob z={50}><Table w={400} h={270} /></Ob>
            {/* ses mots avancent lentement, et s'arrêtent, et reprennent */}
            <Ob x={6} y={-700} z={20} s={0.92}><Trace d="M190 60C150 20 130 90 96 50C70 20 50 84 20 46C-6 14 -30 80 -60 44C-84 16 -110 74 -140 42C-160 22 -176 46 -196 40" p={0.12 + 0.36 * prog(f, T.attend - 10, 30, ease.std) + 0.52 * prog(f, T.finit - 4, 30, ease.std)} e={7} /></Ob>
          </Lieu>
          {/* pas de la chance : de l'or */}
          <Lieu cam={cam} x={X.or} sol={<Flaque r={560} o={0.44} />}>
            <Lueur y={-420} z={-160} r={mix(420, 820, prog(f, T.cest - 10, 40))} o={0.5} />
            <Ob x={-72}><Perso {...ELLE} vue="dos" temps={f} pose={souffle({ ...POSES.dosDroit, torse: 3, tete: 10, bd: [22, 8] }, f, 1)} l={LUM} /></Ob>
            <Ob x={76}><Perso {...LUI} vue="dos" pose={souffle({ ...POSES.dosDroit, torse: -3, tete: -8, bg: [24, 10] }, f, 2)} l={LUMG} /></Ob>
            <Ob z={16}>{['M-104 -540L-72 -470L-106 -400L-66 -330L-92 -250L-70 -120', 'M-72 -470L-30 -440L10 -452L52 -418L96 -470L112 -548', 'M52 -418L80 -340L48 -270L92 -180L70 -90', 'M-66 -330L-20 -316L6 -336L48 -270'].map((d, i) => { const u = prog(f, T.pas + 6 + i * 9, 34, ease.std); return <g key={i} fill="none" strokeLinejoin="round" strokeLinecap="round"><path d={d} stroke="#FFB84D" strokeWidth={26} opacity={0.22} pathLength={1} strokeDasharray={`${u} 2`} /><path d={d} stroke="#FFDC94" strokeWidth={7} pathLength={1} strokeDasharray={`${u} 2`} /></g>; })}</Ob>
          </Lieu>
          <Poussieres cam={cam} f={f} x={cam.x} o={0.55} />
        </>
      );
    }}
  </Film>
);
