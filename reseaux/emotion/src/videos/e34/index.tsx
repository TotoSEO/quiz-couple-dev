import React from 'react';
import * as q from './cues';
import { T, X } from './cues';
import { ease, Film, hasard, Lieu, mix, Ob, prog, type PropsCadre } from '../../nuit/film';
import { ciel, CIELS } from '../../nuit/tournage';
import { Etoiles, Flaque, Lueur, Nuage, Poussieres } from '../../nuit/ambiance';
import { Ampoule, Disque, Etagere, Fenetre, Table, Tasse } from '../../nuit/interieur';
import { Piece } from '../../nuit/pieces';
import { Herbes, Relief } from '../../nuit/exterieur';
import { Note, Parole } from '../../nuit/objets3';
import { Cintre, Note4, Pansement, Penderie, Plongeoir } from '../../nuit/objets4';
import { melangePose, Perso, POSES, souffle, squelette, type Pose, type PropsPerso } from '../../nuit/perso';
import { COEUR } from '../../nuit/symboles';
import { Forme, LUM, LUMG, LUNE, rect } from '../../nuit/trait';

const ELLE = { sexe: 'f', cheveux: 'queue', haut: '#C8783E' } satisfies PropsPerso;
const LUI = { sexe: 'h', haut: '#3E7A6A' } satisfies PropsPerso;
const vole = (f: number, g = 0): Pose => ({ h: 330, torse: 24, cou: -6, tete: -14, bd: [120 + 12 * Math.sin(f * 0.3 + g), 20], bg: [-110 + 12 * Math.sin(f * 0.3 + g), -10], jd: [-10, 40 + 10 * Math.sin(f * 0.2)], jg: [-34, 26] });

export const Video: React.FC<PropsCadre> = (p) => (
  <Film {...p} q={q} ciel={(f) => ciel(f, [[0, CIELS.or], [T.yeux, CIELS.crepuscule], [T.sol, CIELS.profond], [T.prix, CIELS.chaud], [T.placard, CIELS.chambre], [T.chanson, CIELS.braise], [T.jour, CIELS.chaud], [T.tous, CIELS.crepuscule], [T.celle, CIELS.aube]])} derriere={(f, cam) => <Etoiles cam={cam} f={f} o={0.7 * Math.max(prog(f, T.yeux - 6, 12) * (1 - prog(f, T.prix - 8, 10)), prog(f, T.tous - 6, 12))} />}>
    {(f, cam) => {
      const elan = prog(f, T.saute - 14, 12, ease.std), chute = prog(f, T.saute, T.sol - T.saute - 4, ease.in), leve = prog(f, T.stop - 6, 14, ease.std), hi = prog(f, T.hi - 6, 26, ease.std), tremble = prog(f, T.tremble - 6, 10) * (1 - 0.7 * hi), pas = prog(f, T.celle + 4, 40, ease.std), balance = 9 * Math.sin(f * 0.055);
      return (
        <>
          {/* le premier amour : une balançoire, un cœur gravé */}
          <Lieu cam={cam} x={X.arbre} portee={1800} sol={<Flaque r={620} o={0.4} />}>
            <Ob x={180} y={-330} z={-1300}><circle r={130} fill="#FFD9A0" /></Ob><Lueur x={180} y={-330} z={-1290} r={760} o={0.5} /><Ob z={-900} y={40}><Relief w={4200} h={280} g={5} c="#4A2F44" l={LUM} /></Ob>
            <Ob x={-240} z={-60}><Forme d="M-80 10C-60 -200 -70 -480 -120 -900H110C60 -480 60 -200 90 10Z" c="#4A3038" /><Forme d="M40 -760C200 -800 420 -800 640 -770L640 -736C420 -756 200 -752 50 -700Z" c="#4A3038" /></Ob>
            {[[-420, -1000, 260], [-140, -1080, 300], [160, -1020, 260], [440, -960, 230]].map(([x, y, r], i) => <Ob key={i} x={x + 4 * Math.sin(f * 0.03 + i)} y={y} z={-80 + i * 6}><circle r={r} fill="#7A3E34" /><circle cx={-r * 0.2} cy={-r * 0.2} r={r * 0.7} fill="#A85A3E" opacity={0.6} /></Ob>)}
            <Ob x={-244} y={-420} z={-40} s={0.62}><path d={COEUR} transform="translate(0 20) scale(1.7)" fill="none" stroke="#FFD9A0" strokeWidth={7} /><text y={2} textAnchor="middle" fontFamily="Fraunces" fontWeight={600} fontSize={52} fill="#FFD9A0">A+M</text></Ob>
            <Ob x={150} y={-750} z={0} rz={balance}><path d="M-120 0V560M120 0V560" stroke="#C9A878" strokeWidth={8} /><Forme d={rect(-150, 556, 300, 24, 8)} c="#8A5B48" /><g transform="translate(-60 748)"><Perso {...ELLE} vue="dos" temps={f} sansJambes pose={{ h: 200, torse: 5, tete: 16, bd: [14, 6], bg: [30, 150] }} l={LUM} /></g><g transform="translate(66 748)"><Perso {...LUI} vue="dos" sansJambes pose={{ h: 204, torse: -4, tete: -10, bg: [18, 6], bd: [30, 150] }} l={LUMG} /></g></Ob>
            <Ob z={130} y={40}><Herbes f={f} n={80} h={120} c="#2A1A2E" l={LUM} /></Ob>
          </Lieu>
          {/* les yeux bandés, au bout de la planche, puis le saut */}
          <Lieu cam={cam} x={X.saut} portee={2600}>
            <Ob x={-60} y={-820} z={-20}><Plongeoir h={1700} plie={elan > 0 && chute <= 0 ? 16 * elan : 26 * Math.exp(-(f - T.saute) / 9) * Math.sin((f - T.saute) * 0.9) * (chute > 0 ? 1 : 0)} /></Ob>
            {[[-420, -560, 1.1, 1], [420, -260, 1.4, 4], [-300, 160, 1.6, 2], [380, 520, 1.3, 3], [-200, 760, 1.7, 6]].map(([x, y, s, g]) => <Nuage key={g} x={x} y={y} z={-300} s={s} c="#5A4468" g={g} o={0.9} />)}
            <Ob x={mix(-110, 130, prog(f, T.saute, 40, ease.out))} y={mix(-820, 760, chute) - 120 * Math.sin(Math.PI * Math.min(1, prog(f, T.saute - 1, 24)))} z={10} rz={mix(0, 26, chute)}>{(() => { const P: Pose = chute > 0 ? vole(f) : souffle({ ...POSES.debout, torse: 4 + 6 * elan, tete: -8, bd: [70, 6], bg: [-60, -6], jd: [2 + 16 * elan, 2 + 34 * elan], jg: [-3 + 16 * elan, 2 + 34 * elan] }, f, 1), t = squelette(P, 'profil', ELLE); return <><Perso {...ELLE} temps={f} vent={chute > 0 ? -34 * chute : 6} pose={P} l={LUM} /><g transform={`translate(${t.tete[0]} ${t.tete[1]}) rotate(${t.inclTete})`}><path d="M-46 -22L46 -14L46 8L-46 2Z" fill="#F4EFE6" /><path d={`M-44 -10C-80 -10 -96 ${-6 + 8 * Math.sin(f * 0.3)} -118 ${6 + 10 * Math.sin(f * 0.3 + 1)}M-44 -6C-76 4 -90 ${14 + 8 * Math.sin(f * 0.34)} -106 ${30 + 10 * Math.sin(f * 0.34)}`} stroke="#F4EFE6" strokeWidth={9} fill="none" strokeLinecap="round" /></g></>; })()}</Ob>
          </Lieu>
          {/* le sol */}
          <Lieu cam={cam} x={X.sol} sol={<Flaque r={460} o={0.3} c="#C9D8FF" />}>
            <Lueur y={-360} z={-200} r={620} c="#8FA6DC" o={0.34} />
            <Ob y={24} z={20}><path d="M0 0L-120 26L-190 8L-330 44M0 0L130 22L210 4L360 36M-120 26L-160 70M130 22L170 66M0 0L-20 60L30 100" stroke="#A9BEEC" strokeWidth={8} fill="none" strokeLinejoin="round" pathLength={1} strokeDasharray={`${prog(f, T.sol - 3, 10, ease.out)} 2`} /></Ob>
            {Array.from({ length: 12 }, (_, i) => { const u = prog(f, T.sol - 2, 30, ease.out); return u >= 1 ? null : <Ob key={i} x={(hasard(i) - 0.5) * 900 * u} y={-260 * u * hasard(i + 3) + 240 * u * u} z={24} o={1 - u} rz={200 * u}><path d="M-12 8L0 -14L14 6Z" fill="#8E97B8" /></Ob>; })}
            <Ob x={-10}><Perso {...ELLE} temps={f} pose={souffle({ ...POSES.assisSol, torse: 26, cou: 16, tete: 24 }, f, 1)} l={LUNE} /></Ob>
            <Ob x={170} y={-6} z={30} rz={12}><path d="M-60 0C-60 -20 -30 -30 0 -26C30 -30 60 -20 60 0L48 6H-48Z" fill="#E4D3B8" /><path d="M-40 -14L-6 -10M8 -14L40 -8" stroke="#8A6A58" strokeWidth={4} /></Ob>
          </Lieu>
          {/* ce que ça coûte, au détail près */}
          <Lieu cam={cam} x={X.prix}>
            <Piece id="d34" papier="uni" c="#3E2A38" ly={-560} k={0.85} /><Lueur y={-420} z={-60} r={520} o={0.4} />
            <Ob y={-760} z={10}><Note4 h={mix(60, 590, prog(f, T.prix - 6, 52, ease.out))} w={440} lignes={[['sleep', '61 nights'], ['our café', 'gone'], ['her sister', 'gone'], ['one heart', '1']]} total="everything" /></Ob>
          </Lieu>
          {/* la moitié vide du placard */}
          <Lieu cam={cam} x={X.placard}>
            <Piece id="e34" papier="rayures" c="#2A2E54" ly={-520} k={0.65} lum="#C9D2FF" motif={0.16} />
            <Ob z={-160}><Penderie ouv={0.9} w={660}><g transform="translate(-250 0)"><Cintre t="chemise" c="#C8783E" f={f} /></g><g transform="translate(-170 0)"><Cintre t="robe" c="#7A4A6E" f={f} g={1} /></g>{[30, 110, 190, 262].map((x, i) => <g key={x} transform={`translate(${x} 0) rotate(${7 * Math.sin(f * 0.07 + i * 1.3) * (1 - 0.4 * prog(f, T.placard, 50))})`}><path d="M0 22V8C0 -8 18 -8 16 6M0 22L-62 62H62Z" fill="none" stroke="#C9A878" strokeWidth={7} strokeLinejoin="round" /></g>)}</Penderie></Ob><Lueur x={150} y={-420} z={-140} r={300} c="#8FA6DC" o={0.36} />
          </Lieu>
          {/* la chanson qu'on arrête au milieu */}
          <Lieu cam={cam} x={X.disque}>
            <Piece id="f34" papier="losanges" c="#4A2634" ly={-520} k={mix(0.95, 0.4, leve)} />
            <Ob y={-190} z={-20}><Table w={820} h={190} /></Ob><Ob x={-40} y={-206} z={0} s={1.5}><Disque f={leve > 0.5 ? T.stop : f} /></Ob><Lueur x={-40} y={-360} z={-10} r={mix(480, 260, leve)} o={0.5} />
            {[0, 1, 2, 3, 4, 5].map((i) => { const u = ((f + i * 20) % 120) / 120, g = ease.in(prog(f, T.stop + i * 2, 20)); return <Ob key={i} x={-40 + (hasard(i) - 0.5) * 560 * u} y={mix(-430 - 330 * u, -214, g)} z={24} s={0.62} rz={14 * Math.sin(f * 0.06 + i) + 120 * g * (hasard(i + 2) - 0.5)} o={Math.min(1, u * 5) * (1 - 0.6 * g)}><Note double={i % 2 === 0} c={g > 0 ? '#8E7A90' : '#FFD08A'} /></Ob>; })}
          </Lieu>
          {/* un sourire, des mains qui tremblent, et bonjour quand même */}
          <Lieu cam={cam} x={X.cafe} portee={1700} sol={<Flaque r={620} o={0.46} />}>
            <Piece id="g34" w={2000} papier="briques" c="#5A3438" ly={-700} k={1} motif={0.3} /><Ob x={60} y={-760} z={-30}><Ampoule fil={600} /></Ob><Ob x={-300} y={-790} z={-60}><Ampoule fil={600} /></Ob><Lueur x={40} y={-680} z={-40} r={620} o={0.44} />
            <Ob x={-60} y={-560} z={-440}><Etagere w={560} n={2} g={6} /></Ob><Ob x={430} y={-520} z={-440}><Fenetre id="w34" w={240} h={380} ciel={['#3A2A5E', '#E08A5E']} /></Ob>
            <Ob x={250}><Perso {...LUI} miroir pose={souffle(melangePose({ ...POSES.debout, bd: [10, 16] }, { ...POSES.debout, torse: 3, tete: -4, bd: [40, 104] }, prog(f, T.jour + 14, 20, ease.std)), f, 2)} l={LUMG} /></Ob><Lueur x={240} y={-560} z={20} r={240} o={0.34 * prog(f, T.jour + 14, 24)} />
            <Ob x={-190}><Perso {...ELLE} temps={f} pose={souffle({ ...POSES.debout, cou: mix(10, 0, hi), tete: mix(14, -6, hi), bd: [mix(38, 34, hi) + 2.6 * tremble * Math.sin(f * 1.9), 62 + 3 * tremble * Math.sin(f * 2.3)], bg: [mix(34, 10, hi), mix(68, 20, hi)] }, f, 1)} l={LUM} tient={<g transform="translate(2 22)"><Tasse f={f} s={0.7} />{[0, 1, 2].map((i) => { const u = ((f * 1.4 + i * 9) % 26) / 26; return <circle key={i} cx={(i - 1) * 30 + (i - 1) * 24 * u} cy={-66 - 60 * u * (1 - u) * 3 + 120 * u * u} r={7} fill="#6A3A2E" opacity={tremble * (1 - u)} />; })}</g>} />
              {tremble > 0.1 && [-1, 1].map((s) => <path key={s} d={`M${120 + s * 78} -470q${s * 14} 20 0 40q${-s * 14} 20 0 40`} stroke="#FFE3BF" strokeWidth={6} fill="none" strokeLinecap="round" opacity={0.7 * tremble} />)}</Ob>
            <Ob x={-40} y={-700} z={70} s={prog(f, T.hi + 14, 12, ease.back) * 0.86}><Parole t="hi." /></Ob>
          </Lieu>
          {/* sauter avant d'avoir eu mal : tout le monde sait faire */}
          <Lieu cam={cam} x={X.tous} portee={2400}>
            <Ob x={-60} y={-1010} z={-60}><Plongeoir h={2000} /></Ob>{[[-420, -300, 1.5, 1], [320, -160, 1.7, 4], [-60, 60, 2, 2]].map(([x, y, s, g]) => <Nuage key={g} x={x} y={y} z={-200} s={s} c="#6A4A68" g={g} />)}
            {[0, 1, 2, 3, 4].map((i) => { const u = (((f - T.tous) * 0.012 + i * 0.22) % 1.1); return <Ob key={i} x={mix(-60, 420, u) - 40 * (i % 2)} y={mix(-1010, 200, u * u)} z={10 + i * 5} s={0.62} rz={mix(-6, 34, u)} o={u < 0.02 ? 0 : 1}><Perso sexe={i % 2 ? 'h' : 'f'} cheveux={(['long', 'court', 'carre', 'court', 'chignon'] as const)[i]} haut={['#A8485E', '#34588E', '#7A6AA8', '#5E8A6A', '#C8A04A'][i]} temps={f} vent={-24} pose={vole(f, i)} l={LUM} /></Ob>; })}
          </Lieu>
          {/* elle, les yeux ouverts, avec sa cicatrice */}
          <Lieu cam={cam} x={X.brave} portee={2200}>
            <Ob x={160} y={-420} z={-1400}><circle r={150} fill="#FFE0B0" /></Ob><Lueur x={160} y={-420} z={-1390} r={mix(700, 1000, pas)} o={0.6} />{[[-460, -180, 1.6, 1], [420, -120, 1.9, 4], [0, 90, 2.2, 2]].map(([x, y, s, g]) => <Nuage key={g} x={x} y={y} z={-300} s={s} c="#6A4460" g={g} />)}
            <Ob y={-60} z={-20}><Plongeoir h={1200} plie={5 * Math.sin(f * 0.08)} c="#A98E98" /></Ob>
            <Ob x={mix(-270, -70, pas)} y={-60} z={10}><Perso {...ELLE} temps={f} vent={14} pose={souffle(melangePose({ ...POSES.debout, cou: 6, tete: 12 }, { ...POSES.debout, torse: 3, tete: -8, bd: [16, 12], jd: [14, 4], jg: [-12, 6] }, pas), f, 1)} l={LUM} />
              {/* le cœur recousu, bien visible */}
              <g transform="translate(14 -500)"><circle r={70} fill="#FFB860" opacity={0.26 * prog(f, T.celle, 30)} /><path d={COEUR} transform="translate(0 12) scale(0.8)" fill="#E4485E" /><g transform="translate(4 -6)"><Pansement s={0.5} /></g></g></Ob>
          </Lieu>
          <Poussieres cam={cam} f={f} x={cam.x} o={0.45} />
        </>
      );
    }}
  </Film>
);
