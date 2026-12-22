import React from 'react';
import * as q from './cues';
import { T, X } from './cues';
import { bosse, ease, Film, Lieu, mix, Ob, prog, type PropsCadre } from '../../nuit/film';
import { ciel, CIELS } from '../../nuit/tournage';
import { Flaque, Lueur, Nuage, Poussieres } from '../../nuit/ambiance';
import { Ampoule, Chaise, Fenetre, Horloge, Plante, Table, Tasse, Tel } from '../../nuit/interieur';
import { Piece } from '../../nuit/pieces';
import { Arbre, Banc, Herbes } from '../../nuit/exterieur';
import { Cadeau, Epingle, Loupe, Ruban } from '../../nuit/objets9';
import { melangePose, Perso, POSES, souffle, type PropsPerso } from '../../nuit/perso';
import { Forme, LUM, LUMG, rect } from '../../nuit/trait';
import { POLICE } from '../../lib/theme';

const TOI = { sexe: 'f', cheveux: 'carre', haut: '#C2606E' } satisfies PropsPerso;
/** Une bulle de téléphone en très grand. */
const Grosse: React.FC<{ t: string; moi?: boolean; children?: React.ReactNode; w?: number }> = ({ t, moi = false, children, w = 560 }) => <g><rect x={-w / 2} y={-95} width={w} height={190} rx={95} fill={moi ? '#4F7BE8' : '#33406E'} /><path d={moi ? `M${w / 2 - 70} 70L${w / 2 + 10} 118L${w / 2 - 20} 40Z` : `M${-w / 2 + 70} 70L${-w / 2 - 10} 118L${-w / 2 + 20} 40Z`} fill={moi ? '#4F7BE8' : '#33406E'} /><text x={-w / 2 + 62} y={32} fontFamily={POLICE.texte} fontWeight={600} fontSize={92} fill="#FFFFFF">{t}</text>{children}</g>;
const Liasses: React.FC<{ f: number; k?: number }> = ({ f, k = 1 }) => { const N: [number, number, string, number, boolean][] = [[-300, -900, 'ok.', -5, false], [230, -930, 'busy', 4, false], [-240, -640, 'maybe', 3, false], [270, -650, 'lol', -4, false]]; return <g>{k > 0.02 && <path d={`M${N.map(([x, y]) => `${x} ${y}`).join('L')}L${N[0][0]} ${N[0][1]}M${N[1][0]} ${N[1][1]}L${N[2][0]} ${N[2][1]}`} stroke="#E4485E" strokeWidth={7} fill="none" opacity={0.9 * k} strokeLinejoin="round" pathLength={1} strokeDasharray={`${k} 2`} />}{N.map(([x, y, t, r]) => <g key={t} transform={`translate(${x} ${y})`}><Epingle t={t} rz={r + 0.8 * Math.sin(f * 0.05 + x)} /></g>)}</g>; };

export const Video: React.FC<PropsCadre> = (p) => (
  <Film {...p} q={q} ciel={(f) => ciel(f, [[0, CIELS.profond], [T.attends, CIELS.braise], [T.nuit, CIELS.profond], [T.amis, CIELS.chaud], [T.parler, CIELS.orage], [T.jour, CIELS.crepuscule], [T.assise, CIELS.aube]])}>
    {(f, cam) => {
      const ouv = prog(f, T.attends + 14, 22, ease.back), fil = prog(f, T.nuit - 4, 60, (t) => t), gros = prog(f, T.point + 4, 16, ease.back), sans = prog(f, T.coeur + 26, 26), tourne = prog(f, T.amis + 10, 26, ease.std), eteint = prog(f, T.pas + 4, 8), ote = prog(f, T.parler + 6, 24, ease.std), reponse = prog(f, T.deux + 2, 12, ease.back), jour = prog(f, T.fin - 6, 26);
      return (
        <>
          {/* la réponse est déjà dans la loupe */}
          <Lieu cam={cam} x={X.loupe}>
            <Ob y={-330} z={-40}><Forme d={rect(-900, -900, 1800, 1900, 0)} c="#3A2A34" l={LUM} />{Array.from({ length: 9 }, (_, i) => <path key={i} d={`M-900 ${-760 + i * 210}H900`} stroke="#1E141C" strokeWidth={6} opacity={0.7} />)}</Ob><Lueur x={-40} y={-380} z={-30} r={640} o={0.6} />
            <Ob x={60} y={-250} z={-10} rz={8} s={1.1}><Tel fond="#141C3C">{[[-190, 150, 0], [-110, 110, 1], [-30, 176, 0], [50, 96, 0]].map(([y, w, m], i) => <rect key={i} x={m ? 130 - w : -130} y={y} width={w} height={54} rx={27} fill={m ? '#4F7BE8' : '#33406E'} />)}</Tel></Ob>
            <Ob x={-60 + 30 * Math.sin(f * 0.05)} y={-330 + 16 * Math.cos(f * 0.05)} z={50}><Loupe id="lo55" r={230}><rect x={-240} y={-240} width={480} height={480} fill="#141C3C" /><g transform="scale(0.82)"><Grosse t="it's over" w={520} /></g></Loupe></Ob>
          </Lieu>
          {/* tu attends qu'on te l'emballe */}
          <Lieu cam={cam} x={X.cadeau} sol={<Flaque r={460} o={0.5} />}>
            <Lueur y={-350} z={-40} r={560} o={0.34} /><Ob z={0}><Table w={520} h={210} /></Ob>
            <Ob y={-212} z={10} s={1.05}><Cadeau ouv={ouv} c="#7A3A5E"><g transform={`translate(-20 ${mix(-120, -400, ouv)}) rotate(-6)`} opacity={ouv > 0.03 ? 1 : 0}><Forme d={rect(-120, -80, 240, 190, 6)} c="#F6EEDF" /><text y={44} textAnchor="middle" fontFamily={POLICE.titre} fontWeight={700} fontSize={110} fill="#A8324A">no</text></g></Cadeau></Ob>
            <Ob x={-390} z={20}><Perso {...TOI} temps={f} pose={souffle({ ...POSES.debout, torse: 8, cou: 6, tete: 8, bd: [54, 80], bg: [48, 86] }, f, 1)} l={LUM} /></Ob>
          </Lieu>
          {/* une heure du matin, quatre messages, une scène de crime */}
          <Lieu cam={cam} x={X.mur} portee={1800} sol={<Flaque r={520} o={0.4} />}>
            <Piece id="c55" papier="uni" c="#33304A" lum="#FFD9A0" ly={-760} k={1} /><Ob z={-260}><Liasses f={f} k={fil} /></Ob><Ob x={330} y={-420} z={-255} s={0.8}><Horloge r={76} heure={1} /></Ob>
            <Ob x={0} z={10}><Perso {...TOI} manteau haut="#A88A5E" temps={f} pose={souffle({ ...POSES.leveTete, bd: [96, 74], bg: [-10, 14] }, f, 1)} l={LUM} /><g transform="translate(14 -650)"><path d="M-84 10C-40 -14 40 -14 92 10C60 22 -50 24 -84 10Z" fill="#8A6E48" /><Forme d="M-52 4C-54 -60 -30 -76 6 -74C44 -76 58 -56 56 4Z" c="#A88A5E" l={LUM} /><path d="M-52 -10H56" stroke="#4A3626" strokeWidth={15} /></g></Ob>
            {[-330, -170, 170, 330].map((x, i) => <Ob key={x} x={x} y={40 + (i % 2) * 40} z={150}><Forme d="M-52 0L-30 -104H30L52 0Z" c="#F2C230" l={LUM} /><text y={-24} textAnchor="middle" fontFamily={POLICE.texte} fontWeight={700} fontSize={70} fill="#1A1610">{i + 1}</text></Ob>)}<Ob y={-120} z={130}><Ruban rz={-4} /></Ob>
          </Lieu>
          {/* un point ; et avant, un cœur */}
          <Lieu cam={cam} x={X.point} portee={1700}>
            <Lueur y={-520} z={-40} r={560} o={0.4} c="#8FA8E8" /><Lueur y={-190} z={-40} r={560} o={0.3 * (1 - sans)} c="#FF8FA6" />
            <Ob x={-60} y={-520} z={0}><Grosse t="good night" w={620} /></Ob><Ob x={mix(190, 212, gros)} y={-496} z={10} s={gros}><circle r={17 + 5 * Math.sin(f * 0.2)} fill="#FFFFFF" /><circle r={70} fill="none" stroke="#E4485E" strokeWidth={12} pathLength={1} strokeDasharray={`${prog(f, T.point + 10, 14)} 2`} /></Ob>
            <Ob x={60} y={-190} z={0}><Grosse t="good night" moi w={720} /></Ob><Ob x={324} y={mix(-150, -520, sans * sans)} z={10} s={1.3 + 0.12 * Math.sin(f * 0.2)} rz={20 * sans} o={1 - sans}><path d="M0 34C-40 6 -62 -14 -62 -40C-62 -62 -46 -74 -28 -74C-14 -74 -4 -66 0 -54C4 -66 14 -74 28 -74C46 -74 62 -62 62 -40C62 -14 40 6 0 34Z" fill="#FF8FA6" transform="scale(0.8)" /></Ob>
          </Lieu>
          {/* les amis ne demandent plus */}
          <Lieu cam={cam} x={X.amis} sol={<Flaque r={560} o={0.44} />}>
            <Piece id="e55" papier="panneaux" c="#4E3A34" ly={-660} k={1} /><Ob y={-820} z={-30}><Ampoule abat fil={420} /></Ob>
            <Ob x={-280} z={-10}><Chaise /><Perso {...TOI} temps={f} pose={souffle({ ...POSES.assis, torse: 14, bd: [58 + 8 * Math.sin(f * 0.3), 40], bg: [34, 60] }, f, 1)} l={LUM} tient={<rect x={-15} y={-54} width={30} height={60} rx={7} fill="#CFE0FF" />} /></Ob>
            {([[60, { sexe: 'f', cheveux: 'chignon', haut: '#5E8A6A' }], [250, { sexe: 'h', haut: '#7A5A8E' }], [420, { sexe: 'f', cheveux: 'long', haut: '#C89A4A' }]] as [number, PropsPerso][]).map(([x, st], i) => <Ob key={i} x={x} z={-60 - i * 20} b={1 - 0.45 * tourne}><Perso {...st} temps={f} miroir={tourne < 0.3 + i * 0.2} pose={souffle({ ...POSES.assis, torse: 2, tete: tourne > 0.5 ? 6 : 0, bd: [34, 66] }, f, i + 3)} l={LUMG} /></Ob>)}
            <Ob x={-40} z={40}><Table w={330} h={270} /></Ob>{[-120, 40].map((x) => <Ob key={x} x={x} y={-272} z={46} s={0.8}><Tasse f={f} /></Ob>)}
          </Lieu>
          {/* range le chapeau, éteins la lampe */}
          <Lieu cam={cam} x={X.lampe} sol={<Flaque r={480} o={0.5 * (1 - eteint) + 0.1} />}>
            <Piece id="f55" papier="uni" c="#33304A" lum="#FFD9A0" ly={-700} k={1 - 0.75 * eteint} /><Ob z={-260} o={1 - 0.6 * eteint}><g transform="translate(0 60)"><Liasses f={f} k={1 - prog(f, T.parler + 14, 26)} /></g></Ob>
            <Ob x={-60} z={10}><Perso {...TOI} temps={f} manteau={ote < 0.5} haut={ote < 0.5 ? '#A88A5E' : '#C2606E'} pose={souffle(melangePose({ ...POSES.debout, bd: [110, 120], bg: [4, 12] }, { ...POSES.debout, bd: [56, 24], tete: 6 }, ote), f, 1)} l={LUM} /></Ob>
            <Ob x={mix(-46, 220, ote)} y={mix(-650, -330, ote) - 60 * Math.sin(Math.PI * ote)} z={20} rz={16 * Math.sin(Math.PI * ote)}><path d="M-84 10C-40 -14 40 -14 92 10C60 22 -50 24 -84 10Z" fill="#8A6E48" /><Forme d="M-52 4C-54 -60 -30 -76 6 -74C44 -76 58 -56 56 4Z" c="#A88A5E" l={LUM} /><path d="M-52 -10H56" stroke="#4A3626" strokeWidth={15} /></Ob>
            <Ob x={250} z={0}><Table w={260} h={310} /></Ob><Ob x={330} y={-312} z={6}><path d="M0 0V-150Q0 -220 -70 -220" stroke="#8A6A48" strokeWidth={13} fill="none" /><Forme d="M-130 -186Q-70 -270 -10 -186Z" c="#3E6A4E" l={LUM} /></Ob><Lueur x={260} y={-400} z={8} r={280} o={0.7 * (1 - eteint)} />
          </Lieu>
          {/* deux minutes */}
          <Lieu cam={cam} x={X.reponse}>
            <Lueur y={-350} z={-60} r={700} o={0.4 + 0.4 * reponse} c={reponse > 0.4 ? '#FFC98A' : '#8FA8E8'} /><Ob y={-330} z={0} rz={3} s={1.42}><Tel fond="#141C3C"><circle cy={-226} r={34} fill="#D9964A" /><rect x={-52} y={-178} width={104} height={12} rx={6} fill="#5D78B8" /></Tel></Ob>
            <Ob x={70} y={-420} z={40} s={0.62 * prog(f, T.jour + 6, 12, ease.back)}><Grosse t="coffee?" moi w={500} /></Ob><Ob x={190} y={-344} z={41} o={prog(f, T.jour + 14, 10)}><text textAnchor="end" fontFamily={POLICE.texte} fontWeight={600} fontSize={36} fill="#9FB0E0">8:02</text></Ob>
            <Ob x={-50} y={-210} z={44} s={0.66 * reponse}><Grosse t="yes!! when" w={600} /></Ob><Ob x={-230} y={-130} z={45} o={prog(f, T.deux + 12, 10)}><text fontFamily={POLICE.texte} fontWeight={600} fontSize={36} fill="#FFC98A">8:04</text></Ob>
          </Lieu>
          {/* presque vexée que ce soit si simple */}
          <Lieu cam={cam} x={X.banc} sol={<Flaque r={520} o={0.44} />}>
            <Lueur x={200} y={-260} z={-900} r={900} o={0.5} /><Nuage x={-300} y={-600} z={-800} s={1.1} c="#8A6A8E" g={3} /><Ob x={470} z={-300}><Arbre f={f} feuille="#7A8A5E" /></Ob><Ob y={0} z={-120}><Herbes f={f} w={1800} n={44} h={40} c="#4A5A5E" /></Ob>
            <Ob x={0} z={-20}><Banc w={520} /></Ob><Ob x={-40} z={10}><Perso {...TOI} temps={f} pose={souffle({ ...POSES.assis, torse: -4, cou: mix(12, 0, prog(f, T.facile, 20)), tete: mix(18, -10, prog(f, T.facile, 20)) + 5 * bosse(f, T.facile + 26, 9), bd: [30, 88], bg: [mix(26, -30, prog(f, T.facile, 20)), mix(92, 96, prog(f, T.facile, 20))] }, f, 1)} l={LUM} tient={<rect x={-15} y={-54} width={30} height={60} rx={7} fill="#FFE3BF" />} /></Ob>
          </Lieu>
          {/* le même bureau, au matin : plus rien au mur */}
          <Lieu cam={cam} x={X.bureau} sol={<Flaque r={600} o={0.5} />}>
            <Piece id="i55" papier="uni" c="#6A5A6E" lum="#FFE3BF" ly={-600} k={1.05} /><Ob x={60} y={-600} z={-220}><Fenetre w={420} h={480} ciel={['#8A8AC0', '#FFD9A0']} id="fi55" rideau={0.35}><circle cy={70} r={64} fill="#FFF1CC" /></Fenetre></Ob><Lueur x={60} y={-560} z={-210} r={660} o={0.4 + 0.3 * jour} />
            {[[-330, -760], [-250, -640], [-380, -600]].map(([x, y], i) => <Ob key={i} x={x} y={y} z={-250}><circle r={8} fill="#E4485E" opacity={0.6} /></Ob>)}
            <Ob x={0} z={10}><Table w={560} h={290} /></Ob><Ob x={-190} y={-292} z={16} s={0.5}><Plante f={f} /></Ob><Ob x={30} y={-292} z={18}><Tasse f={f} /></Ob><Ob x={170} y={-292} z={18}><Tasse f={f + 20} c="#3E7A8A" /></Ob>
            <Ob x={-330} z={24}><Perso {...TOI} temps={f} pose={souffle({ ...POSES.debout, bd: [48, 40], tete: 4 }, f, 1)} l={LUM} /></Ob><Ob x={mix(560, 330, prog(f, T.fin - 4, 30, ease.out))} z={24}><Perso sexe="h" haut="#3E7A8A" miroir pose={souffle({ ...POSES.debout, bd: [48, 40], tete: 4 }, f, 2)} l={LUMG} /></Ob>
          </Lieu>
          <Poussieres cam={cam} f={f} x={cam.x} o={0.35} />
        </>
      );
    }}
  </Film>
);
