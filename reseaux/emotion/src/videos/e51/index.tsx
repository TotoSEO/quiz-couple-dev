import React from 'react';
import * as q from './cues';
import { T, X } from './cues';
import { bosse, ease, Film, hasard, Lieu, mix, Ob, prog, type PropsCadre } from '../../nuit/film';
import { ciel, CIELS } from '../../nuit/tournage';
import { Etoiles, Flaque, Lueur, Poussieres } from '../../nuit/ambiance';
import { Fenetre, Plante, Table } from '../../nuit/interieur';
import { Boite, Piece } from '../../nuit/pieces';
import { Fleurs, Planete } from '../../nuit/objets';
import { Fil } from '../../nuit/symboles';
import { Chevet, Cuisiniere, LitFace } from '../../nuit/objets3';
import { Champ8 } from '../../nuit/objets8';
import { Perso, POSES, souffle, type PropsPerso } from '../../nuit/perso';
import { Forme, LUM, LUMG, LUNE, rect } from '../../nuit/trait';

const TOI = { sexe: 'f', cheveux: 'carre', haut: '#D9964A' } satisfies PropsPerso;
const EUX = { sexe: 'h', haut: '#3E7A8A' } satisfies PropsPerso;
const MURS = ['#5A3440', '#2E4A5E', '#5E5030', '#3A4A34', '#4E3A66', '#6A4030', '#2C4650', '#5A3A52', '#4A4A2E'];
const AUTRES: PropsPerso[] = [{ sexe: 'h', haut: '#5E8A6A' }, { sexe: 'f', cheveux: 'long', haut: '#A8485E' }, { sexe: 'h', haut: '#C89A4A' }, { sexe: 'f', cheveux: 'chignon', haut: '#7A5A8E' }, { sexe: 'h', haut: '#4A6A9A' }, { sexe: 'f', cheveux: 'queue', haut: '#C2606E' }, { sexe: 'h', haut: '#8A5A3E' }, { sexe: 'f', cheveux: 'carre', haut: '#3E7A8A' }, { sexe: 'h', haut: '#6A6A9E' }];

export const Video: React.FC<PropsCadre> = (p) => (
  <Film {...p} q={q} ciel={(f) => ciel(f, [[0, CIELS.profond], [T.un, CIELS.nuit], [T.cuisines, CIELS.crepuscule], [T.donc, CIELS.profond], [T.autre, CIELS.chaud], [T.matin, CIELS.aube], [T.choisi, CIELS.nuit]])} derriere={(f, cam) => <Etoiles cam={cam} f={f} o={1 - prog(f, T.un - 8, 10) + 0.8 * (prog(f, T.donc - 8, 10) - prog(f, T.autre - 8, 10))} />}>
    {(f, cam) => {
      const non = prog(f, T.non, 10), cent = prog(f, T.cent - 4, 46, (t) => t), casse = prog(f, T.destin - 4, 22, ease.std), tire = prog(f, T.drap + 12, 20, ease.std), choisi = prog(f, T.choisi + 4, 16, ease.std), encore = bosse(f, T.encore + 4, 10), lie = prog(f, T.mieux - 2, 22, ease.std);
      return (
        <>
          {/* huit milliards de lumières */}
          <Lieu cam={cam} x={X.terre} portee={1700}>
            <Lueur y={-330} z={-60} r={760} o={0.4} c="#7F9BE0" /><Ob y={-300} z={0}><Planete r={330} a={f * 0.25} />{Array.from({ length: 170 }, (_, i) => { const lat = Math.asin(2 * hasard(i) - 1), lon = 6.283 * hasard(i + 300) + f * 0.006, z = Math.cos(lat) * Math.cos(lon); if (z < 0.08) return null; return <circle key={i} cx={316 * Math.cos(lat) * Math.sin(lon)} cy={-316 * Math.sin(lat)} r={2.4 + 4 * hasard(i + 7) * z} fill="#FFD08A" opacity={(0.45 + 0.55 * Math.abs(Math.sin(f * 0.05 + i))) * z} />; })}</Ob>
          </Lieu>
          {/* une seule ? non. des centaines */}
          <Lieu cam={cam} x={X.champ} portee={1900}>
            <Lueur y={-330} z={-60} r={760} o={0.24 + 0.3 * cent} /><Ob y={-270} z={0}><Champ8 cols={15} rangs={11} pas={88} f={f} allume={(i, c, r) => { const seul = c === 7 && r === 5 ? 1 : 0, d = Math.hypot(c - 7, r - 5) / 9; return Math.max(seul * (0.86 + 0.14 * Math.sin(f * 0.2)), hasard(i + 3) > 0.42 ? prog(cent, d * 0.8, 0.2, (t) => t) : 0); }} /></Ob>
            <Ob x={46} y={-284} z={10} o={(1 - non) * prog(f, T.un + 16, 10)}><circle r={62} fill="none" stroke="#FFC36B" strokeWidth={7} strokeDasharray="16 12" transform={`rotate(${f})`} /></Ob>
          </Lieu>
          {/* des centaines de cuisines, des centaines de vies */}
          <Lieu cam={cam} x={X.cuisines} portee={2300}>
            <Ob y={0} z={-60}><Forme d={rect(-1300, -2000, 2600, 2700, 0)} c="#1C2446" l={LUNE} /></Ob>
            {Array.from({ length: 15 }, (_, i) => { const c = (i % 3) - 1, r = Math.floor(i / 3) - 2; const A = AUTRES[(i * 2) % 9], B = AUTRES[(i * 5 + 3) % 9]; return <Ob key={i} x={c * 500} y={-230 + r * 470} z={0}><Boite id={`k51${i}`} w={450} h={420} c={MURS[(i * 4) % 9]} lum="#FFC98A" ly={-300} papier={(['uni', 'carrelage', 'pois', 'rayures', 'losanges'] as const)[i % 5]}><g transform="translate(118 0) scale(0.62)">{i % 2 ? <Table w={210} h={250} /> : <Cuisiniere f={f + i * 9} />}</g>{i % 3 === 1 && <g transform="translate(-178 0) scale(0.55)"><Plante f={f} /></g>}<g transform="translate(-96 0) scale(0.56)"><Perso {...A} temps={f} pose={souffle(i % 2 ? { ...POSES.debout, bd: [50, 30] } : POSES.tendMain, f, i)} l={LUM} /></g><g transform="translate(26 0) scale(0.56)"><Perso {...B} miroir temps={f} pose={souffle(i % 4 === 1 ? POSES.etreint : { ...POSES.debout, bd: [34, 60] }, f, i + 4)} l={LUMG} /></g></Boite></Ob>; })}
          </Lieu>
          {/* le fil rouge se casse : ce n'est pas le destin ; ils se prennent la main quand même */}
          <Lieu cam={cam} x={X.fil} sol={<Flaque r={580} o={0.3 + 0.24 * lie} />}>
            <Lueur y={-430} z={-80} r={620} o={0.2 + 0.4 * lie} />
            <Ob x={mix(-250, -118, lie)} z={0}><Perso {...TOI} temps={f} pose={souffle({ ...POSES.debout, bd: [mix(44, 52, lie), mix(24, 20, lie)], tete: 4 }, f, 1)} l={LUM} /></Ob><Ob x={mix(250, 118, lie)} z={0}><Perso {...EUX} miroir pose={souffle({ ...POSES.debout, bd: [mix(44, 52, lie), mix(24, 20, lie)], tete: 4 }, f, 2)} l={LUMG} /></Ob>
            <Ob z={30} o={1 - prog(f, T.mieux - 4, 16)}><Fil a={[-52, -400]} b={[52, -400]} mou={2.2} f={f} casse={casse} c="#E4485E" e={7} /></Ob>
          </Lieu>
          {/* ils auraient pu en aimer d'autres */}
          <Lieu cam={cam} x={X.portes} portee={1900} sol={<Flaque x={0} r={700} o={0.3} />}>
            <Piece id="e51" papier="panneaux" c="#3E2E42" ly={-600} k={0.85} />
            {([[-180, T.facile, AUTRES[5], 'fleurs'], [260, T.pres, AUTRES[3], 'pres']] as const).map(([x, t, st, k]) => { const o = prog(f, t - 8, 16, ease.std); return <Ob key={k} x={x} z={-200}><rect x={-140} y={-700} width={280} height={700} fill="#FFD9A0" opacity={0.2 + 0.8 * o} /><Forme d={rect(-172, -740, 344, 40, 6) + rect(-172, -740, 32, 740, 4) + rect(140, -740, 32, 740, 4)} c="#6A4450" /><g opacity={o} transform="scale(0.92)"><Perso {...st} miroir temps={f} pose={souffle({ ...POSES.debout, bd: k === 'fleurs' ? [52, 60] : [130 + 10 * Math.sin(f * 0.4), 20] }, f, 4)} l={LUMG} />{k === 'fleurs' && <g transform="translate(-124 -390) scale(0.7)"><Fleurs c="#E4637C" /></g>}</g><g transform={`translate(-140 0) scale(${1 - 0.84 * o} 1)`}><Forme d={rect(0, -700, 280, 700, 4)} c="#8A4A56" /><circle cx={240} cy={-340} r={14} fill="#FFD27A" /></g></Ob>; })}
            <Ob x={-430 + 130 * prog(f, T.autre, 60, (t) => t) + 260 * prog(f, T.pres - 10, 30, ease.std)} z={40}><Perso {...EUX} pose={souffle({ ...POSES.debout, tete: -6 }, f, 2)} l={LUM} /></Ob>
          </Lieu>
          {/* quelqu'un qui ne vole pas la couverture */}
          <Lieu cam={cam} x={X.lit}>
            <Piece id="f51" papier="uni" c="#2A3258" lum="#FFC98A" ly={-560} lx={330} k={0.85} /><Ob x={440} z={-150}><Chevet k={1} /></Ob>
            <Ob x={0} y={-20} z={-20} s={1.1}><LitFace w={780} couette="#4A4A7E" f={f} /></Ob>
            <Ob y={-250} z={30}>{([[-170, TOI], [170, EUX]] as const).map(([x, st], i) => <g key={i} transform={`translate(${x} ${i ? 14 : 0})`}><Perso {...st} vue="face" temps={f} sansJambes pose={{ ...POSES.debout, bd: i ? [30, 120] : [20, 110], bg: i ? [-30, -120] : [-20, -110] }} l={i ? LUNE : LUM} s={0.62} y={300} /></g>)}
              <Forme d={`M-420 60C-330 0 -200 -20 -90 10C${mix(20, -60, tire)} 30 ${mix(200, -30, tire)} -10 ${mix(420, 16, tire)} 40L${mix(440, 40, tire)} 360H-440Z`} c="#C2606E" l={LUM} /><path d={`M-380 130C-240 90 -120 110 ${mix(200, 0, tire)} 130M-400 220C-240 190 -120 200 ${mix(300, 10, tire)} 226`} stroke="#7A2F46" strokeWidth={10} fill="none" opacity={0.5} strokeLinecap="round" /></Ob>
            {tire > 0.5 && [0, 1, 2].map((i) => <Ob key={i} x={300 + (i - 1) * 60 + 5 * Math.sin(f * 1.4 + i)} y={-560 + i * 22} z={50} o={tire}><path d="M-12 -12L0 0L-12 12L0 24" stroke="#CFE6FF" strokeWidth={6} fill="none" strokeLinecap="round" /></Ob>)}
          </Lieu>
          {/* ce matin, ils ont ouvert les yeux */}
          <Lieu cam={cam} x={X.matin}>
            <Ob x={0} y={-480} z={-260}><Fenetre w={700} h={620} ciel={['#5A5A8E', '#FFC98A']} id="fg51" rideau={0.4}><circle cy={150} r={86} fill="#FFE6B8" /></Fenetre></Ob><Lueur y={-420} z={-250} r={820} o={0.55} />
            <Ob x={-180} y={10} z={0}><Perso {...EUX} pose={souffle({ ...POSES.assis, h: 150, torse: -4, tete: 2, bd: [56, 10], jd: [96, 4], jg: [92, 4] }, f, 1)} l={LUMG} /></Ob><Ob x={150} y={10} z={6}><Perso {...TOI} cheveux="long" miroir temps={f} pose={souffle({ ...POSES.assis, h: 150, torse: 4, tete: 4, bd: [50, 30], jd: [96, 4], jg: [92, 4] }, f, 2)} l={LUM} /></Ob>
            <Ob y={-40} z={20}><Forme d="M-620 -70C-420 -120 -260 -60 -60 -90S330 -130 620 -70V330H-620Z" c="#B07A8A" l={LUM} /><path d="M-560 40C-300 -10 -60 40 220 4S480 0 600 30M-560 150C-260 110 40 150 600 130" stroke="#7A4A5E" strokeWidth={12} fill="none" opacity={0.4} strokeLinecap="round" /></Ob>
          </Lieu>
          {/* et c'est toi qu'ils ont choisi. encore */}
          <Lieu cam={cam} x={X.choix} portee={1900}>
            <Lueur y={-330} z={-60} r={760} o={0.3 + 0.4 * encore} /><Ob y={-270} z={0}><Champ8 cols={15} rangs={11} pas={88} f={f} allume={(i, c, r) => (r === 5 && (c === 6 || c === 7) ? 1 : (hasard(i + 3) > 0.42 ? 0.85 : 0) * (1 - choisi))} /></Ob>
            <Ob x={2} y={-284} z={10} s={1 + 0.16 * encore} o={choisi}><circle r={104} fill="none" stroke="#FFC36B" strokeWidth={8} pathLength={1} strokeDasharray={`${choisi} 2`} /><circle r={104 + 90 * encore} fill="none" stroke="#FFC36B" strokeWidth={5} opacity={0.6 * encore} /></Ob>
          </Lieu>
          <Poussieres cam={cam} f={f} x={cam.x} o={0.3} />
        </>
      );
    }}
  </Film>
);
