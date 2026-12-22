import React from 'react';
import * as q from './cues';
import { T, X } from './cues';
import { ease, Film, Lieu, mix, Ob, prog, type PropsCadre } from '../../nuit/film';
import { ciel, CIELS } from '../../nuit/tournage';
import { Etoiles, Flaque, Lueur, Poussieres } from '../../nuit/ambiance';
import { Assiette, Bougie, Chaise, Fauteuil, Fenetre, Lampe, Plante, Porte, Table, Tasse, Tel } from '../../nuit/interieur';
import { Piece } from '../../nuit/pieces';
import { Fleurs } from '../../nuit/objets';
import { Bouffee, Chat, GrillePain, Guirlande, Poudre, Toast, Verre } from '../../nuit/objets2';
import { Cle } from '../../nuit/symboles';
import { Escarpin, Siege } from '../../nuit/objets8';
import { Pouce } from '../../nuit/objets7';
import { marche, Perso, POSES, souffle, type PropsPerso } from '../../nuit/perso';
import { Forme, LUM, LUMG, LUNE, rect } from '../../nuit/trait';
import { POLICE } from '../../lib/theme';

const TOI = { sexe: 'f', cheveux: 'chignon', haut: '#C2606E' } satisfies PropsPerso;
const EUX = { sexe: 'h', haut: '#3E7A8A' } satisfies PropsPerso;

export const Video: React.FC<PropsCadre> = (p) => (
  <Film {...p} q={q} ciel={(f) => ciel(f, [[0, CIELS.profond], [T.noces, CIELS.crepuscule], [T.route, CIELS.nuit], [T.tard, CIELS.chaud], [T.trop, CIELS.crepuscule], [T.oui, CIELS.profond], [T.quelque, CIELS.chaud], [T.soin, CIELS.chambre]])} derriere={(f, cam) => <Etoiles cam={cam} f={f} o={0.8 * (prog(f, T.noces - 8, 10) - prog(f, T.tard - 8, 10) + prog(f, T.trop - 8, 10) - prog(f, T.quelque - 8, 10))} />}>
    {(f, cam) => {
      // le pouce fait défiler, puis s'arrête à « stay »
      const defile = f < T.reste - 8 ? [0, 1, 2].reduce((s, i) => s + prog(f, -6 + i * 26, 14, ease.std), 0) : 3, geste = f < T.reste - 8 ? Math.sin(Math.PI * Math.min(1, Math.max(0, (((f + 6) % 26) - 0) / 14))) : 0, stop = prog(f, T.reste - 4, 14, ease.std), lueur = prog(f, T.toi - 6, 24);
      const retire = prog(f, T.tard - 2, 22, ease.std), ouvre = prog(f, T.trop + 10, 24, ease.out), saut = prog(f, T.toast + 2, 26, (t) => t), pas = X.ombres;
      return (
        <>
          {/* un pouce qui défile ; et qui s'arrête */}
          <Lieu cam={cam} x={X.pouce}>
            <Lueur y={-330} z={-30} r={620} o={0.4 + 0.3 * lueur} c={lueur > 0.5 ? '#FFC98A' : '#8FA8E8'} />
            <Ob y={-290} z={0} s={1.46}><Tel fond="#10172E"><clipPath id="te52"><rect x={-150} y={-312} width={300} height={624} rx={40} /></clipPath><g clipPath="url(#te52)">{Array.from({ length: 5 }, (_, i) => { const y = (i - defile) * 624; if (Math.abs(y) > 640) return null; return <g key={i} transform={`translate(0 ${y})`}><rect x={-150} y={-312} width={300} height={624} fill={['#33285A', '#1E4A5A', '#5A3440', '#0E1428', '#2A4A3A'][i]} />{i === 3 ? <g><circle cy={40} r={150} fill="#FFC36B" opacity={0.16 + 0.22 * lueur} /><g transform="translate(0 250) scale(0.62)"><Perso {...TOI} pose={souffle({ ...POSES.assis, h: 150, cou: 10, tete: 12, bd: [30, 90], bg: [26, 94] }, f, 1)} l={LUM} /></g></g> : <g opacity={0.75}><circle cx={[-30, 40, 0][i % 3]} cy={-40} r={92} fill="#FFFFFF" opacity={0.14} /><path d="M-22 -40L34 -8L-22 24Z" fill="#FFFFFF" opacity={0.7} /></g>}{[0, 1, 2].map((j) => <circle key={j} cx={122} cy={90 + j * 56} r={15} fill="#FFFFFF" opacity={0.4} />)}<rect x={-126} y={250} width={150} height={13} rx={6} fill="#FFFFFF" opacity={0.4} /></g>; })}</g></Tel></Ob>
            <Ob x={mix(150, 330, stop)} y={mix(150 - 300 * geste, 330, stop)} z={50} rz={mix(-16 - 8 * geste, -20, stop)} s={0.86}><Pouce c="#9A6A5C" /></Ob>
          </Lieu>
          {/* une place vide à la table des noces */}
          <Lieu cam={cam} x={X.table} sol={<Flaque r={620} o={0.4} />}>
            <Ob y={-880} z={-160}><Guirlande f={f} w={1700} n={15} /></Ob><Ob y={-760} z={-420}><Guirlande f={f + 30} w={2100} n={17} /></Ob>
            <Ob x={-210} z={-30}><Chaise /></Ob><Ob x={-210} z={-20}><Perso {...TOI} temps={f} robe pose={souffle({ ...POSES.assis, bd: [40, 62], bg: [34, 68], tete: 4 }, f, 1)} l={LUM} /></Ob><Ob x={230} z={-30}><Chaise dossier="d" /></Ob>
            <Ob z={30}><Forme d="M-330 -282H330L350 0C280 -26 220 10 150 -10S0 16 -80 -8S-260 14 -350 0Z" c="#E4DCD0" /></Ob><Ob x={-20} y={-284} z={34} s={0.8}><Fleurs c="#E4637C" /></Ob>{[-150, 150].map((x) => <Ob key={x} x={x} y={-286} z={36}><Assiette w={150} /></Ob>)}<Ob x={-70} y={-284} z={38} s={0.7}><Verre /></Ob>
            <Ob x={196} y={-330} z={40}><path d="M-64 34L-52 -40H52L64 34Z" fill="#FFF6E6" /><text y={14} textAnchor="middle" fontFamily={POLICE.titre} fontWeight={700} fontSize={46} fill="#A8324A">+1</text></Ob>
          </Lieu>
          {/* la piste, avec la grand-mère de quelqu'un */}
          <Lieu cam={cam} x={X.danse} sol={<Flaque r={620} o={0.56} />}>
            <Ob y={-860} z={-200}><Guirlande f={f} w={1900} n={17} /></Ob>{Array.from({ length: 16 }, (_, i) => <Ob key={i} x={-520 + ((i * 173 + f * 2.2) % 1040)} y={-80 - ((i * 97) % 620)} z={-140} o={0.5}><circle r={15} fill={['#FFC36B', '#E4637C', '#8FB8FF'][i % 3]} /></Ob>)}
            <Ob x={-112 + 34 * Math.sin(f * 0.16)} z={10} rz={3 * Math.sin(f * 0.16)}><Perso {...TOI} robe temps={f} pose={{ ...POSES.debout, bd: [84 + 14 * Math.sin(f * 0.32), 16], bg: [70 - 14 * Math.sin(f * 0.32), 20], tete: -6, jd: [10 * Math.sin(f * 0.32), 14], jg: [-10 * Math.sin(f * 0.32), 14] }} l={LUM} /></Ob>
            <Ob x={124 + 34 * Math.sin(f * 0.16)} z={14} rz={3 * Math.sin(f * 0.16 + 0.6)}><Perso sexe="f" cheveux="chignon" haut="#7A8ABE" age robe miroir temps={f} pose={{ ...POSES.debout, bd: [96 - 14 * Math.sin(f * 0.32), 10], bg: [80 + 14 * Math.sin(f * 0.32), 14], tete: -10, jd: [-10 * Math.sin(f * 0.32), 16], jg: [10 * Math.sin(f * 0.32), 16] }} l={LUMG} s={0.84} /></Ob>
          </Lieu>
          {/* les chaussures, attachées sur le siège passager */}
          <Lieu cam={cam} x={X.siege}>
            <Ob y={-600} z={-80}><rect x={-800} y={-420} width={1600} height={640} fill="#1C2850" />{[0, 1, 2, 3].map((i) => { const u = ((f * 0.02 + i * 0.25) % 1); return <g key={i} transform={`translate(${-700 + 1400 * u} -120)`}><circle r={60} fill="#FFC36B" opacity={0.14} /><circle r={15} fill="#FFE0A8" /></g>; })}</Ob>
            <Ob y={0} z={-10}><Siege c="#4A4A7E"><g transform={`translate(-30 ${-214 + 3 * Math.sin(f * 0.5)})`}><g transform="translate(-124 0) scale(1.24)"><Escarpin c="#D2475E" /></g><g transform="translate(-40 4) scale(1.24)"><Escarpin c="#D2475E" /></g></g></Siege></Ob><Lueur x={0} y={-300} z={0} r={360} o={0.4 + 0.2 * Math.sin(f * 0.16)} />
          </Lieu>
          {/* pas en retard : les aiguilles s'en vont */}
          <Lieu cam={cam} x={X.horloge} sol={<Flaque r={520} o={0.44} />}>
            <Piece id="e52" papier="uni" c="#4E3440" ly={-560} k={0.95} />
            <Ob y={-560} z={-220}><circle r={276} fill="#6A3E48" /><circle r={246} fill="#F1E4D2" />{Array.from({ length: 12 }, (_, i) => <path key={i} d="M0 -222V-190" transform={`rotate(${i * 30})`} stroke="#8A5A58" strokeWidth={11} strokeLinecap="round" />)}<g opacity={1 - retire} transform={`translate(${60 * retire} ${360 * retire * retire}) rotate(${f * 3 + 60 * retire})`}><path d="M0 20V-120" stroke="#5A2E38" strokeWidth={18} strokeLinecap="round" /></g><g opacity={1 - retire} transform={`translate(${-60 * retire} ${360 * retire * retire}) rotate(${f * 14 - 80 * retire})`}><path d="M0 24V-180" stroke="#5A2E38" strokeWidth={12} strokeLinecap="round" /></g><circle r={15} fill="#5A2E38" /></Ob>
            <Ob x={0} z={20}><Perso {...TOI} temps={f} pose={souffle({ ...POSES.debout, tete: -8 * retire }, f, 1)} l={LUM} s={0.86} /></Ob>
          </Lieu>
          {/* pas « trop » : c'est la boîte qui était petite */}
          <Lieu cam={cam} x={X.etroit} sol={<Flaque r={560} o={0.4 + 0.2 * ouvre} />}>
            <Lueur y={-380} z={-60} r={700} o={0.3 + 0.4 * ouvre} />
            <Ob x={-64 * (1 - ouvre)} z={0}><Perso {...TOI} temps={f} pose={souffle(ouvre < 0.02 ? { ...POSES.debout, h: 300, torse: 26, cou: 24, tete: 34, bd: [20, 110], bg: [10, 116] } : { ...POSES.debout, h: mix(300, 372, ouvre), torse: mix(26, -6, ouvre), cou: mix(24, -4, ouvre), tete: mix(34, -14, ouvre), bd: [mix(20, 118, ouvre), mix(110, 16, ouvre)], bg: [mix(10, -96, ouvre), mix(116, 10, ouvre)] }, f, 1)} l={LUM} /></Ob>
            {([[-150, -260, 26, 560, -1, 0], [124, -260, 26, 560, 1, 0], [-150, -540, 300, 26, 0, -1]] as const).map(([x, y, w, h, dx, dy], i) => <Ob key={i} x={x + w / 2 + dx * 330 * ouvre} y={y + (i < 2 ? 0 : 0) + dy * 330 * ouvre + 500 * ouvre * ouvre * (i < 2 ? 0.2 : 0)} z={30} rz={(dx || 0.4) * 60 * ouvre} o={1 - prog(f, T.trop + 22, 16)}><Forme d={rect(-w / 2, i < 2 ? -h / 2 + 10 : 0, w, i < 2 ? h - 40 : h, 4)} c="#8A93C0" l={LUNE} /></Ob>)}
          </Lieu>
          {/* ceux à qui tu as arrêté de dire oui */}
          <Lieu cam={cam} x={pas} portee={2100}>
            {[-420, -140, 140, 420].map((x, i) => { const u = prog(f, T.oui + 8 + i * 16, 40, (t) => t); return <Ob key={x} x={x} z={-160}><g opacity={(1 - u) * 0.85}><Perso sexe={i === 2 ? 'f' : 'h'} haut="#2E3A66" bas="#1E2748" miroir={i % 2 === 0} vue="dos" pose={souffle(POSES.debout, f, i)} l={LUNE} /></g>{u > 0 && u < 1 && <Poudre u={u} h={560} w={190} c="#8FA8E8" n={60} g={i} />}</Ob>; })}
            <Ob x={mix(-420, 330, prog(f, T.oui - 12, T.quelque - T.oui + 12, (t) => t))} z={40}><Perso {...TOI} manteau temps={f} pose={{ ...marche(f, 0.9), tete: -6 }} l={LUM} /></Ob><Lueur x={mix(-420, 330, prog(f, T.oui - 12, T.quelque - T.oui + 12, (t) => t))} y={-380} z={30} r={330} o={0.44} />
          </Lieu>
          {/* quelque part, quelqu'un cherche ses clés (elles sont sur la porte) */}
          <Lieu cam={cam} x={X.cles} sol={<Flaque x={-80} r={520} o={0.4} />}>
            <Piece id="h52" papier="rayures" c="#4A4438" ly={-600} lx={-300} k={0.95} /><Ob x={300} z={-280}><Porte w={260} h={640} /></Ob><Ob x={222} y={-330} z={-260} s={0.62} rz={6 * Math.sin(f * 0.09)}><Cle /></Ob><Lueur x={222} y={-300} z={-250} r={130} o={0.7 * prog(f, T.cles + 10, 20)} />
            <Ob x={-320} z={-90}><Lampe h={600} /></Ob><Ob x={-250} z={-20}><Fauteuil c="#6A4A5E" /></Ob><Ob x={-30} z={20}><Perso {...EUX} miroir pose={souffle({ ...POSES.debout, torse: 42, cou: 10, tete: 12 + 8 * Math.sin(f * 0.18), bd: [70 + 10 * Math.sin(f * 0.3), 20], bg: [60 - 10 * Math.sin(f * 0.3), 24], jd: [10, 16], jg: [-8, 14] }, f, 1)} l={LUMG} /></Ob>
            {[0, 1].map((i) => <Ob key={i} x={-190 - i * 90} y={-330 - 90 * Math.abs(Math.sin(f * 0.13 + i * 1.6))} z={30} rz={20 * Math.sin(f * 0.13 + i)}><Forme d={rect(-60, -46, 120, 92, 24)} c={i ? '#D9964A' : '#8A6A9E'} /></Ob>)}
          </Lieu>
          {/* et fait brûler ses tartines */}
          <Lieu cam={cam} x={X.toast}>
            <Piece id="i52" papier="carrelage" c="#4E5A5E" ly={-560} k={0.95} /><Ob x={0} z={-10}><Forme d={rect(-700, -200, 1400, 200, 8)} c="#6A4A3A" l={LUM} /></Ob>
            <Ob x={130} y={-200} z={10} s={0.92}><GrillePain saut={0} /></Ob>{[0, 1].map((i) => <Ob key={i} x={110 + i * 50 + (i ? 70 : -60) * saut} y={-330 - 760 * saut * (1 - saut * 0.75) + i * 10} z={8} rz={(i ? 120 : -90) * saut} o={prog(f, T.toast, 4)} ><g style={{ filter: 'brightness(0.34) saturate(0.7)' }}><Toast s={0.86} /></g></Ob>)}
            {[0, 1, 2].map((i) => { const u = (((f - T.toast) * 0.016 + i * 0.33) % 1 + 1) % 1; return <Ob key={i} x={130 + 40 * Math.sin(i * 3 + f * 0.03)} y={-430 - 330 * u} z={14} s={0.8 + 0.9 * u} o={0.55 * Math.sin(Math.PI * u)}><Bouffee u={0.4} r={80} c="#8A93A8" /></Ob>; })}
            <Ob x={-210} z={24}><Perso {...EUX} pose={souffle({ ...POSES.debout, torse: -8, tete: -14, bd: [104, 40], bg: [92, 50] }, f, 2)} l={LUM} /></Ob>
          </Lieu>
          {/* prends soin de toi, d'ici là */}
          <Lieu cam={cam} x={X.soir} sol={<Flaque x={-60} r={520} o={0.5} />}>
            <Piece id="j52" papier="feuilles" c="#4A3A4E" ly={-520} lx={-60} k={1} /><Ob x={250} y={-560} z={-220}><Fenetre w={320} h={420} ciel={['#101A3E', '#3E4C86']} id="fj52"><circle cx={-70} cy={-330} r={30} fill="#F3EBD8" /><path d="M-160 60V-110H-90V-150H-10V-80H60V-180H130V60Z" fill="#141C3C" /><rect x={76} y={-146} width={32} height={40} rx={4} fill="#FFC36B" opacity={0.25 + 0.75 * prog(f, T.eux - 6, 14)} /></Fenetre></Ob>
            <Ob x={-90} z={-30}><Fauteuil c="#7A4A5E" /></Ob><Ob x={-80} z={0}><Perso {...TOI} cheveux="long" temps={f} pose={souffle({ ...POSES.assis, torse: -4, tete: 8, bd: [36, 76], bg: [30, 80] }, f, 1)} l={LUM} tient={<g transform="translate(-6 -10) scale(0.5)"><Tasse f={f} /></g>} /><Forme d="M-70 -190C0 -240 120 -224 190 -190L200 -20H60C20 -60 -40 -90 -80 -110Z" c="#C98A4A" l={LUM} /></Ob>
            <Ob x={200} z={20}><g transform="scale(0.8)"><Table w={230} h={240} /><g transform="translate(-50 -242)"><Bougie f={f} h={90} /></g><g transform="translate(50 -242)"><Bougie f={f + 20} h={60} g={2} /></g></g></Ob><Ob x={-330} z={40}><Chat f={f} s={0.9} /></Ob><Ob x={-440} z={-120} s={0.9}><Plante f={f} /></Ob>
          </Lieu>
          <Poussieres cam={cam} f={f} x={cam.x} o={0.35} />
        </>
      );
    }}
  </Film>
);
