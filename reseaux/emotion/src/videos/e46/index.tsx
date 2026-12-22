import React from 'react';
import * as q from './cues';
import { CYCLE, T, X } from './cues';
import { ease, Film, Lieu, mix, Ob, prog, type PropsCadre } from '../../nuit/film';
import { ciel, CIELS } from '../../nuit/tournage';
import { Etoiles, Flaque, Lueur, Lune, Poussieres } from '../../nuit/ambiance';
import { Chaise, Fenetre, Horloge, Lampe, Table, Tel } from '../../nuit/interieur';
import { Boite, Piece } from '../../nuit/pieces';
import { Arbre, Immeubles } from '../../nuit/exterieur';
import { Poudre } from '../../nuit/objets2';
import { Parole } from '../../nuit/objets3';
import { Bascule, Envoi, Pouce, TelPlat } from '../../nuit/objets7';
import { Perso, POSES, souffle, type PropsPerso } from '../../nuit/perso';
import { Forme, LUM, LUMG, LUNE, rect } from '../../nuit/trait';
import { POLICE } from '../../lib/theme';

const TOI = { sexe: 'f', cheveux: 'long', haut: '#A8485E' } satisfies PropsPerso;
const EUX = { sexe: 'h', haut: '#3E6A8A' } satisfies PropsPerso;
const PHRASE = 'I miss you';
/** Ce qui est écrit à l'image f : tapé, tenu, effacé. */
const tape = (f: number, t0 = -9, n = 3) => { const u = f - t0, i = Math.floor(u / CYCLE); if (u < 0 || i >= n) return ''; const v = u - i * CYCLE; return PHRASE.slice(0, v < 13 ? Math.ceil((v / 12) * 10) : v < 17 ? 10 : Math.max(0, 10 - Math.ceil((v - 16) * 1.3))); };
const Champ: React.FC<{ t: string; f: number }> = ({ t, f }) => <g><rect x={-136} y={-36} width={272} height={72} rx={36} fill="#24305A" stroke="#6E8AE0" strokeWidth={3} /><text x={-108} y={13} fontFamily={POLICE.titre} fontWeight={600} fontSize={42} fill="#F3EBD8">{t}<tspan fill="#FFB36B" opacity={f % 16 < 9 ? 1 : 0.15}>|</tspan></text></g>;

export const Video: React.FC<PropsCadre> = (p) => (
  <Film {...p} q={q} ciel={(f) => ciel(f, [[0, CIELS.profond], [T.manque, CIELS.nuit], [T.cote, CIELS.profond], [T.eux, CIELS.nuit], [T.promets, CIELS.profond], [T.vieux, CIELS.or], [T.regret + 14, CIELS.profond]])} derriere={(f, cam) => <Etoiles cam={cam} f={f} o={0.8 * (prog(f, T.manque - 6, 12) - prog(f, T.cote - 6, 10) + prog(f, T.eux - 6, 12) - prog(f, T.deux - 6, 12))} />}>
    {(f, cam) => {
      const hesite = 0.5 + 0.5 * Math.sin(f * 0.16), recule = prog(f, T.non - 2, 18, ease.std), allume = prog(f, T.regret + 32, 8);
      return (
        <>
          {/* tapé trois fois, effacé trois fois */}
          <Lieu cam={cam} x={X.tel}>
            <Lueur y={-330} z={-30} r={560} o={0.5} c="#7F9BE0" />
            <Ob y={-330} z={0} s={1.5}><Tel fond="#121A34"><circle cx={0} cy={-226} r={34} fill="#3E6A8A" /><rect x={-52} y={-178} width={104} height={12} rx={6} fill="#5D78B8" opacity={0.7} />{[0, 1, 2].map((i) => <rect key={i} x={i === 1 ? -20 : -130} y={-130 + i * 62} width={150} height={44} rx={22} fill={i === 1 ? '#33457E' : '#20294C'} />)}<g transform="translate(0 118)"><Champ t={tape(f)} f={f} /></g>{[0, 1, 2].map((r) => <g key={r}>{Array.from({ length: 9 - r }, (_, i) => <rect key={i} x={-132 + r * 15 + i * 30} y={182 + r * 38} width={24} height={30} rx={6} fill="#2A3560" opacity={0.6 + 0.4 * ((f + i * 3 + r) % 9 === 0 && tape(f) !== '' ? 1 : 0)} />)}</g>)}</Tel></Ob>
            {[0, 1, 2].map((i) => { const t0 = -9 + i * CYCLE + 17, u = prog(f, t0, 60, (t) => t), tard = prog(f, T.efface + i * 10, 34, (t) => t); return u <= 0 ? null : <Ob key={i} x={[-300, 300, -290][i]} y={-330 + [-120, 40, 190][i] - 20 * u} z={60} rz={[-7, 6, 5][i]}><g opacity={Math.min(1, u * 5) * (1 - prog(f, T.efface + i * 10, 16))} transform="scale(0.62)"><Parole t={PHRASE} c="#8FA8E8" /></g>{tard > 0 && <g transform="translate(0 40)"><Poudre u={tard} h={100} w={210} c="#9FB4F0" n={44} g={i} /></g>}</Ob>; })}
          </Lieu>
          {/* tu me manques */}
          <Lieu cam={cam} x={X.rebord} sol={<Flaque x={60} r={420} o={0.3} c="#9FB8FF" />}>
            <Piece id="b46" papier="uni" c="#20284A" lum="#9FB8FF" lx={120} ly={-560} k={0.8} />
            <Ob x={120} y={-500} z={-200}><Fenetre w={520} h={640} ciel={['#0C1430', '#2E3E72']} id="fb46" carreaux={[2, 2]}><circle cx={150} cy={-170} r={46} fill="#F3EBD8" /></Fenetre></Ob><Ob x={120} y={-176} z={-190}><Forme d={rect(-330, 0, 660, 176, 8)} c="#3A4470" l={LUNE} /></Ob>
            <Ob x={-40} y={14} z={-150}><Perso {...TOI} temps={f} pose={souffle(POSES.assisTelephone, f, 1)} l={LUNE} tient={<g><rect x={-15} y={-54} width={30} height={60} rx={7} fill="#CFE0FF" /></g>} /></Ob>
            <Lueur x={60} y={-420} z={-140} r={190} o={0.5} c="#BFD6FF" />
          </Lieu>
          {/* de leur côté : rien */}
          <Lieu cam={cam} x={X.table} sol={<Flaque r={460} o={0.16} c="#9FB8FF" />}>
            <Piece id="c46" papier="rayures" c="#1C2240" lum="#8FA8E8" lx={-200} ly={-600} k={0.5} /><Ob x={250} y={-640} z={-300}><Horloge r={70} heure={1.2} l={LUNE} /></Ob><Ob x={-330} z={-120}><Lampe h={560} k={0} l={LUNE} /></Ob>
            <Ob x={300} z={-60}><Chaise dossier="d" l={LUNE} /></Ob><Ob z={0}><Table w={640} h={270} l={LUNE} c="#3A3F66" /></Ob><Ob x={0} y={-296} z={20} s={0.9}><TelPlat k={0} /></Ob>
          </Lieu>
          {/* deux fenêtres allumées, à quelques rues l'une de l'autre */}
          <Lieu cam={cam} x={X.ville} portee={2600}>
            <Lune x={240} y={-660} z={-1200} r={64} /><Ob z={-700} y={60}><Immeubles w={5200} g={21} haut={760} allumees={0.12} f={f} c="#1A2244" /></Ob>
            {([[640, EUX, 'v', '#5A3E40', '#FFC98A'], [-640, TOI, 'w', '#2C4A66', '#BFE0FF']] as const).map(([x, st, id, mur, lum], i) => <Ob key={id} x={x} y={60} z={-60}><Forme d={rect(-400, -940, 800, 1000, 0)} c="#1E2750" l={LUNE} />{[-1, 1].map((s) => [-760, -200].map((y) => <rect key={`${s}${y}`} x={s * 322 - 40} y={y} width={80} height={110} fill="#12182F" />))}<g transform="translate(0 -150)"><Boite id={`${id}46`} w={520} h={660} c={mur} lum={lum} ly={-500} papier={i ? 'rayures' : 'pois'}><g transform="translate(-10 0) scale(0.84)"><Chaise /><Perso {...st} miroir={i === 1} temps={f} pose={souffle(POSES.assisTelephone, f, i)} l={LUM} tient={<rect x={-15} y={-54} width={30} height={60} rx={7} fill="#CFE0FF" />} /></g></Boite></g></Ob>)}
            <Ob x={640} y={-672} z={30} s={1.1}><g opacity={prog(f, T.eux + 4, 10)}><Champ t={tape(f, T.eux + 8, 3)} f={f} /></g></Ob><Ob x={-640} y={-672} z={30} s={1.1}><g opacity={prog(f, T.rues + 24, 10)}><Champ t={tape(f, T.rues + 34, 3)} f={f} /></g></Ob>
          </Lieu>
          {/* chacun tient la phrase dont l'autre a besoin */}
          <Lieu cam={cam} x={X.dos} sol={<Flaque r={560} o={0.3} />}>
            <Lueur x={-250} y={-470} z={-60} r={360} o={0.4} /><Lueur x={250} y={-470} z={-60} r={360} o={0.4} />
            <Ob z={-20}><Forme d={rect(-16, -800, 32, 800, 4)} c="#3A4470" l={LUNE} /></Ob>
            <Ob x={-110} z={10}><Perso {...TOI} miroir temps={f} pose={souffle({ ...POSES.baisseTete, torse: -2, bd: [40, 70], bg: [36, 74] }, f, 1)} l={LUMG} /></Ob><Ob x={110} z={10}><Perso {...EUX} pose={souffle({ ...POSES.baisseTete, torse: -2, bd: [40, 70], bg: [36, 74] }, f, 2)} l={LUM} /></Ob>
            {[-1, 1].map((s) => <Ob key={s} x={s * 306} y={-420 + 5 * Math.sin(f * 0.08 + s)} z={30} s={mix(0.6, 0.7, prog(f, T.phrase - 4, 12, ease.back))}><Parole t={PHRASE} c="#FFC98A" queue={s < 0 ? 'd' : 'g'} w={250} taille={46} /></Ob>)}
          </Lieu>
          {/* le pouce au-dessus d'« envoyer » */}
          <Lieu cam={cam} x={X.bouton}>
            <Lueur y={-520} z={-30} r={560} o={0.5} c="#6E8AE0" /><Ob y={-330} z={-20}><Forme d={rect(-430, -420, 860, 1300, 70)} c="#0E1428" l={LUNE} /><rect x={-390} y={-380} width={780} height={1220} rx={50} fill="#141C38" /></Ob>
            <Ob x={-90} y={-560} z={0} s={1.7}><Champ t={PHRASE} f={f} /></Ob><Ob x={270} y={-560} z={0}><Envoi r={76} k={1 - 0.5 * recule} /></Ob>
            <Ob x={mix(272, 330, recule)} y={-520 + 26 * hesite * (1 - recule) + 150 * recule + 3 * Math.sin(f * 0.9)} z={50} rz={-8 + 6 * recule} s={0.8}><Pouce c="#8A6058" /></Ob>
          </Lieu>
          {/* vieux, à la fenêtre */}
          <Lieu cam={cam} x={X.vieux} sol={<Flaque x={-40} r={560} o={0.46} />}>
            <Piece id="g46" papier="lambris" c="#5A4038" lx={220} ly={-560} k={1} /><Ob x={230} y={-510} z={-200}><Fenetre w={380} h={560} ciel={['#8A5A5E', '#FFC98A']} id="fg46" rideau={0.3}><g transform="translate(60 260) scale(0.5)"><Arbre f={f} /></g></Fenetre></Ob><Lueur x={230} y={-480} z={-190} r={560} o={0.5} />
            <Ob x={-90} z={0}><Bascule a={2.6 * Math.sin(f * 0.07)}><Perso sexe="h" haut="#6A7A5E" age pose={souffle({ ...POSES.assis, h: 200, torse: -8, cou: 4, tete: -2, bd: [26, 44], bg: [20, 48], jd: [84, 78], jg: [80, 76] }, f, 1)} l={LUMG} /></Bascule></Ob>
          </Lieu>
          {/* et la table d'avant : l'écran s'allume */}
          <Lieu cam={cam} x={X.fin} sol={<Flaque r={460} o={0.16 + 0.3 * allume} c="#BFD6FF" />}>
            <Piece id="h46" papier="rayures" c="#1C2240" lum="#BFD6FF" lx={0} ly={-420} k={0.45 + 0.75 * allume} /><Ob x={300} z={-60}><Chaise dossier="d" l={LUNE} /></Ob><Ob z={0}><Table w={640} h={270} l={LUNE} c="#3A3F66" /></Ob>
            <Lueur y={-320} z={6} r={460} o={0.9 * allume} c="#BFD6FF" /><Ob x={0} y={-296} z={20} s={0.9}><TelPlat k={allume} t={PHRASE} /></Ob>
          </Lieu>
          <Poussieres cam={cam} f={f} x={cam.x} o={0.35} />
        </>
      );
    }}
  </Film>
);
