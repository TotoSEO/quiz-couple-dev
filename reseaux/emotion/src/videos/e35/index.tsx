import React from 'react';
import * as q from './cues';
import { T, X } from './cues';
import { ease, Film, Lieu, mix, Ob, prog, type PropsCadre } from '../../nuit/film';
import { ciel, CIELS } from '../../nuit/tournage';
import { Etoiles, Flaque, Lueur, Neige, Poussieres } from '../../nuit/ambiance';
import { Ampoule, Chaise, Msg, Porte, Table, Tel } from '../../nuit/interieur';
import { Piece, Vapeur } from '../../nuit/pieces';
import { Banc, Foret, Relief, Voiture } from '../../nuit/exterieur';
import { Points } from '../../nuit/objets3';
import { Gamelle, Pompe, VesteTendue } from '../../nuit/objets4';
import { melangePose, Perso, POSES, souffle, type PropsPerso } from '../../nuit/perso';
import { COEUR } from '../../nuit/symboles';
import { Forme, LUM, LUMG, LUNE, rect } from '../../nuit/trait';

const PERE = { sexe: 'h', age: true, haut: '#5A6A4A' } satisfies PropsPerso;
const FILLE = { sexe: 'f', cheveux: 'carre', haut: '#B8584E' } satisfies PropsPerso;
/** Une boîte de conserve, bout d'un téléphone de ficelle. */
const Conserve: React.FC<{ s?: number }> = ({ s = 1 }) => <g transform={`scale(${s})`}><Forme d={rect(-44, -36, 88, 72, 8)} c="#9AA4C8" /><path d="M-22 -34V34M0 -34V34M22 -34V34" stroke="#3A4468" strokeWidth={5} opacity={0.5} /></g>;

export const Video: React.FC<PropsCadre> = (p) => (
  <Film {...p} q={q} ciel={(f) => ciel(f, [[0, CIELS.nuit], [T.ecoute, CIELS.crepuscule], [T.mange, CIELS.chaud], [T.ecris, CIELS.chambre], [T.essence, CIELS.nuit], [T.doux, CIELS.neige], [T.dix, CIELS.chaud], [T.attend, CIELS.crepuscule], [T.crie, CIELS.or], [T.appelle, CIELS.chaud]])} derriere={(f, cam) => <Etoiles cam={cam} f={f} o={0.9 * Math.max(1 - prog(f, T.mange - 8, 12), prog(f, T.essence - 6, 10) * (1 - prog(f, T.dix - 8, 12)))} />}>
    {(f, cam) => {
      const pousse = prog(f, T.mange - 2, 22, ease.std), met = prog(f, T.veste - 2, 26, ease.std), litres = (31.4 * prog(f, T.essence, 36)).toFixed(1), file = prog(f, T.doux, 74, ease.std), saison = prog(f, T.attend, T.crie - T.attend, (t) => t), ouvre = prog(f, T.crie + 10, 18, ease.back), decroche = prog(f, T.rien + 10, 18, ease.std);
      return (
        <>
          {/* il ne le dira jamais */}
          <Lieu cam={cam} x={X.seuil} portee={1700} sol={<Flaque x={80} r={520} o={0.4} />}>
            <Ob z={-60}><Forme d={rect(-700, -1200, 1400, 1200)} c="#2A3056" l={LUNE} />{Array.from({ length: 11 }, (_, i) => <path key={i} d={`M-700 ${-100 - i * 100}H700`} stroke="#3C4678" strokeWidth={5} opacity={0.6} />)}</Ob>
            <Ob x={180} z={-40}><Porte ouv={0.7} c="#5A3448" /></Ob><Lueur x={180} y={-420} z={-30} r={520} o={0.44} /><Ob x={-60} y={-720} z={-30}><Forme d="M-26 0L-40 -56H40L26 0Z" c="#8A6A48" /><path d="M-24 2H24L12 26H-12Z" fill="#FFE3A8" /></Ob>
            <Ob x={150}><Perso {...PERE} miroir pose={souffle({ ...POSES.debout, cou: 6, tete: 12, bd: [-10, 60], bg: [-6, 58] }, f, 1)} l={LUMG} /></Ob><Ob x={-190}><Perso {...FILLE} manteau temps={f} pose={souffle({ ...POSES.debout, tete: 0 }, f, 2)} l={LUM} /></Ob>
            {/* la bulle reste vide */}
            <Ob x={-34} y={-712 + 6 * Math.sin(f * 0.06)} z={40} s={0.7}><path d={rect(-140, -66, 280, 128, 60)} fill="#33417A" stroke="#BFD6FF" strokeOpacity={0.5} strokeWidth={4} /><path d="M70 40L112 104L30 56Z" fill="#33417A" /><Points f={f} /></Ob>
          </Lieu>
          {/* écoute quand même : deux boîtes et une ficelle */}
          <Lieu cam={cam} x={X.boites} portee={1700}>
            <Ob z={-900} y={40}><Relief w={4200} h={260} g={3} c="#2E2A54" /></Ob><Lueur y={-430} z={-300} r={700} o={0.24} />
            <Ob x={-270}><Perso {...FILLE} temps={f} pose={souffle({ ...POSES.debout, torse: 3, bd: [34, 122] }, f, 2)} l={LUM} /></Ob><Ob x={270}><Perso {...PERE} miroir pose={souffle({ ...POSES.debout, torse: 3, cou: 6, bd: [34, 116] }, f, 1)} l={LUMG} /></Ob>
            <Ob x={0} y={-592} z={20}><path d={`M-168 0Q0 ${46 + 8 * Math.sin(f * 0.4)} 168 0`} stroke="#F4EFE6" strokeWidth={5} fill="none" />{[0, 1, 2].map((i) => { const u = ((f * 1.3 + i * 26) % 78) / 78; return <circle key={i} cx={mix(150, -150, u)} cy={(46 + 8 * Math.sin(f * 0.4)) * 2 * (1 - u) * u} r={9} fill="#FFC36B" opacity={Math.sin(Math.PI * u)} />; })}</Ob>
            <Ob x={-196} y={-592} z={24} rz={0}><Conserve s={0.78} /></Ob><Ob x={196} y={-592} z={24}><Conserve s={0.78} /></Ob>
          </Lieu>
          {/* tu as mangé ? */}
          <Lieu cam={cam} x={X.assiette}>
            <Piece id="c35" papier="carrelage" c="#4E3238" ly={-560} k={0.95} motif={0.2} /><Lueur y={-420} z={-60} r={460} o={0.44} />
            <Ob y={-230} z={-40}><Forme d={rect(-700, 0, 1400, 44, 10)} c="#6A4A3A" /></Ob>
            <Ob x={mix(420, 0, pousse)} y={-236} z={10} s={1.35}><path d="M-150 -14C-104 30 104 30 150 -14Z" fill="#C9D2F2" /><path d="M-110 -16C-90 -84 90 -84 110 -16Z" fill="#C2783E" /><path d="M-70 -40q20 -26 44 -6M10 -58q26 -18 46 8" stroke="#FFE3BF" strokeWidth={9} fill="none" strokeLinecap="round" /><circle cx={-20} cy={-56} r={11} fill="#5FA36F" /><circle cx={56} cy={-36} r={11} fill="#5FA36F" /></Ob>
            <Ob x={mix(420, 0, pousse)} y={-350} z={6}><Vapeur f={f} n={4} h={190} o={0.42} /></Ob>
            <Ob x={mix(620, 200, pousse) + 460 * prog(f, T.veste - 22, 16, ease.in)} y={-262} z={20}><Forme d={rect(0, -46, 520, 80, 34)} c="#5A6A4A" /><Forme d={rect(-50, -38, 90, 60, 28)} c="#7E5A54" /></Ob>
          </Lieu>
          {/* prends ma veste */}
          <Lieu cam={cam} x={X.veste} sol={<Flaque r={520} o={0.4} />}>
            <Piece id="d35" papier="lambris" c="#4A3040" ly={-620} k={0.9} />
            <Ob x={-60}><Perso {...FILLE} temps={f} pose={souffle({ ...POSES.debout, cou: 4, tete: 8, bd: [mix(14, 30, met), mix(60, 100, met)] }, f, 2)} l={LUM} /></Ob>
            <Ob x={-240}><Perso {...PERE} pose={souffle({ ...POSES.debout, torse: 7, tete: 6, bd: [mix(60, 74, met), 24], bg: [mix(54, 66, met), 28] }, f, 1)} l={LUM} /></Ob>
            <Ob x={mix(-120, -62, met)} y={mix(-640, -556, met)} z={30} s={mix(0.86, 0.8, met)}><VesteTendue c="#5A6A4A" f={f} /></Ob>
          </Lieu>
          {/* écris-moi quand tu es rentrée */}
          <Lieu cam={cam} x={X.message}>
            <Piece id="e35" papier="uni" c="#26305A" ly={-520} k={0.7} lum="#BFD2FF" /><Lueur y={-440} z={-60} r={480} c="#9CB8FF" o={0.36} />
            <Ob y={-430} rz={-5 + 1.5 * Math.sin(f * 0.05)} s={1.06}><Tel fond="#1B2550"><text y={-236} textAnchor="middle" fontFamily="Texte" fontWeight={700} fontSize={40} fill="#EAF1FF">Dad</text><path d="M-134 -206H134" stroke="#EAF1FF" strokeWidth={2} opacity={0.3} />{[['home?', T.ecris + 10], ['ok.', T.ecris + 38]].map(([t, k], i) => { const u = prog(f, k as number, 10, ease.back); return <g key={i} transform={`translate(0 ${-110 + i * 150}) scale(${u})`}><Msg y={-40} w={i ? 150 : 210} h={92} t={t as string} taille={48} /></g>; })}</Tel></Ob>
          </Lieu>
          {/* j'ai fait le plein */}
          <Lieu cam={cam} x={X.pompe} portee={1700} sol={<Flaque x={-60} r={700} o={0.4} c="#DCE8FF" />}>
            <Ob y={-880} z={-60}><Forme d={rect(-560, -60, 1120, 90, 14)} c="#A8485E" /><rect x={-480} y={26} width={960} height={12} fill="#F4F8FF" /></Ob><Ob x={-470} z={-80}><Forme d={rect(-14, -860, 28, 860)} c="#5A6694" l={LUNE} /></Ob><Lueur y={-780} z={-40} r={620} c="#DCE8FF" o={0.4} />
            <Ob x={-330} z={-30}><Pompe litres={litres} /></Ob><Ob x={200} z={20} s={0.98}><Voiture v={0} phares={0} c="#4A6A9A" /></Ob>
            <Ob x={-110} z={40}><Perso {...PERE} pose={souffle({ ...POSES.debout, torse: 6, bd: [44, 14] }, f, 1)} l={LUM} /></Ob><Ob z={50}><path d={`M-262 -300C-230 -120 -120 -120 -90 -230C-70 -300 -40 -330 -26 -320L30 -236`} stroke="#12142A" strokeWidth={13} fill="none" strokeLinecap="round" /></Ob>
          </Lieu>
          {/* roule doucement, il y a du verglas */}
          <Lieu cam={cam} x={X.glace} portee={2000}>
            <Ob z={-900} y={30}><Relief w={4600} h={340} g={7} pic={0.7} neige c="#26346A" /></Ob><Ob z={-500} y={10}><Foret w={3600} n={24} h={460} g={3} c="#16224A" /></Ob>
            <Ob y={-6} z={-60}><Forme d="M-1800 0C-600 -26 600 -26 1800 0V420H-1800Z" c="#6A86C8" l={LUNE} /><path d="M-900 60H-500M-200 110H300M420 60H900M-700 170H-200" stroke="#EAF1FF" strokeWidth={7} opacity={0.45} strokeLinecap="round" /></Ob>
            <Ob x={-330} z={20}><Perso {...PERE} pose={souffle({ ...POSES.debout, bd: [mix(20, 118, prog(f, T.doux + 20, 20, ease.std)) + 8 * Math.sin(f * 0.3), 30] }, f, 1)} l={LUM} /></Ob>
            <Ob x={mix(-20, 330, file)} y={26} z={-10} rz={1.6 * Math.sin(f * 0.16)} s={mix(0.94, 0.72, file)}><Voiture f={f * 0.4} v={0.5} c="#4A6A9A" /></Ob><Lueur x={mix(330, 620, file)} y={-60} z={0} r={300} o={0.5} c="#FFF1CC" />
          </Lieu>
          {f > T.doux - 12 && f < T.dix + 6 && <Neige cam={cam} f={f} x={X.glace} o={0.9} />}
          {/* un dictionnaire que personne ne t'a donné */}
          <Lieu cam={cam} x={X.langue}>
            <Piece id="h35" papier="uni" c="#3E2C3A" ly={-560} k={0.9} />
            <Ob y={-190} z={-60}><Forme d={rect(-460, -640, 920, 660, 18)} c="#8A5B48" /><rect x={-430} y={-612} width={860} height={604} rx={8} fill="#22382F" /></Ob>
            {[0, 1, 2, 3, 4, 5].map((i) => { const c = i % 2, r = Math.floor(i / 2), u = prog(f, T.dix + i * 8, 12, ease.back), w = prog(f, T.langue + 4 + i * 6, 10, ease.back); return <Ob key={i} x={-216 + c * 432} y={-700 + r * 200} z={-40}><g transform={`translate(-104 0) scale(${u})`} stroke="#F4EFE6" strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round">
              {i === 0 && <path d="M-60 6Q0 50 60 6M-42 0C-34 -44 34 -44 42 0M-74 4H74" />}{i === 1 && <path d="M-16 -46L-56 -32L-70 30L-44 34L-40 4V48H40V4L44 34L70 30L56 -32L16 -46Q0 -30 -16 -46Z" />}{i === 2 && <path d="M-32 -52H32Q42 -52 42 -42V42Q42 52 32 52H-32Q-42 52 -42 42V-42Q-42 -52 -32 -52ZM-8 38H8" />}{i === 3 && <path d="M-46 50V-40Q-46 -50 -36 -50H8Q18 -50 18 -40V50M-56 50H28M-30 -30H2V-4H-30ZM18 0H34Q42 0 42 10V30Q42 40 50 40T58 30V-16L42 -34" />}{i === 4 && <path d="M0 -54V54M-46 -28L46 28M-46 28L46 -28M-14 -44L0 -30L14 -44M-14 44L0 30L14 44" />}{i === 5 && <path d="M-54 -10H54V44H-54ZM-20 -10V-28H20V-10M-54 12H54" />}
              </g><path d="M-16 -8H24M-16 12H24" stroke="#F4EFE6" strokeWidth={8} strokeLinecap="round" opacity={w} /><path d={COEUR} transform={`translate(104 ${26 * w}) scale(${w * 0.94})`} fill="#E4637C" /></Ob>; })}
            <Ob x={0} y={90} z={80}><Perso {...FILLE} vue="dos" temps={f} s={0.66} pose={souffle({ ...POSES.dosDroit, tete: 6 }, f, 2)} l={LUM} /></Ob>
          </Lieu>
          {/* elle attend trois mots depuis des années */}
          <Lieu cam={cam} x={X.gare} portee={1700} sol={<Flaque r={560} o={0.36} />}>
            <Ob z={-160}><Forme d={rect(-430, -920, 860, 320, 24)} c="#1B2040" l={LUNE} />{[0, 1, 2].map((i) => <g key={i} transform={`translate(${[-270, -10, 262][i]} -760)`}><rect x={[-90, -140, -100][i]} y={-84} width={[180, 280, 200][i]} height={168} rx={12} fill="#0B0F22" /><path d={`M${[-90, -140, -100][i]} 0H${[90, 140, 100][i]}`} stroke="#2A3364" strokeWidth={5} /><path d={`M${[-50, -100, -60][i]} 46H${[50, 100, 60][i]}`} stroke="#FFC36B" strokeWidth={9} strokeLinecap="round" opacity={0.5 + 0.5 * Math.sin(f * 0.12 + i)} /></g>)}<path d="M-300 -600V-560M300 -600V-560" stroke="#2A3364" strokeWidth={12} /></Ob>
            <Ob z={-20}><Banc w={620} /></Ob><Ob x={0}><Perso {...FILLE} temps={f} pose={souffle({ ...POSES.assis, h: 200, cou: -4, tete: -20, bd: [26, 50] }, f, 2)} l={LUM} /></Ob>
            {Array.from({ length: 12 }, (_, i) => { const u = ((saison * 2.2 + i / 12) % 1), c = saison < 0.5 ? '#C8713A' : '#EAF1FF'; return <Ob key={i} x={-480 + ((i * 211) % 960) + 40 * Math.sin(u * 8 + i)} y={-900 + 900 * u} z={40} rz={u * 300} o={Math.sin(Math.PI * u)}>{saison < 0.5 ? <path d="M0 -18C16 -8 16 10 0 20C-16 10 -16 -8 0 -18Z" fill={c} /> : <circle r={8} fill={c} />}</Ob>; })}
          </Lieu>
          {/* et quelqu'un les crie, avec un déjeuner préparé */}
          <Lieu cam={cam} x={X.gamelle}>
            <Piece id="j35" papier="pois" c="#7A4A3E" ly={-420} k={1} /><Lueur y={-300} z={-40} r={mix(300, 620, ouvre)} o={0.55} />
            <Ob y={-120} z={-20}><Forme d={rect(-700, 0, 1400, 50, 10)} c="#6A4A3A" /></Ob><Ob y={-122} z={10} s={1.4}><Gamelle ouv={Math.min(1.05, ouvre)} mot="eat, ok?" /></Ob>
            {Array.from({ length: 9 }, (_, i) => { const a = -78 + i * 19.5, u = prog(f, T.panier - 14 + (i % 3) * 3, 14, ease.back), b = 1 + 0.12 * Math.sin(f * 0.5 + i); return <Ob key={i} y={-330} z={0} rz={a}><path d={`M0 ${-250 * b}V${-250 * b - 92 * u}`} stroke="#FFD08A" strokeWidth={17} strokeLinecap="round" opacity={u > 0.05 ? 1 : 0} /></Ob>; })}
          </Lieu>
          {/* appelle : deux cuisines, une seule ficelle */}
          <Lieu cam={cam} x={X.appel} portee={1900}>
            {[-1, 1].map((s) => <Ob key={s} x={s * 300} z={-300}><Forme d={rect(-286, -1000, 572, 1000, 20)} c={s < 0 ? '#5A3448' : '#3E4A3A'} l={s < 0 ? LUM : LUMG} /><rect x={-286} y={-150} width={572} height={150} fill="#000000" opacity={0.2} /></Ob>)}
            {[-1, 1].map((s) => <React.Fragment key={s}><Ob x={s * 300} y={-800} z={-200}><Ampoule fil={200} abat /></Ob><Lueur x={s * 300} y={-740} z={-190} r={400} o={s < 0 ? 0.44 : 0.2 + 0.26 * decroche} /></React.Fragment>)}
            <Ob x={-340} z={-140}><Chaise /></Ob><Ob x={-340} z={-120}><Perso {...FILLE} temps={f} pose={souffle({ ...POSES.assis, torse: 4, tete: 4, bd: [44, 128] }, f, 2)} l={LUM} tient={<g transform="rotate(20)"><Tel s={0.14} fond="#CFE0FF" /></g>} /></Ob>
            <Ob x={350} z={-140}><Chaise dossier="d" /></Ob><Ob x={350} z={-120}><Perso {...PERE} miroir pose={souffle(melangePose({ ...POSES.assis, torse: 12, cou: 10, tete: 14, bd: [38, 54] }, { ...POSES.assis, torse: 2, tete: 0, bd: [44, 128] }, decroche), f, 1)} l={LUMG} tient={decroche > 0.3 ? <g transform="rotate(20)"><Tel s={0.14} fond="#CFE0FF" /></g> : undefined} /></Ob>
            <Ob x={-150} z={-60}><Table w={240} h={262} /></Ob><Ob x={160} z={-60}><Table w={240} h={262} /></Ob><Ob x={170} y={-276} z={-50}><path d="M-70 -8C-48 14 48 14 70 -8Z" fill="#C9D2F2" /><path d="M-50 -10C-40 -40 40 -40 50 -10Z" fill="#C2783E" /></Ob><Ob x={-140} y={-276} z={-50}><path d="M-70 -8C-48 14 48 14 70 -8Z" fill="#C9D2F2" /></Ob>
            {/* le fil entre les deux */}
            <Ob x={0} y={-520} z={10} o={decroche}><path d={`M-232 0Q0 ${-170 + 8 * Math.sin(f * 0.1)} 238 0`} stroke="#FFC36B" strokeWidth={6} fill="none" pathLength={1} strokeDasharray={`${prog(f, T.appelle, 40)} 2`} />{[0, 1].map((i) => { const u = ((f * 1.1 + i * 45) % 90) / 90; return <path key={i} d={COEUR} transform={`translate(${mix(-232, 238, u)} ${-170 * 2 * u * (1 - u) - 6}) scale(0.34)`} fill="#FF9AA8" opacity={Math.sin(Math.PI * u) * prog(f, T.demande - 6, 14)} />; })}</Ob>
          </Lieu>
          <Poussieres cam={cam} f={f} x={cam.x} o={0.45} />
        </>
      );
    }}
  </Film>
);
