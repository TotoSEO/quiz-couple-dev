import React from 'react';
import * as q from './cues';
import { T, X } from './cues';
import { ease, Film, hasard, Lieu, mix, Ob, prog, type PropsCadre } from '../../nuit/film';
import { ciel, CIELS, type Ciel } from '../../nuit/tournage';
import { Etoiles, Flaque, Lueur, Neige } from '../../nuit/ambiance';
import { Horloge, Valise } from '../../nuit/interieur';
import { Foret, Immeubles, Lampadaire, Relief, Train } from '../../nuit/exterieur';
import { Casque, SiegeTrain } from '../../nuit/objets';
import { marche, melangePose, Perso, POSES, souffle, type Pose } from '../../nuit/perso';
import { Forme, LUM, LUMG, LUNE, poly, rect } from '../../nuit/trait';

const AUBE: Ciel = ['#1A2150', '#A8687A', '#2A2A56'], QUAI: Ciel = ['#0A1030', '#38487E', '#1C2446'];
const signe = (f: number, g = 0): Pose => ({ torse: 1, tete: -4, bd: [146 + 7 * Math.sin(f * 0.3 + g), 22 + 22 * Math.sin(f * 0.3 + g)], bg: [4, 12], jd: [3, 2], jg: [-4, 2] });
const Quai: React.FC = () => <g><Forme d={rect(-1700, 0, 3400, 34, 4)} c="#3E4A7E" l={LUNE} /><rect x={-1700} y={10} width={3400} height={9} fill="#FFE3BF" opacity={0.6} /><rect x={-1700} y={34} width={3400} height={500} fill="#0C1024" /></g>;

export const Video: React.FC<PropsCadre> = (p) => (
  <Film {...p} q={q} ciel={(f) => ciel(f, [[0, QUAI], [T.jamais, CIELS.chaud], [T.dis, CIELS.nuit], [T.encore, AUBE]])} derriere={(f, cam) => <Etoiles cam={cam} f={f} o={f > T.jamais && f < T.dis ? 0 : 0.6} />}>
    {(f, cam) => {
      const depart = 2200 * ease.in(Math.min(1, Math.max(0, (f + 40) / (T.gens + 10)))), seul = prog(f, T.tourne, 70, ease.std), fin = f > T.encore - 8, assis = prog(f, T.assis - 4, 26, ease.std), met = prog(f, T.casque, 24, ease.std);
      return (
        <>
          <Lieu cam={cam} x={X.quai} portee={1700} sol={<><Flaque x={-30} z={60} r={440} o={fin ? 0.3 : 0.46} /><Flaque x={620} z={60} r={380} o={0.3} /></>}>
            <Ob z={-1400}><Immeubles w={4200} haut={620} g={5} allumees={0.16} /></Ob>
            {f < T.lui && <Ob x={depart + 700} z={-300} y={10}><Train w={4200} n={14} /></Ob>}
            <Ob z={-240} y={60}><g>{Array.from({ length: 24 }, (_, i) => <rect key={i} x={-1700 + i * 148} y={-14} width={86} height={12} rx={3} fill="#2A2A44" />)}<path d="M-1700 -20H1700" stroke="#8E97B8" strokeWidth={6} /></g></Ob>
            <Ob z={-60}><Quai /></Ob>
            <Ob x={-200} z={-90}><Lampadaire h={900} /></Ob><Lueur x={-150} y={-850} z={-80} r={440} o={0.42} />
            <Ob x={330} z={-80} y={-760}><Horloge r={92} heure={fin ? 6.2 : 22.4} l={LUM} /><Forme d={rect(-6, 92, 12, 670)} c="#3A4778" l={LUNE} /></Ob>
            {/* les autres : un signe, puis la voiture */}
            {f < T.lui + 30 && [-430, 300, 520].map((x, i) => { const va = prog(f, T.tourne + i * 5, 80, (t) => t), g = f > T.tourne + i * 5; return <Ob key={x} x={x + (g ? 1500 * va : 0)} z={40 + i * 26} o={1 - prog(f, T.lui + 4, 20)}><Perso sexe={i % 2 ? 'h' : 'f'} manteau cheveux={(['carre', 'court', 'chignon'] as const)[i]} haut={['#4A3A6A', '#3E5A5E', '#5A3A4E'][i]} ombre={0.25} temps={f} pose={g ? marche(f, 1.1) : souffle(signe(f, i * 2), f, i)} l={LUNE} /></Ob>; })}
            <Ob x={-30} z={90}><Perso sexe="h" manteau haut="#34588E" pose={souffle(fin ? melangePose(signe(f), { ...POSES.debout, tete: -2 }, 0.0) : signe(f * (1 - 0.35 * seul)), f, 1)} l={fin ? { c: '#FFC9A8', f: '#5D78B8' } : LUM} />
              <g opacity={0.95 * Math.max(prog(f, T.froid, 60), fin ? 1 : 0)}><path d={`M-44 -672C-36 ${fin ? -724 : -708} 34 ${fin ? -728 : -712} 46 -682C22 -696 -14 -696 -44 -672Z`} fill="#E4ECFF" /><path d={`M-30 -536C-24 ${fin ? -574 : -562} 8 ${fin ? -580 : -568} 24 -552C6 -556 -12 -552 -30 -536Z`} fill="#E4ECFF" /></g></Ob>
            {fin && <><Ob x={-30} z={70}><ellipse rx={150} ry={20} fill="#C9D6F6" opacity={0.8} /></Ob><Ob x={-700} z={-900}><Relief w={3000} h={200} g={2} c="#2A3566" /></Ob></>}
          </Lieu>
          {/* dans le wagon : personne ne regarde dehors */}
          <Lieu cam={cam} x={X.train} sol={<Flaque x={-40} r={640} o={0.34} />}>
            <Lueur x={-60} y={-880} z={-60} r={760} o={0.4} />
            <Ob z={-160}><Forme d={rect(-1100, -1200, 2200, 1200, 60)} c="#2C3358" l={LUM} />
              <defs><clipPath id="vit12"><rect x={-330} y={-930} width={720} height={430} rx={60} /></clipPath><linearGradient id="vc12" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#0E1638" /><stop offset="1" stopColor="#3E5290" /></linearGradient></defs>
              <Forme d={rect(-356, -956, 772, 482, 78)} c="#1E2446" l={LUM} />
              <g clipPath="url(#vit12)"><rect x={-330} y={-930} width={720} height={430} fill="url(#vc12)" />
                <g transform={`translate(${-(f * 3) % 1200} -500)`}><Relief w={4200} h={230} g={6} n={12} /></g>
                <g transform={`translate(${-(f * 13) % 1500 + 300} -480) scale(0.8)`}><Foret w={5200} n={60} h={260} /></g>
                {Array.from({ length: 7 }, (_, i) => { const x = ((hasard(i) * 900 - f * 46) % 900 + 900) % 900 - 380; return <rect key={i} x={x} y={-930} width={9} height={430} fill="#0A0E22" opacity={0.7} />; })}
                <path d={poly([[-200, -930], [-40, -930], [-240, -500], [-400, -500]])} fill="#FFFFFF" opacity={0.06} /></g>
              <Forme d={rect(-1100, -1090, 2200, 26, 8)} c="#5A6694" l={LUM} /><g transform="translate(240 -1096)"><Valise s={0.8} /></g></Ob>
            <Ob x={-150} z={-30}><SiegeTrain /></Ob><Ob x={330} z={-30} sx={-1}><SiegeTrain /></Ob>
            <Ob x={mix(-20, -92, assis)} z={20}><Perso sexe="f" cheveux="carre" haut="#A8485E" temps={f} pose={souffle(melangePose({ ...POSES.debout, tete: 10 }, { ...POSES.assis, h: 212, torse: -4, cou: 6, tete: 8 + 10 * met, bd: [mix(32, 78, Math.sin(Math.PI * met)), mix(52, 112, Math.sin(Math.PI * met))] }, assis), f, 1)} l={LUMG} /></Ob>
            {met > 0.5 && <Ob x={-106} y={-500} z={24} rz={18}><Casque /></Ob>}
          </Lieu>
          {/* de loin : les rails se rejoignent, quelqu'un est encore là */}
          <Lieu cam={cam} x={X.loin} sol={<Lueur y={-430} z={-300} r={620} o={0.4} />}>
            <Ob z={-700}><Relief w={3600} h={420} g={8} neige /></Ob>
            <Ob y={260} z={-40}><path d={poly([[-620, 460], [620, 460], [26, -300], [-26, -300]])} fill="#131A3A" />{Array.from({ length: 16 }, (_, i) => { const u = (((i / 16) + f * 0.006) % 1) ** 2.2, y = -300 + 760 * (1 - u) ** 1.6, w = 26 + (y + 300) * 0.78; return <rect key={i} x={-w} y={y} width={w * 2} height={2 + w * 0.05} fill="#4A4A70" />; })}<path d="M-430 460L-16 -300M430 460L16 -300" stroke="#C9D6F6" strokeWidth={9} /></Ob>
            <Ob x={150} y={-40} z={-60}><Forme d={poly([[-120, 0], [330, 0], [620, 520], [40, 520]])} c="#33406E" l={LUNE} /></Ob>
            <Ob x={196} y={-46} z={-40} s={0.42 - 0.14 * prog(f, T.debout, T.encore - T.debout, (t) => t)}><Lampadaire h={860} /><Perso x={-90} sexe="h" manteau haut="#34588E" pose={signe(f)} l={LUM} /></Ob>
          </Lieu>
          {(f < T.jamais || f > T.dis - 6) && <Neige cam={cam} f={f} x={cam.x} n={fin ? 40 : 100} v={fin ? 0.5 : 1} vent={fin ? 0.3 : 1.2} />}
        </>
      );
    }}
  </Film>
);
