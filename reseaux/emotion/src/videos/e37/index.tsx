import React from 'react';
import * as q from './cues';
import { T, X } from './cues';
import { ease, Film, hasard, Lieu, mix, Ob, prog, type PropsCadre } from '../../nuit/film';
import { ciel, CIELS } from '../../nuit/tournage';
import { Etoiles, Flaque, Lueur, Poussieres } from '../../nuit/ambiance';
import { Ampoule, Canape, Chaise, Lampe, Table } from '../../nuit/interieur';
import { Piece } from '../../nuit/pieces';
import { Rocher } from '../../nuit/objets2';
import { Parole } from '../../nuit/objets3';
import { AbatJour, Ballon, Bille } from '../../nuit/objets5';
import { melangePose, Perso, POSES, souffle, squelette, type Pose, type PropsPerso } from '../../nuit/perso';
import { Balance, Trace } from '../../nuit/symboles';
import { Forme, LUM, LUMG, LUNE, rect } from '../../nuit/trait';

const ELLE = { sexe: 'f', cheveux: 'long', haut: '#B8584E' } satisfies PropsPerso;
const LUI = { sexe: 'h', haut: '#4A6A9A' } satisfies PropsPerso;
const GRIBOUILLE = 'M-150 10C-100 -90 60 -110 130 -30C180 60 20 110 -90 60C-170 10 -60 -80 40 -60C130 -30 110 60 0 60C-90 50 -80 -30 0 -30C70 -20 60 30 0 24';

export const Video: React.FC<PropsCadre> = (p) => (
  <Film {...p} q={q} ciel={(f) => ciel(f, [[0, CIELS.braise], [T.labo, CIELS.chambre], [T.dure, CIELS.chaud], [T.apres, CIELS.braise], [T.juste, CIELS.chaud], [T.dur, CIELS.crepuscule], [T.tombe, CIELS.chaud]])} derriere={(f, cam) => <Etoiles cam={cam} f={f} o={0.8 * prog(f, T.dur - 6, 12) * (1 - prog(f, T.tombe - 8, 12))} />}>
    {(f, cam) => {
      const lueurs = prog(f, T.etrange, 50), n = Math.min(5, Math.max(0, Math.floor((f - T.cinq) / 7) + 1)), a = mix(mix(0, -15, prog(f, T.mal + 12, 16, ease.back)), 5, prog(f, T.cinq + 4, 36, ease.std)), oui = Math.sin(Math.max(0, f - T.hoche) * 0.45) * (f > T.hoche && f < T.hoche + 42 ? 1 : 0), leve = prog(f, T.leve - 6, 40, ease.std), chute = prog(f, T.tombe + 22, 12, ease.in), offre = prog(f, T.dois + 4, 26, ease.std);
      return (
        <>
          {/* une dispute, et des étincelles dedans */}
          <Lieu cam={cam} x={X.dispute} sol={<Flaque r={600} o={0.36} c="#FF9A7A" />}>
            <Piece id="a37" papier="losanges" c="#4A2434" ly={-640} k={0.85} lum="#FF9A7A" />
            <Ob x={-230}><Perso {...ELLE} temps={f} pose={{ ...POSES.debout, torse: 10 + 2 * Math.sin(f * 0.3), cou: 4, tete: 2, bd: [56 + 12 * Math.sin(f * 0.26), 30], bg: [40, 40] }} l={LUM} /></Ob><Ob x={230}><Perso {...LUI} miroir pose={{ ...POSES.debout, torse: 8 + 2 * Math.sin(f * 0.27 + 2), tete: 2, bd: [44 + 14 * Math.sin(f * 0.22 + 1), 50], bg: [20, 40] }} l={LUMG} /></Ob>
            <Ob y={-640} z={30} s={0.92 + 0.04 * Math.sin(f * 0.6)} rz={3 * Math.sin(f * 0.5)}><path d={GRIBOUILLE} fill="none" stroke="#FF5A5A" strokeWidth={26} opacity={0.2} /><path d={GRIBOUILLE} fill="none" stroke="#FF6A5A" strokeWidth={10} strokeLinecap="round" />{[[-110, -20], [70, -66], [120, 30], [-20, 74], [8, 4]].map(([x, y], i) => <g key={i} transform={`translate(${x} ${y}) scale(${prog(f, T.etrange + i * 9, 12, ease.back) * (0.9 + 0.1 * Math.sin(f * 0.2 + i))})`}><Bille r={18} /></g>)}</Ob>
            <Lueur y={-640} z={-20} r={420} o={0.3 + 0.3 * lueurs} c={lueurs > 0.5 ? '#FFC36B' : '#FF6A5A'} />
          </Lieu>
          {/* la pièce d'observation */}
          <Lieu cam={cam} x={X.labo} portee={1700}>
            <Ob z={-220}><Forme d={rect(-620, -1100, 1240, 1100)} c="#1E2446" l={LUNE} /><rect x={-440} y={-860} width={880} height={600} rx={16} fill="#6A5A5E" /><rect x={-440} y={-860} width={880} height={600} rx={16} fill="#FFD9A0" opacity={0.3} /></Ob>
            <Ob y={-270} z={-200} s={0.72}><g transform="translate(-190 0)"><Chaise /><Perso {...ELLE} temps={f} pose={souffle({ ...POSES.assis, bd: [50 + 10 * Math.sin(f * 0.14), 40] }, f, 1)} l={LUM} /></g><g transform="translate(190 0)"><Chaise dossier="d" /><Perso {...LUI} miroir pose={souffle({ ...POSES.assis, torse: 8, bd: [44, 60 + 10 * Math.sin(f * 0.12)] }, f, 2)} l={LUMG} /></g><Table w={260} h={262} ronde /></Ob>
            <Ob y={-262} z={-190}><Forme d={rect(-470, -10, 940, 40, 8)} c="#2E3560" l={LUNE} /><path d={rect(-440, -598, 880, 600, 16)} fill="none" stroke="#4A5486" strokeWidth={22} /><path d="M-340 -590L-430 -330M-260 -590L-420 -130" stroke="#FFFFFF" strokeWidth={12} opacity={0.14} /></Ob>
            {[[-250, 'f', 'chignon'], [30, 'h', 'court'], [290, 'f', 'carre']].map(([x, s, c], i) => <Ob key={i} x={x as number} y={120} z={110}><Perso sexe={s as 'f' | 'h'} cheveux={c as 'court'} manteau haut="#8E97B8" bas="#1B2040" vue="dos" temps={f} pose={souffle({ ...POSES.dosDroit, tete: [6, 0, -6][i], bd: [i === 1 ? 30 : 10, i === 1 ? -70 : 6] }, f, i)} l={LUNE} /></Ob>)}
            <Ob x={56} y={-270} z={130} rz={-8}><Forme d={rect(-50, -70, 100, 140, 8)} c="#E4D3B8" l={LUNE} />{[0, 1, 2, 3].map((i) => <path key={i} d={`M-32 ${-40 + i * 24}H${32 * prog(f, T.regarde + i * 7, 8) * 2 - 32}`} stroke="#5A3B38" strokeWidth={6} />)}</Ob>
          </Lieu>
          {/* un mauvais moment, cinq bons */}
          <Lieu cam={cam} x={X.balance} sol={<Flaque r={520} o={0.4} />}>
            <Piece id="c37" papier="lambris" c="#4A3038" ly={-560} k={0.95} />
            <Ob z={0} s={1.02}><Balance a={a} g={<g opacity={prog(f, T.mal + 2, 6)} transform={`translate(0 ${-6 - 300 * (1 - prog(f, T.mal, 14, ease.in))})`}><Rocher s={0.56} c="#2E2A3E" /></g>} d={<g>{Array.from({ length: n }, (_, i) => { const u = prog(f, T.cinq + i * 7, 10, ease.in); return <g key={i} transform={`translate(${[-46, 0, 46, -23, 23][i]} ${[-26, -22, -26, -70, -70][i] - 320 * (1 - u)})`}><Bille r={25} /></g>; })}</g>} /></Ob>
          </Lieu>
          {/* pas après : pendant */}
          <Lieu cam={cam} x={X.pendant} portee={1700}>
            <Piece id="d37" papier="uni" c="#3A2036" ly={-520} k={0.8} lum="#FF9A7A" />
            <Ob y={-300} z={0}><Trace d="M-560 0H-380L-340 -70L-300 60L-250 -170L-200 130L-150 -90L-110 50L-60 -200L0 160L50 -110L100 70L150 -150L200 100L240 -60L290 30L330 0H560" p={prog(f, T.apres - 14, 70, (t) => t)} c="#FF6A5A" e={8} /></Ob>
            {[[-250, -470], [-60, -500], [50, -410], [150, -450], [240, -360]].map(([x, y], i) => <Ob key={i} x={x} y={y + 4 * Math.sin(f * 0.1 + i)} z={20} s={prog(f, T.pendant - 4 + i * 5, 12, ease.back)}><Bille r={26} /></Ob>)}
            <Ob x={-240} y={100} z={60} s={0.62}><Perso {...ELLE} temps={f} pose={souffle({ ...POSES.debout, bd: [50, 40] }, f, 1)} l={LUM} /></Ob><Ob x={240} y={100} z={60} s={0.62}><Perso {...LUI} miroir pose={{ ...souffle({ ...POSES.debout }, f, 2), cou: 6 + 12 * Math.max(0, oui), tete: 6 + 16 * Math.max(0, oui) }} l={LUMG} /></Ob>
          </Lieu>
          {/* « d'accord, c'est juste » */}
          <Lieu cam={cam} x={X.oui} sol={<Flaque r={520} o={0.4} />}>
            <Piece id="e37" papier="losanges" c="#4E2E3A" ly={-640} k={0.95} />
            <Ob x={-180}><Perso {...ELLE} temps={f} pose={souffle({ ...POSES.brasCroises, tete: 2 }, f, 1)} l={LUM} /></Ob>
            <Ob x={170}><Perso {...LUI} miroir pose={{ ...souffle({ ...POSES.debout, bd: [30, 80], bg: [26, 84] }, f, 2), cou: 6, tete: 8 + 8 * Math.sin(f * 0.4) }} l={LUMG} /></Ob>
            <Ob x={0} y={-740} z={40} s={prog(f, T.juste - 2, 10, ease.back) * 0.6}><Parole t="okay, that's fair." queue="d" /></Ob><Ob x={-20} y={-420} z={30} s={prog(f, T.juste + 8, 14, ease.back)}><Bille r={26} /></Ob>
          </Lieu>
          {/* une main sur le genou */}
          <Lieu cam={cam} x={X.genou} sol={<Flaque r={560} o={0.4} />}>
            <Piece id="f37" papier="uni" c="#4A2C38" ly={-420} k={0.95} /><Ob z={-40}><Canape w={860} c="#4A3A66" /></Ob>
            <Ob x={-160} y={-10} z={0}><Perso {...ELLE} temps={f} pose={souffle({ ...POSES.assis, torse: 10, tete: 8, bd: [28, 60] }, f, 1)} l={LUM} /></Ob>
            <Ob x={150} y={-10} z={10}><Perso {...LUI} miroir pose={souffle({ ...POSES.assis, torse: mix(4, 12, prog(f, T.genou - 4, 20, ease.std)), tete: 6, bd: [mix(20, 34, prog(f, T.genou - 4, 20, ease.std)), mix(60, 22, prog(f, T.genou - 4, 20, ease.std))] }, f, 2)} l={LUMG} /></Ob>
            <Ob x={-10} y={-196} z={30} s={prog(f, T.genou + 14, 14, ease.back)}><Bille r={20} /></Ob>
          </Lieu>
          {/* une blague pas terrible */}
          <Lieu cam={cam} x={X.blague} sol={<Flaque r={560} o={0.44} />}>
            <Piece id="g37" papier="pois" c="#5A3442" ly={-640} k={1} /><Ob x={420} z={-150}><Lampe k={0.1} ab="#4A3438" /></Ob>
            {(() => { const P: Pose = { ...POSES.debout, bd: [100 + 8 * Math.sin(f * 0.3), -40], bg: [-90 - 8 * Math.sin(f * 0.3), 40], jd: [16, 30], jg: [-14, 24] }, t = squelette(P, 'profil', LUI).tete; return <Ob x={150} y={-10 * Math.abs(Math.sin(f * 0.24))}><Perso {...LUI} miroir pose={P} l={LUMG} /><g transform={`translate(${-t[0]} ${t[1] + 14})`}><AbatJour s={0.92} rz={-6 + 4 * Math.sin(f * 0.24)} /></g></Ob>; })()}
            <Ob x={-210}><Perso {...ELLE} temps={f} pose={melangePose({ ...POSES.brasCroises }, { ...POSES.debout, torse: -8 + 2 * Math.sin(f * 0.7), cou: -8, tete: -18, bd: [30, 100] }, prog(f, T.blague + 34, 14, ease.std))} l={LUM} /></Ob>
            <Lueur x={150} y={-560} z={-10} r={330} o={0.4} /><Ob x={-30} y={-420} z={30} s={prog(f, T.blague + 40, 14, ease.back)}><Bille r={26} /></Ob>
          </Lieu>
          {/* un mot dur pèse ça ; cinq mots gentils pour le relever */}
          <Lieu cam={cam} x={X.ballons} portee={2200} sol={<Flaque r={520} o={0.34} />}>
            <Ob y={mix(-560 * (1 - prog(f, T.dur - 4, 14, ease.in)), -250, leve) + (leve > 0 ? 8 * Math.sin(f * 0.06) : 0)} z={0} rz={leve * 3 * Math.sin(f * 0.05)}>
              {[['thanks', '#E8A04A'], ['sorry', '#E4637C'], ['I hear you', '#8AB0E8'], ['stay', '#A8C870'], ['come here', '#D9A0D8']].map(([t, c], i) => { const u = prog(f, T.prend - 4 + i * 9, 18, ease.back), x = [-250, -130, 0, 130, 250][i]; return u <= 0 ? null : <g key={i} transform={`translate(0 -210) rotate(${x * 0.115 + 2 * Math.sin(f * 0.04 + i)}) scale(${Math.min(1.05, u)})`}><Ballon f={f} c={c} g={i} t={t} h={[300, 420, 300, 420, 300][i]} s={0.94} /></g>; })}
              <Rocher s={1.15} c="#3A3A56" /><text y={-76} textAnchor="middle" fontFamily="Fraunces" fontWeight={700} fontSize={64} fill="#EAF1FF">whatever.</text>
            </Ob>
            {f > T.dur + 8 && f < T.dur + 34 && Array.from({ length: 10 }, (_, i) => { const u = prog(f, T.dur + 9, 24, ease.out); return <Ob key={i} x={(hasard(i) - 0.5) * 760 * u} y={-60 * u * hasard(i + 3)} z={20} o={0.5 * (1 - u)}><circle r={20 + 40 * u} fill="#8E8296" /></Ob>; })}
          </Lieu>
          {/* tu sais combien tu en dois */}
          <Lieu cam={cam} x={X.dette} sol={<Flaque r={620} o={0.44} />}>
            <Piece id="i37" papier="losanges" c="#4E2E3C" ly={-620} k={1} /><Ob x={0} y={-790} z={-40}><Ampoule abat fil={500} /></Ob>
            <Ob x={-30} y={mix(-380, 0, chute)} z={30} rz={10 * chute}><Rocher s={0.6} c="#3A3A56" /></Ob>
            {(() => { const P: Pose = melangePose({ ...POSES.debout, bd: [44, 24], bg: [40, 30] }, { ...POSES.debout, torse: 6, cou: 4, tete: 4, bd: [60, 16], bg: [54, 22] }, offre), m = squelette(P, 'profil', LUI).bd.main; return <Ob x={-250}><Perso {...LUI} pose={souffle(P, f, 2)} l={LUM} />{[0, 1, 2, 3, 4].map((i) => { const u = prog(f, T.dois + 6 + i * 5, 12, ease.back); return <g key={i} transform={`translate(${m[0] + 10 + [0, 34, 68, 17, 51][i]} ${m[1] - 30 - [0, 0, 0, 44, 44][i]}) scale(${u})`}><Bille r={18} /></g>; })}</Ob>; })()}
            <Ob x={240}><Perso {...ELLE} miroir temps={f} pose={souffle(melangePose({ ...POSES.brasCroises, tete: 14 }, { ...POSES.debout, tete: 2, bd: [40, 40] }, offre), f, 1)} l={LUMG} /></Ob><Lueur x={-40} y={-380} z={20} r={320} o={0.44 * offre} />
          </Lieu>
          <Poussieres cam={cam} f={f} x={cam.x} o={0.45} />
        </>
      );
    }}
  </Film>
);
