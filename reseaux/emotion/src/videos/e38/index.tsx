import React from 'react';
import * as q from './cues';
import { T, X } from './cues';
import { ease, Film, hasard, Lieu, mix, Ob, prog, type PropsCadre } from '../../nuit/film';
import { ciel, CIELS } from '../../nuit/tournage';
import { Etoiles, Faisceau, Flaque, Lueur, Poussieres } from '../../nuit/ambiance';
import { Chaise, Fenetre } from '../../nuit/interieur';
import { Piece } from '../../nuit/pieces';
import { Immeubles, Lampadaire, Mer } from '../../nuit/exterieur';
import { Evier, Frigo } from '../../nuit/objets';
import { Chaussure, Cuisiniere, Parole } from '../../nuit/objets3';
import { Chien, Panneau5, Violon } from '../../nuit/objets5';
import { marche, Perso, POSES, souffle, squelette, type Pose, type PropsPerso } from '../../nuit/perso';
import { Bague } from '../../nuit/symboles';
import { Forme, LUM, LUMG, LUNE, poly, rect } from '../../nuit/trait';

const ELLE = { sexe: 'f', cheveux: 'chignon', haut: '#8AA0D8', bas: '#6A7EC0' } satisfies PropsPerso;
const LUI = { sexe: 'h', haut: '#3E6A5A' } satisfies PropsPerso;
/** Assise par terre, pliée de rire. */
const rire = (f: number): Pose => ({ ...POSES.assisSol, torse: -8 + 4 * Math.sin(f * 0.7), cou: -10, tete: -20 + 3 * Math.sin(f * 0.7), bd: [16, 96], bg: [-46, -20], jd: [96, 60], jg: [88, 30] });
const Plage: React.FC<{ f: number }> = ({ f }) => <g><g transform="translate(0 330)"><Mer f={f} w={900} h={500} c="#4A3A7E" reflet="#FFC070" v={0.6} /></g><path d="M-300 470C-100 420 100 430 300 470V600H-300Z" fill="#C99A6A" /></g>;

export const Video: React.FC<PropsCadre> = (p) => (
  <Film {...p} q={q} ciel={(f) => ciel(f, [[0, CIELS.crepuscule], [T.plan, CIELS.profond], [T.mardi, CIELS.chaud], [T.oubli, CIELS.profond], [T.menton, CIELS.chaud], [T.grands, CIELS.profond], [T.viennent, CIELS.nuit]])} derriere={(f, cam) => <Etoiles cam={cam} f={f} o={0.9 * prog(f, T.viennent - 6, 12)} />}>
    {(f, cam) => {
      const tombe = (t: number) => mix(-1500, 0, prog(f, t - 10, 18, ease.back)), vole = (t: number) => prog(f, t, 34, ease.in), bat = 0.5 + 0.5 * Math.sin(f * 0.2), genou = prog(f, T.oui - 16, 26, ease.std), saison = Math.min(2.99, f / (T.plan / 3));
      return (
        <>
          {/* huit mois dans la poche : on la voit briller à travers le tissu */}
          <Lieu cam={cam} x={X.poche} portee={1700} sol={<Flaque r={520} o={0.36} />}>
            <Ob z={-900} y={20}><Immeubles w={3200} g={3} haut={900} allumees={0.35} f={f} c="#241E44" l={LUM} /></Ob><Ob x={430} z={-200}><Lampadaire /></Ob>
            <Ob x={-170}><Perso sexe="f" cheveux="chignon" manteau haut="#B8584E" temps={f} pose={{ ...marche(f, 0.7, 0.7), bd: [16, 6] }} l={LUM} /></Ob>
            <Ob x={90} z={10}><Perso {...LUI} manteau pose={{ ...marche(f, 0.7, 0.7), bg: [-14, -4], bd: [-6, 36] }} l={LUM} /><g transform="translate(16 -340)"><circle r={72 + 10 * bat} fill="#FFC36B" opacity={0.2 + 0.16 * bat} /><circle r={40} fill="#FFC36B" opacity={0.24} /><Bague r={20} pierre /></g></Ob>
            {Array.from({ length: 18 }, (_, i) => { const u = ((f * 0.011 + i / 18) % 1), k = Math.floor(saison); return <Ob key={i} x={-560 + ((i * 197) % 1120) - 60 * u} y={-980 + 980 * u} z={i % 2 ? 60 : -80} rz={u * 300 + i * 40} o={Math.sin(Math.PI * u)}>{k === 0 ? <path d="M0 -17C16 -8 16 10 0 19C-16 10 -16 -8 0 -17Z" fill="#E0975A" /> : k === 1 ? <circle r={8} fill="#EAF1FF" /> : <path d="M0 -12C10 -12 12 4 0 12C-12 4 -10 -12 0 -12Z" fill="#FFB4C4" />}</Ob>; })}
          </Lieu>
          {/* le plan : un décor de théâtre qui descend des cintres */}
          <Lieu cam={cam} x={X.theatre} portee={2300}>
            <Ob y={0} z={-160}><Forme d={rect(-720, 0, 1440, 60, 6)} c="#6A3A34" /><path d="M-700 60H700V420H-700Z" fill="#1A1020" /></Ob>
            {[-1, 1].map((s) => <Ob key={s} x={s * 640} z={-40}><Forme d={poly([[-150, -1500], [150, -1500], [110 * (s < 0 ? 1 : -1) + 20 * s, 0], [-150 * s, 0]])} c="#8A2F44" l={s < 0 ? LUM : LUMG} /></Ob>)}
            <Faisceau x={-300} y={-1300} z={-60} h={1320} a={30} b={420} rz={-12} o={0.16} /><Faisceau x={300} y={-1300} z={-60} h={1320} a={30} b={420} rz={12} o={0.16} />
            <Ob x={-250} y={-790 + tombe(T.plage)} z={-120}><Panneau5 id="pl" w={420} h={520} ciel={['#2E3A7A', '#7FA8D8']}><Plage f={f} /></Panneau5></Ob>
            <Ob x={250} y={-850 + tombe(T.soleil)} z={-130}><Panneau5 id="so" w={420} h={520} ciel={['#5A2E66', '#FF9A5A']}><circle cx={0} cy={330} r={110} fill="#FFE3A8" /><g transform="translate(0 340)"><Mer f={f} w={900} h={400} c="#6A3A6E" reflet="#FFD08A" v={0.6} /></g></Panneau5></Ob>
            <Ob x={mix(800, 250, prog(f, T.violon - 10, 24, ease.std))} y={0} z={0}><Perso sexe="h" haut="#14121F" bas="#14121F" miroir pose={{ ...souffle({ ...POSES.debout, tete: 14, torse: 4 }, f, 3), bd: [70 + 10 * Math.sin(f * 0.3), 70], bg: [62, 60] }} l={LUMG} /><g transform="translate(-60 -560) scale(-1 1)"><Violon a={Math.sin(f * 0.3)} s={0.9} /></g></Ob>
            <Ob x={-240} y={0} z={20}><Perso {...LUI} pose={souffle({ ...POSES.debout, bd: [30, 60] }, f, 2)} l={LUM} /></Ob>
          </Lieu>
          {/* et puis un mardi, par terre dans la cuisine */}
          <Lieu cam={cam} x={X.cuisine} portee={1900} sol={<Flaque r={640} o={0.46} />}>
            <Piece id="c38" w={2000} papier="carrelage" c="#5A3A44" ly={-620} k={1} motif={0.24} /><Ob x={-420} z={-190} s={0.92}><Cuisiniere f={f} k={0} /></Ob><Ob x={-60} z={-190}><Evier w={420} f={f} /></Ob><Ob x={440} z={-190} s={0.96}><Frigo ouv={0} /></Ob>
            <Ob x={-60} y={-640} z={-440}><Fenetre id="k38" w={280} h={240} /></Ob>
            <Ob x={-190} y={0} z={40}><Perso {...ELLE} temps={f} pose={rire(f)} l={LUM} s={1.06} /></Ob>
            {f > T.rit - 8 && f < T.oubli && [0, 1, 2].map((i) => { const u = ((f + i * 13) % 40) / 40; return <Ob key={i} x={-150 + 40 * u} y={-430 - 80 * u - i * 26} z={60} s={0.7 + 0.4 * u} rz={-14 + i * 12} o={Math.sin(Math.PI * u)}><text textAnchor="middle" fontFamily="Fraunces" fontWeight={700} fontSize={64} fill="#FFE3BF">ha</text></Ob>; })}
            <Ob x={230} y={0} z={60}><g transform="scale(-1 1)"><Chien f={f} s={1.12}><g transform="translate(0 -26) rotate(-10)"><Chaussure s={0.94} c="#E4637C" /></g></Chien></g></Ob>
          </Lieu>
          {/* le plan s'envole */}
          <Lieu cam={cam} x={X.oubli} portee={2100}>
            <Lueur y={-430} z={-300} r={700} o={0.3} />
            <Ob x={-270} y={-820 - 1500 * vole(T.oubli + 8)} z={-120} rz={-8 * vole(T.oubli)}><Panneau5 id="so2" w={400} h={480} ciel={['#5A2E66', '#FF9A5A']}><circle cx={0} cy={300} r={100} fill="#FFE3A8" /><g transform="translate(0 310)"><Mer f={f} w={900} h={400} c="#6A3A6E" reflet="#FFD08A" v={0.6} /></g></Panneau5></Ob>
            <Ob x={250} y={-780 - 1500 * vole(T.oubli2 + 4)} z={-110} rz={8 * vole(T.oubli2)}><Panneau5 id="pl2" w={400} h={480} ciel={['#2E3A7A', '#7FA8D8']}><Plage f={f} /></Panneau5></Ob>
            <Ob x={0}><Perso {...LUI} pose={souffle({ ...POSES.debout, cou: 2, tete: -2, bd: [40, 60], bg: [34, 66] }, f, 2)} l={LUM} /></Ob>
            {/* le discours écrit, feuille après feuille */}
            {[0, 1, 2, 3, 4, 5, 6].map((i) => { const u = prog(f, T.oubli3 - 4 + i * 5, 44, ease.std); return <Ob key={i} x={70 + mix(0, (hasard(i) - 0.35) * 900, u)} y={-390 - i * 4 - 620 * u * (0.5 + hasard(i + 3))} z={30 + i} rz={mix(-6, 220 * (hasard(i + 5) - 0.5), u)} o={1 - prog(f, T.oubli3 + 34 + i * 5, 12)}><Forme d={rect(-58, -76, 116, 152, 5)} c="#EADFCB" />{[0, 1, 2, 3, 4].map((k) => <path key={k} d={`M-40 ${-50 + k * 24}H${k % 2 ? 20 : 38}`} stroke="#5A3B48" strokeWidth={6} opacity={0.7} strokeLinecap="round" />)}</Ob>; })}
          </Lieu>
          {/* du dentifrice sur le menton */}
          <Lieu cam={cam} x={X.menton}>
            <Piece id="e38" papier="carrelage" c="#5E3E48" ly={-600} k={1} motif={0.22} /><Lueur y={-580} z={-40} r={420} o={0.4} />
            {(() => { const P: Pose = souffle({ ...POSES.debout, tete: 2, bd: [34, 118] }, f, 1), t = squelette(P, 'profil', ELLE), a = (t.inclTete * Math.PI) / 180, m = [t.tete[0] + 30 * Math.cos(a) - 42 * Math.sin(a), t.tete[1] + 30 * Math.sin(a) + 42 * Math.cos(a)]; return <Ob x={-40}><Perso {...ELLE} temps={f} pose={P} l={LUM} tient={<g transform="rotate(38)"><rect x={-7} y={-150} width={14} height={170} rx={6} fill="#5EC0B0" /><rect x={6} y={-150} width={18} height={44} rx={5} fill="#F4F6FF" /></g>} /><g transform={`translate(${m[0]} ${m[1]})`}><circle cx={4} cy={2} r={11} fill="#F7FAFF" /><circle cx={-7} cy={5} r={8} fill="#F7FAFF" /><circle cx={12} cy={-6} r={6} fill="#F7FAFF" /></g></Ob>; })()}
          </Lieu>
          {/* oui, avant la fin de la question */}
          <Lieu cam={cam} x={X.oui} sol={<Flaque r={620} o={0.5} />}>
            <Piece id="f38" papier="carrelage" c="#5E3C44" ly={-620} k={1.05} motif={0.22} /><Ob x={420} z={-190} s={0.9}><Frigo ouv={0} /></Ob>
            <Ob x={190} y={0} z={0}><Perso {...ELLE} miroir temps={f} pose={souffle({ ...POSES.assisSol, torse: 2, cou: 0, tete: -4, bd: [mix(20, 52, prog(f, T.oui + 8, 14)), 40] }, f, 1)} l={LUMG} s={1.04} /></Ob>
            {(() => { const P: Pose = { ...POSES.genou, torse: 10, cou: 4, tete: 6, bd: [mix(20, 62, genou), mix(60, 10, genou)] }, m = squelette(P, 'profil', LUI).bd.main; return <Ob x={-210}><Perso {...LUI} pose={souffle(P, f, 2, 0.6)} l={LUM} /><g transform={`translate(${m[0] + 14} ${m[1] - 30}) scale(${genou})`}><circle r={70} fill="#FFC36B" opacity={0.3} /><Bague r={24} pierre /></g></Ob>; })()}
            <Ob x={-190} y={-700} z={40} s={prog(f, T.oui - 14, 12, ease.back) * 0.62}><Parole t="will you m—" /></Ob><Ob x={150} y={-560} z={60} s={prog(f, T.oui + 14, 10, ease.back) * 1.05} rz={5}><Parole t="YES" queue="d" c="#FFB36B" /></Ob>
          </Lieu>
          {/* la scène prête, et personne */}
          <Lieu cam={cam} x={X.vide} portee={2300}>
            <Ob y={0} z={-160}><Forme d={rect(-720, 0, 1440, 60, 6)} c="#5A3A44" l={LUNE} /><path d="M-700 60H700V420H-700Z" fill="#120E1C" /></Ob>{[-1, 1].map((s) => <Ob key={s} x={s * 640} z={-40}><Forme d={poly([[-150, -1500], [150, -1500], [110 * (s < 0 ? 1 : -1) + 20 * s, 0], [-150 * s, 0]])} c="#5A2A3C" l={LUNE} /></Ob>)}
            <Faisceau x={0} y={-1400} z={-60} h={1420} a={40} b={560} o={0.2 * (0.4 + 0.6 * prog(f, T.grands + 12, 6))} c="#DCE8FF" />
            <Ob x={-30} z={-60}><Chaise l={LUNE} /></Ob><Ob x={330} z={0}><Perso sexe="h" haut="#24223A" bas="#1A182A" miroir pose={{ ...souffle({ ...POSES.debout, cou: 16, tete: 26, bd: [4, 6] }, f, 3) }} l={LUNE} tient={<g transform="scale(-1 1) rotate(70) translate(60 0)"><Violon s={0.72} /></g>} /></Ob>
            <Ob x={-330} y={-880} z={-120}><Panneau5 id="so3" w={360} h={440} ciel={['#3A2A56', '#8A5A5A']}><circle cx={0} cy={280} r={86} fill="#C9A88A" /></Panneau5></Ob>
          </Lieu>
          {/* ça arrive un mardi */}
          <Lieu cam={cam} x={X.mardi} portee={1900}>
            <Ob z={-60}><Forme d={rect(-700, -1200, 1400, 1200)} c="#232A50" l={LUNE} />{Array.from({ length: 11 }, (_, i) => <path key={i} d={`M-700 ${-100 - i * 100}H700`} stroke="#34406E" strokeWidth={5} opacity={0.6} />)}</Ob>
            <Ob y={-130} z={-40}><Fenetre id="m38" w={700} h={600} ciel={['#C98A4E', '#FFD9A0']} carreaux={[2, 1]}><g transform="translate(236 -470)"><rect x={-60} y={-60} width={120} height={130} rx={8} fill="#F4EFE6" /><rect x={-60} y={-60} width={120} height={38} rx={6} fill="#B23F56" /><text y={-32} textAnchor="middle" fontFamily="Texte" fontWeight={700} fontSize={28} fill="#FFFFFF">TUE</text><text y={48} textAnchor="middle" fontFamily="Fraunces" fontWeight={700} fontSize={60} fill="#3A2226">14</text></g>
              <g transform="translate(-60 70)"><g transform="translate(-52 0)"><Perso {...ELLE} temps={f} pose={souffle(POSES.etreint, f, 1)} l={LUM} s={0.8} /></g><g transform="translate(44 0)"><Perso {...LUI} miroir pose={souffle(POSES.etreint, f, 2)} l={LUMG} s={0.8} /></g></g><g transform="translate(190 30) scale(-1 1)"><Chien f={f} s={0.78}><g transform="translate(0 -26) rotate(-10)"><Chaussure s={0.94} c="#E4637C" /></g></Chien></g></Fenetre></Ob>
            <Lueur y={-400} z={0} r={760} o={0.44} />
          </Lieu>
          <Poussieres cam={cam} f={f} x={cam.x} o={0.45} />
        </>
      );
    }}
  </Film>
);
