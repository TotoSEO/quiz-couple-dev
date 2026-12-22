import React from 'react';
import * as q from './cues';
import { T, X } from './cues';
import { ease, Film, hasard, Lieu, mix, Ob, prog, type PropsCadre } from '../../nuit/film';
import { ciel, CIELS } from '../../nuit/tournage';
import { Etoiles, Flaque, Lueur, Nuage, Poussieres } from '../../nuit/ambiance';
import { Bougie, Chaise, Fenetre, Gouttes, Horloge, Lampe, Porte, Table, Tasse } from '../../nuit/interieur';
import { Piece } from '../../nuit/pieces';
import { BoiteLettres, Cintre, Enveloppe, Penderie } from '../../nuit/objets4';
import { melangePose, Perso, POSES, souffle, squelette, type Pose, type PropsPerso } from '../../nuit/perso';
import { Forme, LUM, LUMG, LUNE, LUNEG, rect } from '../../nuit/trait';

const ELLE = { sexe: 'f', cheveux: 'carre', haut: '#7E8A5A' } satisfies PropsPerso;
const LUI = { sexe: 'h', haut: '#5A4A7E' } satisfies PropsPerso;
const Ligne: React.FC<{ t: string; y: number; p: number; s?: number }> = ({ t, y, p, s = 62 }) => <text x={0} y={y} textAnchor="middle" fontFamily="Fraunces" fontStyle="italic" fontWeight={600} fontSize={s} fill="#4A2A2E" opacity={p}>{t}</text>;

export const Video: React.FC<PropsCadre> = (p) => (
  <Film {...p} q={q} ciel={(f) => ciel(f, [[0, CIELS.chaud], [T.jamais, CIELS.chambre], [T.ans, CIELS.braise], [T.fond, CIELS.profond], [T.trouve, CIELS.neige], [T.semaine, CIELS.chaud], [T.croit, CIELS.orage], [T.dit, CIELS.chaud], [T.toutes, CIELS.nuit], [T.boite, CIELS.or]])} derriere={(f, cam) => <Etoiles cam={cam} f={f} o={0.9 * prog(f, T.toutes - 6, 14) * (1 - prog(f, T.boite - 8, 12))} />}>
    {(f, cam) => {
      const cache = prog(f, T.jamais + 26, 26, ease.std), n = 3 + Math.floor(20 * prog(f, T.ans, 58)), ferme = prog(f, T.fond + 14, 26, ease.std), jour = prog(f, T.semaine, T.croit - T.semaine - 6, (t) => t) * 7, donne = prog(f, T.soir - 8, 26, ease.std), rouge = prog(f, T.croit + 10, 50);
      return (
        <>
          {/* il écrit, tard, après la dispute */}
          <Lieu cam={cam} x={X.bureau} sol={<Flaque x={-40} r={460} o={0.42} />}>
            <Piece id="a31" papier="lambris" c="#3A2836" lx={-60} ly={-560} k={0.8} /><Ob x={250} y={-560} z={-440}><Fenetre id="w31" w={260} h={360}><Gouttes f={f} w={260} h={360} /></Fenetre></Ob>
            <Ob x={-250} z={-20}><Chaise /></Ob><Ob x={-250}><Perso {...LUI} pose={souffle({ ...POSES.assisPenche, torse: 26, cou: 12, tete: 18, bd: [46 + 3 * Math.sin(f * 0.5), 44 + 4 * Math.sin(f * 0.37)], bg: [36, 58] }, f, 1)} l={LUMG} tient={<path d="M-6 14L14 -46" stroke="#FFD08A" strokeWidth={9} strokeLinecap="round" />} /></Ob>
            <Ob x={50} z={30}><Table w={620} h={272} /></Ob>
            <Ob x={-20} y={-290} z={40}><Forme d="M-92 0L-70 -18H104L92 0Z" c="#E4D3B8" />{[0, 1, 2].map((i) => <path key={i} d={`M${-62 + i * 4} ${-4 - i * 5}H${-62 + i * 4 + 130 * prog(f, 4 + i * 16, 16)}`} stroke="#4A2A2E" strokeWidth={3} />)}</Ob>
            <Ob x={210} y={-288} z={30} s={0.44}><Lampe h={420} pied={false} /></Ob><Ob x={210} y={-288} z={34}><Bougie f={f} h={110} /></Ob><Lueur x={150} y={-430} z={20} r={420} o={0.55} />
            {/* les brouillons */}
            {[[-120, 0, 30], [180, 8, 25], [270, -4, 32], [330, 18, 26], [60, 30, 24]].map(([x, y, r], i) => <Ob key={i} x={x} y={y} z={90 + i * 6}><Forme d={`M${-r} 0L${-r * 0.7} ${-r}L0 ${-r * 1.3}L${r * 0.8} ${-r * 0.9}L${r} ${-4}L${r * 0.3} ${r * 0.2}Z`} c="#CDBFA6" /></Ob>)}
          </Lieu>
          {/* devant sa porte, l'enveloppe dans le dos */}
          <Lieu cam={cam} x={X.seuil} sol={<Flaque x={160} r={420} o={0.28} />}>
            <Piece id="b31" papier="rayures" c="#2C2E54" lx={190} ly={-520} k={0.72} lum="#FFC98A" motif={0.18} />
            <Ob x={210} z={-430}><Porte ouv={0.62} c="#4A3A5A" l={LUNEG} /></Ob>
            <Ob x={290} z={-380} s={0.82}><Perso {...ELLE} miroir={false} temps={f} pose={souffle({ ...POSES.debout, cou: 6, tete: 10, bd: [30, 80] }, f, 1)} l={LUM} /></Ob><Lueur x={240} y={-420} z={-370} r={460} o={0.4} />
            {(() => { const P: Pose = melangePose({ ...POSES.debout, bd: [48, 50], tete: 2 }, { ...POSES.debout, torse: 4, cou: 12, tete: 20, bd: [-34, -22] }, cache), m = squelette(P, 'profil', LUI).bd.main; return <Ob x={-150}><Perso {...LUI} pose={souffle(P, f, 2)} l={LUNE} /><g transform={`translate(${m[0]} ${m[1]})`}><Enveloppe s={0.5} rz={mix(-8, 34, cache)} coeur /></g></Ob>; })()}
          </Lieu>
          {/* quarante ans de lettres dans une boîte à chaussures */}
          <Lieu cam={cam} x={X.boite}>
            <Piece id="c31" papier="uni" c="#4A2A34" ly={-420} k={0.8} /><Lueur y={-260} z={-40} r={460} o={0.5} />
            <Ob y={-140} z={-10}><Forme d={rect(-620, 0, 1240, 40, 8)} c="#5A3A34" /></Ob><Ob y={-142} z={10} s={1.4}><BoiteLettres n={n} couv={1} /></Ob>
            {[0, 1, 2, 3, 4, 5, 6].map((i) => { const u = prog(f, T.ans + 2 + i * 8, 20, ease.in); return u <= 0 || u >= 1 ? null : <Ob key={i} x={mix([-420, 360, -200, 460, 100, -460, 260][i], (hasard(i) - 0.5) * 240, u)} y={mix(-760 - 40 * (i % 3), -360, u)} z={30} rz={mix(60 * (hasard(i + 2) - 0.5), 90, u)} s={0.8}><Enveloppe coeur={i % 3 === 0} /></Ob>; })}
          </Lieu>
          {/* au fond du placard, et les portes se referment */}
          <Lieu cam={cam} x={X.placard}>
            <Piece id="d31" papier="feuilles" c="#2E2A48" ly={-500} k={0.6} lum="#C9B8E8" />
            <Ob z={-160}><Penderie ouv={1 - ferme} haut={<g transform="translate(70 0) scale(0.6)"><BoiteLettres n={23} couv={0} /></g>}>{[-230, -140, -40, 60, 150, 236].map((x, i) => <g key={x} transform={`translate(${x} 0)`}><Cintre t={(['robe', 'chemise', 'veste'] as const)[i % 3]} c={['#8A4A5E', '#7E8A5A', '#3E3A66', '#A8704A', '#5A7A8A', '#4A3A5A'][i]} f={f} g={i} /></g>)}</Penderie></Ob>
          </Lieu>
          {/* après l'enterrement */}
          <Lieu cam={cam} x={X.trouve} portee={1700} sol={<Flaque x={-60} r={520} o={0.26} c="#C9D8FF" />}>
            <Piece id="e31" w={2000} papier="feuilles" c="#3A4268" lx={-200} ly={-620} k={0.75} lum="#DCE8FF" />
            <Ob x={230} z={-200}><Penderie w={480} ouv={0.86}><g transform="translate(-60 0)"><Cintre t="veste" c="#5A4A7E" f={f} /></g><g transform="translate(120 0)"><Cintre t="chemise" c="#7A86B8" f={f} g={2} /></g></Penderie></Ob>
            <Ob x={-170}><Perso {...ELLE} age cheveux="chignon" haut="#1E1C30" bas="#14121F" robe temps={f} pose={souffle({ ...POSES.debout, torse: 5, cou: 14, tete: 20, bd: [46, 40], bg: [42, 46] }, f, 1)} l={{ c: '#DCE8FF', f: '#5D78B8' }} /></Ob>
            <Ob x={-26} y={-330 + 4 * Math.sin(f * 0.07)} z={30} s={0.62}><BoiteLettres n={16} couv={0} /></Ob>
          </Lieu>
          {/* une semaine sans l'ouvrir : une tasse de plus chaque jour */}
          <Lieu cam={cam} x={X.semaine} sol={<Flaque r={480} o={0.34} />}>
            {(() => { const j = jour - Math.floor(jour), nuit = 0.5 + 0.5 * Math.cos(j * 6.283); return <><Piece id="f31" papier="pois" c={nuit > 0.5 ? '#2E2C4C' : '#4A3E50'} ly={-560} k={mix(0.95, 0.6, nuit)} lum={nuit > 0.5 ? '#A9BEEC' : '#FFD9A0'} motif={0.16} /><Ob x={230} y={-540} z={-440}><Fenetre id="s31" w={300} h={380} rideau={0.4} cr="#6A5A72" ciel={nuit > 0.5 ? ['#0C1230', '#2A3A72'] : ['#6A92C8', '#FFD0A0']}><circle cx={mix(-190, 190, j)} cy={-190 - 130 * Math.sin(Math.PI * j)} r={32} fill={nuit > 0.5 ? '#EAF1FF' : '#FFE3A8'} /></Fenetre></Ob></>; })()}
            <Ob x={-230} z={-20}><Chaise /></Ob><Ob x={-230}><Perso {...ELLE} age cheveux="chignon" haut="#5A5A7E" temps={f} pose={souffle({ ...POSES.assis, torse: 12, cou: 10, tete: 12, bd: [40, 60], bg: [36, 64] }, f, 1)} l={LUM} /></Ob>
            <Ob x={60} z={40}><Table w={640} h={272} /></Ob><Ob x={40} y={-286} z={44} s={0.62}><BoiteLettres n={16} couv={0} /></Ob>
            {Array.from({ length: 7 }, (_, i) => <Ob key={i} x={196 + (i % 3) * 58} y={-286 - Math.floor(i / 3) * 44} z={46 + i} s={0.46 * prog(f, T.semaine + 2 + (i * (T.croit - T.semaine - 8)) / 7, 8, ease.back)}><Tasse f={f} k={i === Math.floor(jour) ? 1 : 0} c={['#8A5A6A', '#5A7A8A', '#8A7A5A'][i % 3]} /></Ob>)}
          </Lieu>
          {/* ce qu'elle croyait y trouver */}
          <Lieu cam={cam} x={X.orage}>
            <Lueur y={-440} z={-200} r={mix(240, 760, rouge)} c="#E0484E" o={0.6} />
            {[[-330, -770, 1.2], [240, -800, 1.4], [-60, -860, 1.1]].map(([x, y, s], i) => <Nuage key={i} x={x} y={mix(-480, y, rouge)} z={-160} s={s * rouge} c="#4A2430" g={i + 2} />)}
            {[-34, 6, 40].map((a, i) => <Ob key={i} y={-470} z={-60} rz={180 + a} s={0.8} o={rouge * (0.35 + 0.65 * (Math.sin(f * 0.6 + i * 2) > 0.5 ? 1 : 0))}><path d="M0 60L-26 130L20 176L-16 262L14 300L-6 372" fill="none" stroke="#FF6A5A" strokeWidth={13} strokeLinecap="round" strokeLinejoin="round" /><path d="M0 60L-26 130L20 176L-16 262L14 300L-6 372" fill="none" stroke="#FFD0B8" strokeWidth={4} strokeLinejoin="round" /></Ob>)}
            <Ob y={-380 + 6 * Math.sin(f * 0.9) * rouge} rz={2 * Math.sin(f * 0.8) * rouge} s={2}><Enveloppe c="#D9B8A0" l={{ c: '#FF8A7A', f: '#5D3848' }} /><path d="M-104 -64L0 20L104 -64" fill="none" stroke="#FF5A5A" strokeWidth={8} opacity={rouge} /></Ob>
          </Lieu>
          {/* ce qu'il y avait */}
          <Lieu cam={cam} x={X.lettre}>
            <Piece id="g31" papier="uni" c="#4A3238" ly={-520} k={0.9} /><Lueur y={-430} z={-60} r={600} o={0.5} />
            <Ob y={-430} rz={-2 + 1.2 * Math.sin(f * 0.03)} s={mix(0.7, 1, prog(f, T.dit - 8, 20, ease.out))}><Forme d={rect(-310, -230, 620, 470, 8)} c="#EADFCB" /><path d="M-310 6H310" stroke="#8A6A58" strokeWidth={3} opacity={0.3} />
              <Ligne t="I was wrong again." y={-100} p={prog(f, T.tort - 4, 14)} s={66} /><Ligne t="I don't know how" y={24} p={prog(f, T.sais, 14)} s={56} /><Ligne t="to say it out loud." y={96} p={prog(f, T.sais + 22, 14)} s={56} />
              <path d="M96 176c20 -34 38 -30 30 -4s18 22 34 -4s26 -14 22 6s20 12 34 -4" fill="none" stroke="#4A2A2E" strokeWidth={5} strokeLinecap="round" pathLength={1} strokeDasharray={`${prog(f, T.sais + 50, 20)} 2`} /></Ob>
            <Ob x={-40} y={-10} z={60} rz={-6}><Enveloppe s={1.1} /></Ob>
          </Lieu>
          {/* toutes, sans exception */}
          <Lieu cam={cam} x={X.toutes} portee={2600}>
            {Array.from({ length: 45 }, (_, i) => { const c = i % 5, r = Math.floor(i / 5), u = prog(f, T.toutes - 20 + Math.hypot(c - 2, r - 4) * 7, 14, ease.back), b = Math.sin(f * 0.05 + i); return <Ob key={i} x={-500 + c * 250 + (r % 2) * 40 - 20} y={330 - r * 190 + 6 * b} z={-60 - 60 * hasard(i)} rz={(hasard(i) - 0.5) * 10 + b} s={u}><Forme d={rect(-108, -72, 216, 144, 5)} c="#EADFCB" /><text y={-6} textAnchor="middle" fontFamily="Fraunces" fontStyle="italic" fontWeight={600} fontSize={34} fill="#4A2A2E">I was wrong</text><path d="M-60 24H60M-40 44H30" stroke="#8A6A58" strokeWidth={5} opacity={0.6} strokeLinecap="round" /></Ob>; })}
            <Lueur y={-430} z={-160} r={900} o={0.3} />
          </Lieu>
          {/* ne la laisse pas dans une boîte */}
          <Lieu cam={cam} x={X.donne} sol={<Flaque r={600} o={0.48} />}>
            <Piece id="i31" papier="lambris" c="#5A3438" ly={-620} k={1} /><Ob x={-360} z={-160}><Lampe /></Ob><Lueur x={-360} y={-560} z={-150} r={460} o={0.44} /><Ob x={310} y={-620} z={-440} s={0.8}><Horloge heure={9.4} /></Ob>
            {(() => { const P: Pose = melangePose({ ...POSES.debout, cou: 10, tete: 18, bd: [-30, -20] }, { ...POSES.debout, torse: 7, tete: 4, bd: [66, 14], bg: [58, 22] }, donne), m = squelette(P, 'profil', LUI).bd.main, tremble = 5 * Math.sin(f * 0.9) * prog(f, T.mal - 4, 12); return <Ob x={mix(-210, -170, donne)}><Perso {...LUI} pose={souffle(P, f, 2)} l={LUM} /><g transform={`translate(${m[0] + tremble} ${m[1] + tremble * 0.6})`}><Enveloppe s={0.62} rz={mix(34, -6, donne)} coeur /></g></Ob>; })()}
            <Ob x={190}><Perso {...ELLE} miroir temps={f} pose={souffle({ ...POSES.debout, torse: 4, tete: mix(8, -2, donne), bd: [mix(8, 58, prog(f, T.mal, 26, ease.std)), mix(14, 26, prog(f, T.mal, 26, ease.std))] }, f, 1)} l={LUMG} /></Ob>
          </Lieu>
          <Poussieres cam={cam} f={f} x={cam.x} o={0.5} />
        </>
      );
    }}
  </Film>
);
