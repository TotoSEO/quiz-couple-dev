import React from 'react';
import * as q from './cues';
import { T, X } from './cues';
import { ease, Film, hasard, Lieu, mix, Ob, prog, type PropsCadre } from '../../nuit/film';
import { ciel, CIELS } from '../../nuit/tournage';
import { Etoiles, Flaque, Lueur, Poussieres } from '../../nuit/ambiance';
import { Chaise, Fenetre, Gouttes, Lampe, Porte, Table, Tasse } from '../../nuit/interieur';
import { Piece, Vapeur } from '../../nuit/pieces';
import { Couronne, Commode, Points, Portable, Retenu } from '../../nuit/objets3';
import { marche, melangePose, Perso, POSES, souffle, squelette, type PropsPerso } from '../../nuit/perso';
import { Trace } from '../../nuit/symboles';
import { Forme, LUM, LUMG, LUNE, LUNEG, rect } from '../../nuit/trait';

const ELLE = { sexe: 'f', cheveux: 'queue', haut: '#C2606E' } satisfies PropsPerso;
const LUI = { sexe: 'h', haut: '#3F6A5E' } satisfies PropsPerso;
/** La bonne tasse : crème, avec un petit cœur, et une ébréchure. */
const Bonne: React.FC<{ s?: number }> = ({ s = 1 }) => <g transform={`scale(${s})`}><path d="M96 -150C176 -160 176 -40 84 -52" fill="none" stroke="#E9D8C0" strokeWidth={24} /><Forme d="M-104 -190H104C104 -90 92 -20 56 0H-56C-92 -20 -104 -90 -104 -190Z" c="#E9D8C0" /><path d="M-4 -52C-46 -84 -52 -112 -28 -124C-14 -130 -6 -120 -4 -112C-2 -120 10 -130 22 -122C44 -108 34 -80 -4 -52Z" fill="#C2465E" /><path d="M58 -192L74 -170L88 -192Z" fill="#2A1A24" opacity={0.7} /></g>;

export const Video: React.FC<PropsCadre> = (p) => (
  <Film {...p} q={q} ciel={(f) => ciel(f, [[0, CIELS.profond], [T.colere, CIELS.braise], [T.fier, CIELS.chaud], [T.oubli, CIELS.chambre], [T.sait, CIELS.nuit], [T.the, CIELS.chambre], [T.part, CIELS.profond], [T.bonne, CIELS.chaud], [T.miel, CIELS.or], [T.froid, CIELS.chaud]])} derriere={(f, cam) => <Etoiles cam={cam} f={f} o={0.8 * prog(f, T.sait - 6, 12) * (1 - prog(f, T.the - 10, 12))} />}>
    {(f, cam) => {
      const claque = [0, 1, 2].map((i) => { const t = T.fache - 14 + i * 12; return Math.max(0, prog(f, t - 16, 10, ease.std) - prog(f, t, 5, ease.in)); });
      const pas = mix(-430, 430, prog(f, T.fier - 10, T.oubli - T.fier + 20, (t) => t)), defait = prog(f, T.oubli + 30, 46, ease.std), pose = prog(f, T.tasse - 8, 18, ease.std), tourne = prog(f, T.tasse + 24, 18, ease.std);
      const sort = prog(f, T.part - 6, 52, ease.std), ferme = prog(f, T.rien + 4, 18, ease.std), vide = prog(f, T.bonne + 10, 22, ease.std), verse = prog(f, T.miel - 6, 50), assis = prog(f, T.froid - 6, 26, ease.std);
      return (
        <>
          {/* deux portes fermées dans le même couloir, une raie de lumière sous chacune */}
          <Lieu cam={cam} x={X.portes}>
            <Piece id="a26" papier="lambris" c="#2A3258" ly={-400} k={0.85} lum="#A9BEEC" />
            {[-1, 1].map((s) => <React.Fragment key={s}>
              <Ob x={s * 250} z={-440} s={0.94}><Porte ouv={0} c={s < 0 ? '#5A3448' : '#2E4A56'} l={s < 0 ? LUNE : LUNEG} /><rect x={-160} y={-9} width={320} height={9} fill="#FFC98A" /></Ob>
              <Lueur x={s * 250} y={-10} z={-420} r={300} e={0.22} o={0.8} />
              {/* les pas de l'autre, derrière la porte */}
              {[-26, 26].map((d, i) => <Ob key={d} x={s * 250 + d + (s > 0 ? 60 : -60) * Math.sin(f * 0.035 + s)} y={0} z={-430}><rect x={-16} y={-9} width={32} height={10} fill="#1A1020" opacity={0.9 - 0.3 * i * Math.sin(f * 0.1)} /></Ob>)}
            </React.Fragment>)}
            <Ob y={-560} z={-450} s={0.8}><Forme d={rect(-70, -90, 140, 180, 8)} c="#4A3448" l={LUNE} /><g transform="translate(0 74) scale(0.2)"><Perso {...ELLE} vue="dos" x={-60} pose={{ ...POSES.dosDroit, tete: 14 }} l={LUM} /><Perso {...LUI} vue="dos" x={60} pose={{ ...POSES.dosDroit, tete: -10 }} l={LUMG} /></g><path d="M-6 -84L18 -30L-14 10L12 86" stroke="#DCE8FF" strokeWidth={4} fill="none" opacity={0.8} /></Ob>
          </Lieu>
          {/* premier jour : les tiroirs claquent */}
          <Lieu cam={cam} x={X.colere} sol={<Flaque x={60} r={520} o={0.4} c="#FF8A5A" />}>
            <Piece id="b26" papier="rayures" c="#4A2230" lx={200} ly={-620} k={0.85} lum="#FF9A6A" />
            <Ob x={170} z={-60}><Commode ouv={claque.map((c) => c * 0.9)} w={440} /></Ob>
            {claque.map((_, i) => { const u = prog(f, T.fache - 14 + i * 12, 12, ease.out); return u <= 0 || u >= 1 ? null : <Ob key={i} x={170} y={-64 - i * 120} z={-20} o={1 - u}><path d={`M${-240 - 70 * u} -30L${-280 - 90 * u} -50M${-240 - 70 * u} 30L${-280 - 90 * u} 50M${240 + 70 * u} -30L${280 + 90 * u} -50M${240 + 70 * u} 30L${280 + 90 * u} 50`} stroke="#FFD0A8" strokeWidth={9} strokeLinecap="round" /></Ob>; })}
            <Ob x={-150}><Perso {...ELLE} temps={f} pose={souffle({ ...POSES.debout, torse: 10 + 8 * claque[1], cou: 6, tete: 8, bd: [58 - 16 * (claque[0] + claque[1] + claque[2]), 20 + 20 * claque[2]], bg: [40, 40] }, f, 1, 2)} l={LUM} /></Ob>
            <Ob x={-160} y={-760} z={-10} o={0.7}><Vapeur f={f * 1.7} n={3} h={150} c="#FFB08A" o={0.6} /></Ob>
            <Ob x={170} y={-372} z={-50} rz={5 * Math.sin(f * 1.4) * (claque[0] + claque[1] + claque[2])}><Forme d="M-34 0L-44 -110H44L34 0Z" c="#8A6A9A" /><path d="M0 -110C-30 -170 -10 -210 6 -230M0 -110C20 -160 40 -180 50 -210" stroke="#4F8A5E" strokeWidth={8} fill="none" /></Ob>
          </Lieu>
          {/* deuxième jour : deux couronnes de papier qui se croisent */}
          <Lieu cam={cam} x={X.fier} portee={1700} sol={<Flaque r={700} o={0.36} />}>
            <Piece id="c26" w={2200} papier="feuilles" c="#38264A" ly={-660} k={0.8} />
            <Ob x={-420} z={-140}><Lampe k={0.9} /></Ob><Ob y={-560} z={-440}><Fenetre id="w26" w={300} h={380} rideau={0.6} cr="#5A3A62" /></Ob>
            {([[LUI, 1, -30], [ELLE, -1, 30]] as const).map(([st, s, z], i) => { const P = { ...marche(f + i * 9, 0.7, 0.8), torse: -5, cou: -6, tete: -20 }, t = squelette(P, 'profil', st).tete; return <Ob key={i} x={s * pas} z={z}><Perso {...st} miroir={s < 0} temps={f} pose={P} l={s < 0 ? LUMG : LUM} /><g transform={`translate(${s * (t[0] - 14)} ${t[1] - 44})`}><Couronne s={0.8} rz={-28 * s} /></g></Ob>; })}
          </Lieu>
          {/* troisième jour : plus personne ne sait ce qu'il y avait au bout du fil */}
          <Lieu cam={cam} x={X.oubli} sol={<Flaque r={480} o={0.32} />}>
            <Piece id="d26" papier="uni" c="#262C52" ly={-560} k={0.7} lum="#C9D2FF" />
            <Ob x={-40}><Perso {...ELLE} temps={f} pose={souffle({ ...POSES.debout, torse: -2, cou: -4, tete: -14, bd: [38, 118] }, f, 1)} l={LUM} /></Ob>
            <Ob x={190} y={-600} z={20} s={1.05} o={1 - 0.75 * defait} rz={24 * defait}><Trace d="M-90 10C-60 -90 70 -100 90 -10C104 70 -50 90 -70 10C-84 -50 40 -70 50 0C56 50 -30 60 -34 10C-36 -20 10 -30 14 4C16 24 -6 26 -8 10" p={1 - defait} c="#E4637C" e={9} /></Ob>
            <Ob x={190} y={-600} z={30} o={prog(f, T.oubli + 58, 16)}><text textAnchor="middle" y={50} fontFamily="Fraunces" fontWeight={700} fontSize={190} fill="#C9D2FF" opacity={0.85}>?</text></Ob>
            {Array.from({ length: 14 }, (_, i) => { const u = prog(f, T.oubli + 34 + i * 3, 34); return u <= 0 || u >= 1 ? null : <Ob key={i} x={190 + (hasard(i) - 0.5) * 340 * u} y={-600 - 40 - 240 * u * hasard(i + 2)} z={26} o={1 - u}><circle r={5 + 4 * hasard(i + 5)} fill="#E4637C" /></Ob>; })}
          </Lieu>
          {/* chacun retient ses mots par une ficelle */}
          <Lieu cam={cam} x={X.ballons} sol={<Flaque r={620} o={0.34} c="#A9BEEC" />}>
            <Ob x={-190}><Perso {...ELLE} miroir temps={f} pose={souffle({ ...POSES.debout, torse: -1, bd: [34, 74] }, f, 1)} l={LUNEG} tient={<g transform="scale(-1 1)"><Retenu f={f} h={250} s={0.86} c="#7A3448" g={1}><Points f={f} /></Retenu></g>} /></Ob>
            <Ob x={190}><Perso {...LUI} pose={souffle({ ...POSES.debout, torse: -1, bd: [34, 74] }, f, 2)} l={LUNE} tient={<Retenu f={f} h={250} s={0.86} c="#2E5A56"><Points f={f + 9} /></Retenu>} /></Ob>
          </Lieu>
          {/* la tasse arrive, à côté de l'ordinateur */}
          <Lieu cam={cam} x={X.the} sol={<Flaque x={-40} r={560} o={0.24} />}>
            <Piece id="e26" papier="uni" c="#1E2446" lx={0} ly={-420} k={0.5} lum="#9CB8FF" />
            <Ob x={-260} y={-560} z={-440}><Fenetre id="v26" w={330} h={440}><Gouttes f={f} w={330} h={440} /></Fenetre></Ob>
            <Ob x={-250} z={-10}><Chaise /></Ob>
            <Ob x={-250}><Perso {...ELLE} temps={f} pose={souffle(melangePose({ ...POSES.assis, torse: 12, cou: 10, tete: 12, bd: [44, 48], bg: [40, 52] }, { ...POSES.assis, torse: 12, cou: 14, tete: 20, bd: [44, 48], bg: [40, 52] }, tourne), f, 1)} l={{ c: '#BFD2FF', f: '#33406B' }} /></Ob>
            <Ob x={70} z={30}><Table w={620} h={272} /></Ob><Ob x={20} y={-288} z={36} s={0.72}><Portable /></Ob><Lueur x={-60} y={-400} z={40} r={360} c="#9CB8FF" o={0.3} />
            {/* une main sort de l'ombre */}
            <Ob x={mix(620, 270, pose) + 380 * prog(f, T.tasse + 14, 20, ease.in)} y={-330} z={44} o={1 - prog(f, T.tasse + 26, 8)}><Forme d={rect(0, -44, 420, 60, 28)} c="#3F6A5E" /><Forme d={rect(-34, -34, 60, 42, 20)} c="#7E5A54" /></Ob>
            <Ob x={mix(560, 230, pose)} y={mix(-310, -288, pose)} z={50} s={0.62}><Bonne /></Ob><Ob x={226} y={-420} z={48}><Vapeur f={f} n={3} h={mix(20, 170, prog(f, T.tasse + 4, 24))} o={0.4 * pose} /></Ob><Lueur x={230} y={-360} z={42} r={260} o={0.5 * pose} />
          </Lieu>
          {/* l'autre est déjà reparti, sur la pointe des pieds */}
          <Lieu cam={cam} x={X.part} sol={<Flaque x={170} r={420} o={0.3 * (1 - ferme)} />}>
            <Piece id="f26" papier="lambris" c="#1E2542" lx={220} ly={-420} k={mix(0.6, 0.24, ferme)} lum="#FFC98A" />
            <Ob x={200} z={-430}><Porte ouv={mix(0.7, 0.08, ferme)} c="#2E4A56" l={LUNE} /></Ob><Lueur x={200} y={-380} z={-410} r={560} o={0.5 * (1 - 0.8 * ferme)} />
            <Ob x={mix(-250, 210, sort)} z={mix(0, -380, sort)} o={1 - ferme}><Perso {...LUI} pose={{ ...marche(f, 0.62, 0.62), torse: 9, cou: 6, tete: 8, bd: [30, 60], bg: [26, 64], pd: 30, pg: 30 }} l={LUM} /></Ob>
            {[0, 1, 2, 3].map((i) => <Ob key={i} x={mix(-190, 160, i / 3)} y={-4} z={mix(20, -320, i / 3)} o={0.5 * prog(f, T.part + 4 + i * 11, 6) * (1 - prog(f, T.part + 26 + i * 11, 20))}><ellipse rx={26} ry={6} fill="#FFD9A0" /></Ob>)}
          </Lieu>
          {/* l'étagère : il manque la bonne */}
          <Lieu cam={cam} x={X.tasses}>
            <Piece id="g26" papier="carrelage" c="#4A3440" ly={-520} k={0.95} lum="#FFC98A" motif={0.2} />
            {[-560, -300].map((y, j) => <Ob key={y} y={y} z={-300}><Forme d={rect(-460, 0, 920, 28, 6)} c="#6A4A3A" />{[-330, -110, 110, 330].map((x, i) => (j === 0 && i === 2 ? null : <g key={x} transform={`translate(${x} 0)`}><Forme d="M-62 -116H62C62 -56 54 -12 34 0H-34C-54 -12 -62 -56 -62 -116Z" c="#5A6284" l={LUM} /><path d="M58 -92C104 -98 104 -26 52 -34" fill="none" stroke="#5A6284" strokeWidth={14} /></g>))}</Ob>)}
            <Ob x={110} y={-560} z={-290} o={0.5}><path d="M-62 -116H62C62 -56 54 -12 34 0H-34C-54 -12 -62 -56 -62 -116Z" fill="none" stroke="#FFE3BF" strokeWidth={4} strokeDasharray="10 12" /></Ob>
            <Lueur x={mix(110, 0, vide)} y={-400} z={-100} r={420} o={0.55} />
            <Ob x={mix(110, 0, vide)} y={mix(-560, -300, vide)} z={mix(-280, 60, vide)} s={mix(0.6, 1.5, vide)} rz={3 * Math.sin(f * 0.05)}><Bonne /></Ob><Ob x={0} y={-590} z={64} o={prog(f, T.aime, 16)}><Vapeur f={f} n={3} h={170} o={0.4} /></Ob>
          </Lieu>
          {/* trop de miel */}
          <Lieu cam={cam} x={X.miel}>
            <Piece id="h26" papier="uni" c="#5A3A2C" ly={-480} k={0.95} lum="#FFC060" /><Lueur y={-420} z={-60} r={620} o={0.5} c="#FFB84D" />
            <Ob y={-130} z={-20}><Table w={820} h={130} /></Ob>
            <Ob x={-280} y={-146} z={-10} s={1.15}><Forme d="M-84 0C-110 -40 -110 -140 -76 -170H76C110 -140 110 -40 84 0Z" c="#E8A43C" /><Forme d={rect(-80, -204, 160, 36, 10)} c="#8A5B3C" /><rect x={-60} y={-120} width={120} height={64} rx={8} fill="#FFF1D8" /><path d="M-24 -88L-8 -100L8 -88V-70L-8 -60L-24 -70ZM8 -88L24 -100L40 -88V-70L24 -60L8 -70Z" fill="none" stroke="#C98A2A" strokeWidth={5} /></Ob>
            <Ob x={60} y={-146} z={10} s={1.5}><Bonne /></Ob>
            {/* le fil de miel */}
            <Ob x={60} z={6}><path d={`M${4 * Math.sin(f * 0.1)} -690C10 -600 -8 -520 ${3 * Math.sin(f * 0.13)} -430`} stroke="#FFB02E" strokeWidth={17} fill="none" strokeLinecap="round" pathLength={1} strokeDasharray={`${verse} 2`} /><path d="M-3 -690C6 -600 -12 -520 -3 -430" stroke="#FFF0B8" strokeWidth={4} fill="none" opacity={0.8 * verse} /></Ob>
            <Ob x={60} y={-700} z={20} rz={-20 + 4 * Math.sin(f * 0.05)}><Forme d={rect(-9, -230, 18, 200, 6)} c="#8A5B3C" />{[0, 1, 2, 3].map((i) => <Forme key={i} d={rect(-34 + 3 * i, -36 + i * 15, 68 - 6 * i, 11, 5)} c="#C98A3A" />)}</Ob>
            <Ob x={270} y={-150} z={14} o={prog(f, T.eux - 4, 14)}>{[0, 1, 2].map((i) => <path key={i} d={`M${-20 + i * 26} ${-10 - 8 * i}a12 9 0 1 0 1 0`} fill="#FFB02E" />)}</Ob>
          </Lieu>
          {/* ne la laisse pas refroidir */}
          <Lieu cam={cam} x={X.froid} sol={<Flaque r={560} o={0.46} />}>
            <Piece id="i26" papier="lambris" c="#3E2838" ly={-420} k={0.85} />
            <Ob x={0} z={-440}><Porte ouv={0.62} c="#2E4A56" /></Ob>
            <Ob x={mix(-330, -130, assis)}><Perso {...ELLE} temps={f} pose={souffle(melangePose({ ...POSES.debout, bd: [34, 60], tete: 10 }, { ...POSES.assisSol, tete: 6 }, assis), f, 1)} l={LUM} /></Ob>
            <Ob x={150}><Perso {...LUI} miroir pose={souffle({ ...POSES.assisSol, cou: mix(16, 6, assis), tete: mix(24, 4, assis) }, f, 2)} l={LUMG} /></Ob>
            <Ob x={mix(-190, 6, assis)} y={mix(-380, 0, assis)} z={40} s={0.56}><Bonne /></Ob><Ob x={mix(-190, 6, assis)} y={mix(-480, -112, assis)} z={38}><Vapeur f={f} n={3} h={190} o={0.42} /></Ob>
            <Lueur x={6} y={-150} z={50} r={360} o={0.5 * assis} />
          </Lieu>
          <Poussieres cam={cam} f={f} x={cam.x} o={0.5} />
        </>
      );
    }}
  </Film>
);
