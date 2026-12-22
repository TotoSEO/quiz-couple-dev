import React from 'react';
import * as q from './cues';
import { T, X } from './cues';
import { ease, Film, hasard, Lieu, mix, Ob, prog, type PropsCadre } from '../../nuit/film';
import { ciel, CIELS, type Ciel } from '../../nuit/tournage';
import { Flaque, Lueur, Pluie, Poussieres, vacille } from '../../nuit/ambiance';
import { Assiette, Bougie, Disque, Fenetre, Gouttes, Lampe, Lit, Table } from '../../nuit/interieur';
import { Immeubles, Lampadaire, Parapluie, Voiture } from '../../nuit/exterieur';
import { Piece } from '../../nuit/pieces';
import { marche, Perso, POSES, souffle } from '../../nuit/perso';
import { Forme, LUM, LUMG, LUNE, poly, rect } from '../../nuit/trait';

const RUE: Ciel = ['#080C1C', '#2A3A66', '#101832'];
/** Gouttes qui éclatent sur une épaule. */
const Eclats: React.FC<{ f: number; n?: number; w?: number }> = ({ f, n = 9, w = 70 }) => <g>{Array.from({ length: n }, (_, i) => { const u = ((f * 0.06 + hasard(i)) % 1), x = (hasard(i + Math.floor(f * 0.06 + hasard(i)) * 7) - 0.5) * w; return <g key={i} opacity={1 - u}>{[-1, 0, 1].map((k) => <circle key={k} cx={x + k * 16 * u} cy={-26 * Math.sin(u * 2.6) + Math.abs(k) * 5} r={3.4} fill="#DCE8FF" />)}</g>; })}</g>;
const Reflets: React.FC<{ f: number }> = ({ f }) => <g>{Array.from({ length: 26 }, (_, i) => { const u = (f * 0.03 + hasard(i)) % 1; return <ellipse key={i} cx={(hasard(i + 3) - 0.5) * 1700} cy={(hasard(i + 8) - 0.5) * 420} rx={46 * u} ry={46 * u} fill="none" stroke="#A9BEEC" strokeWidth={3} opacity={0.5 * (1 - u)} />; })}</g>;

export const Video: React.FC<PropsCadre> = (p) => (
  <Film {...p} q={q} ciel={(f) => ciel(f, [[0, RUE], [T.chanson, CIELS.braise], [T.epaule, RUE], [T.bouchee, CIELS.or], [T.main, RUE], [T.oreiller, CIELS.chambre], [T.long, RUE]], 10)}>
    {(f, cam) => {
      const v = vacille(f), glisse = (k: number, l: number) => -(((f * k) % l) + l) % l, pousse = prog(f, T.bouchee + 20, 40, ease.std), change = prog(f, T.change - 14, 34, ease.std), pose = prog(f, T.pose - 26, 34, ease.std), va = (f - T.long) * 0.35;
      const m = marche(f, 0.8);
      return (
        <>
          <Lieu cam={cam} x={X.rue} sol={<Flaque x={80} r={620} o={0.3} c="#A9BEEC" />}>
            <Ob x={glisse(0.6, 700) + 350} z={-1000}><Immeubles w={4600} haut={1100} g={8} allumees={0.3} /></Ob>
            <Ob x={glisse(4.4, 1000) + 700} z={-150}><g>{[-1000, 0, 1000].map((x) => <g key={x} transform={`translate(${x} 0)`}><Lampadaire h={880} /></g>)}</g></Ob>
            {[-1000, 0, 1000].map((x) => <Lueur key={x} x={glisse(4.4, 1000) + 750 + x} y={-820} z={-140} r={380} o={0.32} />)}
            <Ob x={-70} z={20}><Perso sexe="f" cheveux="long" manteau haut="#A8485E" temps={f} vent={6} pose={{ ...m, bd: [14, 30], tete: 4 }} l={LUM} /></Ob>
            <Ob x={86} z={40}><Perso sexe="h" manteau haut="#34588E" pose={{ ...marche(f + 9, 0.8), bg: [-34, 118], bd: [m.bd![0] * 0.4, 20], tete: 2 }} l={LUNE} /></Ob>
            {/* le parapluie penche du côté de l'autre */}
            <Ob x={6} y={-486 + 6 * Math.sin(f * 0.17)} z={30} rz={-15}><Parapluie r={236} manche={300} /></Ob>
            <Ob x={104} y={-556} z={60}><Eclats f={f} /></Ob>
            <Ob x={112} y={-420} z={58}><path d="M-22 -128C10 -150 26 -110 22 -40C20 20 -14 30 -20 -20Z" fill="#101A34" opacity={0.55} />{[0, 1, 2, 3].map((i) => { const u = (f * 0.018 + i * 0.27) % 1; return <ellipse key={i} cx={-6 + i * 9} cy={-110 + 250 * u} rx={3.6} ry={8} fill="#CFE0FF" opacity={0.85 * (1 - u)} />; })}</Ob>
          </Lieu>
          <Lieu cam={cam} x={X.disque}>
            <Lueur y={-420} z={-160} r={760} o={0.42} c="#E07A5A" />
            <Ob y={-330} z={-20} s={1.25}><Forme d={rect(-330, -250, 660, 520, 26)} c="#4A2C36" l={LUM} /><g transform="translate(-50 10) scale(1.3)"><Disque f={f} /></g><path d={`M250 -190L236 40L${60 + 12 * Math.sin(f * 0.02)} 96`} stroke="#C9B8A8" strokeWidth={13} fill="none" strokeLinecap="round" strokeLinejoin="round" /><circle cx={250} cy={-190} r={26} fill="#C9A878" /></Ob>
          </Lieu>
          <Lieu cam={cam} x={X.gateau} sol={<Flaque r={620} o={0.4} />}>
            <Piece id="g13" papier="panneaux" c="#3A2230" ly={-620} k={0.8} lum="#FFB870" />
            <Lueur y={-640} z={-80} r={700} o={0.44 * v} />
            <Ob x={-262}><Perso sexe="h" haut="#34588E" pose={souffle({ ...POSES.assis, torse: 8, tete: 6, bd: [mix(40, 62, pousse), mix(46, 18, pousse)] }, f, 1)} l={LUM} /></Ob>
            <Ob x={262}><Perso sexe="f" cheveux="chignon" haut="#A8485E" miroir temps={f} pose={souffle({ ...POSES.assis, torse: 4, tete: 8 }, f, 2)} l={LUMG} /></Ob>
            <Ob z={70}><Table w={440} h={262} /></Ob>
            <Ob x={mix(-96, 70, pousse)} y={-276} z={92}><Assiette w={210} /><Forme d={poly([[-44, -14], [40, -14], [40, -66], [-44, -46]])} c="#8A3448" l={LUM} /><path d="M-44 -46L40 -66L40 -76L-44 -56Z" fill="#F4E6D8" /><circle cx={14} cy={-82} r={12} fill="#D8485E" /></Ob>
            <Ob x={-176} y={-276} z={80} s={0.6}><Bougie f={f} h={110} /></Ob>
          </Lieu>
          {/* il passe du côté de la route */}
          <Lieu cam={cam} x={X.trottoir} sol={<><Flaque x={-200} z={-40} r={560} o={0.34} /><Lueur x={300} y={-200} z={140} r={420} o={0.16} c="#FFE3BF" /></>}>
            <Ob z={-700}><Immeubles w={3600} haut={1000} g={12} allumees={0.35} f={f} /></Ob>
            <Ob x={-420} z={-200}><Lampadaire h={880} /></Ob><Lueur x={-370} y={-820} z={-190} r={420} o={0.4} />
            <Ob x={0} y={0} z={-20}><Forme d={rect(-1500, 0, 3000, 26, 4)} c="#46548A" l={LUNE} /></Ob>
            <Ob x={-20 + 60 * change} z={mix(110, -10, change)}><Perso sexe="f" cheveux="long" manteau haut="#A8485E" temps={f} pose={marche(f, 0.75)} l={LUM} /></Ob>
            <Ob x={mix(-130, -96, change)} z={mix(20, 120, change)}><Perso sexe="h" manteau haut="#34588E" pose={{ ...marche(f + 8, 0.75), bd: [mix(20, 66, change), mix(20, 14, change)] }} l={LUM} /></Ob>
            <Ob x={mix(-1500, 1900, prog(f, T.change - 6, 56, (t) => t))} z={330} y={70}><Voiture f={f} v={1} c="#3E5A7E" /></Ob>
          </Lieu>
          <Lieu cam={cam} x={X.lit} sol={<Flaque x={-340} r={560} o={0.36} />}>
            <Piece id="l13" papier="pois" c="#262A4C" lx={-430} ly={-520} k={0.7} r={760} />
            <Ob x={330} y={-560} z={-440}><Fenetre id="f13" w={330} h={430} ciel={['#16224A', '#4A64A0']} rideau={0.4} cr="#4A3A5E"><Gouttes f={f} w={330} h={430} /></Fenetre></Ob>
            <Ob x={-560} z={-160} s={0.86}><Lampe /></Ob><Lueur x={-560} y={-560} z={-150} r={460} o={0.44} />
            <Ob x={150} z={0}><Lit w={920} f={f} couette="#3A4478" bosse={0.3} l={LUM} /></Ob>
            <Ob x={mix(-330, -196, pose)} y={mix(-430, -296, pose)} z={60} rz={mix(-14, 0, pose)}><Forme d="M-150 -50C-160 -100 -60 -92 0 -96C60 -92 160 -100 150 -50C160 0 156 30 140 44C60 34 -60 34 -140 44C-156 30 -160 0 -150 -50Z" c="#D8C8E0" l={LUM} /></Ob>
            <Ob x={-470} z={40}><Perso sexe="h" haut="#34588E" pose={souffle({ ...POSES.tendMain, torse: 6 + 16 * pose, tete: 10, bd: [mix(66, 58, pose), 16], bg: [mix(60, 52, pose), 20] }, f, 1)} l={LUM} /></Ob>
          </Lieu>
          <Lieu cam={cam} x={X.loin} sol={<><Flaque x={0} z={-60} r={520} o={0.34} /><Lueur y={-560} z={-900} r={900} o={0.3} /></>}>
            {[-620, 620].map((x) => <Ob key={x} x={x} z={-500}><Immeubles w={760} haut={1200} g={x} allumees={0.4} /></Ob>)}
            {[-330, 330].map((x, i) => <React.Fragment key={x}><Ob x={x} z={-260} sx={i ? -1 : 1}><Lampadaire h={860} /></Ob><Lueur x={x + (i ? -50 : 50)} y={-800} z={-250} r={340} o={0.36} /></React.Fragment>)}
            <Ob y={60} z={10} rx={90}><Reflets f={f} /></Ob>
            <Ob z={-va} y={Math.abs(Math.sin(f * 0.13)) * -7} s={0.94}>
              <Perso x={-58} sexe="f" vue="dos" cheveux="long" manteau haut="#A8485E" temps={f} pose={{ ...POSES.dosDroit, tete: 10, torse: 3, jd: [2 + 3 * Math.sin(f * 0.13), 0], jg: [2 - 3 * Math.sin(f * 0.13), 0] }} l={LUM} />
              <Perso x={72} sexe="h" vue="dos" manteau haut="#34588E" pose={{ ...POSES.dosDroit, tete: -7, bg: [34, 96], jd: [2 - 3 * Math.sin(f * 0.13), 0], jg: [2 + 3 * Math.sin(f * 0.13), 0] }} l={LUNE} />
              <g transform="translate(-46 -500) rotate(-13)"><Parapluie r={226} manche={250} /></g><g transform="translate(140 -540)"><Eclats f={f} w={54} /></g>
            </Ob>
          </Lieu>
          {(Math.abs(cam.x - X.rue) < 900 || Math.abs(cam.x - X.trottoir) < 900 || Math.abs(cam.x - X.loin) < 900) ? <Pluie cam={cam} f={f} x={cam.x} n={120} o={0.55} /> : <Poussieres cam={cam} f={f} x={cam.x} />}
        </>
      );
    }}
  </Film>
);
