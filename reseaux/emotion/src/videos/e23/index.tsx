import React from 'react';
import * as q from './cues';
import { T, X } from './cues';
import { ease, Film, hasard, Lieu, mix, Ob, prog, type PropsCadre } from '../../nuit/film';
import { ciel, CIELS } from '../../nuit/tournage';
import { Etoiles, Flaque, Lueur, Lune, Poussieres } from '../../nuit/ambiance';
import { Canape, Fauteuil, Fenetre, Lampe, LitDessus, Table, Tasse, Tel, Valise } from '../../nuit/interieur';
import { Boite, Piece, Tele } from '../../nuit/pieces';
import { Baignoire, Evier } from '../../nuit/objets';
import { Bocal, Etincelle, Icone, Outils, Rocher } from '../../nuit/objets2';
import { marche, melangePose, Perso, POSES, souffle, type PropsPerso } from '../../nuit/perso';
import { Forme, LUM, LUMG, LUNE, poly, rect } from '../../nuit/trait';

const ELLE = { sexe: 'f', cheveux: 'long', haut: '#C2606E' } satisfies PropsPerso;
const LUI = { sexe: 'h', haut: '#34588E' } satisfies PropsPerso;
/** Une pièce de la maison ouverte : éteinte, puis allumée avec quelqu'un dedans. */
const Pce: React.FC<{ id: string; x: number; y: number; k: number; c: string; lum?: string; papier?: 'uni' | 'rayures' | 'carrelage' | 'pois' | 'lambris'; children?: React.ReactNode }> = ({ id, x, y, k, c, lum = '#FFB870', papier = 'uni', children }) => <Ob x={x} y={y}><Boite id={id} w={452} h={400} c={c} lum={lum} k={0.36 + 0.7 * k} papier={papier}><g opacity={k}>{children}</g></Boite></Ob>;

export const Video: React.FC<PropsCadre> = (p) => (
  <Film {...p} q={q} ciel={(f) => ciel(f, [[0, CIELS.nuit], [T.bain, CIELS.profond], [T.nom, CIELS.chaud], [T.dort, CIELS.chambre], [T.dis, CIELS.or], [T.poche, CIELS.profond], [T.soir, CIELS.chaud]])} derriere={(f, cam) => <Etoiles cam={cam} f={f} o={0.9 * (1 - prog(f, T.bain - 10, 14))} />}>
    {(f, cam) => {
      const al = (i: number) => prog(f, T.pleine - 6 + i * 6, 6, ease.out), parti = prog(f, T.dis + 6, 40, ease.std), tombe = prog(f, T.leve + 6, 14, ease.in), garde = prog(f, T.poche + 4, 34, ease.std);
      const tourne = f > T.lourd - 8, pose = prog(f, T.repare + 2, 26, ease.std), assis = prog(f, T.repare + 6, 40, ease.std);
      return (
        <>
          {/* une maison ouverte : vide, puis pleine */}
          <Lieu cam={cam} x={X.maison} portee={1900}>
            <Lune x={-430} y={-1330} z={-1500} r={110} /><Lueur y={-600} z={-300} r={1100} c="#7F9BE0" o={0.26} />
            <Ob z={-6}><Forme d={poly([[-520, -1206], [0, -1500], [520, -1206]])} c="#2A2344" l={LUNE} /><Forme d={rect(280, -1440, 90, 190, 6)} c="#3A2F50" l={LUNE} /></Ob>
            <Pce id="h1" x={-230} y={0} k={al(0)} c="#33263E" papier="carrelage"><g transform="translate(-60 0) scale(0.5)"><Evier f={f} eau={1} /></g><g transform="translate(110 0) scale(0.47)"><Perso {...LUI} miroir pose={souffle({ ...POSES.tendMain, bd: [50, 30] }, f, 1)} l={LUMG} /></g></Pce>
            <Pce id="h2" x={230} y={0} k={al(1)} c="#26305A" lum="#8FB4FF"><g transform="translate(120 0) scale(0.5)"><Tele f={f} w={300} /></g><g transform="translate(-90 0) scale(0.46)"><Fauteuil /><Perso sexe="h" age haut="#5E7A6A" y={-10} x={10} pose={souffle(POSES.assis, f, 2)} l={LUNE} /></g></Pce>
            <Pce id="h3" x={-230} y={-402} k={al(2)} c="#3E2A44" papier="pois"><g transform="translate(-70 0) scale(0.5)"><Perso sexe="h" enfant haut="#C08A4A" pose={marche(f, 1.4)} l={LUM} s={1.15} /></g><g transform="translate(90 0) scale(0.5)"><Perso sexe="f" enfant cheveux="queue" haut="#5E7A6A" pose={marche(f + 12, 1.4)} l={LUM} s={1.1} /></g></Pce>
            {/* et elle, au milieu */}
            <Pce id="h4" x={230} y={-402} k={0.42 * al(3)} c="#241F3C" lum="#8E97B8"><g transform="translate(0 0) scale(0.5)"><Perso {...ELLE} temps={f} pose={souffle({ ...POSES.debout, cou: 12, tete: 18 }, f, 3)} l={LUNE} /></g></Pce>
            <Pce id="h5" x={-230} y={-804} k={al(4)} c="#2A3358" papier="carrelage" lum="#BFD6FF"><g transform="translate(10 0) scale(0.5)"><Baignoire f={f} /></g></Pce>
            <Pce id="h6" x={230} y={-804} k={al(2)} c="#3A2838" papier="rayures"><g transform="translate(20 0) scale(0.46)"><Canape w={640} /><Perso sexe="f" cheveux="carre" haut="#4A6A9A" x={-60} y={-10} pose={souffle(POSES.assisTelephone, f, 4)} l={LUM} tient={<Tel s={0.15} fond="#DCE8FF" />} /></g></Pce>
            {/* un cercle froid autour d'elle, dans la maison pleine */}
            <Lueur x={230} y={-560} z={30} r={230} c="#7F9BE0" o={0.34 * prog(f, T.personne - 6, 24)} />
          </Lieu>
          {/* deux brosses à dents dans le même verre */}
          <Lieu cam={cam} x={X.bain}>
            <Piece id="b23" papier="carrelage" c="#2C3A62" lum="#DCE8FF" ly={-620} k={0.8} motif={0.24} />
            <Ob y={-560} z={-400}><Forme d={rect(-230, -330, 460, 420, 20)} c="#5A6694" l={LUNE} /><rect x={-206} y={-306} width={412} height={372} rx={12} fill="#1A2348" /><path d="M-150 -306L-206 -120V-306Z M60 -306L-60 66H20L140 -306Z" fill="#FFFFFF" opacity={0.07} /></Ob>
            <Ob y={-300} z={-60}><Forme d={rect(-520, -4, 1040, 46, 14)} c="#8E9AC8" l={LUM} /></Ob>
            <Ob y={-300} z={-40} s={1.5}>{[-1, 1].map((s) => <g key={s} transform={`translate(${s * 10} -20) rotate(${s * 15})`}><rect x={-7} y={-190} width={14} height={190} rx={6} fill={s < 0 ? '#E4637C' : '#5E8AD0'} /><rect x={s < 0 ? -26 : 6} y={-194} width={20} height={48} rx={5} fill="#F4F6FF" /></g>)}<path d="M-58 -124L-46 0H46L58 -124Z" fill="#BFD6FF" opacity={0.3} stroke="#DCE8FF" strokeWidth={4} strokeOpacity={0.7} /></Ob>
          </Lieu>
          {/* un seul nom sur la boîte */}
          <Lieu cam={cam} x={X.nom} sol={<Flaque r={460} o={0.36} />}>
            <Ob z={-360}><Forme d={rect(-900, -1300, 1800, 1300)} c="#4A3038" l={LUM} />{Array.from({ length: 12 }, (_, i) => <path key={i} d={`M-900 ${-80 - i * 104}H900`} stroke="#6A4650" strokeWidth={5} opacity={0.5} />)}</Ob>
            <Ob y={-470} z={-300} s={1.3}><Forme d={rect(-230, -170, 460, 330, 20)} c="#2E3A62" l={LUM} /><rect x={-150} y={-120} width={300} height={26} rx={13} fill="#0E1226" /><rect x={-170} y={-40} width={340} height={120} rx={10} fill="#E9DEC8" /><text y={42} textAnchor="middle" fontFamily="Fraunces" fontWeight={700} fontSize={72} fill="#3A2226">Miller</text></Ob><Lueur y={-760} z={-260} r={520} o={0.44} />
          </Lieu>
          {/* dormir comme un invité */}
          <Lieu cam={cam} x={X.lit}>
            <Lueur x={200} y={-560} z={-120} r={860} c="#5D78B8" o={0.3} />
            <Ob x={-60} y={-318} s={0.74} rz={3}><LitDessus f={f} ecart={1} dos couette="#33406E" /></Ob>
            <Ob x={410} y={-60} z={60} s={1.05}><Valise /></Ob>
            {/* les nuits passent */}
            {[0, 1, 2, 3, 4].map((i) => { const u = prog(f, T.nuit - 4 + i * 8, 12, ease.out); return <Ob key={i} x={-380 + i * 190} y={-790 - 26 * Math.sin((i / 4) * Math.PI)} z={-80} o={u}><circle r={32} fill="#F3EBD8" /><circle cx={-42 + i * 21} r={32} fill="#10152E" opacity={i === 2 ? 0 : 0.94} /></Ob>; })}
          </Lieu>
          {/* une petite chose, dite à quelqu'un qui ne lève pas la tête */}
          <Lieu cam={cam} x={X.petit} sol={<Flaque r={620} o={0.4} />}>
            <Piece id="t23" papier="lambris" c="#4A3038" ly={-640} lx={-220} k={0.9} lum="#FFC080" />
            <Ob x={-240} y={-600} z={-440}><Fenetre id="w23" w={300} h={380} ciel={['#5A5A9E', '#FFC080']} rideau={0.5} cr="#8A5A52" /></Ob>
            <Ob x={-260}><Perso {...ELLE} temps={f} pose={souffle({ ...POSES.assis, torse: mix(10, 4, tombe), tete: mix(-2, 14, tombe), bd: [mix(56, 34, tombe), 40] }, f, 1)} l={LUM} /></Ob>
            <Ob x={260}><Perso {...LUI} miroir pose={souffle({ ...POSES.assisTelephone, cou: 24, tete: 30 }, f, 2)} l={{ c: '#CFE0FF', f: '#5D78B8', dx: -4 }} tient={<g transform="rotate(-24)"><Tel s={0.14} fond="#DCE8FF" /></g>} /></Ob>
            <Ob z={60}><Table w={420} h={268} /></Ob><Ob x={-110} y={-280} z={74}><Tasse f={f} s={0.7} /></Ob><Ob x={80} y={-280} z={74}><Tasse f={f + 8} s={0.7} c="#4A6A8A" k={0.3} /></Ob>
            <Ob x={mix(-150, 90, parti)} y={mix(mix(-520, -560, parti), -300, tombe * tombe)} z={96} s={1.1}><Etincelle f={f} k={1 - 0.85 * tombe} /></Ob>
          </Lieu>
          {/* garder pour soi, puis tout garder */}
          <Lieu cam={cam} x={X.garde} sol={<Flaque x={-60} r={480} o={0.36} />}>
            <Lueur x={110} y={-300} z={-60} r={mix(120, 480, prog(f, T.tout, 60))} o={0.6} />
            <Ob x={-150}><Perso {...ELLE} temps={f} pose={souffle({ ...POSES.debout, torse: 8, cou: 14, tete: 16, bd: [38, 52] }, f, 1)} l={LUM} /></Ob>
            <Ob x={-20} y={0} z={-60}><Table w={420} h={230} /></Ob><Ob x={90} y={-244} z={-40} s={1.15}><Bocal f={f} n={1 + 25 * prog(f, T.tout - 4, 70, ease.std)} /></Ob>
            <Ob x={mix(-60, 90, garde)} y={mix(-560, -400, garde) - 120 * Math.sin(Math.PI * garde)} z={20} o={1 - prog(f, T.poche + 32, 8)}><Etincelle f={f} k={0.6} s={mix(0.9, 0.4, garde)} /></Ob>
            {Array.from({ length: 12 }, (_, i) => { const u = prog(f, T.tout - 8 + i * 5, 26, ease.in); return u <= 0 || u >= 1 ? null : <Ob key={i} x={mix((hasard(i) - 0.5) * 1100, 90, u)} y={mix(-500 - 420 * hasard(i + 3), -470, u)} z={30} s={0.42}><Etincelle f={f + i * 9} k={0.8} /></Ob>; })}
          </Lieu>
          {/* une seule question */}
          <Lieu cam={cam} x={X.question} sol={<Flaque r={620} o={0.42} />}>
            <Piece id="q23" papier="feuilles" c="#38263A" lx={-330} ly={-600} k={0.8} />
            <Ob x={-470} z={-120}><Lampe /></Ob><Lueur x={-470} y={-560} z={-110} r={460} o={0.46} />
            {/* ce n'est ni le dîner, ni les enfants, ni les factures */}
            {([['coeur', T.diner], ['gens', T.enfants], ['piece', T.factures]] as const).map(([t, k], i) => { const u = prog(f, k - 8, 10, ease.back), s = prog(f, k + 14, 16, ease.in); return <Ob key={i} x={-200 + i * 200} y={-810 + 700 * s * s} z={40} s={u * 0.95} rz={-40 * s} o={1 - s}><circle r={78} fill="#1B2348" stroke="#8E97B8" strokeWidth={5} />{i === 0 ? <g fill="none" stroke="#EAF1FF" strokeWidth={8} strokeLinecap="round" strokeLinejoin="round"><path d="M-40 -8H40V12Q40 34 18 34H-18Q-40 34 -40 12ZM-54 -8H54M-14 -26V-40M14 -26V-40" /></g> : <Icone t={t} c="#EAF1FF" e={8} />}</Ob>; })}
            {/* ce qu'elle porte */}
            <Ob x={mix(96, 480, pose)} y={mix(-388, 0, ease.in(pose))} z={mix(-20, 40, pose)} rz={-14 * (1 - pose)} s={0.84}><Rocher s={0.94} /></Ob>
            <Ob x={mix(170, 300, assis)} y={0} z={10}><Perso {...ELLE} miroir={assis > 0.4} temps={f} pose={souffle(melangePose({ ...POSES.debout, torse: 16, cou: 16, tete: 18, bd: [-6, 20], bg: [-10, 24], jd: [6, 14], jg: [-6, 16] }, { ...POSES.assisSol, tete: 8 }, assis), f, 1)} l={assis > 0.4 ? LUMG : LUM} /></Ob>
            <Ob x={mix(-210, 14, assis)} z={14}><Perso {...LUI} pose={souffle(melangePose({ ...POSES.debout, tete: tourne ? 6 : 0, torse: tourne ? 3 : 0, bd: [10, 16] }, { ...POSES.assisSol, tete: 8 }, assis), f, 2)} l={LUM} /></Ob>
            <Ob x={-150} y={0} z={90} o={prog(f, T.lourd, 14)} s={0.7}><Outils /></Ob>
            <Lueur x={150} y={-240} z={90} r={440} o={0.44 * assis} />
          </Lieu>
          <Poussieres cam={cam} f={f} x={cam.x} o={0.5} />
        </>
      );
    }}
  </Film>
);
