import React from 'react';
import * as q from './cues';
import { T, X } from './cues';
import { bosse, ease, Film, hasard, Lieu, mix, Ob, prog, type PropsCadre } from '../../nuit/film';
import { ciel, CIELS } from '../../nuit/tournage';
import { Etoiles, Flaque, Lucioles, Lueur, Lune, Nuage, Poussieres } from '../../nuit/ambiance';
import { Berceau, Canape, Fenetre, Lampe, Porte } from '../../nuit/interieur';
import { Piece } from '../../nuit/pieces';
import { Arbre, Banc, Herbes, Maison, Relief } from '../../nuit/exterieur';
import { Eclair, Guirlande } from '../../nuit/objets2';
import { Chaussure, Chevet, LitFace, MicroMain, Pantoufles, Parole } from '../../nuit/objets3';
import { melangePose, Perso, POSES, souffle, type PropsPerso } from '../../nuit/perso';
import { Forme, LUM, LUMG, LUNE, rect } from '../../nuit/trait';

const ELLE = { sexe: 'f', cheveux: 'chignon', age: true, haut: '#7E5A8E' } satisfies PropsPerso;
const LUI = { sexe: 'h', age: true, haut: '#5E7A5A' } satisfies PropsPerso;
const N = 50; // 18 250 nuits, une lune par an de nuits

export const Video: React.FC<PropsCadre> = (p) => (
  <Film {...p} q={q} ciel={(f) => ciel(f, [[0, CIELS.crepuscule], [T.passion, CIELS.braise], [T.regard, CIELS.crepuscule], [T.lit, CIELS.chambre], [T.ans, CIELS.nuit], [T.chuchote, CIELS.chambre], [T.lance, CIELS.chaud], [T.peu, CIELS.profond], [T.jamais, CIELS.nuit]])} derriere={(f, cam) => <Etoiles cam={cam} f={f} o={0.9 * Math.max(1 - prog(f, T.lit - 8, 12), prog(f, T.ans - 6, 14) * (1 - prog(f, T.chuchote - 10, 12)))} />}>
    {(f, cam) => {
      const tourne = prog(f, T.regard + 8, 20, ease.std), noir1 = prog(f, T.idiot + 24, 4), noir2 = prog(f, T.bonne + 16, 4), fache = prog(f, T.furieux - 6, 16, ease.std) * (1 - 0.35 * prog(f, T.bonne, 16)), vol = prog(f, T.lance + 14, 34, (t) => t), eteint = f > T.passion + 20 ? (f < T.passion + 24 ? 0.2 : f < T.passion + 27 ? 0.8 : 0.08) : 0.9 + 0.1 * Math.sin(f * 1.3);
      const total = Math.round(18250 * prog(f, T.ans + 6, T.mille - T.ans + 26, ease.std)), touche = prog(f, T.lance + 44, 8, ease.out);
      return (
        <>
          {/* cinquante ans, sur un banc, et un micro tendu */}
          <Lieu cam={cam} x={X.banc} portee={1700} sol={<Flaque r={560} o={0.42} />}>
            <Lune x={360} y={-1240} z={-1500} r={100} /><Ob z={-900} y={40}><Relief w={4200} h={300} g={3} /></Ob><Ob x={-520} z={-220}><Arbre f={f} s={1.3} g={5} l={LUNE} /></Ob><Ob y={-880} z={-120}><Guirlande f={f} w={1700} n={15} creux={90} /></Ob>
            <Ob z={-20}><Banc w={620} /></Ob>
            <Ob x={-96}><Perso {...ELLE} temps={f} pose={souffle({ ...POSES.assis, h: 200, torse: 2, tete: mix(0, 4, tourne), bd: [30, 50] }, f, 1)} l={LUM} /></Ob>
            <Ob x={120}><Perso {...LUI} miroir pose={souffle({ ...POSES.assis, h: 206, torse: 2, tete: mix(-2, 4, tourne), bd: [34, 44] }, f, 2)} l={LUMG} /></Ob>
            <Lueur y={-420} z={-30} r={480} o={0.34} />
            {/* le micro */}
            <Ob x={-330} y={-330 + 8 * Math.sin(f * 0.06)} z={150} rz={34} o={1 - prog(f, T.passion - 6, 8)} s={0.9}><MicroMain /></Ob>
            <Ob x={206} y={-612} z={60} s={prog(f, T.ridicule + 6, 14, ease.back) * 0.56} rz={3 + 3 * Math.sin(f * 0.2)}><Parole t="well…" /></Ob>
            <Ob z={140} y={40}><Herbes f={f} n={90} h={120} /></Ob>
          </Lieu>
          <Lucioles cam={cam} f={f} x={0} n={12} o={1 - prog(f, T.lit - 10, 10)} />
          {/* la passion : une enseigne qui grésille et s'éteint */}
          <Lieu cam={cam} x={X.neon}>
            <Piece id="b29" papier="briques" c="#3A2030" ly={-560} k={0.35 + 0.6 * eteint} lum="#FF6A8A" motif={0.5} /><Lueur y={-520} z={-300} r={620} c="#FF5A7E" o={0.6 * eteint} />
            <Ob y={-430} z={-260} s={3.1}><path d="M0 34C-40 6 -62 -14 -62 -40C-62 -62 -46 -74 -28 -74C-14 -74 -4 -66 0 -54C4 -66 14 -74 28 -74C46 -74 62 -62 62 -40C62 -14 40 6 0 34Z" fill="none" stroke="#FF6A8E" strokeWidth={9} opacity={0.35 * eteint + 0.12} /><path d="M0 34C-40 6 -62 -14 -62 -40C-62 -62 -46 -74 -28 -74C-14 -74 -4 -66 0 -54C4 -66 14 -74 28 -74C46 -74 62 -62 62 -40C62 -14 40 6 0 34Z" fill="none" stroke={eteint > 0.5 ? '#FFD6DF' : '#6A3A4A'} strokeWidth={4} /></Ob>
            <Ob y={-690} z={-262}><path d="M0 0V-700" stroke="#1B1420" strokeWidth={8} /></Ob>
          </Lieu>
          {/* le même lit, tous les soirs */}
          <Lieu cam={cam} x={X.lit} portee={1700}>
            <Piece id="c29" w={2000} papier="feuilles" c="#38305A" ly={-520} k={mix(0.95, 0.32, (noir1 + noir2) / 2)} lum="#FFC98A" />
            {[-1, 1].map((s) => { const k = 1 - (s < 0 ? noir1 : noir2); return <React.Fragment key={s}><Ob x={s * 510} z={-60} s={0.96}><Chevet k={k} /></Ob><Lueur x={s * 510} y={-390} z={-50} r={440} o={0.62 * k} /></React.Fragment>; })}
            <Ob z={-20}><LitFace f={f} couette="#4A3A6E">
              <g transform={`translate(-178 -86) rotate(${-4 * fache})`}><Perso {...ELLE} vue={fache > 0.5 ? 'profil' : 'face'} miroir sansJambes temps={f} pose={souffle(fache > 0.5 ? { ...POSES.brasCroises, h: 200, torse: -4, tete: -8 } : { h: 200, tete: 6, bd: [16, -60], bg: [14, -50] }, f, 1)} l={LUM} s={0.94} /></g>
              <g transform={`translate(182 -86) rotate(${4 * fache})`}><Perso {...LUI} vue={fache > 0.5 ? 'profil' : 'face'} sansJambes pose={souffle(fache > 0.5 ? { ...POSES.brasCroises, h: 200, torse: -4, tete: -8 } : { h: 200, tete: -6, bd: [16, -60], bg: [14, -50] }, f, 2)} l={LUMG} s={0.94} /></g>
            </LitFace></Ob>
            {/* même furieux */}
            {fache > 0.02 && <><Nuage x={0} y={-800} z={-10} s={0.8 * fache} c="#3A4266" o={0.95 * (1 - noir2)} g={3} /><Ob x={10} y={-660} z={0} s={0.34} o={bosse(f, T.furieux + 12, 8) + bosse(f, T.furieux + 24, 6)}><Eclair /></Ob></>}
            <Ob x={-150} y={-700} z={80} s={prog(f, T.idiot - 2, 10, ease.back) * 0.56} o={1 - prog(f, T.ans - 14, 10)}><Parole t="goodnight, you idiot." /></Ob>
            <Ob x={220} y={-590 + 0} z={84} s={prog(f, T.bonne - 2, 10, ease.back) * 0.56} o={1 - prog(f, T.ans - 14, 10)}><Parole t="goodnight." queue="d" c="#CFE0FF" encre="#1B2348" /></Ob>
          </Lieu>
          {/* dix-huit mille bonnes nuits au-dessus du même toit */}
          <Lieu cam={cam} x={X.ciel} portee={2000}>
            <Ob z={-500} y={30}><Relief w={4200} h={240} g={8} /></Ob><Ob s={0.62} z={-60}><Maison k={1} f={f} fum={1} /></Ob><Lueur y={-90} z={-40} r={260} o={0.5} />
            {Array.from({ length: N }, (_, i) => { const c = i % 10, r = Math.floor(i / 10), u = prog(f, T.ans + 2 + i * 1.15, 12, ease.back), ph = ((i * 7) % 11) / 10; return <Ob key={i} x={-540 + c * 120 + (r % 2) * 40 - 20} y={-480 - r * 104} z={-120} s={u} o={0.94}><circle r={33} fill="#FFF1D0" opacity={0.1} /><circle r={24} fill="#FFE9BE" /><circle cx={mix(-34, 34, ph)} r={24} fill="#141C3E" opacity={ph > 0.35 && ph < 0.65 ? 0 : 0.92} /></Ob>; })}
            <Ob y={-330} z={0} o={prog(f, T.ans + 4, 10)}><text textAnchor="middle" fontFamily="Fraunces" fontWeight={700} fontSize={118} fill="#FFE3BF" stroke="#0B1026" strokeWidth={14} paintOrder="stroke">{total.toLocaleString('en-US')}</text></Ob>
          </Lieu>
          {/* chuchotées, pour ne pas réveiller le bébé */}
          <Lieu cam={cam} x={X.berceau} sol={<Flaque r={480} o={0.34} />}>
            <Piece id="d29" papier="pois" c="#2E3260" lx={-200} ly={-600} k={0.7} lum="#C9D2FF" />
            <Ob x={-330} y={-560} z={-440}><Fenetre id="w29" w={280} h={380} rideau={0.5} cr="#5A5A92"><circle cx={30} cy={-270} r={46} fill="#F3EBD8" /></Fenetre></Ob>
            <Ob x={40} z={-10}><Berceau f={f} /></Ob>
            <Ob x={-210}><Perso {...ELLE} age={false} cheveux="queue" temps={f} pose={souffle({ ...POSES.debout, torse: 12, cou: 14, tete: 14, bd: [40, 122] }, f, 1)} l={LUM} /></Ob>
            <Ob x={290}><Perso {...LUI} age={false} miroir pose={souffle({ ...POSES.debout, torse: 10, cou: 14, tete: 16, bd: [34, 40] }, f, 2)} l={LUMG} /></Ob>
            {/* le mot, minuscule, qui passe d'un parent à l'autre */}
            <Ob x={mix(-70, 160, prog(f, T.chuchote + 10, 40, ease.std))} y={-590 - 70 * Math.sin(Math.PI * prog(f, T.chuchote + 10, 40))} z={60} s={0.42 * prog(f, T.chuchote + 4, 10)}><Parole t="goodnight" c="#CFE0FF" encre="#1B2348" /></Ob>
          </Lieu>
          {/* d'autres lancées à travers la pièce, comme une chaussure */}
          <Lieu cam={cam} x={X.vol} portee={1700} sol={<Flaque r={760} o={0.42} />}>
            <Piece id="e29" w={2000} papier="rayures" c="#4A2C36" ly={-640} k={0.9} />
            <Ob x={60} z={-150}><Canape w={560} c="#3A4A6E" /></Ob><Ob x={450} z={-160} rz={16 * touche}><Lampe k={touche > 0.4 && f % 5 < 2 ? 0.2 : 1} /></Ob>
            <Ob x={-330}><Perso {...ELLE} age={false} cheveux="queue" temps={f} pose={melangePose({ ...POSES.debout, torse: -10, bd: [-140, 40], jd: [16, 4], jg: [-14, 6] }, { ...POSES.debout, torse: 18, tete: 6, bd: [84, 10], jd: [20, 14], jg: [-18, 10] }, prog(f, T.lance + 8, 10, ease.in))} l={LUM} /></Ob>
            <Ob x={250}><Perso {...LUI} age={false} miroir pose={melangePose({ ...POSES.debout, bd: [20, 40] }, { h: 190, torse: 36, cou: 16, tete: 22, bd: [110, 100], bg: [104, 96], jd: [70, 110], jg: [40, 96] }, prog(f, T.lance + 24, 12, ease.std))} l={LUMG} /></Ob>
            <Ob x={mix(-200, 440, vol)} y={mix(-600, -560, vol) - 80 * Math.sin(Math.PI * vol) + 540 * ease.in(prog(f, T.lance + 48, 18))} z={40} rz={vol * 560} o={prog(f, T.lance + 12, 2)}><Chaussure s={0.86} /></Ob>
            {[0, 1, 2].map((i) => <Ob key={i} x={mix(-200, 440, vol) - 90 - i * 26} y={mix(-600, -560, vol) - 80 * Math.sin(Math.PI * vol) - 26 + i * 26} z={36} o={vol > 0.05 && vol < 0.95 ? 0.6 : 0}><path d="M0 0H-90" stroke="#FFE3BF" strokeWidth={7} strokeLinecap="round" /></Ob>)}
          </Lieu>
          {/* ce n'est pas grand-chose : une veilleuse, deux paires de pantoufles */}
          <Lieu cam={cam} x={X.couloir}>
            <Piece id="f29" papier="lambris" c="#2A2A4E" lx={0} ly={-300} k={0.72} lum="#FFC98A" />
            <Ob x={-230} z={-440}><Porte ouv={0.14} c="#3A3454" lum="#6A7EBE" l={LUNE} /></Ob>
            <Ob x={150} y={-260} z={-440}><Forme d={rect(-34, -46, 68, 92, 12)} c="#8E97B8" /><path d="M-22 -40Q0 -110 22 -40Z" fill="#FFE3A8" /></Ob><Lueur x={150} y={-320} z={-420} r={mix(260, 460, prog(f, T.mot, 30))} o={0.62} />
            <Ob x={-60} y={40} z={-160} s={1.25}><Pantoufles /></Ob><Ob x={190} y={40} z={-160} s={1.42}><Pantoufles c="#4A6A9A" /></Ob>
          </Lieu>
          {/* jamais zéro : une fenêtre allumée par nuit, sans un trou */}
          <Lieu cam={cam} x={X.mur} portee={2400}>
            {Array.from({ length: 77 }, (_, i) => { const c = i % 7, r = Math.floor(i / 7), der = i === 38; return <Ob key={i} x={-480 + c * 160} y={-20 - r * 150} z={-200} o={der ? 1 : 0.92}><rect x={-62} y={-116} width={124} height={118} rx={10} fill={der ? (f > T.zero - 4 ? '#FFD890' : '#1B2348') : '#6A4A3A'} opacity={der ? 1 : 0.4 + 0.5 * hasard(i)} />{(!der || f > T.zero - 4) && <><g transform="translate(-16 -14) scale(0.1)"><Perso {...ELLE} vue="dos" pose={POSES.dosDroit} /></g><g transform="translate(16 -14) scale(0.1)"><Perso {...LUI} vue="dos" pose={POSES.dosDroit} /></g></>}<rect x={-62} y={-116} width={124} height={118} rx={10} fill="none" stroke={der ? '#FFE9BE' : '#FFC58A'} strokeOpacity={der ? 1 : 0.4} strokeWidth={der ? 6 : 3} /></Ob>; })}
            <Lueur x={0} y={-830} z={-190} r={420} o={0.7 * prog(f, T.zero - 5, 8)} /><Lueur y={-500} z={-300} r={1100} o={0.26} />
          </Lieu>
          <Poussieres cam={cam} f={f} x={cam.x} o={0.45} />
        </>
      );
    }}
  </Film>
);
