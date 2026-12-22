import React from 'react';
import * as q from './cues';
import { T, X } from './cues';
import { bosse, ease, Film, Lieu, mix, Ob, prog, type PropsCadre } from '../../nuit/film';
import { ciel, CIELS } from '../../nuit/tournage';
import { Etoiles, Flaque, Lueur, Poussieres } from '../../nuit/ambiance';
import { Carton, Chaise, Etagere, Lampe, Plante, Table, Tasse } from '../../nuit/interieur';
import { Boite, Piece } from '../../nuit/pieces';
import { Parole } from '../../nuit/objets3';
import { Livres, PhotoRatee } from '../../nuit/objets8';
import { geste, GESTES, Main } from '../../nuit/mains';
import { marche, melangePose, Perso, POSES, souffle, type Pose, type PropsPerso } from '../../nuit/perso';
import { Forme, LUM, LUMG, LUNE, rect } from '../../nuit/trait';

const ELLE = { sexe: 'f', cheveux: 'long', haut: '#C2606E' } satisfies PropsPerso;
const LUI = { sexe: 'h', haut: '#3E6A8A' } satisfies PropsPerso;
const PORTE_L: Pose = { ...POSES.debout, bd: [18, 74], bg: [12, 80] };
/** L'abat-jour porté à bout de bras. */
const LampeEnMain: React.FC = () => <g transform="translate(0 -20)"><path d="M0 190V-190" stroke="#6A4A3A" strokeWidth={16} strokeLinecap="round" /><Forme d="M-46 190H46L30 170H-30Z" c="#6A4A3A" /><Forme d="M-56 -300H56L100 -160H-100Z" c="#D9A85E" /></g>;

export const Video: React.FC<PropsCadre> = (p) => (
  <Film {...p} q={q} ciel={(f) => ciel(f, [[0, CIELS.orage], [T.avril, CIELS.chaud], [T.tous, CIELS.braise], [T.assis, CIELS.chaud], [T.soir, CIELS.nuit], [T.carton, CIELS.chaud]])} derriere={(f, cam) => <Etoiles cam={cam} f={f} o={0.4 * (1 - prog(f, T.avril - 8, 10))} />}>
    {(f, cam) => {
      const poli = prog(f, T.poli - 2, 16, ease.std), tend = prog(f, T.tous + 2, 34, ease.std), assis = prog(f, T.assis - 6, 24, ease.std), rit = prog(f, T.rire - 10, 16), ouvre = prog(f, T.carton + 6, 22, ease.std), range = prog(f, T.carton + 22, 24, ease.std);
      const secoue = 5 * Math.sin(f * 1.1) * rit * (0.6 + 0.4 * Math.sin(f * 0.13));
      return (
        <>
          {/* les voisins du dessus : on les entend, dessous */}
          <Lieu cam={cam} x={X.etages} portee={1700}>
            <Ob z={-90}><Forme d={rect(-520, -1560, 1040, 1620, 0)} c="#24305A" l={LUNE} /></Ob>
            <Ob x={0} y={-10} z={-40}><Boite id="ba50" w={760} h={560} c="#33456E" lum="#BFD6FF" ly={-380} papier="rayures" k={0.7}><g transform="translate(-30 0) scale(0.76)"><Chaise /><Perso sexe="h" haut="#5E8A6A" age pose={souffle({ ...POSES.assis, cou: -10, tete: -26, bd: [24, 50] }, f, 3)} l={LUNE} /></g><g transform="translate(200 0) scale(0.7)"><Table w={220} h={260} /><g transform="translate(0 -262)"><Tasse f={f} /></g></g></Boite></Ob>
            <Ob x={2 * bosse(f, 14, 4)} y={-620} z={-40}><Boite id="bb50" w={760} h={600} c="#6A3E3E" lum="#FFB070" ly={-430} papier="losanges"><g transform="translate(-170 0) scale(0.82)"><Perso {...ELLE} miroir temps={f} pose={souffle(POSES.brasCroises, f, 1)} l={LUMG} /></g><g transform="translate(170 0) scale(0.82)"><Perso {...LUI} pose={souffle(POSES.brasCroises, f, 2)} l={LUM} /></g></Boite></Ob>
            {[0, 1, 2].map((i) => { const u = ((f + i * 18) % 54) / 54; return <Ob key={i} x={-40} y={-590 + 80 * u} z={-20} o={0.7 * Math.sin(Math.PI * u)}><path d={`M${-50 - 40 * u} 0Q0 ${26 + 12 * u} ${50 + 40 * u} 0`} stroke="#FFC98A" strokeWidth={6} fill="none" strokeLinecap="round" /></Ob>; })}
          </Lieu>
          {/* le couloir plein de cartons */}
          <Lieu cam={cam} x={X.couloir}>
            <Piece id="b50" papier="lambris" c="#5A4038" ly={-600} lx={0} k={0.95} />
            <Ob x={0} z={-300}><Forme d={rect(-170, -720, 340, 720, 6)} c="#7A4A4E" /><path d={rect(-126, -670, 252, 280, 6) + rect(-126, -340, 252, 290, 6)} fill="#000000" opacity={0.22} /><circle cx={132} cy={-350} r={13} fill="#FFD27A" /></Ob>
            {([[-330, 0, -120, 300, 230, 'BOOKS', 0], [-310, -230, -120, 250, 190, 'HERS', 8], [310, 0, -120, 320, 240, 'KITCHEN', 4], [330, -240, -120, 240, 180, 'HIS', 14], [-150, 0, 40, 280, 200, 'FRAGILE', 18], [210, 0, 60, 250, 180, 'PHOTOS', 24]] as const).map(([x, y, z, w, h, t, d]) => { const u = prog(f, T.avril - 8 + d, 14, ease.in); return <Ob key={t} x={x} y={y - 420 * (1 - u)} z={z} o={Math.min(1, u * 4)}><Carton w={w} h={h} t={t} /></Ob>; })}
          </Lieu>
          {/* les livres, la lampe, et la politesse */}
          <Lieu cam={cam} x={X.porte} sol={<Flaque r={560} o={0.36} />}>
            <Piece id="c50" papier="panneaux" c="#4E3440" ly={-600} k={0.9} /><Ob x={-430} z={-90}><Carton w={280} h={210} t="BOOKS" /></Ob><Ob x={440} z={-90}><Carton w={260} h={190} t="HIS" /></Ob>
            <Ob x={mix(-420, -170, prog(f, T.livres - 10, T.poli - T.livres + 6, ease.out))} z={10}><Perso {...ELLE} temps={f} pose={poli < 0.05 ? { ...marche(f, 0.8), bd: [18, 74], bg: [12, 80] } : souffle({ ...PORTE_L, torse: 4 + 12 * bosse(f, T.poli + 12, 9), tete: 4 + 10 * bosse(f, T.poli + 12, 9) }, f, 1)} l={LUM} /><g transform="translate(118 -400)"><Livres n={5} s={0.9} /></g></Ob>
            <Ob x={mix(470, 190, prog(f, T.lampe - 10, T.poli - T.lampe + 6, ease.out))} z={14}><Perso {...LUI} miroir pose={poli < 0.05 ? { ...marche(f, 0.8), bd: [30, 60], bg: [24, 66] } : souffle({ ...POSES.debout, bd: [30, 60], bg: [24, 66], torse: 4 + 12 * bosse(f, T.poli + 26, 9), tete: 4 + 10 * bosse(f, T.poli + 26, 9) }, f, 2)} l={LUMG} /><g transform="translate(-118 -330) scale(0.8)"><LampeEnMain /></g></Ob>
            <Ob x={-130} y={-690} z={40} s={0.6 * prog(f, T.poli + 4, 12, ease.back)}><Parole t="after you" /></Ob><Ob x={150} y={-770} z={40} s={0.6 * prog(f, T.poli + 18, 12, ease.back)}><Parole t="no, please" queue="d" c="#FFC98A" /></Ob>
          </Lieu>
          {/* la même photo, au même moment */}
          <Lieu cam={cam} x={X.mains}>
            <Ob y={-330} z={-40}><Forme d={rect(-900, -900, 1800, 1900, 0)} c="#4A2E3A" l={LUM} /></Ob><Lueur y={-330} z={-30} r={640} o={0.5} />
            <Ob y={-330} z={-10}><Forme d={rect(-330, -260, 660, 560, 10)} c="#B07A50" /><rect x={-300} y={-230} width={600} height={500} rx={6} fill="#6A4430" /></Ob><Ob x={0} y={-330} z={0} rz={-3} s={0.86}><PhotoRatee w={430} /></Ob>
            <Ob x={mix(-760, -414, tend)} y={-300} z={20} rz={-8}><Main g={geste(GESTES.ouverte, GESTES.detendue, tend * 0.6)} manche="#C2606E" c="#A8766A" l={LUM} vernis="#C2455E" /></Ob><Ob x={mix(760, 414, prog(f, T.tous + 5, 34, ease.std))} y={-250} z={24} rz={10}><Main g={geste(GESTES.ouverte, GESTES.detendue, tend * 0.6)} miroir manche="#3E6A8A" l={LUMG} s={1.06} /></Ob>
          </Lieu>
          {/* elle est affreuse, cette photo */}
          <Lieu cam={cam} x={X.photo}>
            <Lueur y={-400} z={-30} r={700} o={0.5} /><Ob y={-390} z={0} rz={2 * Math.sin(f * 0.04)} s={1.2}><PhotoRatee w={560} yeux={prog(f, T.yeux + 4, 16)} ket={prog(f, T.ketchup + 4, 16)} /></Ob>
          </Lieu>
          {/* assis sur les cartons, à rire */}
          <Lieu cam={cam} x={X.rire} sol={<Flaque r={600} o={0.46} />}>
            <Piece id="f50" papier="lambris" c="#5E4238" ly={-560} k={1.05} />
            <Ob x={-170} z={-10}><Carton w={300} h={190} t="FRAGILE" /></Ob><Ob x={190} z={-10}><Carton w={300} h={190} t="KITCHEN" /></Ob>
            <Ob x={-150} z={10}><Perso {...ELLE} temps={f} pose={souffle(melangePose({ ...POSES.debout, h: 330 }, { ...POSES.assis, torse: 6 - 14 * rit + secoue, cou: -4 * rit, tete: 8 - 26 * rit + secoue, bd: [52, 44], bg: [40, 60] }, assis), f, 1, 0.5)} l={LUM} /></Ob>
            <Ob x={170} z={12}><Perso {...LUI} miroir pose={souffle(melangePose({ ...POSES.debout, h: 330 }, { ...POSES.assis, torse: 6 + 4 * rit - secoue, cou: 2, tete: 10 - 6 * rit - secoue, bd: [54, 40], bg: [mix(30, 48, rit), mix(56, 120, rit)] }, assis), f, 2, 0.5)} l={LUMG} /></Ob>
            <Ob x={10} y={-312 + secoue} z={30} rz={-5 + secoue * 0.6} s={0.25}><PhotoRatee w={520} /></Ob>
          </Lieu>
          {/* pas tout réparé, pas beaucoup parlé */}
          <Lieu cam={cam} x={X.calme} portee={1800} sol={<Flaque r={420} o={0.5} />}>
            <Piece id="g50" papier="uni" c="#26305A" lum="#FFC98A" ly={-300} k={0.8} />
            {([[-440, 0, 300, 230, 'BOOKS'], [-420, -230, 240, 180, 'HERS'], [440, 0, 310, 240, 'KITCHEN'], [430, -240, 250, 190, 'HIS'], [440, -430, 200, 150, 'COATS']] as const).map(([x, y, w, h, t]) => <Ob key={t} x={x} y={y} z={-140}><Carton w={w} h={h} t={t} /></Ob>)}
            <Ob x={0} z={-60}><Lampe h={420} pied={false} /></Ob><Lueur y={-330} z={-50} r={420} o={0.5} />
            <Ob x={-180} z={20}><Perso {...ELLE} temps={f} pose={souffle({ ...POSES.assisSol, torse: 8, cou: 4, tete: 6 }, f, 1)} l={LUM} /></Ob><Ob x={180} z={20}><Perso {...LUI} miroir pose={souffle({ ...POSES.assisSol, torse: 8, cou: 4, tete: 6 }, f, 2)} l={LUMG} /></Ob>
          </Lieu>
          {/* un seul carton, défait */}
          <Lieu cam={cam} x={X.carton} sol={<Flaque r={560} o={0.44} />}>
            <Piece id="h50" papier="lambris" c="#5E4238" ly={-520} lx={60} k={1.05} /><Ob x={330} y={-470} z={-260}><Etagere w={380} n={range > 0.8 ? 6 : 3} g={3} /></Ob><Ob x={-430} z={-160}><Carton w={280} h={220} t="HIS" /></Ob><Ob x={-420} y={-220} z={-160}><Carton w={230} h={170} t="COATS" /></Ob><Ob x={470} z={-150} s={0.8}><Plante f={f} /></Ob>
            <Lueur x={0} y={-300} z={0} r={340 + 120 * ouvre} o={0.75 * ouvre} />
            <Ob x={0} z={10}><Carton w={360} h={250} t="PHOTOS" ouvert={ouvre > 0.3} /></Ob>
            <Ob x={-250} z={24}><Perso {...ELLE} temps={f} pose={souffle({ ...POSES.genou, torse: 14, cou: 6, tete: 12, bd: [66, 14], bg: [50, 30] }, f, 1)} l={LUM} /></Ob><Ob x={260} z={24}><Perso {...LUI} miroir pose={souffle({ ...POSES.genou, torse: 14, cou: 6, tete: 12, bd: [66, 14], bg: [50, 30] }, f, 2)} l={LUMG} /></Ob>
            <Ob x={0} y={mix(-260, -560, range)} z={30} rz={mix(0, -4, range)} s={0.42} o={prog(f, T.carton + 14, 10)}><PhotoRatee w={520} /></Ob>
          </Lieu>
          <Poussieres cam={cam} f={f} x={cam.x} o={0.4} />
        </>
      );
    }}
  </Film>
);
