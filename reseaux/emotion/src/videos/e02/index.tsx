import React from 'react';
import * as q from './cues';
import { T, X } from './cues';
import { C, ease, fenetre, Film, Lieu, mix, Ob, prog, type PropsCadre } from '../../nuit/film';
import { ciel, CIELS } from '../../nuit/tournage';
import { Flaque, Lueur, Poussieres, vacille } from '../../nuit/ambiance';
import { Ampoule, Assiette, Bougie, Chaise, Fenetre, Horloge, Lampe, Porte, Table, Tel, Canape, Etagere, Fauteuil } from '../../nuit/interieur';
import { Boite, PhotoCouple, Piece, Vapeur } from '../../nuit/pieces';
import { marche, melangePose, Perso, POSES, souffle } from '../../nuit/perso';
import { LUM, LUMG, LUNE } from '../../nuit/trait';

export const Video: React.FC<PropsCadre> = (p) => (
  <Film {...p} q={q} ciel={(f) => ciel(f, [[0, CIELS.chaud], [T.avant, CIELS.or], [T.main, CIELS.chaud], [T.maison, CIELS.nuit]])}>
    {(f, cam) => {
      const v = vacille(f), pose1 = prog(f, 0, 22, ease.std), pose2 = prog(f, T.un + 14, 26, ease.std), assis = prog(f, T.six - 6, 34, ease.std), elle = fenetre(f, T.six, T.fille + 12, 24);
      const main = prog(f, T.main + 16, 44, ease.std), lui = f < T.fille + 24 ? 0 : prog(f, T.fille + 24, 26, ease.std);
      const marcheVers = prog(f, T.tout + 4, 48, ease.std), assisLa = prog(f, T.tout + 46, 22, ease.std);
      return (
        <>
          <Lieu cam={cam} x={X.table} sol={<Flaque r={660} o={0.36} />}>
            <Piece id="c2" papier="carrelage" c="#33222E" soubassement="#2A2036" ly={-740} k={0.5} />
            <Ob x={-430} y={-620} z={-440} s={0.9}><Fenetre id="f2" ciel={['#0C1430', '#2A3868']} rideau={0.6} cr="#4A2A34" /></Ob>
            <Ob x={420} y={-760} z={-440}><Horloge r={86} heure={7 + f * 0.0006} /></Ob>
            {/* la porte où sa fille apparaît */}
            <Ob x={640} z={-420} s={0.94}><Porte ouv={0.16 + 0.5 * lui} /></Ob>
            {lui > 0 && f < T.avant + 20 && <Ob x={mix(700, 520, lui)} z={-300} s={0.94} o={lui}><Perso sexe="f" cheveux="queue" miroir haut="#2C4A52" pose={souffle(melangePose(POSES.debout, POSES.tendMain, 0.4 * lui), f, 5)} l={LUMG} /></Ob>}
            <Lueur y={-760} r={740} o={0.46 * v} /><Ob y={-900}><Ampoule abat fil={900} k={v} /></Ob>
            <Ob x={-268} z={-30}><Chaise /></Ob><Ob x={268} z={-30}><Chaise dossier="d" /></Ob>
            {/* elle n'est plus là : une lumière à sa place */}
            {elle > 0 && <Ob x={250} z={-4} o={0.34 * elle} flou={2.4}><Perso sexe="f" age cheveux="chignon" miroir haut="#C98A5A" bas="#8A5A46" peau="#C99A7A" pose={souffle({ ...POSES.assis, bd: [44, 40] }, f, 2)} l={LUMG} /></Ob>}
            <Lueur x={250} y={-430} z={6} r={330} o={0.26 * elle + 0.2 * main} c="#FFD9A0" />
            <Ob x={mix(-150, -252, assis)} z={4}><Perso sexe="h" age pose={souffle(melangePose({ ...POSES.debout, torse: 16 + 6 * pose2 * (1 - assis), cou: 8, tete: 14, bd: [44 + 22 * pose2 * (1 - assis), 18], bg: [34, 34] }, { ...POSES.assis, torse: 8 + 6 * main, tete: 10, bd: [mix(38, 66, main), mix(46, 16, main)] }, assis), f, 1)} l={LUM} /></Ob>
            <Ob z={70}><Table w={430} h={262} /></Ob>
            <Ob x={-112} y={-276 - 44 * (1 - pose1)} z={90}><Assiette w={170} /></Ob>
            <Ob x={mix(-20, 118, pose2)} y={-276 - 60 * Math.sin(Math.PI * pose2)} z={92} o={prog(f, T.un, 6)}><Assiette w={170} /></Ob>
            <Ob y={-276} z={84} s={0.7}><Bougie f={f} h={100} /></Ob><Lueur y={-380} z={96} r={140} o={0.45 * v} c="#FFC36B" />
          </Lieu>
          {/* quarante et un ans plus tôt : tout est brûlé, tout est bon */}
          <Lieu cam={cam} x={X.avant} sol={<Flaque r={760} o={0.5} c="#FFB870" />}>
            <Piece id="a2" papier="pois" c="#4A2C34" ly={-560} k={0.85} lum="#FFB878" />
            {[-420, -140, 180, 440].map((x, i) => <Ob key={x} x={x} y={-820 + (i % 2) * 90} z={-450} s={0.8}><PhotoCouple i={i} id="a" /></Ob>)}
            <Lueur y={-620} z={-80} r={900} o={0.5 * v} c="#FFB870" />
            <Ob x={-262} z={-30}><Chaise /></Ob><Ob x={262} z={-30}><Chaise dossier="d" /></Ob>
            <Ob x={-250}><Perso sexe="h" haut="#3A5686" temps={f} pose={souffle(melangePose({ ...POSES.assis, torse: 10, tete: 12, bd: [46, 40] }, { ...POSES.mainVisage, h: 190, jd: [86, 86], jg: [82, 84] }, prog(f, T.brule, 18, ease.std) * (1 - prog(f, T.bon + 10, 20))), f, 1)} l={LUM} /></Ob>
            <Ob x={250}><Perso sexe="f" cheveux="long" haut="#9A3A4E" temps={f} miroir pose={souffle({ ...POSES.assis, bd: [mix(40, 58, prog(f, T.bon, 20) * (0.75 + 0.25 * Math.sin(f * 0.25))), 70 + 26 * prog(f, T.bon, 20)], tete: 4 }, f, 3)} l={LUMG} /></Ob>
            <Ob z={70}><Table w={430} h={262} /></Ob>
            <Ob y={-276} z={90}><Assiette w={230} /><path d="M-70 -14C-60 -60 60 -60 70 -14Z" fill="#1D1418" stroke="#FFB870" strokeWidth={3} strokeOpacity={0.5} /><g transform="translate(0 -52)"><Vapeur f={f} n={5} h={330} o={0.42} c="#A59AB0" l={34} /></g></Ob>
            <Ob x={-130} y={-276} z={96}><Assiette /></Ob><Ob x={134} y={-276} z={96}><Assiette /></Ob>
          </Lieu>
          {/* la pièce d'à côté */}
          <Lieu cam={cam} x={X.maison}>
            <Lueur y={-420} z={-60} r={1000} o={0.24} c="#5D78B8" />
            <Ob z={-20}>
              <g transform="translate(-300 0)"><Boite id="g2" w={560} h={760} c="#26304E" lum="#7FA0E8" k={0.55} lx={-40} ly={-380} papier="rayures">
                <g transform="translate(-190 -34)"><Etagere w={150} n={3} /></g>
                <g transform="translate(-20 -34) scale(0.86)"><Fauteuil c="#2C3560" l={LUNE} /></g>
              </Boite></g>
              <g transform="translate(300 0)"><Boite id="d2" w={560} h={760} c="#4A2A34" lum="#FFB870" k={1} lx={150} ly={-520} papier="losanges">
                <g transform="translate(214 -34) scale(0.72)"><Lampe k={v} /></g>
                <g transform="translate(-10 -34) scale(0.72)"><Canape w={680} c="#5A2F42" /></g>
              </Boite></g>
              <path d="M-16 -434H16V-30H-16Z" fill="#0A0C18" />
            </Ob>
            <Ob x={360} y={-34} z={6} s={0.76}><Perso sexe="f" cheveux="long" haut="#8A3448" temps={f} miroir pose={souffle({ ...POSES.assis, h: 200, bd: [30, 60], cou: 4, tete: mix(16, -2, assisLa) }, f, 4)} l={LUMG} /></Ob>
            <Ob x={mix(-300, 176, marcheVers)} y={-34} z={6} s={0.76}><Perso sexe="h" temps={f} pose={souffle(marcheVers <= 0 ? { ...POSES.assisTelephone, h: 200 } : assisLa > 0 ? melangePose(marche(f, 0.9, 1 - assisLa), { ...POSES.assis, h: 200, bd: [56, 20] }, assisLa) : melangePose({ ...POSES.assisTelephone, h: 200 }, marche(f, 0.95), prog(f, T.tout + 4, 10)), f, 6)} l={marcheVers > 0.5 ? LUM : LUNE} tient={marcheVers < 0.1 ? <g transform="rotate(-24)"><Tel s={0.13} /></g> : undefined} /></Ob>
            <Lueur x={-228} y={-330} z={20} r={150} o={0.5 * (1 - marcheVers)} c="#BFD6FF" />
            <Lueur x={260} y={-300} z={20} r={300} o={0.3 * assisLa} />
          </Lieu>
          <Poussieres cam={cam} f={f} x={cam.x} c={C.aClair} />
        </>
      );
    }}
  </Film>
);
