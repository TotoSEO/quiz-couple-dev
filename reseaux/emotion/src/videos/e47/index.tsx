import React from 'react';
import * as q from './cues';
import { T, X } from './cues';
import { bosse, ease, Film, hasard, Lieu, mix, Ob, prog, type PropsCadre } from '../../nuit/film';
import { ciel, CIELS } from '../../nuit/tournage';
import { Flaque, Lueur, Poussieres } from '../../nuit/ambiance';
import { Carton, Gouttes } from '../../nuit/interieur';
import { Piece } from '../../nuit/pieces';
import { Baignoire } from '../../nuit/objets';
import { geste, GESTES, Main } from '../../nuit/mains';
import { lisse, Perso, POSES, souffle, type PropsPerso } from '../../nuit/perso';
import { Forme, LUM, LUMG, LUNE, rect } from '../../nuit/trait';

const TOI = { sexe: 'f', cheveux: 'long', haut: '#C2606E' } satisfies PropsPerso;
const EUX = { sexe: 'h', haut: '#3E6A8A' } satisfies PropsPerso;
/** Le regard et le sourire, seuls dans le noir. */
const Oeil: React.FC<{ m: 1 | -1; f: number }> = ({ m, f }) => { const cl = 1 - 0.94 * Math.max(0, bosse(f, 34, 5)), r = 3 * Math.sin(f * 0.03); return <g transform={`scale(${m} 1)`}><path d="M-104 -84C-60 -122 30 -126 96 -92" stroke="#6A4438" strokeWidth={20} strokeLinecap="round" fill="none" /><g transform={`scale(1 ${cl})`}><path d="M-98 8C-60 -52 40 -58 98 -4C50 44 -50 46 -98 8Z" fill="#F3EBE0" /><clipPath id={`oe${m}`}><path d="M-98 8C-60 -52 40 -58 98 -4C50 44 -50 46 -98 8Z" /></clipPath><g clipPath={`url(#oe${m})`}><circle cx={r} cy={-6} r={46} fill="#7A4A2E" /><circle cx={r} cy={-6} r={46} fill="none" stroke="#3A2016" strokeWidth={8} /><circle cx={r} cy={-6} r={21} fill="#140A0A" /><circle cx={r - 15} cy={-22} r={11} fill="#FFFFFF" /><circle cx={r + 14} cy={8} r={6} fill="#FFD9A0" /></g><path d="M-106 12C-60 -60 44 -66 108 -8" stroke="#2A1614" strokeWidth={13} strokeLinecap="round" fill="none" /></g></g>; };

export const Video: React.FC<PropsCadre> = (p) => (
  <Film {...p} q={q} ciel={(f) => ciel(f, [[0, CIELS.braise], [T.portent, CIELS.chaud], [T.cheveux, CIELS.chambre], [T.robe, CIELS.chaud], [T.signe, CIELS.mer], [T.tremble, CIELS.orage], [T.nuit, CIELS.chambre], [T.jour, CIELS.or], [T.noir, CIELS.profond]])}>
    {(f, cam) => {
      const sourit = prog(f, T.sourire - 8, 18, ease.std), mains = prog(f, T.mains - 6, 26), monte = prog(f, T.portent - 6, T.cheveux - T.portent, (t) => t), zip = prog(f, T.robe + 6, 34, ease.std), signe = prog(f, T.signe + 6, 34, (t) => t), cherche = prog(f, T.nuit + 6, T.dort - T.nuit + 10, ease.std), prend = prog(f, T.dort + 14, 18, ease.std), vieux = prog(f, T.jour + 12, 38, ease.std);
      const secoue = (a: number) => a * (Math.sin(f * 1.9) + 0.6 * Math.sin(f * 2.7 + 1)), bout = prog(f, T.bouton + 8, 30, ease.std), joint = prog(f, T.noir + 4, T.sait - T.noir + 6, ease.std), chaud = prog(f, T.sait, 22);
      return (
        <>
          {/* des yeux, un sourire, dans le noir ; et plus bas, les mains */}
          <Lieu cam={cam} x={X.visage} portee={1500}>
            <Ob y={-420} z={-40}><path d={lisse([[-330, -120], [-300, 130], [-180, 320], [0, 400], [180, 320], [300, 130], [330, -120], [250, -330], [0, -400], [-250, -330]])} fill="#5A3A34" opacity={0.42} /></Ob>
            <Lueur y={-430} z={-30} r={560} o={0.4 * (1 - 0.7 * mains)} />
            <Ob x={-160} y={-470} z={0}><Oeil m={1} f={f} /></Ob><Ob x={160} y={-470} z={0}><Oeil m={-1} f={f} /></Ob><Ob x={0} y={-330} z={0}><path d="M-22 0C-10 12 10 12 22 0" stroke="#7A4E42" strokeWidth={9} strokeLinecap="round" fill="none" /></Ob>
            <Ob x={0} y={-214} z={0} o={0.25 + 0.75 * sourit}><path d={`M${-96 - 24 * sourit} ${-6 - 26 * sourit}Q0 ${20 + 74 * sourit} ${96 + 24 * sourit} ${-6 - 26 * sourit}Q0 ${4 + 34 * sourit} ${-96 - 24 * sourit} ${-6 - 26 * sourit}Z`} fill="#FFF4E8" stroke="#A8504E" strokeWidth={13} strokeLinejoin="round" /></Ob>
            <Lueur y={340} z={-30} r={620} o={0.6 * mains} />
            <Ob x={-300} y={420} z={10} rz={-14}><g opacity={0.25 + 0.75 * mains}><Main g={GESTES.ouverte} manche="#3E6A8A" l={LUM} s={1.05} /></g></Ob><Ob x={300} y={420} z={10} rz={14}><g opacity={0.25 + 0.75 * mains}><Main g={GESTES.ouverte} miroir manche="#3E6A8A" l={LUMG} s={1.05} /></g></Ob>
          </Lieu>
          {/* tes cartons, quatre étages */}
          <Lieu cam={cam} x={X.cartons} portee={1700}>
            <Ob y={-330} z={-160}><Forme d={rect(-900, -900, 1800, 1900, 0)} c="#3A2A38" l={LUM} />{Array.from({ length: 13 }, (_, i) => { const y = -1000 + ((i * 170 + monte * 1500) % 2210); return <path key={i} d={`M-900 ${y}H${-60 + ((i * 97) % 40)}V${y + 85}H900`} stroke="#1C1420" strokeWidth={10} fill="none" />; })}
              {[1, 2, 3, 4].map((n) => <g key={n} transform={`translate(330 ${-250 - (n - 1) * 500 + monte * 1500})`}><circle r={74} fill="#C9943E" /><text y={36} textAnchor="middle" fontFamily="Fraunces" fontWeight={700} fontSize={104} fill="#2A1620">{n}</text></g>)}</Ob><Lueur y={-430} z={-150} r={700} o={0.34} />
            <Ob y={-130 + 12 * Math.sin(f * 0.42)} z={0} rz={1.6 * Math.sin(f * 0.21)}><g transform="translate(0 -416)"><Carton w={330} h={210} t="BOOKS" /></g><g transform="translate(0 -120)"><Carton w={470} h={300} t="KITCHEN" /></g>
              <g transform="translate(-420 -60) rotate(-24)"><Main g={GESTES.detendue} manche="#3E6A8A" s={0.86} l={LUM} /></g><g transform="translate(420 -60) rotate(24)"><Main g={GESTES.detendue} miroir manche="#3E6A8A" s={0.86} l={LUMG} /></g></Ob>
          </Lieu>
          {/* tes cheveux, un mauvais soir */}
          <Lieu cam={cam} x={X.cheveux} sol={<Flaque r={460} o={0.3} c="#BFD6FF" />}>
            <Piece id="c47" papier="carrelage" c="#2E4460" lum="#CFE0FF" ly={-560} k={0.85} /><Ob x={210} z={-20}><g transform="scale(0.72)"><Baignoire f={f} /></g></Ob>
            <Ob x={-30} z={0}><Perso {...TOI} cheveux="chignon" pose={souffle({ ...POSES.genou, h: 170, torse: 48, cou: 18, tete: 26, bd: [70, 30], bg: [60, 40], jd: [70, 130], jg: [60, 130] }, f, 1)} l={LUNE} /></Ob>
            <Ob x={-200} z={-10}><Perso {...EUX} pose={souffle({ ...POSES.genou, torse: 16, cou: 8, tete: 14, bd: [78, 4], bg: [58, 26] }, f, 2)} l={LUM} /></Ob><Lueur x={60} y={-430} z={6} r={170} o={0.55} />
          </Lieu>
          {/* la fermeture de ta robe */}
          <Lieu cam={cam} x={X.robe} portee={1500}>
            <Lueur x={0} y={-430} z={-40} r={720} o={0.44} />
            <Ob y={-330} z={0}><Forme d="M-96 -520C-110 -440 -130 -400 -220 -372C-330 -340 -390 -270 -400 -140L-420 900H420L400 -140C390 -270 330 -340 220 -372C130 -400 110 -440 96 -520Z" c="#8A5E52" l={LUM} />
              <Forme d={`M-330 -300C-240 -270 ${mix(-150, -40, zip)} -200 ${mix(-120, -4, zip)} -20L0 420L${mix(120, 4, zip)} -20C${mix(150, 40, zip)} -200 240 -270 330 -300C384 -240 398 -160 400 -90L330 420L420 980H-420L-330 420L-400 -90C-398 -160 -384 -240 -330 -300Z`} c="#7A2F46" l={LUM} /><path d="M0 420V960" stroke="#3A1424" strokeWidth={8} />
              <path d={`M0 ${mix(420, -190, zip)}V430`} stroke="#FFD9A0" strokeWidth={13} strokeDasharray="7 9" /><Forme d={rect(-13, mix(400, -210, zip), 26, 58, 11)} c="#FFD27A" l={LUM} /></Ob>
            <Ob x={250} y={mix(150, -460, zip)} z={30} rz={-12}><Main g={GESTES.pince} miroir manche="#3E6A8A" s={0.94} l={LUMG} /></Ob>
          </Lieu>
          {/* les papiers de l'hôpital, sans trembler */}
          <Lieu cam={cam} x={X.papiers}>
            <Ob y={-330} z={-30}><rect x={-900} y={-900} width={1800} height={1900} fill="#26385A" /></Ob><Lueur y={-400} z={-20} r={680} o={0.5} c="#DCE8FF" />
            <Ob x={-30} y={-330} z={0} rz={-4}><Forme d={rect(-330, -430, 660, 860, 12)} c="#E8EAF4" l={LUNE} /><path d="M-24 -366H24M0 -390V-342" stroke="#C2455E" strokeWidth={22} />{[-270, -214, -158, -60, -4, 52].map((y, i) => <rect key={y} x={-270} y={y} width={i % 3 === 2 ? 300 : 540} height={20} rx={8} fill="#9AA6CC" />)}{[-270, 52].map((y) => <rect key={`c${y}`} x={228} y={y - 6} width={34} height={34} rx={6} fill="none" stroke="#6E7AA8" strokeWidth={5} />)}<path d="M-270 236H200" stroke="#6E7AA8" strokeWidth={6} /><path d="M-240 220C-220 130 -190 120 -186 190C-184 240 -160 160 -140 186C-120 214 -110 150 -84 184C-60 214 -40 110 -14 180C10 230 40 150 70 190C96 214 120 180 160 172" stroke="#1E2A6A" strokeWidth={10} fill="none" strokeLinecap="round" pathLength={1} strokeDasharray={`${signe} 2`} /></Ob>
            <Ob x={mix(-32, 368, signe)} y={-196 + 16 * Math.sin(f * 0.7) * (signe < 1 ? 1 : 0)} z={30} rz={-26}><g transform="translate(-236 -60) rotate(26)"><path d="M0 0L150 -210" stroke="#1B2348" strokeWidth={24} strokeLinecap="round" /><path d="M-10 14L6 -8" stroke="#FFD27A" strokeWidth={13} strokeLinecap="round" /></g><Main g={GESTES.ecrit} miroir manche="#3E6A8A" s={0.94} l={LUM} /></Ob>
          </Lieu>
          {/* et plus tard, dans la voiture */}
          <Lieu cam={cam} x={X.volant}>
            <Ob y={-560} z={-60}><rect x={-900} y={-700} width={1800} height={900} fill="#1E2A44" />{[[-300, -160, '#E4637C'], [220, -220, '#FFC36B'], [360, -90, '#8FB8FF'], [-120, -60, '#FFC36B']].map(([x, y, c], i) => <circle key={i} cx={x as number} cy={y as number} r={54} fill={c as string} opacity={0.24} />)}</Ob><Ob y={-640} z={-50}><Gouttes f={f} w={1100} h={620} n={44} /></Ob>
            <Ob y={-330} z={-30}><Forme d="M-900 -30C-500 -90 500 -90 900 -30V900H-900Z" c="#12182E" l={LUNE} /></Ob>
            <Ob x={secoue(1.6)} y={-210 + secoue(1.2)} z={0}><circle r={290} fill="none" stroke="#7F8FC0" strokeWidth={50} /><circle r={290} fill="none" stroke="#232C50" strokeWidth={42} /><path d="M-270 30H-90M270 30H90M0 90V270" stroke="#232C50" strokeWidth={46} /><circle r={98} fill="#2C3660" stroke="#7F8FC0" strokeWidth={4} /></Ob>
            <Ob x={-480 + secoue(5)} y={-160 + secoue(4)} z={20} rz={-34 + secoue(0.8)}><Main g={GESTES.tient} manche="#3E6A8A" s={0.9} l={LUNE} /></Ob><Ob x={480 + secoue(5)} y={-160 - secoue(4)} z={20} rz={34 - secoue(0.8)}><Main g={GESTES.tient} miroir manche="#3E6A8A" s={0.9} l={LUNE} /></Ob>
          </Lieu>
          {/* la nuit, elles te cherchent */}
          <Lieu cam={cam} x={X.nuit}>
            <Ob y={-330} z={-30}><rect x={-1100} y={-1300} width={2200} height={2600} fill="#2A3462" />{Array.from({ length: 9 }, (_, i) => <path key={i} d={`M-1100 ${-900 + i * 230}C-500 ${-960 + i * 230 + 50 * hasard(i)} 200 ${-820 + i * 230} 1100 ${-900 + i * 230 + 60 * hasard(i + 4)}`} stroke={i % 2 ? '#1C2448' : '#3E4C86'} strokeWidth={26} fill="none" opacity={0.55} />)}</Ob><Lueur x={100} y={-330} z={-20} r={520} o={0.3 + 0.3 * prend} c={prend > 0.5 ? '#FFC98A' : '#9FB8FF'} />
            <Ob x={330} y={-250} z={0} rz={-10}><Main g={GESTES.detendue} miroir manche="#C2606E" c="#A8766A" s={0.9} l={LUNE} vernis="#C2455E" /></Ob>
            <Ob x={mix(-620, -190, cherche)} y={-360 + 34 * Math.sin(cherche * 9) * (1 - cherche) + 40 * prend} z={20} rz={mix(-6, 12, cherche)}><Main g={geste(geste(GESTES.ouverte, GESTES.detendue, 0.5 + 0.5 * Math.sin(f * 0.3) * (1 - cherche)), GESTES.tient, prend * 0.7)} manche="#3E6A8A" s={1} l={LUM} anneau /></Ob>
          </Lieu>
          {/* un jour, des taches */}
          <Lieu cam={cam} x={X.taches}>
            <Ob y={-330} z={-30}><Forme d={rect(-900, -900, 1800, 1900, 0)} c="#5A3E34" l={LUM} />{Array.from({ length: 9 }, (_, i) => <path key={i} d={`M-900 ${-760 + i * 210}H900`} stroke="#33201E" strokeWidth={6} opacity={0.6} />)}</Ob><Lueur y={-360} z={-20} r={640} o={0.55} />
            <Ob x={-330} y={-330} z={10} rz={-6}><Main g={geste(GESTES.ouverte, GESTES.detendue, vieux * 0.7)} manche="#5E7A6A" age={vieux} s={1.3} l={LUM} anneau /></Ob>
          </Lieu>
          {/* lentes avec les boutons */}
          <Lieu cam={cam} x={X.bouton}>
            <Ob y={-330} z={-20}><Forme d={rect(-900, -900, 1800, 1900, 0)} c="#5E7A6A" l={LUM} />{Array.from({ length: 26 }, (_, i) => <path key={i} d={`M${-900 + i * 72} -900V1000`} stroke="#3E5A4C" strokeWidth={9} opacity={0.5} />)}<Forme d={rect(-90, -900, 180, 1900, 0)} c="#6E8C7A" l={LUM} />{[-560, 330].map((y) => <g key={y} transform={`translate(0 ${y})`}><circle r={54} fill="#C98A4A" /><circle r={40} fill="none" stroke="#8A5A2E" strokeWidth={5} />{[[-13, -13], [13, -13], [-13, 13], [13, 13]].map(([a, b]) => <circle key={`${a}${b}`} cx={a} cy={b} r={6.5} fill="#4A2A1A" />)}</g>)}<path d="M-34 -120H34" stroke="#2A3E34" strokeWidth={16} strokeLinecap="round" /></Ob>
            <Ob x={mix(-96, 0, bout) + secoue(1.6)} y={mix(-390, -450, bout) + secoue(1.4)} z={10} rz={mix(-30, 0, bout)}><circle r={54} fill="#D99A52" /><circle r={40} fill="none" stroke="#8A5A2E" strokeWidth={5} />{[[-13, -13], [13, -13], [-13, 13], [13, 13]].map(([a, b]) => <circle key={`${a}${b}`} cx={a} cy={b} r={6.5} fill="#4A2A1A" />)}</Ob>
            <Ob x={mix(-430, -330, bout) + secoue(1.6)} y={-330 + secoue(1.4)} z={20} rz={-14}><Main g={GESTES.pince} manche="#8A6A5E" age={1} s={0.98} l={LUM} anneau /></Ob><Ob x={mix(470, 380, bout) - secoue(1.4)} y={-280 + secoue(1.2)} z={24} rz={16}><Main g={GESTES.pince} miroir manche="#8A6A5E" age={1} s={0.98} l={LUMG} /></Ob>
          </Lieu>
          {/* un verre d'eau qui tremble */}
          <Lieu cam={cam} x={X.verre}>
            <Ob y={-330} z={-60}><Forme d={rect(-900, -900, 1800, 1150, 0)} c="#4E3A34" l={LUM} /><Forme d={rect(-900, 210, 1800, 900, 0)} c="#7A5442" l={LUM} /></Ob><Lueur y={-430} z={-50} r={620} o={0.5} />
            <Ob x={20 + secoue(3)} y={-330 + secoue(1.6)} z={0} rz={secoue(0.5)}><Main g={GESTES.tient} partie="fond" manche="#5E7A6A" age={1} s={0} /><path d="M-120 -230L-96 220Q-94 236 -78 236H78Q94 236 96 220L120 -230Z" fill="#BFE0FF" opacity={0.24} /><path d={`M${-110} ${-70 + secoue(4)}Q-40 ${-84 - secoue(5)} 0 ${-70} T110 ${-70 - secoue(4)}L94 216Q92 226 78 226H-78Q-92 226 -94 216Z`} fill="#8FC4F0" opacity={0.6} /><path d="M-120 -230L-96 220Q-94 236 -78 236H78Q94 236 96 220L120 -230" stroke="#E6F2FF" strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" /><path d="M-84 -170L-70 120" stroke="#FFFFFF" strokeWidth={9} opacity={0.5} strokeLinecap="round" /></Ob>
            <Ob x={-300 + secoue(3)} y={-300 + secoue(1.6)} z={14} rz={secoue(0.5)}><Main g={GESTES.detendue} manche="#5E7A6A" age={1} s={1} l={LUM} anneau /></Ob>
          </Lieu>
          {/* dans le noir, elles savent où tu es */}
          <Lieu cam={cam} x={X.noir}>
            <Lueur y={-330} z={-30} r={620} o={0.16 + 0.6 * chaud} /><Lueur y={-330} z={-20} r={240} o={0.5 * chaud} c="#FFE3BF" />
            <Ob x={mix(560, 300, joint)} y={-300} z={0} rz={8}><Main g={GESTES.detendue} miroir manche="#8A6A9E" c="#A8766A" age={1} s={1.02} l={LUMG} anneau /></Ob>
            <Ob x={mix(-600, -262, joint)} y={mix(-430, -350, joint)} z={20} rz={mix(-4, 8, joint)}><Main g={geste(GESTES.ouverte, GESTES.tient, 0.75 * prog(f, T.sait - 8, 18, ease.std))} manche="#5E7A6A" age={1} s={1.06} l={LUM} anneau /></Ob>
          </Lieu>
          <Poussieres cam={cam} f={f} x={cam.x} o={0.4} />
        </>
      );
    }}
  </Film>
);
