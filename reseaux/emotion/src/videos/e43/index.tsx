import React from 'react';
import * as q from './cues';
import { T, X } from './cues';
import { bosse, ease, Film, hasard, Lieu, mix, Ob, prog, type PropsCadre } from '../../nuit/film';
import { ciel, CIELS } from '../../nuit/tournage';
import { Etoiles, Flaque, Lueur, Poussieres, Pluie } from '../../nuit/ambiance';
import { Bougie, Chaise, Horloge, LitDessus, Plante, Table } from '../../nuit/interieur';
import { Boite, Piece } from '../../nuit/pieces';
import { Immeubles, Lampadaire, Mer, Parapluie, Ponton, Relief } from '../../nuit/exterieur';
import { Buste, Habitacle, Icone, Verre } from '../../nuit/objets2';
import { Fil, Puzzle, Sablier } from '../../nuit/symboles';
import { LitFace, Note, Parole } from '../../nuit/objets3';
import { PiedFace, ValiseOuverte } from '../../nuit/objets6';
import { melangePose, Perso, POSES, souffle, type PropsPerso } from '../../nuit/perso';
import { Forme, LUM, LUMG, LUNE, rect } from '../../nuit/trait';

const ELLE = { sexe: 'f', cheveux: 'chignon', haut: '#D9964A' } satisfies PropsPerso;
const LUI = { sexe: 'h', haut: '#3E7A8A' } satisfies PropsPerso;
const COMMERES: PropsPerso[] = [{ sexe: 'f', cheveux: 'carre', haut: '#7A5A8E' }, { sexe: 'h', haut: '#5E8A6A' }, { sexe: 'f', cheveux: 'queue', haut: '#A8485E' }];

export const Video: React.FC<PropsCadre> = (p) => (
  <Film {...p} q={q} ciel={(f) => ciel(f, [[0, CIELS.chambre], [T.parle, CIELS.chaud], [T.douche, CIELS.nuit], [T.gens, CIELS.crepuscule], [T.appris, CIELS.orage], [T.souffle, CIELS.aube], [T.mere, CIELS.chaud], [T.auto, CIELS.crepuscule], [T.moitie, CIELS.chaud], [T.oui, CIELS.chambre]])} derriere={(f, cam) => <Etoiles cam={cam} f={f} o={0.6 * prog(f, T.gens - 6, 12) * (1 - prog(f, T.appris - 6, 10))} />}>
    {(f, cam) => {
      const chaud = prog(f, T.lui - 4, 16), eau = prog(f, T.douche + 4, 14), ferme = prog(f, T.valise + 4, 16, ease.std), froid = prog(f, T.oui + 12, 16, ease.back), sursaut = bosse(f, T.oui + 22, 9);
      return (
        <>
          {/* un seul lit, deux climats */}
          <Lieu cam={cam} x={X.lit}>
            <Ob y={-430} z={-20}><Forme d={rect(0, -700, 620, 1400, 0)} c="#1E3468" l={LUNE} /><Forme d={rect(-620, -700, 620, 1400, 0)} c="#6A3426" l={LUM} /></Ob>
            <Lueur x={330} y={-430} z={-10} r={520} o={0.4} c="#8FB8FF" /><Lueur x={-330} y={-430} z={-10} r={560} o={0.36 + 0.3 * chaud} c="#FF9A50" />
            <Ob x={0} y={-300} z={10} s={0.9}><LitDessus f={f} ecart={1} dos couette="#5A4A6A" l={LUM} /></Ob>
            {Array.from({ length: 26 }, (_, i) => { const u = (f * 0.006 * (0.7 + hasard(i)) + hasard(i + 60)) % 1; return <Ob key={i} x={40 + 450 * hasard(i + 4) + 16 * Math.sin(f * 0.04 + i)} y={-860 + 900 * u} z={40} o={0.85 * Math.sin(Math.PI * u)}><circle r={4 + 7 * hasard(i + 8)} fill="#EAF2FF" /></Ob>; })}
            {Array.from({ length: 16 }, (_, i) => { const u = (f * 0.008 * (0.7 + hasard(i + 30)) + hasard(i + 90)) % 1; return <Ob key={i} x={-490 + 430 * hasard(i + 14)} y={40 - 860 * u} z={40} o={0.8 * Math.sin(Math.PI * u) * (0.4 + 0.6 * chaud)}><circle r={4 + 5 * hasard(i + 18)} fill="#FFB050" /></Ob>; })}
          </Lieu>
          {/* tout de suite, ou dans une heure */}
          <Lieu cam={cam} x={X.parle} sol={<Flaque r={600} o={0.38} />}>
            <Piece id="b43" papier="losanges" c="#4E3040" ly={-520} k={0.95} motif={0.12} />
            <Ob x={-250}><Perso {...ELLE} pose={souffle({ ...POSES.debout, torse: 8, bd: [58 + 14 * Math.sin(f * 0.42), 62], bg: [40 + 10 * Math.sin(f * 0.42 + 2), 70] }, f, 1)} l={LUM} /></Ob>
            {[0, 1, 2].map((i) => { const u = ((f + i * 16) % 48) / 48; return <Ob key={i} x={mix(-150, 60, u)} y={-600 - i * 34} z={20} s={0.34 + 0.12 * u} o={Math.sin(Math.PI * u) * 0.9}><Parole t="…" c={i % 2 ? '#FFC98A' : '#FFE9CE'} /></Ob>; })}
            <Ob x={250}><Perso {...LUI} miroir pose={souffle(melangePose({ ...POSES.debout }, { ...POSES.debout, bd: [58, 62], cou: 4, tete: 8 }, prog(f, T.heure - 6, 14, ease.std)), f, 2)} l={LUMG} /></Ob>
            <Ob x={92} y={-420} z={30} s={0.6 * prog(f, T.heure - 6, 14, ease.back)}><Sablier p={Math.min(1, 0.1 + (f - T.heure) / 300)} f={f} /></Ob>
          </Lieu>
          {/* elle est en avance ; lui est à « cinq minutes », sous la douche */}
          <Lieu cam={cam} x={X.resto} portee={1700}>
            <Ob x={-330} z={-80} o={1}><Boite id="r43" w={640} h={900} c="#5A3038" lum="#FFC07A" ly={-560} papier="losanges"><g transform="translate(-60 0)"><Perso {...ELLE} pose={souffle({ ...POSES.assis, torse: 8, tete: -8, bd: [54, 60] }, f, 1)} l={LUM} /></g><g transform="translate(110 0)"><Table w={300} h={260} /><g transform="translate(-40 -262)"><Verre s={0.7} /></g><g transform="translate(60 -262)"><Bougie f={f} h={60} /></g></g><g transform="translate(150 -700)"><Horloge r={62} heure={20 + 0.3 * prog(f, T.tot, 60, (t) => t)} /></g></Boite></Ob>
            <Ob x={340} z={-80} o={0.12 + 0.88 * eau}><Boite id="d43" w={620} h={900} c="#26466A" lum="#BFE0FF" ly={-620} papier="carrelage"><path d="M200 -860V-760H40" stroke="#C9D2F2" strokeWidth={16} fill="none" strokeLinejoin="round" /><path d="M-10 -760H90L70 -730H10Z" fill="#C9D2F2" />
              {Array.from({ length: 34 }, (_, i) => { const u = (f * 0.05 + hasard(i)) % 1, x = -30 + 140 * hasard(i + 7); return <path key={i} d={`M${x + 60 * (hasard(i + 7) - 0.5) * u} ${-724 + 700 * u}v34`} stroke="#CFE6FF" strokeWidth={5} strokeLinecap="round" opacity={0.6 * eau} />; })}
              <g transform="translate(40 0)"><Perso {...LUI} haut="#8A6058" bas="#8A6058" miroir pose={souffle({ ...POSES.debout, cou: 6, tete: 8, bd: [58, 82] }, f, 2)} l={LUNE} /></g><path d={rect(-250, -560, 560, 560, 6)} fill="#BFD8FF" opacity={0.22} /><path d="M-250 -560H310" stroke="#DCEBFF" strokeWidth={8} opacity={0.6} /></Boite></Ob>
            <Ob x={236} y={-560} z={40} s={0.62 * prog(f, T.douche + 2, 14, ease.back)}><Parole t="5 min!" c="#7FD0A0" encre="#10281C" queue="d" /></Ob>
          </Lieu>
          {/* ces deux-là ? jamais */}
          <Lieu cam={cam} x={X.gens} sol={<Flaque r={620} o={0.3} />}>
            <Ob z={-900} y={20}><Immeubles w={3200} g={9} haut={620} allumees={0.3} f={f} c="#3A2E5A" l={LUM} /></Ob>
            {COMMERES.map((st, i) => <Ob key={i} x={-300 + i * 150} z={-20 - i * 16}><Perso {...st} miroir={i === 1} pose={souffle({ ...POSES.debout, torse: 6, cou: 6, tete: 8, bd: i === 1 ? [60, 96] : [48 + 6 * Math.sin(f * 0.3 + i), 110] }, f, i)} l={i === 1 ? LUMG : LUM} s={0.86} /></Ob>)}
            <Ob x={226} y={-430 + 6 * Math.sin(f * 0.07)} z={20} s={0.62} rz={-7}><Puzzle cote="g" c="#D9964A" l={LUM} /></Ob><Ob x={mix(410, 372, prog(f, T.jamais, 10))} y={-430 + 6 * Math.sin(f * 0.07 + 1)} z={20} s={0.62} rz={9 + 4 * bosse(f, T.jamais, 6)}><Puzzle cote="d" faux c="#3E7A8A" l={LUMG} /></Ob>
          </Lieu>
          {/* elle lui a appris à être là, sous la pluie, à l'heure */}
          <Lieu cam={cam} x={X.pluie} sol={<Flaque r={560} o={0.36} c="#9FC0FF" />}>
            <Ob z={-900} y={20}><Immeubles w={3200} g={15} haut={760} allumees={0.35} f={f} c="#22304E" /></Ob><Ob x={-430} z={-160}><Lampadaire /></Ob>
            <Ob x={150} z={0}><Perso {...ELLE} manteau miroir temps={f} pose={souffle({ ...POSES.debout, bd: [16, 90], bg: [14, 96] }, f, 1)} l={LUNE} /></Ob>
            <Ob x={mix(-470, -40, prog(f, T.appris - 8, 46, ease.out))} z={20}><Perso {...LUI} manteau temps={f} pose={{ ...POSES.debout, bd: [66, 74], jd: [14 * (1 - prog(f, T.appris + 26, 10)), 6], jg: [-14 * (1 - prog(f, T.appris + 26, 10)), 8] }} l={LUM} /><g transform="translate(112 -452)"><Parapluie r={196} manche={286} c="#D9964A" /></g></Ob>
            <Pluie cam={cam} f={f} x={X.pluie} o={0.7} />
          </Lieu>
          {/* il lui a appris à respirer */}
          <Lieu cam={cam} x={X.ponton} portee={1900}>
            <Ob x={0} y={-180} z={-1300}><circle r={130} fill="#FFE0A8" /></Ob><Lueur y={-180} z={-1290} r={900} o={0.5} /><Ob z={-1100} y={60}><Relief w={4200} h={300} g={3} pic={0.5} c="#4A4070" l={LUM} /></Ob>
            <Ob y={60} z={-400}><Mer f={f} w={3600} h={700} c="#3A4A7E" reflet="#FFD9A0" /></Ob><Ob y={10} z={-10}><Ponton w={1300} /></Ob>
            <Ob x={-90} y={-4} z={20}><Perso {...ELLE} temps={f} pose={{ ...POSES.assisSol, torse: 10 - 7 * Math.sin((f - T.souffle) * 0.06), cou: 2, tete: 4 - 10 * Math.max(0, Math.sin((f - T.souffle) * 0.06)) }} l={LUM} /></Ob><Ob x={190} y={-4} z={10}><Perso {...LUI} miroir pose={{ ...POSES.assisSol, torse: 10 - 7 * Math.sin((f - T.souffle) * 0.06), cou: 2, tete: 2 }} l={LUMG} /></Ob>
            {[0, 1].map((i) => { const u = (((f - T.souffle) * 0.0095 + i * 0.5) % 1 + 1) % 1; return <Ob key={i} x={30} y={-250} z={30} s={0.4 + 2 * u} o={0.5 * (1 - u)}><circle r={90} fill="none" stroke="#FFE3BF" strokeWidth={5} /></Ob>; })}
          </Lieu>
          {/* le fil du téléphone, jusqu'à sa mère */}
          <Lieu cam={cam} x={X.mere}>
            <Ob x={-300} z={-60}><Boite id="m43" w={560} h={860} c="#2E4464" lum="#FFC98A" ly={-560} papier="rayures"><g transform="translate(20 0)"><Perso {...LUI} pose={souffle({ ...POSES.debout, tete: 4, bd: [40, 128] }, f, 1)} l={LUM} /></g><g transform="translate(-200 0) scale(0.8)"><Plante f={f} /></g></Boite></Ob>
            <Ob x={300} z={-60}><Boite id="n43" w={560} h={860} c="#5E4038" lum="#FFD9A0" ly={-560} papier="pois"><g transform="translate(-40 0)"><Chaise /><Perso sexe="f" cheveux="chignon" haut="#8A6A9E" age miroir pose={souffle({ ...POSES.assis, tete: -6, bd: [54, 122] }, f, 2)} l={LUMG} /></g><g transform="translate(150 -560)"><Icone t="coeur" s={0.34} c="#FFB36B" e={0.5} /></g></Boite></Ob>
            <Ob y={0} z={10}><Fil a={[-216, -610]} b={[212, -440]} mou={0.9} f={f} p={prog(f, T.mere + 2, 26, ease.std)} c="#FFC36B" /></Ob>
          </Lieu>
          {/* elle chante, fenêtres ouvertes */}
          <Lieu cam={cam} x={X.auto} portee={1700}>
            <Ob y={-500} z={0} s={0.94}><Habitacle f={f} v={1.3} heure="18:22" ciel={['#5A3A6A', '#E08A5A']}
              chauffeur={<Buste vue="dos" {...LUI} y={430} s={0.96} pose={souffle({ torse: 0, tete: 4 + 3 * Math.sin(f * 0.3), bd: [30, -10], bg: [58, 60] }, f, 1)} l={LUM} />}
              passager={<Buste vue="dos" {...ELLE} temps={f} y={420} s={0.92} pose={{ torse: 6 * Math.sin(f * 0.22), tete: 12 * Math.sin(f * 0.44), bd: [128 + 16 * Math.sin(f * 0.22), 24], bg: [120 + 16 * Math.sin(f * 0.22 + 2), 30] }} l={LUM} />} /></Ob>
            {[0, 1, 2, 3].map((i) => { const u = ((f + i * 20) % 80) / 80; return <Ob key={i} x={mix(230, 60 + 110 * i, u)} y={-560 - 110 * u} z={60} s={0.6} rz={-14 + 26 * u} o={Math.sin(Math.PI * u)}><Note double={i % 2 === 0} /></Ob>; })}
          </Lieu>
          {/* deux valises : chacun a pris ce que l'autre a oublié */}
          <Lieu cam={cam} x={X.valises} portee={1500}>
            <Ob y={-330} z={-30}><Forme d={rect(-900, -800, 1800, 1700, 0)} c="#3E2A34" l={LUM} />{Array.from({ length: 12 }, (_, i) => <path key={i} d={`M${-880 + i * 150} -800V900`} stroke="#1E121A" strokeWidth={5} opacity={0.5} />)}</Ob><Lueur y={-400} z={-20} r={700} o={0.36} />
            {/* la sienne : tout sauf un parapluie et un réveil */}
            <Ob x={-250} y={-330} z={0} rz={-3}><ValiseOuverte c="#A8623E" w={400}><Forme d={rect(-160, 6, 150, 110, 14)} c="#D9964A" /><Forme d={rect(-160, 128, 150, 100, 14)} c="#7A5A8E" /><path d={rect(16, 6, 140, 222, 14)} fill="none" stroke="#C9A0A8" strokeWidth={6} strokeDasharray="14 14" opacity={1 - ferme} /></ValiseOuverte></Ob>
            <Ob x={250} y={-330} z={0} rz={3}><ValiseOuverte c="#3E6A7A" w={400}><path d={rect(-160, 6, 150, 222, 14)} fill="none" stroke="#A0C0D0" strokeWidth={6} strokeDasharray="14 14" opacity={1 - ferme} /><Forme d={rect(12, 6, 146, 100, 14)} c="#3E7A8A" /><Forme d={rect(12, 120, 146, 108, 14)} c="#5E6A8A" /></ValiseOuverte></Ob>
            {/* ils échangent */}
            <Ob x={mix(330, -166, ferme)} y={-214 - 190 * Math.sin(Math.PI * ferme)} z={40} rz={mix(24, 0, ferme)} o={prog(f, T.valise - 16, 12)}><Forme d={rect(-62, -96, 124, 192, 20)} c="#8FC0E8" l={LUNE} /><path d="M-30 -30H30M-30 0H30M-30 30H30" stroke="#24406A" strokeWidth={9} strokeLinecap="round" opacity={0.5} /></Ob>
            <Ob x={mix(-330, 172, ferme)} y={-214 + 200 * Math.sin(Math.PI * ferme)} z={44} rz={mix(-24, 0, ferme)} o={prog(f, T.valise - 16, 12)}><Forme d={rect(-62, -96, 124, 192, 20)} c="#F0A24E" /><circle r={34} fill="#FFF1D8" /><path d="M0 -18V0L12 8" stroke="#5A2E1A" strokeWidth={7} strokeLinecap="round" fill="none" /></Ob>
          </Lieu>
          {/* quatre pieds au bout du lit, et les siens sont gelés */}
          <Lieu cam={cam} x={X.pieds}>
            <Piece id="k43" papier="uni" c="#2A3258" lum="#FFC98A" lx={300} ly={-560} k={0.9} />
            <Ob x={0} y={-60} z={-60} s={1.16}><LitFace w={820} couette="#6A4A6E" f={f} /></Ob>
            <Ob y={0} z={40}>
              {([[170, 1], [280, -1]] as const).map(([x, m], i) => <g key={i} transform={`translate(${x - 130 * froid} ${-150 + 5 * Math.sin(f * 0.6 + i) * (1 - froid * 0.6)}) rotate(${m * 5 - 16 * froid * (i ? 0.8 : 1)})`}><PiedFace m={m} s={0.92} c="#7FA8E0" l={LUNE} /></g>)}
              {([[-290, 1], [-160, -1]] as const).map(([x, m], i) => <g key={i} transform={`translate(${x - 60 * sursaut} ${-140 - 46 * sursaut}) rotate(${m * 5 - 10 * sursaut})`}><PiedFace m={m} s={1.12} c="#B07A5E" l={LUM} /></g>)}
              <Forme d={`M-560 -150C-420 -190 -300 -120 -140 -156S180 -190 300 -140S500 -170 560 -150V130H-560Z`} c="#6A4A6E" l={LUM} /></Ob>
            {Array.from({ length: 6 }, (_, i) => { const u = ((f * 0.02 + hasard(i)) % 1); return <Ob key={i} x={120 + 220 * hasard(i + 3) - 130 * froid} y={-330 - 120 * u} z={50} o={0.8 * Math.sin(Math.PI * u)}><path d="M-13 0H13M0 -13V13M-9 -9L9 9M9 -9L-9 9" stroke="#CFE6FF" strokeWidth={4} strokeLinecap="round" /></Ob>; })}
          </Lieu>
          <Poussieres cam={cam} f={f} x={cam.x} o={0.35} />
        </>
      );
    }}
  </Film>
);
