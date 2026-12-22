import React from 'react';
import * as q from './cues';
import { T, T_FIN, X } from './cues';
import { ease, Film, hasard, Lieu, mix, Ob, prog, type PropsCadre } from '../../nuit/film';
import { ciel, CIELS } from '../../nuit/tournage';
import { Etoiles, Flaque, Lueur, Poussieres } from '../../nuit/ambiance';
import { Escalier, Fenetre, Plante, Table, Tasse, Tel } from '../../nuit/interieur';
import { Piece } from '../../nuit/pieces';
import { Arbre, Immeubles, Lampadaire, Relief } from '../../nuit/exterieur';
import { Oiseau } from '../../nuit/objets';
import { Toast } from '../../nuit/objets2';
import { ArretBus, Basket } from '../../nuit/objets4';
import { marche, Perso, POSES, souffle, type Pose, type PropsPerso } from '../../nuit/perso';
import { Forme, LUM, LUMG, LUNE, poly, rect } from '../../nuit/trait';

const ELLE = { sexe: 'f', cheveux: 'chignon', haut: '#4A7A8A' } satisfies PropsPerso;
const LUI = { sexe: 'h', haut: '#B8783E' } satisfies PropsPerso;
/** Fleur qui pousse. */
const Fleur: React.FC<{ k: number; h?: number; c?: string; f: number; g?: number }> = ({ k, h = 120, c = '#FFB36B', f, g = 0 }) => k <= 0 ? null : <g transform={`rotate(${3 * Math.sin(f * 0.05 + g)}) scale(${k})`}><path d={`M0 0Q${8 * Math.sin(g)} ${-h * 0.5} 0 ${-h}`} stroke="#4F8A5E" strokeWidth={7} fill="none" /><path d={`M0 ${-h * 0.4}q22 -20 30 -4q-10 14 -30 4`} fill="#4F8A5E" />{[0, 1, 2, 3, 4].map((i) => <path key={i} d="M0 0C-15 -12 -13 -34 0 -40C13 -34 15 -12 0 0Z" transform={`translate(0 ${-h}) rotate(${i * 72})`} fill={c} />)}<circle cy={-h} r={8} fill="#FFF1CC" /></g>;

export const Video: React.FC<PropsCadre> = (p) => (
  <Film {...p} q={q} ciel={(f) => ciel(f, [[0, CIELS.aube], [T.jour, CIELS.chaud], [T.bus, CIELS.aube], [T.noeud, CIELS.crepuscule], [T.coupable, CIELS.crepuscule], [T.oubli, CIELS.nuit], [T.ville, CIELS.aube], [T.retard, CIELS.chaud], [T.idee, CIELS.or]])} derriere={(f, cam) => <Etoiles cam={cam} f={f} o={0.8 * prog(f, T.oubli - 6, 14) * (1 - prog(f, T.ville - 8, 12))} />}>
    {(f, cam) => {
      const efface = prog(f, T.pense + 8, 60, ease.std), noue = prog(f, T.lacets + 8, 24, ease.back), ouvre = prog(f, T.noeud + 8, 18, ease.back), envol = prog(f, T.noeud + 18, 46, ease.std), tourne = prog(f, T.non - 4, 16, ease.std), pousse = prog(f, T.cicatrice - 12, 60), court = marche(f, 1.7);
      return (
        <>
          {/* un matin ordinaire : la pensée au-dessus de sa tête se vide */}
          <Lieu cam={cam} x={X.matin} sol={<Flaque r={560} o={0.4} />}>
            <Piece id="a36" papier="lambris" c="#5A4A5E" lx={260} ly={-600} k={1} lum="#FFD0A0" />
            <Ob x={270} y={-440} z={-440}><Fenetre id="w36" w={340} h={440} ciel={['#4A5A9E', '#FFC890']} rideau={0.3} cr="#A8727E"><circle cx={40} cy={-120} r={46} fill="#FFE8B8" /></Fenetre></Ob><Lueur x={270} y={-560} z={-420} r={620} o={0.5} />
            <Ob x={-60}><Perso {...ELLE} temps={f} pose={souffle({ ...POSES.debout, tete: 2, bd: [30, 88] }, f, 1)} l={LUM} tient={<g transform="translate(0 22)"><Tasse f={f} s={0.7} /></g>} /></Ob>
            <Ob x={280} z={-60}><Table w={360} h={300} /></Ob><Ob x={330} y={-314} z={-50} s={0.62}><Plante f={f} /></Ob>
            {/* la bulle de pensée : leur silhouette s'en va, il reste du ciel */}
            <Ob x={-250} y={-700 + 6 * Math.sin(f * 0.05)} z={30} s={0.92}><circle cx={150} cy={150} r={13} fill="#C9D2F2" opacity={0.8} /><circle cx={114} cy={112} r={21} fill="#C9D2F2" opacity={0.8} /><Forme d="M-120 60C-180 60 -180 -20 -120 -28C-120 -96 -24 -116 8 -64C40 -110 130 -86 126 -22C176 -14 172 60 118 60Z" c="#5A6AA8" /><g opacity={1 - efface} transform={`translate(${-10 + 40 * efface} 52) scale(0.16)`}><Perso sexe="h" manteau haut="#1B2040" pose={POSES.debout} l={LUNE} /></g>{Array.from({ length: 12 }, (_, i) => { const u = prog(f, T.pense + 10 + i * 4, 30); return u <= 0 || u >= 1 ? null : <circle key={i} cx={-10 + (hasard(i) - 0.5) * 60 + 90 * u} cy={10 - 80 * hasard(i + 2) - 40 * u} r={4} fill="#EAF1FF" opacity={1 - u} />; })}</Ob>
          </Lieu>
          {/* pas un grand jour : une case comme les autres */}
          <Lieu cam={cam} x={X.calendrier}>
            <Piece id="b36" papier="pois" c="#4A3A50" ly={-560} k={0.95} motif={0.16} />
            <Ob y={-190} z={-60}><Forme d={rect(-400, -700, 800, 700, 14)} c="#EADFCB" /><rect x={-400} y={-700} width={800} height={120} rx={12} fill="#4A7A8A" /><path d="M-90 -640H90" stroke="#F4EFE6" strokeWidth={16} strokeLinecap="round" />{Array.from({ length: 35 }, (_, i) => { const c = i % 7, r = Math.floor(i / 7), la = i === 16; return <g key={i} transform={`translate(${-324 + c * 108} ${-510 + r * 108})`}><rect x={-46} y={-46} width={92} height={92} rx={8} fill={la ? '#FFD9A0' : '#D9CBB2'} opacity={la ? 1 : 0.7} />{la && <text y={18} textAnchor="middle" fontFamily="Fraunces" fontWeight={700} fontSize={50} fill="#3A2226">17</text>}{!la && <path d="M-16 0H16" stroke="#8A7A66" strokeWidth={6} opacity={0.5} strokeLinecap="round" />}</g>; })}</Ob>
          </Lieu>
          {/* nouer ses lacets */}
          <Lieu cam={cam} x={X.lacets} sol={<Flaque r={480} o={0.42} />}>
            <Piece id="c36" papier="lambris" c="#4E3E54" ly={-420} k={0.95} lum="#FFD0A0" />
            <Ob x={-90} y={10} z={0} s={1.3}><g><Forme d="M-52 -210C-56 -330 -50 -420 -40 -700H60C64 -420 76 -330 70 -210Z" c="#2B2A4A" /><Basket noeud={noue} c="#C2606E" /></g></Ob>
            {[[-1, -40], [1, 60]].map(([s, dx]) => <Ob key={s} x={40 + dx * 0.6 + s * mix(90, 60, noue)} y={-290 - 40 * Math.abs(Math.sin(f * 0.16)) * (1 - noue) - 50 * noue} z={30} rz={s * 26} o={1 - prog(f, T.bus - 22, 8)}><Forme d={rect(-30, -320, 60, 260, 28)} c="#4A7A8A" /><Forme d="M-28 -70C-32 -20 -18 22 4 24C28 20 32 -20 28 -70Z" c="#8A6058" /></Ob>)}
          </Lieu>
          {/* attendre le bus, et c'est juste calme */}
          <Lieu cam={cam} x={X.bus} portee={2100} sol={<Flaque x={-40} r={560} o={0.34} />}>
            <Ob z={-900} y={20}><Immeubles w={3200} g={7} haut={700} allumees={0.15} f={f} c="#2A2F55" l={LUM} /></Ob><Lueur x={300} y={-260} z={-880} r={800} o={0.44} /><Ob x={-620} z={-200}><Arbre f={f} s={1.2} g={2} /></Ob>
            <Ob z={-40}><ArretBus /></Ob><Ob x={-100} z={0}><Perso {...ELLE} manteau temps={f} pose={souffle({ ...POSES.assis, h: 196, cou: -2, tete: -8, bd: [24, 46] }, f, 1)} l={LUM} /></Ob>
            <Ob x={-240} y={-190} z={10} s={0.8}><Oiseau f={f} g={2} /></Ob>
            {[0, 1, 2].map((i) => { const u = prog(f, T.bus + 6 + i * 20, 70); return u <= 0 || u >= 1 ? null : <Ob key={i} x={mix(420, -420, u)} y={-680 + 620 * u + 26 * Math.sin(u * 9 + i)} z={50} rz={u * 320}><path d="M0 -20C18 -8 18 12 0 22C-18 12 -18 -8 0 -20Z" fill="#E0975A" /></Ob>; })}
          </Lieu>
          {/* dans la poitrine, une cage ouverte ; le téléphone dort dans la poche */}
          <Lieu cam={cam} x={X.cage}>
            <Lueur y={-430} z={-160} r={700} o={0.4} />
            <Ob x={0}><Perso {...ELLE} vue="face" temps={f} pose={souffle({ ...POSES.dosDroit, bd: [12, 6], bg: [12, 6] }, f, 1)} l={LUM} s={1.18} />
              <g transform="translate(0 -494) scale(0.62)"><circle cy={-10} r={120} fill="#FFC98A" opacity={0.26 * ouvre} /><path d="M-62 70V-20C-62 -100 62 -100 62 -20V70ZM-31 70V-70M0 70V-80M31 70V-70" fill="none" stroke="#FFE3BF" strokeWidth={8} strokeLinejoin="round" /><path d="M0 -84V-104" stroke="#FFE3BF" strokeWidth={8} /><g transform={`translate(62 70) scale(${mix(0, 1, ouvre)} 1)`}><path d="M0 0V-86L54 -70V14ZM18 4V-80M36 9V-75" fill="none" stroke="#FFE3BF" strokeWidth={7} strokeLinejoin="round" /></g></g></Ob>
            <Ob x={mix(0, 640, envol)} y={mix(-566, -650, envol) - 20 * Math.sin(Math.PI * envol)} z={40} s={mix(0.5, 1.1, envol)}><Oiseau f={f} vol={envol > 0.05} c="#E0975A" /></Ob>
            <Ob x={-210} y={-330} z={30} s={0.34 * prog(f, T.tel - 6, 12, ease.back)} rz={-10}><Tel k={0} /><g fill="#C9D2F2" fontFamily="Fraunces" fontWeight={700}>{[0, 1, 2].map((i) => { const u = ((f * 0.02 + i / 3) % 1); return <text key={i} x={110 + 90 * u} y={-330 - 190 * u} fontSize={90 + 70 * u} opacity={Math.sin(Math.PI * u)}>z</text>; })}</g></Ob>
          </Lieu>
          {/* presque coupable : elle se retourne, puis non */}
          <Lieu cam={cam} x={X.route} portee={1800}>
            <Ob z={-1000} y={30}><Relief w={4400} h={320} g={6} c="#3A2E5A" /></Ob><Lueur x={360} y={-260} z={-900} r={700} o={0.5} />
            <Ob y={0} z={-40}><path d="M-1400 40H1400L1400 260H-1400Z" fill="#241C38" /><path d="M-900 130H-700M-540 130H-340M-180 130H20M180 130H380M540 130H740" stroke="#C9B8A8" strokeWidth={9} opacity={0.4} /></Ob>
            <Ob x={-330} z={-200} o={0.62 * (1 - prog(f, T.non, 26))}><Perso sexe="h" manteau haut="#4A5280" pose={souffle(POSES.debout, f, 2)} l={LUNE} s={0.92} /></Ob>
            <Ob x={mix(90, 170, prog(f, T.non + 4, 30))} z={40}><Perso {...ELLE} manteau miroir={tourne < 0.5} temps={f} pose={tourne < 0.5 ? souffle({ ...POSES.debout, cou: 6, tete: 12 }, f, 1) : { ...marche(f, 0.8), tete: -4 }} l={tourne < 0.5 ? LUMG : LUM} /></Ob>
          </Lieu>
          {/* la blessure devenue cicatrice : une fissure où tout a repoussé */}
          <Lieu cam={cam} x={X.sol} portee={1700}>
            <Lueur y={-60} z={-60} r={mix(260, 640, pousse)} o={0.44} e={0.6} />
            <Ob y={30} z={0}>
              <path d="M-520 40L-400 10L-300 50L-190 0L-80 44L30 -10L140 40L250 4L370 50L520 16" fill="none" stroke="#05060F" strokeWidth={mix(46, 14, pousse)} strokeLinejoin="round" /><path d="M-520 40L-400 10L-300 50L-190 0L-80 44L30 -10L140 40L250 4L370 50L520 16" fill="none" stroke="#FFC36B" strokeWidth={7} strokeLinejoin="round" opacity={0.85 * pousse} />
              {Array.from({ length: 17 }, (_, i) => { const x = -480 + i * 60, y = [36, 22, 16, 40, 30, 4, 20, 40, 14, -6, 18, 36, 24, 8, 26, 44, 30][i]; return <g key={i} transform={`translate(${x} ${y})`}><Fleur f={f} g={i} k={prog(f, T.oubli + 14 + Math.abs(i - 8) * 4, 26, ease.back)} h={90 + 90 * hasard(i)} c={['#FFB36B', '#E4637C', '#C9A0E8', '#FFE3A8'][i % 4]} /></g>; })}
            </Ob>
            <Ob x={0} y={10} z={-80}><Perso {...ELLE} temps={f} pose={souffle({ ...POSES.genou, torse: 16, cou: 10, tete: 14, bd: [50, 26] }, f, 1)} l={LUM} /></Ob>
          </Lieu>
          {/* quelques rues plus loin */}
          <Lieu cam={cam} x={X.toits} portee={2600}>
            <Lueur x={0} y={-300} z={-900} r={1300} o={0.4} /><Ob z={-700} y={20}><Immeubles w={3600} g={9} haut={760} allumees={0.1} f={f} c="#34305A" l={LUM} /></Ob>
            {([[-430, 620, '#3E3A66'], [-10, 440, '#322E58'], [430, 680, '#443E6A']] as const).map(([x, h, c], i) => <Ob key={i} x={x} z={-40}><Forme d={rect(-190, -h, 380, h + 60)} c={c} /><Forme d={rect(-206, -h - 20, 412, 26, 5)} c="#5A5486" />{i !== 1 && <g transform={`translate(0 ${-h + 230})`}><rect x={-100} y={-150} width={200} height={190} rx={8} fill="#FFD9A0" /><clipPath id={`to${i}`}><rect x={-100} y={-150} width={200} height={190} rx={8} /></clipPath><g clipPath={`url(#to${i})`}><g transform="translate(0 120) scale(0.36)">{i === 0 ? <Perso {...ELLE} temps={f} pose={souffle({ ...POSES.debout, bd: [30, 88] }, f, 1)} l={LUM} /> : <Perso {...LUI} miroir pose={souffle({ ...POSES.debout, bd: [100 + 20 * Math.sin(f * 0.6), 90] }, f, 2)} l={LUMG} />}</g></g><path d="M0 -150V40" stroke="#5A5486" strokeWidth={7} /></g>}{Array.from({ length: 6 }, (_, k) => <rect key={k} x={-150 + (k % 3) * 116} y={-h + 330 + Math.floor(k / 3) * 120} width={70} height={80} rx={5} fill="#1E1C3E" opacity={0.8} />)}</Ob>)}
          </Lieu>
          {/* en retard, les cheveux encore mouillés */}
          <Lieu cam={cam} x={X.retard} portee={1600} sol={<Flaque x={40} r={520} o={0.36} />}>
            <Piece id="i36" papier="rayures" c="#5A4038" lx={-200} ly={-600} k={0.95} motif={0.16} /><Ob x={-420} z={-300}><Escalier n={7} m={76} e={96} /></Ob>
            <Ob x={mix(-230, 130, prog(f, T.retard - 6, T.idee - T.retard, (t) => t))} y={-Math.abs(26 * Math.sin(f * 0.35))}><Perso {...LUI} pose={{ ...court, torse: 12, bd: [court.bd![0] * 0.5 + 34, 86] }} l={LUM} />
              <g transform="translate(76 -588) rotate(-8)"><Toast s={0.5} /></g>
              {[0, 1, 2, 3, 4, 5].map((i) => { const u = ((f * 1.2 + i * 7) % 30) / 30; return <path key={i} d="M0 -13C-8 0 -6 9 0 9C6 9 8 0 0 -13Z" transform={`translate(${20 - 26 * i * 0.6 - 60 * u} ${-650 + 20 * hasard(i) + 170 * u * u})`} fill="#BFD6FF" opacity={(1 - u) * (f > T.cheveux - 10 ? 1 : 0.5)} />; })}</Ob>
          </Lieu>
          {/* le coin de la rue, dans quelques secondes */}
          <Lieu cam={cam} x={X.coin} portee={2000}>
            <Ob x={170} y={-300} z={-1300}><circle r={140} fill="#FFE0A8" /></Ob><Lueur x={170} y={-300} z={-1290} r={900} o={0.6} />
            <Ob z={-120}><Forme d={rect(-60, -1100, 120, 1100)} c="#4A3450" /><Forme d={poly([[-60, -1100], [-760, -940], [-760, 60], [-60, 0]])} c="#3A2A4A" l={LUMG} /><Forme d={poly([[60, -1100], [760, -940], [760, 60], [60, 0]])} c="#5A3E4E" />{[-1, 1].map((s) => [0, 1].map((r) => [0, 1, 2].map((c) => <path key={`${s}${r}${c}`} d={poly([[s * (150 + c * 190), -760 + r * 240 + c * 8], [s * (270 + c * 190), -744 + r * 240 + c * 8], [s * (270 + c * 190), -610 + r * 240 + c * 6], [s * (150 + c * 190), -606 + r * 240 + c * 6]])} fill={(r + c + (s > 0 ? 1 : 0)) % 3 ? '#1E1A38' : '#FFD39A'} opacity={0.85} />)))}</Ob>
            <Ob x={0} z={-60}><Lampadaire k={0.4} h={760} /></Ob>
            {(() => { const u = prog(f, T.idee - 10, T_FIN - T.idee + 10, (t) => t), d = mix(430, 120, u); return <><Ob x={-d} z={60}><Perso {...ELLE} manteau temps={f} pose={{ ...marche(f, 1), cou: 2 }} l={LUM} /></Ob><Ob x={d + 10} z={60}><Perso {...LUI} manteau miroir pose={{ ...marche(f, 1.2), torse: 7 } as Pose} l={LUMG} /></Ob></>; })()}
          </Lieu>
          <Poussieres cam={cam} f={f} x={cam.x} o={0.5} />
        </>
      );
    }}
  </Film>
);
