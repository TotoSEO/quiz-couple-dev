import React from 'react';
import * as q from './cues';
import { T, X } from './cues';
import { ease, Film, Lieu, mix, Ob, prog, type PropsCadre } from '../../nuit/film';
import { ciel, CIELS } from '../../nuit/tournage';
import { Etoiles, Flaque, Lueur, Poussieres } from '../../nuit/ambiance';
import { Ampoule, Miroir, Table } from '../../nuit/interieur';
import { Boite, Piece } from '../../nuit/pieces';
import { Baignoire } from '../../nuit/objets';
import { Guirlande, Verre } from '../../nuit/objets2';
import { MicroMain } from '../../nuit/objets3';
import { Boucle, Calepin, Serviette } from '../../nuit/objets9';
import { Perso, POSES, souffle, type Pose, type PropsPerso } from '../../nuit/perso';
import { Forme, LUM, LUMG, poly, rect } from '../../nuit/trait';
import { POLICE } from '../../lib/theme';

const ELLE = { sexe: 'f', cheveux: 'queue', haut: '#C2606E' } satisfies PropsPerso;
const LUI = { sexe: 'h', haut: '#3E6A8A' } satisfies PropsPerso;
const gronde = (f: number, g = 0): Pose => ({ ...POSES.debout, torse: 8 + 3 * Math.sin(f * 0.3 + g), tete: 4, bd: [58 + 22 * Math.sin(f * 0.33 + g), 50], bg: [30 - 16 * Math.sin(f * 0.33 + g), 70] });
/** La salle de bains, la même à trente ans d'écart. */
const Bain: React.FC<{ id: string; c: string; papier: 'carrelage' | 'pois'; lum: string; f: number }> = ({ id, c, papier, lum, f }) => <><Piece id={id} papier={papier} c={c} lum={lum} ly={-600} k={1} w={1080} /><Ob x={-250} y={-520} z={-280}><Miroir w={220} h={280} id={`m${id}`} /></Ob><Ob x={250} z={-160}><g transform="scale(0.7)"><Baignoire f={f} /></g></Ob></>;

export const Video: React.FC<PropsCadre> = (p) => (
  <Film {...p} q={q} ciel={(f) => ciel(f, [[0, CIELS.profond], [T.discours, CIELS.crepuscule], [T.chiffre, CIELS.profond], [T.pas, CIELS.nuit], [T.serviette, CIELS.chaud]])} derriere={(f, cam) => <Etoiles cam={cam} f={f} o={0.8 * (prog(f, T.discours - 8, 10) - prog(f, T.serviette - 8, 10))} />}>
    {(f, cam) => {
      const n69 = Math.round(69 * prog(f, T.chiffre - 2, 26, ease.std)), boucle = prog(f, T.jamais - 4, 20), tous = prog(f, T.tous - 4, 22), cache = prog(f, T.discours + 26, 22, ease.std), lance = prog(f, T.cherche + 26, 22, (t) => t), main = prog(f, T.ans - 14, 22, ease.std);
      return (
        <>
          {/* derrière la vitre du labo */}
          <Lieu cam={cam} x={X.labo} portee={1700}>
            <Ob z={-220}><Boite id="la53" w={860} h={760} c="#5E4A44" lum="#FFD9A0" ly={-560} papier="uni"><g transform="translate(-190 0) scale(0.9)"><Perso {...ELLE} temps={f} pose={gronde(f)} l={LUM} /></g><g transform="translate(190 0) scale(0.9)"><Perso {...LUI} miroir pose={gronde(f, 2)} l={LUMG} /></g><g transform="scale(0.8)"><Table w={220} h={250} /></g></Boite></Ob>
            <Ob y={-390} z={-200}><path d="M-380 -300L-250 330M-330 -300L-200 330" stroke="#FFFFFF" strokeWidth={26} opacity={0.06} /></Ob>
            {([[-330, 'f', '#2E3A66'], [330, 'h', '#2A3560']] as const).map(([x, s, c], i) => <Ob key={x} x={x} y={90} z={200}><Perso sexe={s} cheveux="chignon" haut={c} bas="#1B2444" vue="dos" pose={souffle({ ...POSES.debout, bd: [i ? 6 : 16, i ? 6 : 60], tete: i ? -4 : 6 }, f, i)} l={LUM} s={0.96} />{i === 0 && <g transform="translate(96 -330) rotate(6)"><Calepin s={0.8} n={3 + Math.min(1, Math.floor(f / 40))} /></g>}</Ob>)}
          </Lieu>
          {/* ce que personne ne met dans un discours */}
          <Lieu cam={cam} x={X.discours} sol={<Flaque r={560} o={0.5} />}>
            <Ob y={-880} z={-180}><Guirlande f={f} w={1700} n={15} /></Ob><Ob y={-790} z={-420}><Guirlande f={f + 40} w={2200} n={18} /></Ob>
            <Ob x={-40} z={0}><Perso sexe="h" haut="#1E2748" pose={souffle({ ...POSES.debout, bd: [mix(48, 8, cache), mix(92, 30, cache)], bg: [30, 128], tete: 4 }, f, 1)} l={LUM} /></Ob><Ob x={32} y={-560} z={8} rz={24} s={0.42}><MicroMain /></Ob>
            <Ob x={mix(150, 24, cache)} y={mix(-430, -300, cache)} z={mix(20, -6, cache)} rz={mix(-6, 30, cache)} s={mix(1, 0.7, cache)}><Forme d={rect(-84, -110, 168, 220, 6)} c="#F6EEDF" /><text y={-16} textAnchor="middle" fontFamily={POLICE.titre} fontWeight={700} fontSize={64} fill="#A8324A">69%</text><path d="M-54 26H54M-54 54H30" stroke="#8A7A70" strokeWidth={7} strokeLinecap="round" /></Ob>
          </Lieu>
          {/* soixante-neuf points qui tournent en rond */}
          <Lieu cam={cam} x={X.chiffre} portee={1700}>
            <Lueur y={-300} z={-60} r={760} o={0.4} c="#FF8A90" /><Ob y={-520} z={0}><text textAnchor="middle" fontFamily={POLICE.titre} fontWeight={700} fontSize={230} fill="#FFE9CE">{n69}%</text></Ob>
            <Ob y={-70} z={0}>{Array.from({ length: 100 }, (_, i) => { const x = ((i % 10) - 4.5) * 74, y = (Math.floor(i / 10) - 4.5) * 74, on = i < n69; return <g key={i} transform={`translate(${x} ${y})`}><circle r={17 * (on ? 1 - boucle : 1)} fill={on ? '#E4637C' : '#33406E'} />{on && boucle > 0 && <Boucle r={21} e={7} a={f * 5 + i * 20} o={boucle} />}</g>; })}</Ob>
          </Lieu>
          {/* pas chez les mauvais couples : chez tous */}
          <Lieu cam={cam} x={X.maisons} portee={2500}>
            {[-880, -440, 0, 440, 880].map((x, i) => { const k = i === 2 ? 1 : tous, c = ['#3A4470', '#4A3A66', '#5A3A4E', '#33506A', '#46406E'][i]; return <Ob key={x} x={x} z={-60 - (i % 2) * 120}><Forme d={poly([[-200, 0], [-200, -430], [0, -600], [200, -430], [200, 0]])} c={c} l={LUM} /><Forme d={poly([[-240, -410], [0, -630], [240, -410], [200, -390], [0, -574], [-200, -390]])} c="#2A2448" /><rect x={-110} y={-360} width={220} height={190} rx={6} fill="#FFC98A" opacity={0.35 + 0.6 * k} /><g opacity={k}><g transform="translate(-54 -170) scale(0.24)"><Perso {...ELLE} sansJambes pose={gronde(f, i)} l={LUM} /></g><g transform="translate(54 -170) scale(0.24)"><Perso {...LUI} miroir sansJambes pose={gronde(f, i + 2)} l={LUMG} /></g></g><path d="M0 -360V-170M-110 -266H110" stroke={c} strokeWidth={8} /><Forme d={rect(-44, -130, 88, 130, 6)} c="#2A2448" /><g transform="translate(0 -720)"><Boucle r={40} e={11} a={f * 5 + i * 40} o={k} /></g></Ob>; })}
            <Ob y={4} z={-20}><path d="M-1500 0H1500" stroke="#3A4470" strokeWidth={8} /></Ob>
          </Lieu>
          {/* 1994 : la serviette */}
          <Lieu cam={cam} x={X.avant} portee={1500} sol={<Flaque r={500} o={0.4} />}>
            <Bain id="e53" c="#7A5A34" papier="pois" lum="#FFD08A" f={f} /><Ob x={0} y={-690} z={-270}><Forme d={rect(-96, -56, 192, 112, 8)} c="#F1E4D2" /><text y={22} textAnchor="middle" fontFamily={POLICE.titre} fontWeight={700} fontSize={66} fill="#A8324A">1994</text></Ob>
            <Ob x={-230} z={10}><Perso {...ELLE} temps={f} pose={{ ...gronde(f), bd: [48, 14 + 8 * Math.sin(f * 0.4)] }} l={LUM} s={0.92} /></Ob><Ob x={250} z={10}><Perso {...LUI} miroir pose={souffle({ ...POSES.debout, bd: [34, 90], bg: [34, 96], tete: -4 }, f, 2)} l={LUMG} s={0.92} /></Ob><Ob x={10} y={14} z={40}><Serviette s={0.86} /></Ob>
          </Lieu>
          {/* ce matin : la même */}
          <Lieu cam={cam} x={X.apres} portee={1500} sol={<Flaque r={500} o={0.4} c="#CFE0FF" />}>
            <Bain id="f53" c="#3E566E" papier="carrelage" lum="#E6F0FF" f={f} />
            <Ob x={-230} z={10}><Perso {...ELLE} age cheveux="chignon" haut="#8A6A9E" temps={f} pose={{ ...gronde(f), bd: [48, 14 + 8 * Math.sin(f * 0.4)] }} l={LUM} s={0.92} /></Ob><Ob x={250} z={10}><Perso {...LUI} age haut="#5E7A6A" miroir pose={souffle({ ...POSES.debout, bd: [34, 90], bg: [34, 96], tete: -4 }, f, 2)} l={LUMG} s={0.92} /></Ob><Ob x={10} y={14} z={40}><Serviette s={0.86} /></Ob>
          </Lieu>
          {/* se disputer sans rien casser : la pyramide de verres tient */}
          <Lieu cam={cam} x={X.verres} sol={<Flaque r={560} o={0.46} />}>
            <Piece id="g53" papier="lambris" c="#4E3A38" ly={-620} k={1} /><Ob y={-830} z={-30}><Ampoule abat fil={420} /></Ob>
            <Ob x={-300} z={10}><Perso {...ELLE} temps={f} pose={gronde(f)} l={LUM} /></Ob><Ob x={300} z={10}><Perso {...LUI} miroir pose={gronde(f, 2)} l={LUMG} /></Ob><Ob z={0}><Table w={330} h={240} /></Ob>
            {[[-90, 0], [-30, 0], [30, 0], [90, 0], [-60, 1], [0, 1], [60, 1], [-30, 2], [30, 2], [0, 3]].map(([x, r], i) => <Ob key={i} x={x + r * 1.6 * Math.sin(f * 0.5 + i)} y={-242 - r * 92} z={6 + r} rz={r * 1.1 * Math.sin(f * 0.5 + i)} s={0.62}><Verre /></Ob>)}
            {[0, 1, 2].map((i) => { const u = ((f + i * 16) % 48) / 48; return <React.Fragment key={i}><Ob x={mix(-190, 40, u)} y={-640 - 30 * Math.sin(Math.PI * u)} z={30} o={0.7 * Math.sin(Math.PI * u)}><path d="M-10 -34Q16 0 -10 34" stroke="#FFB36B" strokeWidth={8} fill="none" strokeLinecap="round" /></Ob><Ob x={mix(190, -40, u)} y={-690 - 30 * Math.sin(Math.PI * u)} z={30} o={0.7 * Math.sin(Math.PI * u)}><path d="M10 -34Q-16 0 10 34" stroke="#8FB8FF" strokeWidth={8} fill="none" strokeLinecap="round" /></Ob></React.Fragment>; })}
          </Lieu>
          {/* la même dispute idiote, cinquante ans plus tard */}
          <Lieu cam={cam} x={X.vieux} portee={1600} sol={<Flaque r={560} o={0.5} />}>
            <Bain id="h53" c="#5E4438" papier="carrelage" lum="#FFD9A0" f={f} />
            <Ob x={mix(-210, -104, main)} z={10}><Perso {...ELLE} age cheveux="chignon" haut="#8A6A9E" temps={f} pose={main > 0.02 ? souffle({ ...POSES.debout, bd: [mix(60, 50, main), mix(20, 24, main)], tete: 6 }, f, 1) : { ...gronde(f), bd: [lance > 0 && lance < 1 ? 96 : 50, 14] }} l={LUM} /></Ob><Ob x={mix(230, 104, main)} z={12}><Perso {...LUI} age haut="#5E7A6A" miroir pose={souffle({ ...POSES.debout, bd: [mix(34, 50, main), mix(90, 24, main)], bg: [34, mix(96, 20, main)], tete: -6 + 12 * main }, f, 2)} l={LUMG} /></Ob>
            {lance < 1 ? <Ob x={mix(-60, 214, lance)} y={mix(lance > 0 ? -380 : 14, -640, lance) - 170 * Math.sin(Math.PI * lance)} z={40} rz={220 * lance}><Serviette s={mix(0.86, 0.6, lance)} /></Ob> : <Ob x={mix(230, 104, main)} y={-600} z={30} rz={-3}><Forme d="M-76 6C-70 -76 64 -80 82 0C88 60 98 110 104 170L62 158C62 100 52 50 40 26C0 14 -30 16 -46 30C-52 70 -58 100 -64 140L-104 130C-100 80 -88 40 -76 6Z" c="#E8DCC8" l={LUMG} /><path d="M66 136L102 148M-62 118L-100 108" stroke="#C24A66" strokeWidth={9} /></Ob>}
          </Lieu>
          <Poussieres cam={cam} f={f} x={cam.x} o={0.35} />
        </>
      );
    }}
  </Film>
);
