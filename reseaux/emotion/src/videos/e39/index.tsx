import React from 'react';
import * as q from './cues';
import { T, X } from './cues';
import { ease, Film, Lieu, mix, Ob, prog, type PropsCadre } from '../../nuit/film';
import { ciel, CIELS } from '../../nuit/tournage';
import { Etoiles, Faisceau, Flaque, Lueur, Lune, Poussieres } from '../../nuit/ambiance';
import { Fenetre, Horloge, Porte } from '../../nuit/interieur';
import { Piece, PhotoCouple } from '../../nuit/pieces';
import { Arbre, Voiture } from '../../nuit/exterieur';
import { Fleurs, Micro } from '../../nuit/objets';
import { MainPosee } from '../../nuit/objets4';
import { ChaiseHopital, LitHopital, Moniteur } from '../../nuit/objets5';
import { Perso, POSES, souffle, type Pose, type PropsPerso } from '../../nuit/perso';
import { Forme, LUM, LUNE, LUNEG, rect } from '../../nuit/trait';

const LUI = { sexe: 'h', age: true, haut: '#6A5A8A' } satisfies PropsPerso;
/** Endormi sur la chaise, la main tendue vers le lit. */
const DORT: Pose = { ...POSES.assis, h: 206, torse: 14, cou: 18, tete: 26, bd: [66, 8], bg: [30, 50] };
/** La chambre : le lit, le moniteur, la chaise ; quelqu'un = il est là. */
const Chambre: React.FC<{ f: number; seul?: boolean; aube?: number; id: string }> = ({ f, seul, aube = 0, id }) => (
  <>
    <Piece id={id} w={2000} papier="uni" c={aube > 0.5 ? '#4A4A6E' : '#2A3A5E'} lx={-240} ly={-560} k={0.8 + 0.2 * aube} lum={aube > 0 ? '#FFD0A8' : '#BFD6FF'} />
    <Ob x={130} y={-560} z={-440}><Fenetre id={`${id}w`} w={300} h={380} ciel={aube > 0.01 ? ['#3A4A8E', '#FFB88A'] : ['#0C1230', '#2A3A72']} />{aube > 0 && <circle cx={20} cy={-70} r={40} fill="#FFE8B8" opacity={aube} />}</Ob>
    <Ob x={430} z={-190} s={0.9}><Moniteur f={f} /></Ob>
    <Ob x={118} z={-20} s={0.84}><LitHopital f={f} l={LUM}><g transform="rotate(90) translate(-14 236)"><Perso sexe="f" age cheveux="long" haut="#B9C8EE" sansJambes temps={0} pose={{ h: 0, tete: -4, cou: 0, bd: [2, 2] }} l={LUM} s={0.86} /></g></LitHopital></Ob>
    <Ob x={-280} z={30}><ChaiseHopital l={LUM} /></Ob>
    {!seul && <Ob x={-262} y={-4} z={40}><Perso {...LUI} pose={souffle(DORT, f, 2, 0.7)} l={LUM} /><path d="M-60 -400C-20 -430 40 -420 70 -370L110 -200C60 -170 -30 -170 -90 -200Z" fill="#3A4468" stroke="#FFC58A" strokeOpacity={0.5} strokeWidth={4} /></Ob>}
    <Lueur x={-240} y={-430} z={-10} r={520} c={aube > 0 ? '#FFC98A' : '#DCE8FF'} o={0.34 + 0.2 * aube} />
  </>
);

export const Video: React.FC<PropsCadre> = (p) => (
  <Film {...p} q={q} ciel={(f) => ciel(f, [[0, CIELS.chambre], [T.pire, CIELS.profond], [T.nuit, CIELS.chambre], [T.photos, CIELS.chaud], [T.veux, CIELS.nuit], [T.quatre, CIELS.chambre], [T.regarde, CIELS.aube]])} derriere={(f, cam) => <Etoiles cam={cam} f={f} o={0.9 * prog(f, T.veux - 6, 12) * (1 - prog(f, T.quatre - 8, 10))} />}>
    {(f, cam) => {
      const fane = prog(f, T.robe + 10, 50), d1 = prog(f, T.dossier, 16, ease.std), d2 = prog(f, T.bras, 16, ease.std);
      return (
        <>
          {/* dans chaque chambre, une chaise */}
          <Lieu cam={cam} x={X.chambre} portee={1700} sol={<Flaque x={-280} r={420} o={0.4} c="#DCE8FF" />}><Chambre f={f} seul id="a39" /></Lieu>
          {/* la chaise la plus inconfortable du monde, sous un projecteur */}
          <Lieu cam={cam} x={X.chaise} sol={<Flaque r={420} o={0.5} c="#DCE8FF" />}>
            <Faisceau x={0} y={-1200} z={-80} h={1230} a={60} b={620} o={0.24} c="#DCE8FF" />
            <Ob s={1.12}><ChaiseHopital /></Ob>
            {/* le dossier ne bouge pas */}
            <Ob x={-112} y={-250} z={20} o={d1 * (1 - 0.6 * d2)}><path d="M-6 -300A300 300 0 0 0 -190 -232" fill="none" stroke="#FFC36B" strokeWidth={9} strokeDasharray="16 16" /><path d="M-206 -300l54 54M-152 -300l-54 54" stroke="#FF6A5A" strokeWidth={13} strokeLinecap="round" transform={`translate(0 44) scale(${d1})`} /></Ob>
            {/* les accoudoirs trop hauts */}
            <Ob x={190} y={-366} z={20} o={d2}><path d="M0 -76V76M-22 -52L0 -80L22 -52M-22 52L0 80L22 52" stroke="#FFC36B" strokeWidth={11} fill="none" strokeLinecap="round" strokeLinejoin="round" transform={`scale(1 ${0.7 + 0.3 * d2})`} /></Ob>
          </Lieu>
          {/* et chaque nuit, quelqu'un y dort */}
          <Lieu cam={cam} x={X.dort} portee={1700} sol={<Flaque x={-280} r={440} o={0.36} c="#DCE8FF" />}><Chambre f={f} id="b39" /></Lieu>
          {/* tenir une main qui ne peut pas serrer */}
          <Lieu cam={cam} x={X.mains}>
            <Piece id="c39" papier="uni" c="#2E3E66" ly={-440} k={0.85} lum="#DCE8FF" />
            <Ob y={-262} z={-60}><Forme d="M-900 20C-400 -20 200 14 900 -10V320H-900Z" c="#8E9AC8" l={LUNE} /><path d="M-700 90C-300 50 200 90 700 60M-600 180C-200 150 300 190 760 150" stroke="#FFFFFF" strokeOpacity={0.16} strokeWidth={12} fill="none" /></Ob>
            <Ob x={150} y={-292} z={0} s={0.96}><g transform="scale(-1 1)"><MainPosee ouv={0.62} manche="#B9C8EE" c="#9A7268" l={LUNEG} /></g><path d="M196 -46C230 -60 260 -110 250 -190" stroke="#DCE8FF" strokeWidth={5} fill="none" /><rect x={150} y={-58} width={56} height={26} rx={8} fill="#F4F7FF" /></Ob>
            <Ob x={-140} y={-352} z={30} rz={6} s={0.96}><g transform="scale(1 -1)"><MainPosee ouv={mix(0.8, 0.66, 0.5 + 0.5 * Math.sin(f * 0.05))} manche="#6A5A8A" c="#7E5A54" /></g></Ob><Lueur y={-340} z={40} r={300} o={0.4} />
          </Lieu>
          {/* oublie les photos de mariage */}
          <Lieu cam={cam} x={X.photos}>
            <Piece id="d39" papier="feuilles" c="#5A3A44" ly={-620} k={0.95} />
            {[[-280, -560, 1.05], [10, -640, 1.3], [300, -540, 1.0]].map(([x, y, s], i) => { const u = prog(f, T.photos + 8 + i * 8, 16, ease.in); return <Ob key={i} x={x} y={mix(y, 20, u)} z={-300 + i * 20} rz={[-24, 14, 30][i] * u} s={s} o={1}><PhotoCouple i={i + 1} id={`ph39${i}`} w={200} h={240} /></Ob>; })}
          </Lieu>
          {/* la robe, les fleurs, les discours */}
          <Lieu cam={cam} x={X.robe} portee={1600} sol={<Flaque r={700} o={0.3} />}>
            <Piece id="e39" w={2000} papier="losanges" c="#4A3040" ly={-620} k={mix(0.95, 0.4, fane)} />
            <Ob x={-270} o={1 - 0.45 * fane}><Forme d={rect(-8, -190, 16, 190) + rect(-80, -16, 160, 16, 7)} c="#6A4A3A" /><Forme d="M-52 -610C-30 -590 30 -590 52 -610L70 -470L44 -400C110 -260 170 -140 190 -70C70 -30 -70 -30 -190 -70C-170 -140 -110 -260 -44 -400L-70 -470Z" c="#F0E8F0" /><path d="M-46 -400H46" stroke="#D9C0D0" strokeWidth={9} /><path d="M-60 -330C-90 -220 -120 -140 -130 -70M60 -330C90 -220 120 -140 130 -70M0 -390V-56" stroke="#C9B0C4" strokeWidth={5} opacity={0.5} fill="none" /></Ob>
            <Ob x={60} y={-60} z={40} s={1.9} rz={mix(-8, -64, prog(f, T.fleurs + 4, 26, ease.std))} o={1 - 0.3 * fane}><g transform="translate(0 -60)"><Fleurs c={fane > 0.6 ? '#8A5A60' : '#E4637C'} /></g></Ob>
            <Ob x={340} z={-20}><Micro /></Ob><Faisceau x={340} y={-1240} z={-30} h={1240} a={30} b={300} o={0.24 * (1 - prog(f, T.discours + 16, 8))} />
          </Lieu>
          {/* troisième étage, une seule fenêtre */}
          <Lieu cam={cam} x={X.immeuble} portee={2300} sol={<Flaque r={700} o={0.24} c="#A9BEEC" />}>
            <Lune x={-380} y={-1420} z={-1500} r={100} /><Ob x={-640} z={-160}><Arbre f={f} s={1.2} g={4} l={LUNE} /></Ob>
            <Ob z={-60}><Forme d={rect(-460, -1240, 920, 1240, 8)} c="#2A3258" l={LUNE} />{[0, 1, 2, 3, 4].map((r) => [0, 1, 2, 3].map((c) => { const la = r === 2 && c === 2, k = la ? 1 : 0; return <g key={`${r}${c}`} transform={`translate(${-318 + c * 212} ${-250 - r * 212})`}><rect x={-66} y={-120} width={132} height={130} rx={6} fill={la ? '#FFD28A' : '#141A38'} /><path d="M0 -120V10" stroke="#2A3258" strokeWidth={8} />{la && <g transform="translate(-20 8) scale(0.2)" opacity={k}><Perso {...LUI} pose={DORT} l={LUM} /></g>}</g>; }))}<Forme d={rect(-90, -170, 180, 170, 6)} c="#5A6694" l={LUNE} /><rect x={-70} y={-150} width={140} height={150} fill="#BFD6FF" opacity={0.5} /><g transform="translate(0 -1150)"><rect x={-46} y={-16} width={92} height={32} rx={6} fill="#FF6A6A" /><rect x={-16} y={-46} width={32} height={92} rx={6} fill="#FF6A6A" /></g></Ob>
            <Lueur x={106} y={-730} z={-50} r={300} o={0.7} /><Ob x={330} y={20} z={60} s={0.66}><Voiture v={0} phares={0} c="#3A4468" l={LUNE} /></Ob>
          </Lieu>
          {/* quatre heures du matin */}
          <Lieu cam={cam} x={X.couloir} sol={<Flaque x={170} r={380} o={0.4} />}>
            <Piece id="g39" papier="panneaux" c="#34507A" lx={180} ly={-420} k={0.75} lum="#FFD9A8" />
            <Ob x={-170} y={-700} z={-440} s={1.3}><Horloge heure={4} /></Ob><Ob x={190} z={-430}><Porte ouv={0.42} c="#4A6A8A" lum="#FFE0B0" l={LUNEG} /></Ob><Ob x={190} y={-820} z={-430}><Forme d={rect(-60, -40, 120, 66, 10)} c="#1B2348" l={LUNE} /><text y={8} textAnchor="middle" fontFamily="Fraunces" fontWeight={700} fontSize={44} fill="#EAF1FF">312</text></Ob>
            <Ob x={-260} z={-300}><Forme d={rect(-120, -40, 240, 40, 8) + rect(-130, -190, 260, 24, 8) + rect(-120, -190, 14, 190) + rect(106, -190, 14, 190)} c="#A9B4DC" l={LUNE} /></Ob>
          </Lieu>
          {/* et regarde qui est sur la chaise */}
          <Lieu cam={cam} x={X.fin} portee={1700} sol={<Flaque x={-260} r={560} o={0.5} />}><Chambre f={f} id="h39" aube={prog(f, T.regarde - 10, 40)} /></Lieu>
          <Poussieres cam={cam} f={f} x={cam.x} o={0.45} />
        </>
      );
    }}
  </Film>
);
