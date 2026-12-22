import React from 'react';
import * as q from './cues';
import { DITES, T, X } from './cues';
import { ease, Film, hasard, Lieu, mix, Ob, prog, type PropsCadre } from '../../nuit/film';
import { ciel, CIELS } from '../../nuit/tournage';
import { Faisceau, Flaque, Lueur, Poussieres } from '../../nuit/ambiance';
import { Canape, Lampe, Photo, Plante } from '../../nuit/interieur';
import { Piece } from '../../nuit/pieces';
import { Brique, Masse, Truelle } from '../../nuit/objets5';
import { melangePose, Perso, POSES, souffle, squelette, type Pose, type PropsPerso } from '../../nuit/perso';
import { LUM, LUMG, LUNE, LUNEG } from '../../nuit/trait';

const ELLE = { sexe: 'f', cheveux: 'long', haut: '#C2606E' } satisfies PropsPerso;
const LUI = { sexe: 'h', haut: '#4A7A8A' } satisfies PropsPerso;
const LW = 330, LH = 104;
/** Le grand mur, vu de face, avec les phrases qui l'ont fait. trou : indice de la brique qui manque. */
const MOTS_MUR = ['never mind', "it's nothing", 'forget it', "i'm fine", 'whatever', "you wouldn't get it", 'not now', 'later', 'nothing', "don't worry about it"];
const Mur5: React.FC<{ w?: number; r?: number; trou?: number; sort?: number; c?: string; l?: typeof LUM }> = ({ w = 3, r = 9, trou = -1, sort = 0, c = '#7E4640', l = LUM }) => <g>{Array.from({ length: r * (w + 1) }, (_, i) => { const y = Math.floor(i / (w + 1)), k = i % (w + 1), x = (k - w / 2) * (LW + 8) + (y % 2 ? (LW + 8) / 2 : 0) - (LW + 8) / 4; if (Math.abs(x) > (w * (LW + 8)) / 2 + 40) return null; if (i === trou && sort >= 1) return null; return <g key={i} transform={`translate(${x} ${-LH / 2 - y * (LH + 8)})${i === trou ? ` scale(${1 + 0.24 * sort})` : ''}`} opacity={i === trou ? 1 - Math.max(0, sort - 0.7) * 3.3 : 1}><Brique g={i} c={['#7E4640', '#8A4E44', '#74403E', '#86504A'][i % 4] ?? c} l={l} t={hasard(i + 2) > 0.42 || i === trou ? MOTS_MUR[(i * 7) % 10] : undefined} /></g>; })}</g>;

export const Video: React.FC<PropsCadre> = (p) => (
  <Film {...p} q={q} ciel={(f) => ciel(f, [[0, CIELS.chaud], [T.ans, CIELS.chambre], [T.toi, CIELS.braise], [T.tombe, CIELS.profond], [T.une, CIELS.chaud]])}>
    {(f, cam) => {
      const retire = prog(f, T.une + 8, 30, ease.std), passe = prog(f, T.une + 26, 30, ease.out), vieux = f > T.ans - 20;
      return (
        <>
          {/* la première brique, puis les autres, au rythme des phrases */}
          <Lieu cam={cam} x={X.mur} portee={1800} sol={<Flaque r={700} o={0.4} />}>
            <Piece id="a40" w={2000} papier="losanges" c="#4A2E3C" ly={-660} k={0.95} /><Ob y={-10} z={-260}><Canape w={1050} c="#3E4A7E" /></Ob><Ob x={-520} z={-280}><Lampe /></Ob><Lueur x={-520} y={-560} z={-270} r={440} o={0.4} /><Ob x={520} z={-270}><Plante f={f} /></Ob>
            {/* la trace sur le sol */}
            <Ob y={6} z={24}><path d="M-190 0H190" stroke="#E9D8C0" strokeWidth={9} strokeDasharray="26 20" opacity={0.75 * (1 - prog(f, DITES[0][1], 12))} /></Ob>
            {([[-1, ELLE], [1, LUI]] as const).map(([s, st], j) => { const g = Math.max(0, ...DITES.map(([, t], i) => (i % 2 === j ? Math.sin(Math.PI * prog(f, t - 4, 18)) : 0))); return <Ob key={s} x={s * mix(330, 340, prog(f, 0, 200))} z={30}><Perso {...st} miroir={s > 0} temps={f} pose={souffle({ ...POSES.debout, cou: 6, tete: mix(8, 16, g), torse: mix(2, 14, g), bd: [mix(14, 54, g), mix(50, 14, g)] }, f, j + 1)} l={s < 0 ? LUM : LUMG} /></Ob>; })}
            {DITES.map(([t, k], i) => { const u = prog(f, k - 8, 16, ease.in), z = 40, y = -LH / 2 - i * (LH + 6); return u <= 0 ? null : <Ob key={t} x={(i % 2 ? 16 : -16) + (i % 2 ? 260 : -260) * (1 - u)} y={y - 330 * (1 - u)} z={z} rz={(i % 2 ? 24 : -24) * (1 - u)}><Brique t={t} w={360} h={LH} g={i} c={['#8A4A44', '#7E4640', '#94524A', '#824844', '#8A5048', '#7A4240'][i]} /></Ob>; })}
            {DITES.map(([, k], i) => { const u = prog(f, k + 8, 14, ease.out); return u <= 0 || u >= 1 ? null : <Ob key={i} y={-i * (LH + 6)} z={44} o={0.6 * (1 - u)}>{[-1, 1].map((s) => <circle key={s} cx={s * (190 + 70 * u)} cy={-10} r={14 + 30 * u} fill="#C9A89A" />)}</Ob>; })}
          </Lieu>
          {/* des années plus tard, au milieu du salon */}
          <Lieu cam={cam} x={X.ans} portee={2100} sol={<><Flaque x={-420} r={460} o={0.36} /><Flaque x={420} r={460} o={0.3} c="#A9BEEC" /></>}>
            <Piece id="b40" w={2400} papier="losanges" c="#3E2E4A" ly={-660} k={0.7} />
            <Ob x={-470} y={-10} z={-200}><Canape w={620} c="#3E4A7E" /></Ob><Ob x={470} y={-10} z={-200}><Canape w={620} c="#3E4A7E" l={LUNE} /></Ob><Ob x={-430} y={-560} z={-440}><Photo id="p40" w={220} h={160} /></Ob>
            {/* le mur, vu par la tranche */}
            <Ob z={60}>{Array.from({ length: 11 }, (_, i) => <g key={i} transform={`translate(0 ${-54 - i * 108})`}><Brique w={150} h={102} g={i + 3} c={['#7E4640', '#8A4E44', '#74403E'][i % 3]} /></g>)}</Ob>
            <Ob x={-300} z={40}><Perso {...ELLE} age={vieux} cheveux="chignon" miroir={f < T.qui ? true : false} temps={f} pose={souffle({ ...POSES.debout, cou: f < T.qui ? 8 : 0, tete: f < T.qui ? 14 : -14, bd: [f < T.qui ? 6 : 34, f < T.qui ? 14 : 118] }, f, 1)} l={LUM} /></Ob>
            <Ob x={300} z={40}><Perso {...LUI} age={vieux} miroir={f < T.qui + 10 ? false : true} pose={souffle({ ...POSES.debout, cou: f < T.qui + 10 ? 8 : 0, tete: f < T.qui + 10 ? 14 : -14, bd: [f < T.qui + 10 ? 6 : 40, f < T.qui + 10 ? 14 : 120] }, f, 2)} l={LUNEG} /></Ob>
          </Lieu>
          {/* vous : chacun a sa truelle dans le dos */}
          <Lieu cam={cam} x={X.truelles} sol={<Flaque r={620} o={0.36} />}>
            <Piece id="c40" papier="uni" c="#4A2834" ly={-560} k={0.85} />
            {([[-1, ELLE, T.toi], [1, LUI, T.deux]] as const).map(([s, st, t], i) => { const P: Pose = souffle({ ...POSES.debout, cou: 10, tete: 18, bd: [-34, -30], bg: [6, 12] }, f, i), m = squelette(P, 'profil', st).bd.main, u = prog(f, t - 4, 14, ease.back); return <Ob key={s} x={s * 170}><Perso {...st} age cheveux={i ? 'court' : 'chignon'} miroir={s > 0} temps={f} pose={P} l={s < 0 ? LUM : LUMG} /><g transform={`translate(${s < 0 ? m[0] : -m[0]} ${m[1]}) scale(${u})`}><circle cy={60} r={110} fill="#FFC36B" opacity={0.2} /><Truelle s={0.94} rz={s * 24} /></g></Ob>; })}
          </Lieu>
          {/* pas besoin de masse */}
          <Lieu cam={cam} x={X.masse} sol={<Flaque x={-60} r={480} o={0.34} c="#DCE8FF" />}>
            <Ob y={0} z={-160} s={0.94}><Mur5 w={3} r={7} l={LUNE} /></Ob>
            {(() => { const u = prog(f, T.marteau + 2, 16, ease.in); return <Ob x={mix(-120, 190, u)} y={mix(-20, -34, u)} z={60} rz={mix(6, 90, u)}><Masse s={1.1} /></Ob>; })()}
          </Lieu>
          {/* une seule brique, et la lumière passe */}
          <Lieu cam={cam} x={X.trou} portee={1700}>
            <Lueur y={-480} z={-200} r={mix(120, 700, passe)} o={0.7} />
            {/* de l'autre côté */}
            <Ob x={85} y={0} z={-150}><rect x={-190} y={-640} width={380} height={280} fill="#FFC98A" opacity={0.9} /><Perso {...LUI} age miroir pose={souffle({ ...POSES.debout, torse: 8, tete: 2 }, f, 2)} l={LUMG} x={70} y={96} /></Ob>
            <Ob y={0} z={-80}><Mur5 w={3} r={7} trou={18} sort={retire} /></Ob>
            <Faisceau x={70} y={-500} z={-60} h={760} a={160} b={620} rz={20} o={0.26 * passe} />
            <Ob x={-190} z={60}><Perso {...ELLE} age cheveux="chignon" temps={f} pose={souffle(melangePose({ ...POSES.debout, bd: [88, 4], tete: -4 }, { ...POSES.debout, torse: 4, tete: -2, bd: [30, 60] }, prog(f, T.dis - 10, 24, ease.std)), f, 1)} l={LUMG} />
              <g transform={`translate(${mix(190, 150, retire)} ${mix(-500, -330, retire)}) rotate(${mix(0, -12, retire)}) scale(0.8)`} opacity={prog(f, T.une + 26, 6)}><Brique t="never mind" g={2} /></g></Ob>
            {Array.from({ length: 10 }, (_, i) => { const u = prog(f, T.une + 16 + i * 2, 40, ease.in); return u <= 0 || u >= 1 ? null : <Ob key={i} x={(hasard(i) - 0.5) * 320} y={mix(-420, 0, u)} z={-40} o={1 - u}><circle r={4 + 5 * hasard(i + 3)} fill="#C9A89A" /></Ob>; })}
          </Lieu>
          <Poussieres cam={cam} f={f} x={cam.x} o={0.45} />
        </>
      );
    }}
  </Film>
);
