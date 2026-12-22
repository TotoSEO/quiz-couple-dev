import React from 'react';
import * as q from './cues';
import { T, X } from './cues';
import { bosse, ease, Film, hasard, Lieu, mix, Ob, prog, type PropsCadre } from '../../nuit/film';
import { ciel, CIELS } from '../../nuit/tournage';
import { Etoiles, Faisceau, Flaque, Lueur, Lune, Poussieres } from '../../nuit/ambiance';
import { Fenetre, Lampe, Lit, Porte, Table } from '../../nuit/interieur';
import { Boite, Piece, PhotoCouple } from '../../nuit/pieces';
import { Arbre } from '../../nuit/exterieur';
import { Doudou, LivreOuvert, Rampe } from '../../nuit/objets4';
import { Evier } from '../../nuit/objets';
import { marche, melangePose, Perso, POSES, souffle, type PropsPerso } from '../../nuit/perso';
import { COEUR } from '../../nuit/symboles';
import { Forme, LUM, LUMG, LUNE, poly, rect } from '../../nuit/trait';

const MAMAN = { sexe: 'f', cheveux: 'long', haut: '#A8485E' } satisfies PropsPerso;
const PAPA = { sexe: 'h', haut: '#34588E' } satisfies PropsPerso;
const LEA = { sexe: 'f', enfant: true, cheveux: 'queue', haut: '#D9A03E', bas: '#4A3A6E' } satisfies PropsPerso;
/** Elle regarde, de dos, au premier plan. */
const Temoin: React.FC<{ f: number; x?: number; y?: number; s?: number; z?: number }> = ({ f, x = 0, y = 40, s = 1.18, z = 150 }) => <Ob x={x} z={z} y={y}><Perso {...LEA} vue="dos" temps={f} s={s} pose={souffle({ ...POSES.dosDroit, tete: 3 * Math.sin(f * 0.04) }, f, 7)} l={LUM} /></Ob>;

export const Video: React.FC<PropsCadre> = (p) => (
  <Film {...p} q={q} ciel={(f) => ciel(f, [[0, CIELS.chaud], [T.matin, CIELS.aube], [T.pardon, CIELS.chaud], [T.photo, CIELS.crepuscule], [T.claque, CIELS.chambre], [T.maison, CIELS.nuit], [T.livre, CIELS.chaud], [T.ombre, CIELS.or], [T.dispute, CIELS.chaud]])} derriere={(f, cam) => <Etoiles cam={cam} f={f} o={0.9 * prog(f, T.maison - 6, 12) * (1 - prog(f, T.livre - 8, 12))} />}>
    {(f, cam) => {
      const part = prog(f, T.adieu, 40, ease.std), va = prog(f, T.pardon + 22, 30, ease.std), eclair = bosse(f, T.photo + 14, 7), choc = Math.max(0, 1 - Math.abs(f - T.slam - 5) / 14) * (f > T.slam ? 1 : 0), dort = prog(f, T.dort, 26, ease.std), serre = prog(f, T.calin - 16, 28, ease.std), arrache = prog(f, T.livre + 18, 34, (t) => t), geste = prog(f, T.fait - 10, 30, ease.std);
      return (
        <>
          {/* il lui parle d'amour, elle dessine */}
          <Lieu cam={cam} x={X.parle} sol={<Flaque r={560} o={0.42} />}>
            <Piece id="a33" papier="pois" c="#4A3046" ly={-600} k={0.9} /><Ob x={330} z={-140}><Lampe k={1} /></Ob><Lueur x={330} y={-560} z={-130} r={420} o={0.4} />
            <Ob x={-180}><Perso {...PAPA} pose={souffle({ ...POSES.genou, torse: 14, cou: 10, tete: 12, bd: [58 + 10 * Math.sin(f * 0.16), 50 + 16 * Math.sin(f * 0.12)] }, f, 2)} l={LUM} /></Ob>
            {/* ses beaux mots passent au-dessus d'elle */}
            {[0, 1, 2, 3].map((i) => { const u = ((f * 0.8 + i * 32 + 60) % 128) / 128; return <Ob key={i} x={mix(-80, 420, u)} y={-560 - 70 * Math.sin(Math.PI * u) - 14 * Math.sin(u * 9 + i)} z={30} o={Math.sin(Math.PI * u) * 0.95} s={0.62} rz={mix(-10, 16, u)}>{i % 2 ? <path d={COEUR} fill="#E4637C" transform="translate(0 20)" /> : <path d="M-60 -14H60M-60 14H24" stroke="#FFD9A0" strokeWidth={15} strokeLinecap="round" />}</Ob>; })}
            <Ob x={170} y={0} z={40}><Perso {...LEA} miroir temps={f} s={1.24} pose={{ ...souffle({ ...POSES.assisSol, h: 34, torse: 26, cou: 14, tete: 18 }, f, 3), bd: [36 + 6 * Math.sin(f * 0.5), 60], bg: [30, 70] }} l={LUMG} /></Ob>
            <Ob x={60} y={10} z={90}><Forme d={poly([[-80, 0], [-56, -26], [66, -26], [84, 0]])} c="#EADFCB" /><path d="M-30 -8l14 -10l12 12M20 -6l10 -12l14 10" stroke="#C24A66" strokeWidth={5} fill="none" /></Ob>
            {['#E4637C', '#5E8AD0', '#5FA36F'].map((c, i) => <Ob key={c} x={250 + i * 34} y={20 + i * 8} z={96} rz={30 - i * 40}><rect x={-34} y={-6} width={68} height={12} rx={5} fill={c} /></Ob>)}
          </Lieu>
          {/* le matin, à la porte */}
          <Lieu cam={cam} x={X.matin} portee={1600} sol={<Flaque x={200} r={560} o={0.4} />}>
            <Piece id="b33" papier="lambris" c="#5A4252" lx={260} ly={-520} k={1} lum="#FFD0A0" />
            <Ob x={270} z={-430}><Porte ouv={0.72} c="#7A4A48" lum="#FFE3B8" /></Ob><Lueur x={270} y={-400} z={-420} r={680} o={0.5} />
            <Ob x={mix(60, 250, part)} z={mix(-60, -330, part)}><Perso {...PAPA} manteau pose={part > 0 && part < 1 ? marche(f, 0.9) : souffle(POSES.debout, f, 2)} l={LUMG} tient={<g transform="translate(0 40)"><Forme d={rect(-60, 0, 120, 84, 12)} c="#6A4038" /><path d="M-24 0V-20H24V0" stroke="#6A4038" strokeWidth={9} fill="none" /></g>} /></Ob>
            <Ob x={-190} z={-80}><Perso {...MAMAN} miroir temps={f} pose={souffle({ ...POSES.telephone, bd: [30, 90] }, f, 1)} l={LUM} /></Ob>
            <Temoin f={f} x={20} />
          </Lieu>
          {/* derrière les barreaux de l'escalier : qui demande pardon le premier */}
          <Lieu cam={cam} x={X.pardon} portee={1700} sol={<Flaque r={620} o={0.4} />}>
            <Piece id="c33" w={2000} papier="rayures" c="#4A2C3A" ly={-620} k={0.95} motif={0.16} />
            <Ob x={-180} z={-160}><Perso {...MAMAN} miroir={va < 0.25} temps={f} pose={souffle(melangePose(POSES.brasCroises, { ...POSES.debout, torse: 4, bd: [62, 14] }, va), f, 1)} l={LUM} /></Ob>
            <Ob x={190} z={-160}><Perso {...PAPA} pose={souffle({ ...POSES.debout, cou: 12, tete: 20 }, f, 2)} l={LUMG} /></Ob>
            <Ob y={60} z={90}><Rampe w={1700} n={10} h={330} l={LUMG} /></Ob><Ob x={0} y={70} z={130}><Perso {...LEA} vue="dos" temps={f} s={1.12} pose={souffle({ ...POSES.dosDroit, bd: [34, 118], bg: [34, 118] }, f, 7)} l={LUM} /></Ob>
          </Lieu>
          {/* à hauteur d'enfant : deux mains qui ne se touchent pas */}
          <Lieu cam={cam} x={X.mains} portee={1500} sol={<Flaque r={620} o={0.4} />}>
            <Piece id="d33" papier="lambris" c="#46303E" ly={-460} k={0.95} />
            <Ob x={-210} y={300} z={-60} s={1.5}><Perso {...MAMAN} vue="dos" temps={f} pose={souffle({ ...POSES.dosDroit, bd: [mix(12, 20, prog(f, T.mains + 10, 40, ease.std)), 4] }, f, 1)} l={LUM} /></Ob>
            <Ob x={220} y={300} z={-60} s={1.5}><Perso {...PAPA} vue="dos" pose={souffle({ ...POSES.dosDroit, bg: [mix(12, 19, prog(f, T.mains + 20, 40, ease.std)), 4] }, f, 2)} l={LUMG} /></Ob>
            <Lueur x={0} y={-160} z={-40} r={220} o={0.55} /><Temoin f={f} x={6} y={420} s={1.2} z={170} />
          </Lieu>
          {/* ou seulement pour la photo */}
          <Lieu cam={cam} x={X.photo} portee={1500} sol={<Flaque r={560} o={0.36} />}>
            <Piece id="e33" papier="feuilles" c="#3E2E52" ly={-640} k={0.9} />
            <Ob x={0} y={-560} z={-420} s={1.62}><PhotoCouple i={1} id="ph33" w={300} h={200} /></Ob>
            <Ob x={-300} z={0}><Perso {...MAMAN} miroir temps={f} pose={souffle({ ...POSES.debout, cou: 6, tete: 10 }, f, 1)} l={LUM} /></Ob><Ob x={300} z={0}><Perso {...PAPA} pose={souffle({ ...POSES.telephone }, f, 2)} l={LUMG} /></Ob>
            <Ob y={-430} z={200} o={0.8 * eclair}><rect x={-900} y={-1100} width={1800} height={2200} fill="#FFF6E6" /></Ob><Temoin f={f} x={0} s={1.06} />
          </Lieu>
          {/* la porte claque ; dans le noir, elle entend tout */}
          <Lieu cam={cam} x={X.claque} portee={1500}>
            <Piece id="f33" papier="pois" c="#2A2E5E" lx={260} ly={-420} k={mix(0.75, 0.45, dort)} lum="#A9BEEC" />
            <Ob x={-250} y={-560} z={-440}><Fenetre id="n33" w={260} h={360} rideau={0.6} cr="#4A4A86"><circle cx={20} cy={-250} r={36} fill="#F3EBD8" /></Fenetre></Ob><Ob x={90 + 6 * choc * Math.sin(f * 2.2)} y={-640} z={-440} rz={9 * choc * Math.sin(f * 1.9)}><Forme d={rect(-70, -56, 140, 112, 8)} c="#7A5E54" /><path d="M-40 30L-14 -14L8 14L26 -8L46 30Z" fill="#5FA36F" /><circle cx={26} cy={-26} r={11} fill="#FFD08A" /></Ob>
            {[0, 1, 2].map((i) => { const u = prog(f, T.slam + i * 5, 26, ease.out); return u <= 0 || u >= 1 ? null : <Ob key={i} x={460} y={-360} z={-60} o={(1 - u) * 0.8}><path d={`M${-60 - 420 * u} ${-120 - 160 * u}Q${-130 - 480 * u} 0 ${-60 - 420 * u} ${120 + 160 * u}`} stroke="#FF9A8A" strokeWidth={12} fill="none" strokeLinecap="round" /></Ob>; })}
            <Ob x={0} z={-10} s={0.98}><Lit w={760} couette="#4A4A8E" f={f}><g transform={`translate(-70 ${-190 + 4 * choc}) rotate(-90)`}><Perso {...LEA} sansJambes temps={f} s={1.24} pose={{ h: 30, torse: -4, cou: mix(16, 0, dort), tete: mix(18, 0, dort), bd: [4, 8] }} l={LUNE} /></g></Lit></Ob>
            <Ob x={-20} y={-244} z={30} rz={-14} s={0.62}><Doudou l={LUNE} /></Ob>
          </Lieu>
          {/* la maison coupée en deux : elle dort en haut, ils se réconcilient en bas */}
          <Lieu cam={cam} x={X.maison} portee={2200}>
            <Lune x={-360} y={-1500} z={-1500} r={100} /><Ob x={620} z={-300}><Arbre f={f} s={1.4} g={3} l={LUNE} /></Ob>
            <Ob y={-930} z={-20}><Forme d={poly([[-470, 10], [0, -270], [470, 10]])} c="#2A2344" l={LUNE} /></Ob>
            <Ob y={-468}><Boite id="h33" w={800} h={460} c="#2E3262" lum="#8E97D8" k={0.62} papier="pois"><g transform="translate(-60 0) scale(0.7)"><Lit w={640} couette="#4A4A8E" f={f} bosse={1}><g transform="translate(-50 -190) rotate(-90)"><Perso {...LEA} sansJambes temps={f} s={1.2} pose={{ h: 30, bd: [4, 8] }} l={LUNE} /></g></Lit></g><g transform="translate(300 0) scale(0.6)"><Doudou l={LUNE} /></g></Boite></Ob>
            <Ob><Boite id="k33" w={800} h={460} c="#5A3A3E" lum="#FFB870" k={1} papier="carrelage"><g transform="translate(-250 0) scale(0.6)"><Evier f={f} w={420} /></g><g transform="translate(60 0) scale(0.6)"><g transform="translate(-52 0)"><Perso {...MAMAN} temps={f} pose={souffle(POSES.etreint, f, 1)} l={LUM} /></g><g transform="translate(62 0)"><Perso {...PAPA} miroir pose={souffle(POSES.etreint, f, 2)} l={LUMG} /></g></g></Boite></Ob><Lueur x={60} y={-220} z={20} r={330} o={0.4} />
          </Lieu>
          {/* elle n'a eu que la première moitié de l'histoire */}
          <Lieu cam={cam} x={X.livre}>
            <Piece id="i33" papier="uni" c="#4A2E3A" ly={-440} k={0.9} /><Lueur y={-420} z={-40} r={560} o={0.44} />
            <Ob y={-230} z={0}><LivreOuvert s={1.02} dechire={arrache} g={<g transform="translate(0 -10) scale(0.42)"><g transform="translate(-110 0)"><Perso {...MAMAN} miroir pose={POSES.brasCroises} /></g><g transform="translate(110 0)"><Perso {...PAPA} pose={POSES.brasCroises} /></g></g>} d={<g transform="translate(0 -10) scale(0.42)"><g transform="translate(-50 0)"><Perso {...MAMAN} pose={POSES.etreint} /></g><g transform="translate(62 0)"><Perso {...PAPA} miroir pose={POSES.etreint} l={LUMG} /></g></g>} /></Ob>
            <Ob y={-190} z={-20}><Table w={860} h={210} /></Ob>
          </Lieu>
          {/* un jour elle aimera quelqu'un comme elle vous a vus faire : son ombre a déjà grandi */}
          <Lieu cam={cam} x={X.ombre} portee={1600}>
            <Piece id="j33" papier="uni" c="#7A4A3E" lx={60} ly={-520} k={1.05} lum="#FFC070" />
            <Faisceau x={-470} y={-160} z={-60} h={900} a={60} b={760} rz={-104} o={0.2} />
            <Ob x={-460} y={0} z={60} s={0.5}><Lampe h={420} /></Ob><Lueur x={-460} y={-210} z={64} r={300} o={0.6} />
            {/* l'ombre sur le mur : une adulte, et quelqu'un en face d'elle */}
            <Ob x={150} y={-40} z={-440} s={1.16} o={0.62}><g style={{ filter: 'brightness(0.16) saturate(1.3)' }}><g transform="translate(-110 0)"><Perso sexe="f" cheveux="queue" temps={f} pose={souffle(melangePose({ ...POSES.debout }, { ...POSES.debout, torse: 6, bd: [66, 14] }, geste), f, 1)} /></g><g transform="translate(190 0)"><Perso sexe="h" miroir pose={souffle(melangePose({ ...POSES.debout, cou: 8, tete: 12 }, { ...POSES.debout, torse: 4, bd: [58, 20] }, geste), f, 2)} /></g></g></Ob>
            <Ob x={-190} z={60}><Perso {...LEA} temps={f} s={1.24} pose={souffle(melangePose({ ...POSES.debout }, { ...POSES.debout, torse: 6, bd: [66, 14] }, geste), f, 1)} l={LUMG} /></Ob>
            <Ob x={30} y={10} z={64} s={0.86}><Doudou l={LUMG} /></Ob>
          </Lieu>
          {/* qu'elle voie aussi le câlin */}
          <Lieu cam={cam} x={X.calin} portee={1700} sol={<Flaque r={680} o={0.5} />}>
            <Piece id="k33b" w={2000} papier="rayures" c="#5E3640" ly={-620} k={1.02} motif={0.16} /><Ob x={410} z={-180}><Lampe /></Ob><Lueur x={410} y={-560} z={-170} r={460} o={0.44} />
            <Ob x={mix(-190, -44, serre)} z={-40}><Perso {...MAMAN} miroir={serre < 0.2} temps={f} pose={souffle(melangePose({ ...POSES.brasCroises }, POSES.etreint, serre), f, 1)} l={LUM} /></Ob>
            <Ob x={mix(210, 74, serre)} z={-36}><Perso {...PAPA} miroir={serre > 0.2} pose={souffle(melangePose({ ...POSES.brasCroises }, POSES.etreint, serre), f, 2)} l={LUMG} /></Ob>
            <Ob x={mix(-330, -190, prog(f, T.calin + 4, 34, ease.std))} y={20} z={80}><Perso {...LEA} temps={f} s={1.2} pose={souffle(melangePose({ ...POSES.debout, bd: [20, 90] }, { ...POSES.debout, torse: 8, bd: [70, 14], bg: [64, 20], tete: -10 }, prog(f, T.calin + 6, 30, ease.std)), f, 3)} l={LUM} /></Ob>
            <Lueur x={20} y={-430} z={-30} r={420} o={0.4 * serre} />{Array.from({ length: 5 }, (_, i) => { const u = prog(f, T.calin + 4 + i * 6, 50); return u <= 0 || u >= 1 ? null : <Ob key={i} x={20 + (hasard(i) - 0.5) * 260} y={-640 - 150 * u} z={20} s={0.26 + 0.12 * hasard(i + 3)} o={Math.sin(Math.PI * u) * 0.9}><path d={COEUR} fill="#FF9AA8" /></Ob>; })}
          </Lieu>
          <Poussieres cam={cam} f={f} x={cam.x} o={0.5} />
        </>
      );
    }}
  </Film>
);
