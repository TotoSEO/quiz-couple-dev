import React from 'react';
import * as q from './cues';
import { T, X } from './cues';
import { borne, ease, Film, hasard, Lieu, mix, Ob, prog, type PropsCadre } from '../../nuit/film';
import { ciel, CIELS } from '../../nuit/tournage';
import { Etoiles, Flaque, Lucioles, Lueur, Lune, Poussieres } from '../../nuit/ambiance';
import { Ampoule, Etagere, Fenetre, Plante } from '../../nuit/interieur';
import { Piece, PhotoCouple } from '../../nuit/pieces';
import { Evier, Frigo, Lait } from '../../nuit/objets';
import { Chat } from '../../nuit/objets2';
import { Cuisiniere, Lustre, Note, Radio, Torchon } from '../../nuit/objets3';
import { Arbre, Avion, Herbes, Mer } from '../../nuit/exterieur';
import { melangePose, Perso, POSES, souffle, squelette, type Pose, type PropsPerso } from '../../nuit/perso';
import { Forme, LUM, LUMG, LUNE, poly, rect } from '../../nuit/trait';

const ELLE = { sexe: 'f', cheveux: 'chignon', haut: '#B8584E' } satisfies PropsPerso;
const LUI = { sexe: 'h', haut: '#3A5C8A' } satisfies PropsPerso;
/** Deux silhouettes qui tournent doucement, main dans la main. a : balancement. */
const Danse: React.FC<{ f: number; s?: number; torchon?: boolean }> = ({ f, s = 1, torchon }) => {
  const a = Math.sin(f * 0.085), b = Math.cos(f * 0.085), PA: Pose = { ...POSES.debout, torse: 5 + 2 * a, cou: 4, tete: 8, bd: [70 + 6 * b, 26], bg: [30, 70], jd: [8 + 9 * a, 6 + 6 * borne(a)], jg: [-6 - 7 * a, 8] }, PB: Pose = { ...PA, torse: 5 - 2 * a, tete: 12, jd: [8 - 9 * a, 6 + 6 * borne(-a)], jg: [-6 + 7 * a, 8] };
  const ep = squelette(PB, 'profil', LUI).epaules;
  return <g transform={`scale(${s}) translate(${16 * a} 0) rotate(${1.6 * a})`}><g transform="translate(-104 0)"><Perso {...ELLE} temps={f} pose={PA} l={LUM} /></g><g transform="translate(104 0)"><Perso {...LUI} miroir pose={PB} l={LUMG} />{torchon && <g transform={`translate(${-ep[0] + 14} ${ep[1] + 4})`}><Torchon s={0.62} f={f} /></g>}</g></g>;
};
/** Carreaux de la cuisine vus d'en haut. */
const Carreaux: React.FC = () => <g>{Array.from({ length: 80 }, (_, i) => { const c = i % 8, r = Math.floor(i / 8); return <rect key={i} x={-560 + c * 140} y={-1130 + r * 140} width={134} height={134} rx={4} fill={(c + r) % 2 ? '#3A2C44' : '#5A4650'} opacity={0.9 - 0.045 * Math.hypot(c - 3.5, r - 5) ** 1.35} />; })}</g>;
const Pied: React.FC<{ x: number; y: number; r: number; c: string; o: number; g?: boolean }> = ({ x, y, r, c, o, g }) => <g transform={`translate(${x} ${y}) rotate(${r}) scale(${g ? -1 : 1} 1)`} opacity={o} fill={c}><path d="M-15 -34C-20 -60 18 -62 18 -30C18 -10 8 -8 6 4H-10C-10 -10 -12 -18 -15 -34Z" /><path d="M-11 12H7C10 36 -14 36 -11 12Z" /></g>;

export const Video: React.FC<PropsCadre> = (p) => (
  <Film {...p} q={q} ciel={(f) => ciel(f, [[0, CIELS.nuit], [T.pot, CIELS.chaud], [T.trente, CIELS.chaud], [T.film, CIELS.chambre], [T.nuit, CIELS.crepuscule], [T.vrai, CIELS.or]])} derriere={(f, cam) => <Etoiles cam={cam} f={f} o={0.9 * (1 - prog(f, T.pot - 12, 12))} />}>
    {(f, cam) => {
      const tend = prog(f, T.main + 16, 24, ease.std), prise = prog(f, T.torchon + 6, 26, ease.std), seconde = Math.round(30 * prog(f, T.trente + 4, T.film - T.trente - 14, (t) => t)), pousse = prog(f, T.ici - 10, 40, ease.std);
      return (
        <>
          {/* de dehors : une maison éteinte, sauf la cuisine */}
          <Lieu cam={cam} x={X.dehors} portee={1700}>
            <Lune x={-420} y={-1350} z={-1500} r={100} /><Ob x={620} z={-300}><Arbre f={f} p={0.8} s={1.3} g={2} l={LUNE} /></Ob>
            <Ob z={-40}><Forme d={rect(-560, -1000, 1120, 1000)} c="#232A50" l={LUNE} />{Array.from({ length: 9 }, (_, i) => <path key={i} d={`M-560 ${-100 - i * 100}H560`} stroke="#34406E" strokeWidth={5} opacity={0.6} />)}<Forme d={poly([[-640, -980], [0, -1340], [640, -980]])} c="#1A2040" l={LUNE} /></Ob>
            <Ob x={-360} y={-560} z={-30}><Fenetre id="s27" w={200} h={260} ciel={['#0C1024', '#141A36']} /></Ob>
            {/* la fenêtre de la cuisine */}
            <Ob x={60} y={-190} z={-26}><Fenetre id="k27" w={560} h={500} ciel={['#C98A4E', '#FFD9A0']} carreaux={[1, 1]}><g transform="translate(-190 0) scale(0.62)"><Etagere w={240} n={3} g={3} /></g><g transform="translate(20 330)"><Danse f={f} s={1.02} /></g><path d="M0 -500V-410" stroke="#3A2A3E" strokeWidth={6} /><path d="M-60 -400L-26 -440H26L60 -400Z" fill="#3A2A3E" /></Fenetre></Ob>
            <Lueur x={60} y={-420} z={10} r={620} o={0.5} />
            <Ob x={-250} y={-176} z={0} s={0.5}><Plante f={f} /></Ob><Ob z={120} y={30}><Herbes f={f} n={90} h={130} /></Ob>
          </Lieu>
          <Lucioles cam={cam} f={f} x={0} n={14} o={1 - prog(f, T.pot - 14, 12)} />
          {/* la casserole */}
          <Lieu cam={cam} x={X.pot} sol={<Flaque r={460} o={0.4} />}>
            <Piece id="b27" papier="carrelage" c="#5A3A3E" ly={-640} k={0.9} motif={0.24} /><Lueur y={-420} z={-60} r={420} o={0.4} />
            <Ob z={-40}><Cuisiniere f={f} /></Ob><Ob x={0} y={-560} z={-30}>{[0, 1, 2].map((i) => { const u = ((f * 0.9 + i * 34) % 100) / 100; return <path key={i} d={`M${-40 + i * 40} ${-190 * u}q${22 * Math.sin(f * 0.05 + i)} -40 0 -80`} stroke="#FFF1E0" strokeWidth={13} strokeLinecap="round" fill="none" opacity={0.45 * Math.sin(Math.PI * u)} />; })}</Ob>
            <Ob x={-330} z={-60}><Forme d={rect(-130, -340, 260, 340, 10)} c="#4A3448" /><Forme d={rect(-146, -356, 292, 22, 6)} c="#8A6A58" /></Ob><Ob x={330} z={-60}><Forme d={rect(-130, -340, 260, 340, 10)} c="#4A3448" l={LUMG} /><Forme d={rect(-146, -356, 292, 22, 6)} c="#8A6A58" /></Ob>
            <Ob x={-340} y={-356} z={-40}><path d="M-30 0V-90M0 0V-120M30 0V-100" stroke="#C9A070" strokeWidth={13} strokeLinecap="round" /><Forme d="M-44 0L-52 -70H52L44 0Z" c="#6A7AA8" /></Ob>
          </Lieu>
          {/* la radio, un vieux truc qu'ils n'aiment même pas */}
          <Lieu cam={cam} x={X.radio}>
            <Piece id="c27" papier="carrelage" c="#4E3440" ly={-520} k={0.9} motif={0.24} />
            <Ob y={-300} z={-80}><Forme d={rect(-620, 0, 1240, 34, 6)} c="#8A6A58" /><rect x={-600} y={34} width={1200} height={300} fill="#2A1E30" /></Ob>
            <Ob x={-60} y={-300} z={-40} s={1.12} rz={1.2 * Math.sin(f * 0.21)}><Radio f={f} /></Ob><Lueur x={40} y={-440} z={-30} r={360} o={0.4} />
            <Ob x={300} y={-300} z={-50} s={0.8}><Lait /></Ob><Ob x={-380} y={-300} z={-60} s={0.9}><Chat f={f} s={1.2} /></Ob>
            {[0, 1, 2, 3, 4].map((i) => { const u = ((f + i * 26) % 130) / 130; return <Ob key={i} x={-60 + (hasard(i) - 0.35) * 460 * u + 30 * Math.sin(f * 0.05 + i)} y={-540 - 260 * u} z={0} s={0.62} rz={14 * Math.sin(f * 0.06 + i * 2)} o={Math.sin(Math.PI * u) * 0.9}><Note double={i % 2 === 0} c={f > T.aime ? '#C9A0B8' : '#FFD08A'} /></Ob>; })}
          </Lieu>
          {/* une main tendue, l'autre encore mouillée */}
          <Lieu cam={cam} x={X.main} sol={<Flaque x={-40} r={620} o={0.44} />}>
            <Piece id="d27" papier="carrelage" c="#523640" ly={-660} k={0.9} motif={0.2} />
            <Ob x={330} z={-120}><Evier w={480} f={f} eau={1 - prog(f, T.main + 26, 10)} /></Ob><Ob y={-770} z={-20}><Ampoule abat fil={600} /></Ob><Lueur y={-680} z={-30} r={520} o={0.4} />
            {(() => { const PL: Pose = melangePose({ ...POSES.debout, tete: 2 }, { ...POSES.debout, torse: 6, tete: 4, bd: [72, 8], jd: [12, 4], jg: [-12, 6] }, tend), PE: Pose = melangePose({ ...POSES.debout, torse: 10, cou: 8, tete: 10, bd: [44, 36], bg: [40, 40] }, { ...POSES.debout, torse: 3, tete: -2, bd: [mix(48, 70, prise), mix(50, 12, prise)], bg: [30, 40] }, prog(f, T.main + 26, 20, ease.std)); const retourne = f > T.main + 34, m = squelette(PE, 'profil', ELLE).bd.main, ep = squelette(PL, 'profil', LUI).epaules; return (
              <>
                <Ob x={-210}><Perso {...LUI} pose={souffle(PL, f, 1)} l={LUM} /><g transform={`translate(${ep[0] - 6} ${ep[1] + 4})`}><Torchon s={0.72} f={f} /></g></Ob>
                <Ob x={170}><Perso {...ELLE} miroir={retourne} temps={f} pose={souffle(PE, f, 2)} l={retourne ? LUMG : LUM} />
                  {f > T.main + 30 && [0, 1, 2, 3].map((i) => { const u = ((f + i * 11) % 34) / 34; return <path key={i} d="M0 -14C-9 0 -7 10 0 10C7 10 9 0 0 -14Z" transform={`translate(${-m[0] + (i % 2) * 14} ${m[1] + 14 + 330 * u * u})`} fill="#BFD6FF" opacity={(1 - u) * (1 - prog(f, T.trente - 30, 20))} />; })}</Ob>
              </>); })()}
          </Lieu>
          {/* vu d'en haut : trente secondes, entre l'évier et le frigo */}
          <Lieu cam={cam} x={X.plan}>
            <Ob z={-20}><Carreaux /></Ob><Lueur y={-430} z={-10} r={620} o={0.42} />
            <Ob x={-400} y={-430}><Forme d={rect(-120, -190, 230, 380, 14)} c="#7A86B8" /><rect x={-82} y={-130} width={150} height={260} rx={26} fill="#2A3358" /><circle r={14} cy={20} cx={-8} fill="#0B0D17" /><Forme d={rect(60, -12, 60, 24, 10)} c="#C9D2F2" /></Ob>
            <Ob x={400} y={-430}><Forme d={rect(-110, -160, 230, 320, 18)} c="#A9B4DC" l={LUMG} /><rect x={-122} y={-130} width={14} height={120} rx={6} fill="#5A6694" /></Ob>
            {/* leurs pas, en spirale */}
            {Array.from({ length: 22 }, (_, i) => { const t = i / 21, a = t * 8.4 - 1.5, r = 150 + 40 * Math.sin(t * 6), x = mix(-150, 150, t) * 0.9 + r * 0.72 * Math.cos(a), y = -430 + r * Math.sin(a), k = prog(f, T.trente + i * 3.2, 5) * (1 - 0.5 * borne((f - T.trente - i * 3.2 - 40) / 40)); return <Ob key={i} z={6}><Pied x={x - 20} y={y} r={(a * 180) / Math.PI + 180} c="#E88A7A" o={k} g={i % 2 === 0} /><Pied x={x + 34 * Math.cos(a)} y={y + 34 * Math.sin(a)} r={(a * 180) / Math.PI} c="#8AB0E8" o={k} g={i % 2 === 1} /></Ob>; })}
            <Ob y={-430} z={12}><circle r={74} fill="#1A1226" stroke="#FFC58A" strokeWidth={6} /><text textAnchor="middle" y={24} fontFamily="Fraunces" fontWeight={700} fontSize={72} fill="#FFE3BF">{seconde}</text></Ob>
          </Lieu>
          {/* personne n'a filmé : le téléphone est à l'envers sous le torchon */}
          <Lieu cam={cam} x={X.tel}>
            <Piece id="e27" papier="carrelage" c="#2E2A48" ly={-520} k={0.7} motif={0.2} lum="#C9D2FF" />
            <Ob y={-300} z={-60}><Forme d={rect(-620, 0, 1240, 34, 6)} c="#7A5E54" /><rect x={-600} y={34} width={1200} height={300} fill="#231A2E" /></Ob>
            <Ob x={-130} y={-316} z={0} s={0.6} rz={90}><Forme d={rect(-20, -240, 40, 480, 18)} c="#5A6694" /><rect x={-24} y={-190} width={12} height={70} rx={6} fill="#0B0D17" /></Ob>
            {/* seul le chat a tout vu */}
            <Ob x={230} y={-300} z={-20} s={1.5}><Chat f={f} /></Ob><Lueur x={150} y={-520} z={-50} r={420} o={0.34} />
            {/* leurs ombres dansent encore sur le mur */}
            <Ob x={-110} y={-250} z={-300} s={0.86} o={0.42}><g style={{ filter: 'brightness(0.12)' }}><Danse f={f} /></g></Ob>
          </Lieu>
          {/* ce que tout le monde attend : trois cartes postales */}
          <Lieu cam={cam} x={X.cartes} portee={1700}>
            <Ob y={-880} z={-20}><path d="M-1200 -60Q-470 80 0 0Q470 -80 1200 60" stroke="#C9B8A8" strokeWidth={5} fill="none" /></Ob>
            {[-470, 0, 470].map((x, i) => <Ob key={x} x={x} y={-850 + [10, 0, -10][i]} rz={3 * Math.sin(f * 0.04 + i * 2)} o={i === 0 ? 1 : prog(f, [0, T.voyage - 16, T.moment - 16][i], 8)}>
              <Forme d={rect(-12, -34, 24, 60, 6)} c="#C9A070" /><Forme d={rect(-215, 14, 430, 620, 12)} c="#EADFCB" /><defs><clipPath id={`cp${i}`}><rect x={-190} y={40} width={380} height={500} rx={4} /></clipPath><linearGradient id={`cg${i}`} x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor={['#2A1838', '#1E3A78', '#3A2A66'][i]} /><stop offset="1" stopColor={['#8A4A4A', '#7FB0E0', '#FFA860'][i]} /></linearGradient></defs>
              <g clipPath={`url(#cp${i})`}><rect x={-190} y={40} width={380} height={500} fill={`url(#cg${i})`} />
                {i === 0 && <><g transform="translate(0 40)"><Lustre f={f} s={0.7} /></g><path d="M-190 440H190V540H-190Z" fill="#3A1E2C" /><g transform="translate(0 500) scale(0.34)"><Forme d="M-110 0L-70 -330H70L110 0Z" c="#C2606E" /><g transform="translate(0 -330)"><Forme d={rect(-90, -20, 180, 30, 8)} c="#EADFCB" /></g></g></>}
                {i === 1 && <><circle cx={110} cy={130} r={46} fill="#FFE3A8" /><g transform={`translate(${-20 + 24 * Math.sin(f * 0.03)} 230) rotate(-12)`}><Avion s={1.25} /></g><path d="M-190 470C-120 380 -60 450 0 420C70 380 120 440 190 400V540H-190Z" fill="#2E5A4A" /></>}
                {i === 2 && <><circle cx={0} cy={330} r={84} fill="#FFE3A8" /><g transform="translate(0 350) scale(0.4)"><Mer f={f} w={1100} h={500} c="#4A2F6E" reflet="#FFC070" /></g><g transform="translate(0 520) scale(0.3)"><Forme d={rect(-14, -260, 28, 260, 6) + rect(-150, -130, 300, 26, 8)} c="#5A3A34" /></g></>}
              </g><rect x={-120} y={572} width={240} height={14} rx={7} fill="#3A2226" opacity={0.35} /></Ob>)}
          </Lieu>
          {/* il est là, avec son torchon */}
          <Lieu cam={cam} x={X.torchon} sol={<Flaque x={-20} r={620} o={0.5} />}>
            <Piece id="g27" papier="carrelage" c="#5E3C3E" ly={-620} k={1} motif={0.24} />
            <Ob x={330} z={-160} s={0.98}><Frigo ouv={0} /></Ob><Ob x={330} y={-520} z={-120} s={0.5}><PhotoCouple i={2} id="p27" /></Ob>
            <Ob x={-360} z={-140}><Evier w={440} f={f} /></Ob>
            {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => <Ob key={i} x={-20} y={-400} z={-60} rz={i * 36 + f * 0.25} o={0.15 * pousse} flou={34}><path d="M-30 -260L30 -260L90 -760H-90Z" fill="#FFD08A" /></Ob>)}
            <Lueur x={-20} y={-420} z={-50} r={mix(320, 620, pousse)} o={0.5} />
            <Ob x={-20}><Perso {...LUI} vue="face" pose={souffle({ ...POSES.dosDroit, tete: 5 * Math.sin(f * 0.05), bd: [18, -96], bg: [18, -96] }, f, 1)} l={LUM} /><g transform="translate(0 -352)"><Torchon s={0.94} f={f} /></g></Ob>
          </Lieu>
          {/* invite-le à danser */}
          <Lieu cam={cam} x={X.danse} sol={<Flaque r={680} o={0.54} />}>
            <Piece id="h27" papier="carrelage" c="#5A3A40" ly={-640} k={1} motif={0.22} />
            <Ob x={-400} z={-200} s={0.92}><Cuisiniere f={f} /></Ob><Ob x={410} z={-200} s={0.9}><Frigo ouv={0} /></Ob><Ob x={120} y={-330} z={-380} s={0.6}><Radio f={f} /></Ob><Ob x={120} y={-330} z={-390}><Forme d={rect(-200, 0, 400, 24, 6)} c="#8A6A58" /></Ob>
            <Lueur y={-420} z={-40} r={560} o={0.46} /><Ob><Danse f={f} s={1.04} torchon /></Ob>
            {[0, 1, 2, 3].map((i) => { const u = ((f + i * 30) % 120) / 120; return <Ob key={i} x={120 + (hasard(i + 3) - 0.5) * 380 * u} y={-470 - 330 * u} z={-120} s={0.6} rz={12 * Math.sin(f * 0.06 + i)} o={0.8 * Math.sin(Math.PI * u)}><Note double={i % 2 === 1} /></Ob>; })}
          </Lieu>
          <Poussieres cam={cam} f={f} x={cam.x} o={0.5} />
        </>
      );
    }}
  </Film>
);
