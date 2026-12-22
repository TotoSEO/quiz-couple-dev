import React from 'react';
import * as q from './cues';
import { T, X } from './cues';
import { ease, Film, hasard, Lieu, mix, Ob, prog, type PropsCadre } from '../../nuit/film';
import { ciel, CIELS, type Ciel } from '../../nuit/tournage';
import { Etoiles, Faisceau, Flaque, Lueur, Neige, Poussieres, vacille } from '../../nuit/ambiance';
import { Bougie, Fenetre, Miroir, Sapin, Table } from '../../nuit/interieur';
import { Immeubles, Lampadaire, Maison } from '../../nuit/exterieur';
import { Piece } from '../../nuit/pieces';
import { melangePose, Perso, POSES, souffle } from '../../nuit/perso';
import { Forme, LUM, LUMG, rect, rond } from '../../nuit/trait';

const SEPIA: Ciel = ['#17101A', '#5A3A2E', '#1C1218'];
const Montre: React.FC<{ s?: number; f: number; chaine?: boolean }> = ({ s = 1, f, chaine }) => <g transform={`scale(${s})`}><Forme d={rect(-12, -92, 24, 26, 8)} c="#C08A3A" l={LUM} /><circle cy={-104} r={16} fill="none" stroke="#C08A3A" strokeWidth={8} /><Forme d={rond(0, 0, 72)} c="#C08A3A" l={LUM} /><circle r={56} fill="#F4E6CE" />{Array.from({ length: 12 }, (_, i) => <rect key={i} x={-3} y={-50} width={6} height={i % 3 ? 7 : 13} fill="#4A3020" transform={`rotate(${i * 30})`} />)}<path d="M0 0V-36M0 0L22 12" stroke="#4A3020" strokeWidth={6} strokeLinecap="round" /><path d="M0 0L0 -44" stroke="#B23F56" strokeWidth={2.6} transform={`rotate(${f * 12})`} />{chaine && Array.from({ length: 12 }, (_, i) => <ellipse key={i} cx={Math.sin(i * 0.5) * 20 + i * 5} cy={-124 - i * 17} rx={7} ry={11} fill="none" stroke="#E8C070" strokeWidth={5} transform={`rotate(${i * 20} ${Math.sin(i * 0.5) * 20 + i * 5} ${-124 - i * 17})`} />)}</g>;
const Peigne: React.FC<{ s?: number }> = ({ s = 1 }) => <g transform={`scale(${s})`}><Forme d="M-70 -20C-60 -62 60 -62 70 -20V0H-70Z" c="#A8683A" l={LUM} />{Array.from({ length: 11 }, (_, i) => <rect key={i} x={-66 + i * 12.4} y={-4} width={7} height={52} rx={3} fill="#A8683A" />)}{[-36, 0, 36].map((x) => <circle key={x} cx={x} cy={-28} r={7} fill="#FFE3BF" />)}</g>;
const Boite: React.FC<{ ouv?: number; c?: string }> = ({ ouv = 0, c = '#7A2F3E' }) => <g><Forme d={rect(-62, -56, 124, 56, 5)} c={c} l={LUM} /><rect x={-9} y={-56} width={18} height={56} fill="#E8C070" /><g transform={`translate(${-66 - 20 * ouv} ${-60 - 6 * ouv}) rotate(${-46 * ouv})`}><Forme d={rect(0, -22, 132, 24, 5)} c={c} l={LUM} /><path d="M66 -22C40 -56 20 -40 66 -22C92 -56 112 -40 66 -22Z" fill="none" stroke="#E8C070" strokeWidth={7} /></g></g>;
/** Elle de dos, les cheveux jusqu'aux genoux. */
const CheveuxLongs: React.FC<{ f: number }> = ({ f }) => { const o = Math.sin(f * 0.05) * 7; return <g><Forme d={`M-44 -664C-64 -600 -68 -480 ${-66 + o} -300C${-64 + o} -230 ${-54 + o} -176 ${-42 + o} -132L${-28 + o} -160L${-14 + o} -116L${2 + o} -154L${17 + o} -118L${30 + o} -158L${43 + o} -134C${56 + o} -176 ${64 + o} -230 ${66 + o} -300C68 -480 64 -600 44 -664C30 -708 -30 -708 -44 -664Z`} c="#5A3226" l={LUM} />{[-38, -20, 0, 20, 38].map((x) => <path key={x} d={`M${x * 0.7} -670C${x * 1.3} -520 ${x * 1.2 + o} -330 ${x + o} -170`} stroke="#8A5236" strokeWidth={5} fill="none" opacity={0.6} strokeLinecap="round" />)}</g>; };

export const Video: React.FC<PropsCadre> = (p) => (
  <Film {...p} q={q} ciel={(f) => ciel(f, [[0, CIELS.neige], [T.elle, SEPIA]])} derriere={(f, cam) => <Etoiles cam={cam} f={f} o={f < T.elle ? 0.9 : 0} />}>
    {(f, cam) => {
      const v = vacille(f), clip = Math.abs(Math.sin((f - T.coupe) * 0.24)), chute = prog(f, T.coupe + 14, 30, ease.in), donne = prog(f, T.vend + 34, 30, ease.std), ouvre = prog(f, T.triste - 6, 26, ease.out), pres = prog(f, T.personne - 10, 50, ease.std);
      return (
        <>
          <Lieu cam={cam} x={X.rue} sol={<Flaque x={-200} z={60} r={520} o={0.36} />}>
            <Ob z={-900}><Immeubles w={3600} haut={760} g={14} allumees={0.12} c="#26305E" /></Ob>
            <Ob x={190} z={-240} s={1.36}><Maison k={v} neige fum={1} f={f} /></Ob>
            <Ob x={-330} z={-60}><Lampadaire h={780} /></Ob><Lueur x={-280} y={-740} z={-50} r={420} o={0.44} />
            <Ob y={20} z={10}><Forme d="M-1500 40C-900 -20 -500 16 0 4C500 -6 900 20 1500 -14V500H-1500Z" c="#7F95CC" l={{ c: '#E4ECFF', f: '#5D78B8' }} fin={0.6} /></Ob>
            <Ob x={-150} y={14} z={50} s={0.62}><Perso sexe="f" manteau cheveux="long" haut="#8A3A4E" poil="#5A3226" x={-44} vue="dos" temps={f} pose={{ ...POSES.dosDroit, tete: 10 }} l={LUM} /><Perso sexe="h" manteau haut="#3A5686" x={48} vue="dos" pose={{ ...POSES.dosDroit, tete: -8 }} l={LUM} /></Ob>
          </Lieu>
          <Lieu cam={cam} x={X.elle} sol={<Flaque r={460} o={0.44} />}>
            <Piece id="e15" papier="feuilles" c="#3A2430" ly={-600} k={0.8} lum="#FFB870" />
            <Ob y={-120} z={-330} s={1.25}><Miroir id="m15"><g transform="translate(0 40)"><Perso sexe="f" vue="face" cheveux="long" haut="#8A3A4E" poil="#5A3226" temps={f} pose={POSES.dosDroit} l={LUM} /></g></Miroir></Ob>
            <Lueur y={-560} z={-120} r={600} o={0.44 * v} />
            <Ob z={20}><Perso sexe="f" vue="dos" robe haut="#8A3A4E" poil="#5A3226" pose={souffle({ ...POSES.dosDroit, bd: [22, -40], bg: [22, -40] }, f, 1)} l={LUM} /><CheveuxLongs f={f} /></Ob>
          </Lieu>
          <Lieu cam={cam} x={X.lui} sol={<Flaque r={420} o={0.42} />}>
            <Lueur x={60} y={-470} z={-80} r={620} o={0.44} c="#FFC36B" />
            <Ob x={-70}><Perso sexe="h" haut="#3A5686" pose={souffle({ ...POSES.debout, torse: 6, cou: 8, tete: 16, bd: [40, 62], bg: [20, 60] }, f, 1)} l={LUM} /></Ob>
            <Ob x={138} y={-440} z={60} rz={6 * Math.sin(f * 0.08)}><Montre f={f} s={0.92} /></Ob>
            <Ob x={138} y={-440} z={64} rz={f * 1.2} o={0.5 + 0.4 * Math.sin(f * 0.2)}><path d="M0 -130L6 -96L0 -84L-6 -96Z M0 130L6 96L0 84L-6 96Z M-130 0L-96 6L-84 0L-96 -6Z M130 0L96 6L84 0L96 -6Z" fill="#FFF1D0" /></Ob>
          </Lieu>
          <Lieu cam={cam} x={X.ciseaux} sol={<Flaque r={460} o={0.44} />}>
            <Piece id="c15" papier="carrelage" c="#2E2A40" ly={-680} k={0.6} />
            <Faisceau y={-1300} z={-40} h={1320} a={120} b={620} o={0.24} />
            <Ob z={0}><Perso sexe="f" vue="dos" robe cheveux={chute > 0.05 ? 'carre' : 'long'} haut="#8A3A4E" poil="#5A3226" pose={souffle({ ...POSES.dosDroit, tete: 3 }, f, 1)} l={LUM} />{chute < 0.05 && <CheveuxLongs f={f} />}</Ob>
            {chute > 0 && <Ob y={620 * chute * chute} z={12} rz={-14 * chute} o={1 - prog(f, T.coupe + 40, 12)}><g transform="translate(0 60)"><Forme d="M-54 -560C-60 -440 -50 -330 -40 -250C-10 -236 20 -240 44 -256C54 -340 60 -450 54 -560C20 -540 -20 -540 -54 -560Z" c="#5A3226" l={LUM} /></g></Ob>}
            {Array.from({ length: 16 }, (_, i) => { const u = prog(f, T.coupe + 16 + i * 2, 40, ease.in); return u <= 0 || u >= 1 ? null : <Ob key={i} x={(hasard(i) - 0.5) * 220} y={-540 + 540 * u} z={30} rz={u * 300 * (hasard(i + 3) - 0.5)}><path d="M0 -26C10 -8 -8 8 2 26" stroke="#6A3E30" strokeWidth={6} fill="none" strokeLinecap="round" /></Ob>; })}
            <Ob x={140 - 60 * chute} y={-560} z={40} s={1.15} o={1 - prog(f, T.chaine - 12, 10)}>{[-1, 1].map((k) => <g key={k} transform={`rotate(${k * mix(4, 24, clip)})`}><path d="M0 0L-150 -12L-158 0L-150 8Z" fill="#C9D2F2" /><path d="M0 0L70 26" stroke="#C9D2F2" strokeWidth={14} /><circle cx={100} cy={k * 40} r={30} fill="none" stroke="#B23F56" strokeWidth={14} /></g>)}<circle r={9} fill="#4A5270" /></Ob>
            {f > T.chaine - 6 && <Ob x={0} y={-430} z={90} s={1.2}>{Array.from({ length: 17 }, (_, i) => { const u = prog(f, T.chaine - 6 + i, 10, ease.back), a = (i - 8) * 0.2; return <ellipse key={i} cx={Math.sin(a) * 210} cy={-Math.cos(a) * 60 + 70} rx={15} ry={9} fill="none" stroke="#E8C070" strokeWidth={7} opacity={u} transform={`rotate(${(i - 8) * 9 + (i % 2) * 60} ${Math.sin(a) * 210} ${-Math.cos(a) * 60 + 70})`} />; })}</Ob>}
          </Lieu>
          <Lieu cam={cam} x={X.comptoir} sol={<Flaque r={560} o={0.4} />}>
            <Piece id="o15" papier="lambris" c="#3A2A24" ly={-640} k={0.8} lum="#FFB05A" />
            <Lueur y={-700} z={-60} r={640} o={0.44 * v} />
            {[0, 1, 2].map((r) => <Ob key={r} y={-620 - r * 170} z={-430}><Forme d={rect(-480, 0, 960, 18, 4)} c="#5A3A2A" l={LUM} />{Array.from({ length: 9 }, (_, i) => <g key={i} transform={`translate(${-420 + i * 105} 0)`}>{(i + r) % 3 === 0 ? <g transform="translate(0 -40)"><Montre f={f + i * 9} s={0.42} /></g> : <Forme d={rect(-24 + 4 * (i % 2), -46 - 26 * hasard(i + r * 5), 48, 46 + 26 * hasard(i + r * 5), 8)} c={['#6B4452', '#3E5A7E', '#7A563C'][i % 3]} l={LUM} />}</g>)}</Ob>)}
            <Ob x={-250}><Perso sexe="h" manteau haut="#3A5686" pose={souffle(melangePose({ ...POSES.debout, torse: 6, tete: 10, bd: [40, 44] }, { ...POSES.tendMain, bd: [62, 14] }, donne), f, 1)} l={LUM} /></Ob>
            <Ob x={300} z={-60}><Perso sexe="h" age haut="#5A4A3A" miroir pose={souffle({ ...POSES.debout, torse: 8, tete: 10, bd: [54, 22] }, f, 2)} l={LUMG} /></Ob>
            <Ob x={120} z={50}><Forme d={rect(-240, -330, 640, 330, 8)} c="#5A3A2A" l={LUM} /><Forme d={rect(-256, -348, 672, 24, 6)} c="#7A5236" l={LUM} />{[-140, 80, 300].map((x) => <rect key={x} x={x - 90} y={-290} width={180} height={250} rx={6} fill="none" stroke="#FFD0A0" strokeOpacity={0.2} strokeWidth={4} />)}</Ob>
            <Ob x={mix(-90, 150, donne)} y={-376 - 50 * Math.sin(Math.PI * donne)} z={80} s={0.5}><Montre f={f} /></Ob>
            {f > T.peignes - 6 && <Ob x={-30} y={-372} z={84} s={0.62 * prog(f, T.peignes - 6, 14, ease.back)}><Peigne /></Ob>}
          </Lieu>
          <Lieu cam={cam} x={X.chambre} sol={<Flaque r={640} o={0.44} />}>
            <Piece id="h15" papier="rayures" c="#3E2834" ly={-600} k={0.9} lum="#FFB870" />
            <Ob x={-330} y={-560} z={-440} s={0.9}><Fenetre id="f15" w={360} h={460} ciel={['#16224A', '#5A74B8']} /></Ob>
            <Ob x={380} z={-260} s={0.72}><Sapin f={f} k={0.8} /></Ob>
            <Lueur y={-520} z={-60} r={720} o={0.4 * v + 0.2 * pres} />
            <Ob x={mix(-210, -78, pres)}><Perso sexe="f" robe cheveux="carre" haut="#8A3A4E" poil="#5A3226" temps={f} pose={souffle(melangePose({ ...POSES.debout, torse: 6, tete: 14, bd: [44, 46] }, { ...POSES.etreint, tete: 14 }, pres), f, 1)} l={LUM} /></Ob>
            <Ob x={mix(210, 74, pres)} z={-14}><Perso sexe="h" miroir haut="#3A5686" pose={souffle(melangePose({ ...POSES.debout, torse: 6, tete: 14, bd: [44, 46] }, { ...POSES.etreint, tete: 18, cou: 10 }, pres), f, 2)} l={LUMG} /></Ob>
            <Ob z={90} o={1}><Table w={330} h={210} /></Ob><Ob y={-224} z={96} s={0.6}><Bougie f={f} h={110} /></Ob>
            <Ob x={-96} y={-224} z={110}><Boite ouv={ouvre} />{ouvre > 0.4 && <g transform={`translate(0 ${-54 - 60 * ouvre})`} opacity={ouvre}><Peigne s={0.62} /></g>}</Ob>
            <Ob x={96} y={-224} z={110}><Boite ouv={ouvre} c="#2F4A6E" />{ouvre > 0.4 && <g transform={`translate(0 ${-20 - 40 * ouvre})`} opacity={ouvre}>{Array.from({ length: 12 }, (_, i) => <ellipse key={i} cx={-44 + i * 8} cy={-30 - 34 * Math.sin((i / 11) * Math.PI)} rx={9} ry={6} fill="none" stroke="#E8C070" strokeWidth={4} transform={`rotate(${i * 34} ${-44 + i * 8} ${-30 - 34 * Math.sin((i / 11) * Math.PI)})`} />)}</g>}</Ob>
          </Lieu>
          {f < T.elle + 6 ? <Neige cam={cam} f={f} x={cam.x} n={110} v={0.8} /> : <Poussieres cam={cam} f={f} x={cam.x} n={44} />}
        </>
      );
    }}
  </Film>
);
