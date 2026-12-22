import React from 'react';
import * as q from './cues';
import { T, X } from './cues';
import { ease, Film, Lieu, mix, Ob, prog, type PropsCadre } from '../../nuit/film';
import { ciel, CIELS } from '../../nuit/tournage';
import { Flaque, Lueur, Poussieres } from '../../nuit/ambiance';
import { Canape, Lampe, Photo, Plante, Table, Tasse } from '../../nuit/interieur';
import { Piece } from '../../nuit/pieces';
import { Avion } from '../../nuit/exterieur';
import { SiegeTrain } from '../../nuit/objets';
import { Guirlande } from '../../nuit/objets2';
import { Parole } from '../../nuit/objets3';
import { Plaid } from '../../nuit/objets4';
import { Chien } from '../../nuit/objets5';
import { AutoHaut, Echarpe, Ecran, Portefeuille, Poste, Volume } from '../../nuit/objets10';
import { GESTES, Main } from '../../nuit/mains';
import { Perso, POSES, souffle, type PropsPerso } from '../../nuit/perso';
import { Forme, LUM, LUMG, LUNE, rect } from '../../nuit/trait';

/** Toujours la même personne, au même pull, au bord de chaque image. */
const ELLE = { sexe: 'f', cheveux: 'long', haut: '#C2606E' } satisfies PropsPerso;
const DISCRET = { sexe: 'h', haut: '#3E7A8A' } satisfies PropsPerso;
const DANSE: PropsPerso[] = [{ sexe: 'f', cheveux: 'chignon', haut: '#D9964A' }, { sexe: 'h', haut: '#7A5A8E' }, { sexe: 'f', cheveux: 'carre', haut: '#5E8A6A' }, { sexe: 'h', haut: '#A8485E' }];

export const Video: React.FC<PropsCadre> = (p) => (
  <Film {...p} q={q} ciel={(f) => ciel(f, [[0, CIELS.crepuscule], [T.poste, CIELS.chaud], [T.pleure, CIELS.aube], [T.siege, CIELS.nuit], [T.chien, CIELS.chaud], [T.tourne, CIELS.foret], [T.attends, CIELS.profond], [T.faveur, CIELS.braise], [T.regarde, CIELS.chaud]])}>
    {(f, cam) => {
      const flou = prog(f, T.rater - 10, 26), glisse = prog(f, T.poste + 6, 22, ease.out), part = prog(f, T.pleure - 10, T.siege - T.pleure, (t) => t * t), assis = prog(f, T.siege + 4, 14), virage = prog(f, T.tourne - 4, T.attends - T.tourne - 6, ease.std), baisse = prog(f, T.baisse, 40, ease.std), lum = prog(f, T.tout - 4, 24);
      // la route : tout droit, demi-tour, retour
      const R = 'M-130 760V-120C-130 -330 150 -330 150 -120V640', u = virage, pos = (t: number): [number, number, number] => { const L1 = 880, L2 = 520, L3 = 760, d = t * (L1 + L2 + L3); if (d < L1) return [-130, 760 - d, 0]; if (d < L1 + L2) { const a = Math.PI * ((d - L1) / L2); return [10 - 140 * Math.cos(a), -120 - 158 * Math.sin(a), (a * 180) / Math.PI]; } return [150, -120 + (d - L1 - L2), 180]; }, [ax, ay, ar] = pos(u);
      return (
        <>
          {/* la fête ; et au bord, quelqu'un qui garde ton manteau */}
          <Lieu cam={cam} x={X.fete} portee={1900} sol={<><Flaque x={-260} r={560} o={0.5 * (1 - 0.6 * flou)} c="#FF8FC0" /><Flaque x={380} r={320} o={0.2 + 0.4 * flou} /></>}>
            <Ob y={-880} z={-200}><Guirlande f={f} w={2000} n={18} /></Ob>{Array.from({ length: 18 }, (_, i) => <Ob key={i} x={-700 + ((i * 197 + f * 3) % 1200)} y={-60 - ((i * 113) % 680)} z={-160} o={0.5 * (1 - 0.7 * flou)}><circle r={17} fill={['#FFC36B', '#E4637C', '#8FB8FF'][i % 3]} /></Ob>)}
            {DANSE.map((st, i) => <Ob key={i} x={-560 + i * 190 + 18 * Math.sin(f * 0.22 + i)} y={-16 * Math.abs(Math.sin(f * 0.22 + i))} z={-20 + (i % 2) * 40} b={1 - 0.45 * flou}><Perso {...st} temps={f} miroir={i % 2 === 1} pose={{ ...POSES.debout, bd: [120 + 26 * Math.sin(f * 0.3 + i), 30], bg: [100 - 26 * Math.sin(f * 0.3 + i), 40], tete: -8, jd: [12 * Math.sin(f * 0.3 + i), 16], jg: [-12 * Math.sin(f * 0.3 + i), 16] }} l={i % 2 ? LUMG : LUM} /></Ob>)}
            <Ob x={390} z={30}><Perso {...DISCRET} miroir pose={souffle({ ...POSES.debout, bd: [30, 88], bg: [10, 20], tete: 2 }, f, 1)} l={LUMG} /><g transform="translate(-86 -388)"><Forme d="M-60 -8C-60 -34 60 -34 64 -8L74 190C30 206 -40 206 -72 188Z" c="#C2606E" /><path d="M-50 40C-10 54 30 54 66 40" stroke="#7A2F46" strokeWidth={7} fill="none" opacity={0.6} /></g></Ob>
          </Lieu>
          {/* pas de publication : une photo dans le portefeuille */}
          <Lieu cam={cam} x={X.photo}>
            <Ob y={-330} z={-40}><Forme d={rect(-900, -900, 1800, 1900, 0)} c="#4E3630" l={LUM} />{Array.from({ length: 9 }, (_, i) => <path key={i} d={`M-900 ${-760 + i * 210}H900`} stroke="#2E1E1C" strokeWidth={6} opacity={0.6} />)}</Ob><Lueur x={60} y={-380} z={-30} r={600} o={0.55} />
            <Ob x={0} y={-330} z={0} rz={-3} s={1.12}><Portefeuille><g transform={`translate(${mix(90, 0, glisse)} ${mix(40, -14, glisse)})`}><clipPath id="po60"><path d={rect(56, -150, 228, 296, 4)} /></clipPath><rect x={48} y={-158} width={244} height={312} fill="#F1EADD" /><g clipPath="url(#po60)"><rect x={56} y={-150} width={228} height={296} fill="#E8B878" /><path d="M56 60C120 30 220 40 284 20V146H56Z" fill="#6A8A5E" /><g transform="translate(166 300) scale(0.66)"><Perso {...ELLE} temps={f} pose={{ ...POSES.debout, tete: -8, bd: [30, 128] }} l={LUM} /></g></g></g></Portefeuille></Ob>
            <Ob x={-470} y={-30} z={30} rz={-26}><Main g={GESTES.detendue} manche="#3E7A8A" l={LUM} s={0.92} /></Ob>
          </Lieu>
          {/* pas de larmes : il reste jusqu'à ce que l'avion disparaisse */}
          <Lieu cam={cam} x={X.aeroport} sol={<Flaque r={460} o={0.4} />}>
            <Ob x={0} y={-430} z={-300}><path d="M-900 -900V430M-330 -900V430M240 -900V430M810 -900V430M-900 -240H900M-900 410H900" stroke="#3E4C86" strokeWidth={18} /></Ob><Lueur x={260} y={-260} z={-700} r={800} o={0.5} />
            <Ob x={mix(230, 640, part)} y={mix(-560, -860, part)} z={-600} rz={-10} s={mix(1.9, 0.5, part)}><Avion /></Ob>
            <Ob x={-90} z={10}><Perso {...DISCRET} manteau pose={souffle({ ...POSES.debout, tete: -14, cou: -4, bd: [14, 40], bg: [10, 36] }, f, 1)} l={LUM} /></Ob>
          </Lieu>
          {/* le siège du milieu, c'est lui qui le prend */}
          <Lieu cam={cam} x={X.sieges} sol={<Flaque r={560} o={0.3} />}>
            <Ob y={-430} z={-160}><Forme d={rect(-900, -700, 1800, 1130, 0)} c="#33406E" l={LUNE} />{[-560, -230, 100, 430].map((x) => <g key={x}><rect x={x} y={-260} width={150} height={210} rx={70} fill="#141C3C" stroke="#8A93C0" strokeWidth={12} /><circle cx={x + 90} cy={-190} r={14} fill="#F3EBD8" opacity={0.8} /></g>)}<path d="M-900 -330H900" stroke="#4A5688" strokeWidth={26} /></Ob>
            {[-270, 0, 270].map((x) => <Ob key={x} x={x} z={0}><SiegeTrain /></Ob>)}
            <Ob x={-270} z={20}><Perso {...ELLE} temps={f} pose={souffle({ ...POSES.assis, tete: -4 }, f, 1)} l={LUM} /></Ob><Ob x={mix(-60, 0, assis)} z={24} o={0.3 + 0.7 * assis}><Perso {...DISCRET} pose={souffle({ ...POSES.assis, bd: [22, 66], bg: [18, 70] }, f, 2)} l={LUM} /></Ob><Ob x={270} z={20}><Perso sexe="h" haut="#8A6A3E" pose={souffle({ ...POSES.assis, torse: -10, cou: -4, tete: -16, bd: [6, 60], bg: [60, 40] }, f, 4)} l={LUM} s={1.08} /></Ob>
          </Lieu>
          {/* le nom de ton premier chien */}
          <Lieu cam={cam} x={X.chien} sol={<Flaque r={500} o={0.44} />}>
            <Piece id="e60" papier="feuilles" c="#4E4038" ly={-520} k={1} /><Ob x={210} y={-560} z={-220}><Photo w={330} h={280} id="ph60" fond={['#E8B878', '#8AAA6A']}><g transform="translate(0 110) scale(0.62)"><Chien f={f} /></g></Photo></Ob><Lueur x={210} y={-560} z={-210} r={330} o={0.4} />
            <Ob x={-130} z={20}><Perso {...DISCRET} pose={souffle({ ...POSES.debout, tete: -8, bd: [70, 12] }, f, 1)} l={LUM} /></Ob><Ob x={-20} y={-690} z={40} s={0.82 * prog(f, T.chien + 10, 14, ease.back)}><Parole t="Biscuit" /></Ob>
            <Ob x={-330} z={-30}><Perso {...ELLE} temps={f} pose={souffle({ ...POSES.debout, tete: -6 }, f, 2)} l={LUM} s={0.96} /></Ob>
          </Lieu>
          {/* demi-tour, pour une écharpe */}
          <Lieu cam={cam} x={X.route} portee={1700}>
            <Ob y={-330} z={-30}><rect x={-1100} y={-1300} width={2200} height={2600} fill="#1E3A36" />{Array.from({ length: 26 }, (_, i) => { const x = -520 + ((i * 211) % 1080), y = -760 + ((i * 337) % 1700); return Math.abs(x - 10) < 330 ? null : <g key={i} transform={`translate(${x} ${y})`}><circle r={58} fill="#16302C" /><circle cx={-10} cy={-12} r={44} fill="#2E5A4A" /></g>; })}</Ob>
            <Ob x={0} y={-330} z={-10}><path d={R} fill="none" stroke="#2A3048" strokeWidth={230} strokeLinejoin="round" /><path d={R} fill="none" stroke="#FFD9A0" strokeWidth={8} strokeDasharray="40 34" opacity={0.7} /><path d={R} fill="none" stroke="#FFC36B" strokeWidth={15} pathLength={1} strokeDasharray={`${u} 2`} opacity={0.8} strokeLinecap="round" /><g transform={`translate(${ax} ${ay}) rotate(${ar})`}><AutoHaut s={0.8} c="#3E7A8A" /></g></Ob>
            <Ob x={346} y={-60} z={30} s={0.96} o={prog(f, T.echarpe - 4, 14)}><Echarpe f={f} /></Ob><Lueur x={346} y={60} z={20} r={230} o={0.6 * prog(f, T.echarpe - 4, 20)} />
          </Lieu>
          {/* plus bruyant : comme dans les films */}
          <Lieu cam={cam} x={X.cine} portee={1800}>
            <Ob x={0} y={-330} z={-420} s={1.1}><Ecran id="ec60" w={940} h={560}><g transform="translate(-110 0) scale(0.66)"><Perso sexe="h" haut="#C9943E" manteau pose={{ ...POSES.debout, tete: -14, bd: [166, 8], bg: [158, 14] }} l={LUNE} /><g transform="translate(16 -790)"><Poste f={f} s={0.9} /></g></g><g transform="translate(270 -190)"><rect x={-90} y={-250} width={200} height={260} fill="#FFD9A0" /><g transform="translate(0 160) scale(0.42)"><Perso sexe="f" cheveux="long" haut="#A8485E" miroir temps={f} pose={{ ...POSES.debout, bd: [60, 40] }} l={LUM} /></g><rect x={-110} y={10} width={240} height={26} fill="#8A5A48" /></g>{Array.from({ length: 34 }, (_, i) => { const y = ((i * 53 + f * 17) % 620) - 600; return <path key={i} d={`M${-460 + ((i * 131) % 920)} ${y}l-10 50`} stroke="#BFD6FF" strokeWidth={5} opacity={0.5} />; })}</Ecran></Ob><Lueur y={-560} z={-400} r={760} o={0.4} c="#9FB8FF" />
            {[-420, -140, 140, 420].map((x) => <Ob key={x} x={x} y={90} z={60}><Forme d="M-120 0V-280Q-120 -340 -60 -340H60Q120 -340 120 -280V0Z" c="#5A2438" l={LUNE} /></Ob>)}
            <Ob x={-140} y={-130} z={40}><Perso {...ELLE} vue="dos" temps={f} pose={souffle({ ...POSES.debout, h: 130, tete: 6 }, f, 1)} sansJambes l={LUNE} /></Ob><Ob x={140} y={-130} z={40}><Perso {...DISCRET} vue="dos" pose={souffle({ ...POSES.debout, h: 130, bg: [-52, -20], tete: -8 }, f, 2)} sansJambes l={LUM} /></Ob>
            <Ob x={10} y={-262} z={70}><Forme d="M-50 -60H50L38 60H-38Z" c="#E4485E" /><path d="M-22 -60L-16 60M22 -60L16 60" stroke="#F1E4D2" strokeWidth={13} />{[[-30, -70], [0, -80], [28, -68], [-14, -88], [16, -90]].map(([x, y]) => <circle key={x} cx={x} cy={y} r={19} fill="#FFF1CC" />)}</Ob>
          </Lieu>
          {/* baisse le son, une seconde */}
          <Lieu cam={cam} x={X.volume}>
            <Lueur y={-330} z={-40} r={760} o={0.6 - 0.3 * baisse} c={baisse > 0.5 ? '#FFC98A' : '#FF8A70'} />{[0, 1, 2].map((i) => { const v = ((f * 0.03 + i / 3) % 1); return <Ob key={i} y={-330} z={-20} s={0.9 + 1.3 * v} o={0.5 * (1 - v) * (1 - baisse)}><circle r={300} fill="none" stroke="#E4637C" strokeWidth={8} /></Ob>; })}
            <Ob y={-330} z={0} s={1.05}><Volume v={0.92 - 0.8 * baisse} /></Ob><Ob x={mix(330, 300, baisse)} y={mix(-250, -190, baisse)} z={40} rz={mix(24, -14, baisse)}><Main g={GESTES.pince} miroir manche="#C2606E" c="#A8766A" l={LUMG} s={1.05} vernis="#C2455E" /></Ob>
          </Lieu>
          {/* regarde autour de toi : l'écharpe, la tasse, la photo... et lui */}
          <Lieu cam={cam} x={X.salon} portee={1900} sol={<Flaque x={160} r={620} o={0.4 + 0.24 * lum} />}>
            <Piece id="i60" papier="feuilles" c="#5A4438" ly={-540} lx={200} k={0.95 + 0.2 * lum} w={2300} />
            <Ob x={-560} y={-600} z={-260}><Forme d={rect(-70, -22, 140, 40, 8)} c="#8A5B48" /><g transform="translate(0 6)"><Echarpe f={f} s={0.95} /></g></Ob><Ob x={-330} y={-560} z={-260}><Photo w={210} h={180} id="pi60" fond={['#E8B878', '#8AAA6A']}><g transform="translate(0 74) scale(0.4)"><Chien f={f} /></g></Photo></Ob>
            <Ob x={-420} z={-100}><Plante f={f} /></Ob><Ob x={-160} z={-60}><Table w={210} h={230} /><g transform="translate(-10 -232)"><Tasse f={f} /></g></Ob><Ob x={480} z={-120}><Lampe h={620} k={0.8 + 0.2 * lum} /></Ob>
            <Ob x={180} z={-20}><g transform="scale(1.06)"><Canape w={620} c="#5A4A6E" /></g></Ob><Ob x={-60} y={-250} z={-6} s={0.7}><Plaid c="#C98A4A" w={170} /></Ob>
            <Ob x={60} z={20}><Perso {...ELLE} temps={f} pose={souffle({ ...POSES.assis, torse: -2, tete: mix(6, -2, prog(f, T.qui, 20)), bd: [32, 62], bg: [28, 66] }, f, 1)} l={LUM} /></Ob><Ob x={330} z={22}><Perso {...DISCRET} miroir pose={souffle({ ...POSES.assis, torse: 2, tete: 4, bd: [40, 50], bg: [30, 60] }, f, 2)} l={LUMG} /></Ob><Lueur x={320} y={-430} z={24} r={330} o={0.6 * lum} />
          </Lieu>
          <Poussieres cam={cam} f={f} x={cam.x} o={0.35} />
        </>
      );
    }}
  </Film>
);
