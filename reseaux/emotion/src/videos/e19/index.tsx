import React from 'react';
import * as q from './cues';
import { T, X } from './cues';
import { balance, borne, ease, Film, hasard, Lieu, mix, Ob, prog, type PropsCadre } from '../../nuit/film';
import { ciel, CIELS } from '../../nuit/tournage';
import { Flaque, Lueur, Poussieres } from '../../nuit/ambiance';
import { Lampe, Lit, Porte } from '../../nuit/interieur';
import { Boite, PhotoCouple, Piece } from '../../nuit/pieces';
import { Bouffee } from '../../nuit/objets2';
import { marche, melangePose, Perso, POSES, souffle, type Pose } from '../../nuit/perso';
import { Forme, LUM, LUMG, LUNE, rect } from '../../nuit/trait';

const FIER: Pose = { ...POSES.brasCroises, torse: -5, cou: -4, tete: -12 };
/** Un mur du couloir, vu en enfilade : lambris, cadres. */
const MurCouloir: React.FC<{ f: number }> = ({ f }) => <g><rect x={-1500} y={-1150} width={3000} height={1150} fill="#201A3A" /><rect x={-1500} y={-330} width={3000} height={330} fill="#2A2246" /><rect x={-1500} y={-338} width={3000} height={12} fill="#5A5488" />{Array.from({ length: 10 }, (_, i) => <path key={i} d={`M${-1440 + i * 300} -300H${-1190 + i * 300}V-40H${-1440 + i * 300}Z`} fill="none" stroke="#4A4478" strokeWidth={5} />)}{[-900, -300, 300, 900].map((x, i) => <g key={x} transform={`translate(${x} -640) rotate(${(i === 2 ? 11 : 0) * prog(f, 2, 4) + balance(f, 3, 7 + i * 3, 0.5, 0.08)} 0 -140)`}><PhotoCouple i={i} id={`w${i}`} k={0.6} /></g>)}</g>;

export const Video: React.FC<PropsCadre> = (p) => (
  <Film {...p} q={q} ciel={(f) => ciel(f, [[0, CIELS.profond], [T.orgueil, CIELS.chambre], [T.marche, CIELS.profond], [T.dixans, CIELS.chaud], [T.souvenir, CIELS.profond]], 12)}>
    {(f, cam) => {
      const etire = prog(f, T.long - 4, 60, ease.std), zp = mix(-760, -2300, etire), tremble = balance(f, 1, 9, 1.4, 0.16);
      // quatre pas, un par temps
      const pas = [0, 1, 2, 3].reduce((a, i) => a + prog(f, T.marche - 8 + i * 13, 11, ease.std), 0), bouge = f > T.marche - 8 && f < T.marche + 44;
      const eff = prog(f, T.raison + 2, 26, ease.std), ouvre = prog(f, T.toc + 6, 26, ease.std), coup = [24, 15, 6].reduce((a, d) => a + Math.exp(-(((f - (T.toc - d)) / 2.2) ** 2)), 0);
      return (
        <>
          {/* la porte vient de claquer */}
          <Lieu cam={cam} x={X.couloir} portee={1300} sol={<>
            <Ob y={2} z={-1300} rx={90}><g><rect x={-470} y={-1500} width={940} height={3000} fill="#1A1630" />{Array.from({ length: 9 }, (_, i) => <path key={i} d={`M${-470 + i * 117} -1500V1500`} stroke="#2E2850" strokeWidth={5} />)}</g></Ob>
            {/* quatre pas de parquet, qui s'éclairent puis s'éloignent */}
            {[0, 1, 2, 3].map((i) => { const u = prog(f, T.quatre - 2 + i * 9, 10, ease.out), z = mix(-100, zp + 160, (i + 0.5) / 4); return <Ob key={i} y={-3} z={z} rx={90}><rect x={-150} y={-62} width={300} height={124} rx={16} fill="#FFB36B" fillOpacity={0.34 * u} stroke="#FFD9A0" strokeWidth={6} strokeOpacity={0.9 * u} /></Ob>; })}
          </>}>
            <Ob x={-470} z={-1300} ry={90}><MurCouloir f={f} /></Ob><Ob x={470} z={-1300} ry={-90}><MurCouloir f={f} /></Ob>
          </Lieu>
          <Lieu cam={cam} x={X.couloir} portee={1300}>
            <Ob z={zp - 10}><Forme d={rect(-470, -1150, 940, 1150)} c="#2A2246" l={LUNE} /></Ob>
            <Ob x={tremble} z={zp}><Porte ouv={0} w={340} h={790} c="#4A3048" /></Ob>
            <Ob z={zp + 8}><rect x={-168} y={-9} width={336} height={11} fill="#FFD9A0" /></Ob><Lueur y={-8} z={zp + 30} r={330} e={0.4} o={0.75} />
            {f < 40 && <Ob y={-330} z={zp + 40} s={1.6}><Bouffee u={prog(f, 1, 34, (t) => t)} r={260} /></Ob>}
            <Ob z={90}><Perso sexe="h" vue="dos" haut="#34588E" pose={souffle({ ...POSES.dosDroit, tete: 4, bd: [9, 6], bg: [9, 6] }, f, 1)} l={LUM} /></Ob>
          </Lieu>
          {/* l'orgueil : une ombre deux fois plus grande que soi */}
          <Lieu cam={cam} x={X.orgueil} sol={<Flaque x={-60} r={560} o={0.36} />}>
            <Piece id="o19" papier="lambris" c="#322446" lx={120} ly={-660} k={0.9} r={820} lum="#E09A6A" />
            <Ob x={210} y={10} z={-400} s={1.44} o={0.9}><Perso sexe="h" ombre={0.96} haut="#120C1C" bas="#120C1C" peau="#120C1C" poil="#120C1C" pose={souffle(f > T.eux - 4 ? { ...FIER, bd: [mix(-4, 78, prog(f, T.eux - 4, 16, ease.back)), mix(104, 6, prog(f, T.eux - 4, 16, ease.back))], av: 0.9 } : FIER, f, 1, 1.4)} l={{ c: '#4A3454', f: '#2A2040' }} /></Ob>
            <Ob x={-170}><Perso sexe="h" haut="#34588E" pose={souffle({ ...POSES.debout, torse: 3, cou: 10, tete: 18, bd: [2, 14], bg: [-4, 14] }, f, 2)} l={LUM} /></Ob>
            <Ob x={-400} z={120}><Lampe h={300} pied={false} /></Ob><Lueur x={-400} y={-240} z={120} r={420} o={0.5} />
          </Lieu>
          {/* la maison coupée en deux : des deux côtés, la même phrase */}
          <Lieu cam={cam} x={X.coupe} portee={1600}>
            <Ob x={-290} y={10} z={-20}><Boite id="b19a" w={560} h={980} c="#2A2246" lum="#C98A5A" k={0.9} lx={-60} papier="lambris" /></Ob>
            <Ob x={290} y={10} z={-20}><Boite id="b19b" w={560} h={980} c="#2A3058" lum="#C98A5A" k={0.9} lx={80} papier="pois" /></Ob>
            <Ob x={-330} y={10} z={0} s={1.12} o={0.85}><Perso sexe="h" ombre={0.96} haut="#120C1C" bas="#120C1C" peau="#120C1C" poil="#120C1C" pose={souffle(FIER, f, 1)} l={{ c: '#3A2C48', f: '#2A2040' }} /></Ob>
            <Ob x={250} y={10} z={0} s={1.12} o={0.85 * prog(f, T.pareil - 10, 20)}><Perso sexe="f" miroir cheveux="long" ombre={0.96} haut="#120C1C" bas="#120C1C" peau="#120C1C" poil="#120C1C" pose={souffle(FIER, f, 1)} l={{ c: '#3A3054', f: '#232848' }} /></Ob>
            <Ob x={-190} z={20} s={0.8}><Perso sexe="h" haut="#34588E" pose={souffle({ ...POSES.debout, cou: 8, tete: 16 }, f, 2)} l={LUM} /></Ob>
            <Ob x={0} z={10} y={8}><Forme d={rect(-16, -980, 32, 980)} c="#4A3B52" l={LUM} /><Forme d={rect(-26, -640, 52, 640, 4)} c="#5A3B4A" l={LUM} /></Ob>
            <Ob x={360} z={26} s={0.66} y={6}><g transform="scale(-1 1)"><Lit w={720} f={f} couette="#4A3560" bosse={0.1} l={LUM} /></g></Ob>
            <Ob x={214} z={44} s={0.8} y={4}><Perso sexe="f" miroir cheveux="long" haut="#A8485E" temps={f} pose={souffle({ ...POSES.assis, torse: 12, cou: 14, tete: 20, bd: [26, 50] }, f, 3)} l={LUMG} /></Ob>
            <Lueur x={-290} y={-700} z={30} r={380} o={0.3} /><Lueur x={300} y={-700} z={30} r={380} o={0.3} />
          </Lieu>
          {/* quelqu'un doit les faire */}
          <Lieu cam={cam} x={X.marche} portee={1500} sol={<>{[0, 1, 2, 3].map((i) => <Ob key={i} x={-270 + i * 172} y={-2} z={10} rx={86}><rect x={-72} y={-70} width={144} height={140} rx={16} fill="#FFB36B" fillOpacity={0.4 * borne(pas - i + 0.4)} stroke="#FFD9A0" strokeWidth={6} strokeOpacity={0.25 + 0.7 * borne(pas - i + 0.4)} /></Ob>)}</>}>
            <Piece id="m19" papier="lambris" c="#241C3E" lx={420} ly={-420} k={0.9} r={820} lum="#FFB870" />
            <Ob x={470} z={-300}><Porte ouv={0} w={340} h={790} c="#4A3048" /></Ob><Ob x={470} z={-290}><rect x={-168} y={-9} width={336} height={11} fill="#FFD9A0" /></Ob><Lueur x={470} y={-8} z={-260} r={420} e={0.4} o={0.7} />
            <Ob x={-440 + pas * 172} z={10}><Perso sexe="h" haut="#34588E" pose={bouge ? marche(((T.marche - 8 + pas * 13) - T.marche) * 1.28 + 8, 0.9, 0.9) : souffle({ ...POSES.debout, tete: 6 }, f, 1)} l={LUM} /></Ob>
          </Lieu>
          {/* dix ans plus tard, le même couloir */}
          <Lieu cam={cam} x={X.dixans} portee={1500} sol={<Flaque x={-80} r={700} o={0.42} c="#FFC98A" />}>
            <Piece id="d19" papier="lambris" c="#4A3248" lx={-260} ly={-560} k={1} r={980} lum="#FFC98A" />
            <Ob x={-330} z={-420}><Porte ouv={0.85} w={330} h={790} c="#6A4658" lum="#FFE6B8" /></Ob><Lueur x={-330} y={-420} z={-380} r={520} o={0.55} />
            {[[60, -760], [250, -700], [420, -790], [120, -440], [330, -400]].map(([x, y], i) => <Ob key={i} x={x} y={y} z={-440} s={0.72} o={prog(f, T.raison + 2 + i * 6, 12)} rz={(hasard(i) - 0.5) * 5}><PhotoCouple i={i + 2} id={`d${i}`} /></Ob>)}
            {/* les marques de taille d'un enfant sur le montant de la porte */}
            <Ob x={-140} z={-410}>{[[-250, '3'], [-316, '4'], [-372, '5'], [-436, '7'], [-490, '8']].map(([y, t], i) => <g key={i} opacity={prog(f, T.dixans + 6 + i * 4, 8)}><path d={`M0 ${y}H40`} stroke="#FFE3BF" strokeWidth={5} /><text x={52} y={Number(y) + 11} fontFamily="Texte" fontWeight={700} fontSize={32} fill="#FFE3BF">{t}</text></g>)}</Ob>
            {/* qui avait raison : un vieux compte qui s'efface */}
            <Ob x={200} y={-600} z={-360} s={1.15} o={(1 - eff) * prog(f, T.dixans - 6, 12)}><g stroke="#FFF6EA" strokeWidth={9} strokeLinecap="round">{[0, 1, 2, 3].map((i) => <path key={i} d={`M${-170 + i * 26} -50V50M${70 + i * 26} -50V50`} />)}<path d="M-186 34L-76 -34M54 34L164 -34M0 -70V70" /></g></Ob>
            <Ob x={-250} z={-60} s={0.98}><Perso sexe="h" haut="#3A6098" poil="#3A3A4E" pose={souffle({ ...POSES.debout, bd: [28, 34], tete: 10 }, f, 1)} l={LUM} /></Ob>
            <Ob x={-60} z={-50}><Perso sexe="f" miroir enfant cheveux="queue" haut="#C08A4A" temps={f} pose={souffle({ ...POSES.debout, bd: [60, 30], tete: -10 }, f, 4)} l={LUMG} s={1.1} /></Ob>
          </Lieu>
          {/* qui a frappé */}
          <Lieu cam={cam} x={X.toc} portee={1300} sol={<Lueur x={0} y={-10} z={-200} r={620} e={0.5} o={0.3 + 0.5 * ouvre} />}>
            <Piece id="t19" papier="lambris" c="#241C3E" lx={0} ly={-500} k={0.4 + 0.6 * ouvre} r={900} lum="#FFC98A" />
            <Ob x={60} z={-330} s={1.05}><Porte ouv={0.92 * ouvre} w={370} h={820} c="#4A3048" lum="#FFE6B8" />{ouvre < 0.05 && <rect x={-182} y={-9} width={364} height={11} fill="#FFD9A0" />}</Ob>
            <Ob x={110} z={-318} o={ouvre} s={0.98}><Perso sexe="f" miroir cheveux="long" haut="#A8485E" temps={f} pose={souffle({ ...POSES.debout, torse: 3, tete: 10 }, f, 2)} l={LUMG} /></Ob>
            <Lueur x={60} y={-460} z={-300} r={620} o={0.7 * ouvre} />
            <Ob x={-150} z={-150}><Perso sexe="h" haut="#34588E" pose={souffle(melangePose({ ...POSES.debout, torse: 5, tete: 6, bd: [72 - 16 * coup, 62 - 26 * coup], jd: [6, 4], jg: [-8, 6] }, { ...POSES.debout, torse: 1, tete: 0, bd: [20, 24] }, ouvre), f, 1, 0.4)} l={LUM} /></Ob>
          </Lieu>
          <Poussieres cam={cam} f={f} x={cam.x} o={0.55} />
        </>
      );
    }}
  </Film>
);
