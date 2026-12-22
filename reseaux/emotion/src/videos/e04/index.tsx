import React from 'react';
import * as q from './cues';
import { HAUT, T, X } from './cues';
import { borne, ease, Film, hasard, Lieu, mix, Ob, prog, ressort, type PropsCadre } from '../../nuit/film';
import { ciel, CIELS } from '../../nuit/tournage';
import { Etoiles, Flaque, Lueur, Poussieres, vacille } from '../../nuit/ambiance';
import { Ampoule } from '../../nuit/interieur';
import { Arbre, Maison, Relief, Voiture } from '../../nuit/exterieur';
import { Bulle, Frigo, Lait, Planete } from '../../nuit/objets';
import { Piece } from '../../nuit/pieces';
import { melangePose, Perso, POSES, souffle } from '../../nuit/perso';
import { LUMG, LUNE } from '../../nuit/trait';

const HISTOIRE = Array.from({ length: 44 }, (_, i) => ({ y: -1330 - i * 128, w: 190 + hasard(i) * 360, moi: hasard(i + 60) > 0.48 }));
const ESSAIS = ['hello', 'hi, how are', 'hey stranger', 'hi :)'];
export const Video: React.FC<PropsCadre> = (p) => (
  <Film {...p} q={q} ciel={(f) => ciel(f, [[0, CIELS.nuit], [T.frigo, CIELS.chaud], [T.maison, CIELS.crepuscule], [T.terre, CIELS.profond]])} derriere={(f, cam) => <Etoiles cam={cam} f={f} o={0.55 + 0.4 * prog(f, T.maison, 20)} />}>
    {(f, cam) => {
      const v = vacille(f), gris = prog(f, T.mort, 24) * (1 - prog(f, T.pres, 14)), roule = prog(f, T.maison - 20, 96, ease.out);
      const u = f < T.quatre ? 3 : borne(Math.floor((f - T.quatre) / 13), 0, 3), dans = (f - T.quatre) % 13;
      const essai = f < T.nerf - 6 || f > T.quatre + 50 ? 'hi :)' : ESSAIS[u].slice(0, f < T.quatre || u === 3 && dans > 8 ? 99 : Math.ceil(ESSAIS[u].length * borne(Math.min(dans / 6, (13 - dans) / 3))));
      return (
        <>
          <Lieu cam={cam} portee={12000} sol={<><Lueur y={HAUT + 40} z={-120} r={760} o={0.4 * v} /><Lueur y={-720} z={-160} r={820} o={0.32 * (1 - gris)} /></>}>
            {HISTOIRE.map((m, i) => Math.abs(m.y - cam.y) > 1500 ? null : <Ob key={i} x={(m.moi ? 1 : -1) * (250 - m.w * 0.36)} y={m.y} z={(hasard(i + 7) - 0.5) * 260} ry={(hasard(i + 3) - 0.5) * 24}><Bulle w={m.w} moi={m.moi} h={hasard(i + 5) > 0.7 ? 160 : 92} /></Ob>)}
            {/* le premier message */}
            <Ob x={40} y={HAUT - 60} rz={-2}><Bulle t={essai || ' '} w={560} h={150} taille={74} moi curseur={f >= T.nerf - 6 && f < T.points && Math.floor(f / 8) % 2 === 0} /></Ob>
            <Ob x={-150} y={HAUT + 150} s={Math.min(1, ressort(f, T.points - 4))}><Bulle w={250} h={130} points={f} /></Ob>
            {/* les derniers */}
            <Ob x={-120} y={-790} s={f < T.bas ? 1 : Math.min(1, ressort(f, T.lait - 5))}><Bulle t="milk?" h={150} taille={78} w={330} c={gris > 0.5 ? '#3A3F58' : undefined} /></Ob>
            <Ob x={110} y={-590} s={f < T.bas ? 1 : Math.min(1, ressort(f, T.route - 5))}><Bulle t="on my way" moi h={150} taille={78} w={520} c={gris > 0.5 ? '#5A5058' : undefined} /></Ob>
            <Ob x={-210} y={-390} s={f < T.bas ? 1 : Math.min(1, ressort(f, T.k - 4))}><Bulle t="k" h={150} taille={78} w={170} c={gris > 0.5 ? '#3A3F58' : undefined} /></Ob>
          </Lieu>
          <Lieu cam={cam} x={X.cuisine} sol={<Flaque x={90} r={560} o={0.5} c="#FFF1D0" />}>
            <Piece id="c4" papier="carrelage" c="#2C2438" soubassement="#33283E" lx={120} ly={-420} lum="#FFE3BF" k={0.6} />
            <Ob y={-1000} x={-260}><Ampoule abat fil={900} k={0.5} /></Ob>
            <Ob x={150} z={-160} s={1.02}><Frigo ouv={prog(f, T.frigo - 4, 24)}><g transform="translate(-60 -170)"><Lait s={0.86} /></g><rect x={20} y={-206} width={110} height={36} rx={8} fill="#B24A4A" /><rect x={-140} y={-352} width={120} height={52} rx={12} fill="#6E9A5A" /><circle cx={40} cy={-326} r={26} fill="#D8923A" /><circle cx={92} cy={-326} r={26} fill="#C9743C" /><rect x={-130} y={-120} width={250} height={76} rx={12} fill="#8A6AA8" /></Frigo></Ob>
            <Lueur x={150} y={-330} z={-40} r={640} o={0.5 * prog(f, T.frigo - 4, 24)} c="#FFF1D0" />
            <Ob x={-210} z={30}><Perso sexe="f" cheveux="queue" haut="#8A3448" temps={f} pose={souffle(melangePose(POSES.debout, POSES.tendMain, prog(f, T.frigo + 6, 24)), f, 1)} l={LUMG} tient={f > T.frigo + 34 ? <g transform="translate(6 40)"><Lait s={0.5} /></g> : undefined} /></Ob>
          </Lieu>
          <Lieu cam={cam} x={X.route} sol={<Flaque x={330} r={620} o={0.45} />}>
            <Ob z={-1300}><Relief w={4200} h={520} g={4} /></Ob>
            <Ob x={-560} z={-420}><Arbre f={f} s={0.9} g={2} l={LUNE} /></Ob>
            <Ob x={360} z={-240} s={1.25}><Maison k={v} fum={1} f={f} /></Ob>
            <Ob x={mix(-1250, -250, roule)} z={120} s={1.05}><Voiture f={f} phares={1} v={1 - roule} /></Ob>
          </Lieu>
          <Lieu cam={cam} x={X.terre}>
            <Ob y={-330} z={-300}><Planete r={470} a={f * 0.0012} point={prog(f, T.toi, 20, ease.back) * (1 + 0.12 * Math.sin(f * 0.2))} /></Ob>
            {f > T.toi - 4 && <Ob y={-330} z={-280}><path d="M-300 120C-240 -140 -40 -260 85 -94" fill="none" stroke="#FFB067" strokeWidth={7} strokeLinecap="round" pathLength={1} strokeDasharray={`${prog(f, T.toi - 4, 40)} 2`} /></Ob>}
          </Lieu>
          <Poussieres cam={cam} f={f} x={cam.x} o={0.5} />
        </>
      );
    }}
  </Film>
);
