import React from 'react';
import * as q from './cues';
import { T, X } from './cues';
import { bosse, ease, Film, hasard, Lieu, mix, Ob, prog, type PropsCadre } from '../../nuit/film';
import { ciel, CIELS } from '../../nuit/tournage';
import { Etoiles, Flaque, Lueur, Pluie, Poussieres } from '../../nuit/ambiance';
import { Ampoule, Canape, Fenetre, Horloge, Porte, Table, Tasse, Valise } from '../../nuit/interieur';
import { Foule, Piece } from '../../nuit/pieces';
import { Immeubles, Lampadaire } from '../../nuit/exterieur';
import { Evier } from '../../nuit/objets';
import { Verre } from '../../nuit/objets2';
import { Falot, Parole, Plateau } from '../../nuit/objets3';
import { marche, melangePose, Perso, POSES, souffle, squelette, type Pose, type PropsPerso } from '../../nuit/perso';
import { Forme, LUM, LUMG, LUNE, LUNEG, rect } from '../../nuit/trait';

const ELLE = { sexe: 'f', cheveux: 'carre', haut: '#C2606E' } satisfies PropsPerso;
const LUI = { sexe: 'h', haut: '#3A5C8A' } satisfies PropsPerso;
/** Une flamme qui passe de sa lanterne à quelqu'un. */
const Donne: React.FC<{ f: number; t: number; a: [number, number]; b: [number, number] }> = ({ f, t, a, b }) => { const u = prog(f, t, 20, ease.std); return u <= 0 || u >= 1 ? null : <Ob x={mix(a[0], b[0], u)} y={mix(a[1], b[1], u) - 130 * Math.sin(Math.PI * u)} z={60}><circle r={46} fill="#FFB860" opacity={0.25} /><path d="M0 26C-24 14 -22 -14 0 -40C22 -14 24 14 0 26Z" fill="#FFC36B" /><path d="M0 22C-10 12 -10 -4 0 -18C10 -4 10 12 0 22Z" fill="#FFF6DC" /></Ob>; };
/** Elle, sa lanterne à la main gauche. */
const Elle: React.FC<{ f: number; k: number; pose: Pose; miroir?: boolean; l?: typeof LUM }> = ({ f, k, pose, miroir, l = LUM }) => { const m = squelette(pose, 'profil', ELLE).bg.main; return <g><g transform={`translate(${(miroir ? -1 : 1) * m[0]} ${m[1]})`}><Falot f={f} k={k} s={0.82} /></g><Perso {...ELLE} miroir={miroir} temps={f} pose={pose} l={l} /></g>; };

export const Video: React.FC<PropsCadre> = (p) => (
  <Film {...p} q={q} ciel={(f) => ciel(f, [[0, CIELS.or], [T.rue, CIELS.crepuscule], [T.rire, CIELS.chambre], [T.rentre, CIELS.nuit], [T.soupir, CIELS.profond], [T.fatigue, CIELS.chambre], [T.demain, CIELS.nuit], [T.aussi, CIELS.profond], [T.soir, CIELS.nuit], [T.voix, CIELS.or]], 22)} derriere={(f, cam) => <Etoiles cam={cam} f={f} o={0.8 * prog(f, T.rentre - 8, 12) * (1 - prog(f, T.soupir - 8, 12))} />}>
    {(f, cam) => {
      const heurt = bosse(f, T.choc + 6, 12), rire = prog(f, T.rire + 6, 10) * (1 - prog(f, T.drole + 26, 12)), entre = prog(f, T.rentre - 6, 34, ease.std), verse = prog(f, T.reste + 26, 26, ease.std), effondre = prog(f, T.fatigue + 2, 28, ease.std);
      const jours = prog(f, T.demain - 10, T.aussi - T.demain, (t) => t) * 3, las = prog(f, T.aussi + 8, 50, ease.std), rentre = prog(f, T.soir - 6, 40, ease.std), rend = prog(f, T.voix + 10, 34, ease.std), chaud = prog(f, T.douce - 10, 24);
      return (
        <>
          {/* « please » au serveur */}
          <Lieu cam={cam} x={X.cafe} sol={<Flaque r={680} o={0.46} />}>
            <Piece id="a28" papier="losanges" c="#4E2E36" ly={-700} k={0.95} />
            <Ob x={-10} y={-720} z={-30}><Ampoule abat fil={600} /></Ob><Lueur y={-660} z={-20} r={560} o={0.4} />
            {[-330, 330].map((x) => <Ob key={x} x={x} y={-640} z={-450} s={0.8}><Forme d={rect(-90, -120, 180, 230, 10)} c="#6A4038" /><path d="M-50 60L0 -70L50 60Z" fill="#FFC58A" opacity={0.5} /></Ob>)}
            <Ob x={-230} z={0}><Perso {...ELLE} temps={f} pose={souffle({ ...POSES.assis, tete: -12, torse: 2, bd: [58, 40] }, f, 1)} l={LUM} /></Ob>
            <Ob x={-60} z={40}><Table w={330} h={276} ronde /></Ob><Ob x={-130} y={-290} z={50} s={0.62}><g transform="translate(0 -230)"><Falot f={f} k={mix(1, 0.72, prog(f, 30, 20))} /></g></Ob><Ob x={20} y={-292} z={50}><Verre s={0.8} c="#A83A4E" /></Ob>
            <Ob x={220} z={10}><Perso sexe="h" cheveux="court" haut="#E9E2F2" bas="#12142A" miroir pose={souffle({ ...POSES.debout, torse: 7, tete: 8, bd: [30, 96], bg: [-8, 20] }, f, 3)} l={LUMG} tient={<g transform="scale(-1 1)"><Plateau s={0.8}><g transform="translate(-40 0)"><Verre s={0.7} c="#E8B45E" /></g><g transform="translate(44 0)"><Verre s={0.7} c="#E8B45E" /></g></Plateau></g>} /></Ob>
            <Ob x={-110} y={-690} z={70} s={prog(f, 2, 12, ease.back)}><Parole t="please" s={0.94} /></Ob>
            <Donne f={f} t={26} a={[-130, -380]} b={[200, -430]} />
          </Lieu>
          {/* « sorry » à un inconnu */}
          <Lieu cam={cam} x={X.rue} portee={1800} sol={<Flaque x={-330} r={420} o={0.4} />}>
            <Ob z={-900} y={20}><Immeubles w={3000} g={4} haut={1100} allumees={0.4} f={f} /></Ob><Ob x={-430} z={-160}><Lampadaire /></Ob>
            <Ob z={-420} o={0.75}><Foule f={f} n={7} w={2000} v={2} graine={5} marche={marche} /></Ob>
            <Ob x={-120 - 50 * heurt - 30 * prog(f, T.choc + 8, 20)} rz={-5 * heurt}><Elle f={f} k={mix(0.72, 0.42, prog(f, T.choc + 22, 18))} pose={{ ...souffle({ ...POSES.debout, bd: [mix(20, 60, prog(f, T.choc + 6, 12)), 40], bg: [14, 40], jd: [10, 6], jg: [-10, 8] }, f, 1), torse: 4 - 12 * heurt, tete: 4 }} /></Ob>
            <Ob x={mix(560, 150, prog(f, T.rue - 10, 44, ease.std)) + 60 * heurt} rz={6 * heurt}><Perso sexe="h" manteau haut="#4A4470" miroir pose={f < T.choc + 4 ? marche(f, 1.1) : souffle({ ...POSES.debout, torse: 2 - 12 * heurt, bd: [40, 60] }, f, 2)} l={LUMG} /></Ob>
            {[0, 1, 2, 3, 4].map((i) => { const u = prog(f, T.choc + 6, 46, ease.out); return u <= 0 ? null : <Ob key={i} x={40 + (hasard(i) - 0.5) * 620 * u} y={mix(-430, -20, ease.in(u)) - 460 * u * (1 - u) * (0.6 + hasard(i + 2))} z={30 + i * 6} rz={260 * u * (hasard(i + 4) - 0.5)}><Forme d={rect(-44, -58, 88, 116, 4)} c="#DCD0BC" /><path d="M-28 -34H28M-28 -14H28M-28 6H10" stroke="#8E8296" strokeWidth={6} /></Ob>; })}
            <Ob x={30} y={-690} z={70} s={prog(f, T.choc + 6, 12, ease.back)}><Parole t="sorry!" s={0.78} /></Ob>
            <Donne f={f} t={T.choc + 20} a={[-130, -330]} b={[180, -430]} />
          </Lieu>
          {/* rire à la blague du chef, dans l'ascenseur */}
          <Lieu cam={cam} x={X.ascenseur} sol={<Flaque r={500} o={0.32} c="#C9D8FF" />}>
            <Ob z={-300}><Forme d={rect(-430, -1080, 860, 1080, 10)} c="#3A4468" l={LUNE} />{[-290, 0, 290].map((x) => <path key={x} d={rect(x - 130, -1020, 260, 700, 8)} fill="#4E5A86" stroke="#A9BEEC" strokeOpacity={0.3} strokeWidth={4} />)}<Forme d={rect(-430, -330, 860, 20, 8)} c="#8E97B8" l={LUNE} /><rect x={-90} y={-1064} width={180} height={62} rx={8} fill="#0B0D17" /><text y={-1018} textAnchor="middle" fontFamily="Texte" fontWeight={700} fontSize={46} fill="#FF9A6A">{`▼ ${Math.max(1, 14 - Math.floor((f - T.rire + 10) / 9))}`}</text></Ob>
            <Lueur y={-900} z={-200} r={560} c="#DCE8FF" o={0.34} />
            <Ob x={-160}><Elle f={f} k={mix(0.42, 0.14, prog(f, T.drole + 10, 20))} pose={{ ...souffle({ ...POSES.debout, bd: [30, 80], bg: [6, 20] }, f, 1), torse: mix(2, -8, rire) + 1.6 * rire * Math.sin(f * 0.8), cou: -8 * rire, tete: -18 * rire }} l={{ c: '#DCE8FF', f: '#5D78B8' }} /></Ob>
            <Ob x={170}><Perso sexe="h" age haut="#5A6284" bas="#2A2F50" miroir pose={souffle({ ...POSES.debout, torse: -3, bd: [36, 104] }, f, 3)} l={{ c: '#DCE8FF', f: '#5D78B8', dx: -4 }} tient={<g transform="scale(-1 1) translate(0 20)"><Tasse f={f} s={0.62} c="#C9D2F2" /></g>} /></Ob>
            {['ha', 'ha', 'ha'].map((t, i) => { const u = prog(f, T.rire + 8 + i * 9, 10, ease.back), d = prog(f, T.drole + 12 + i * 5, 16, ease.in); return <Ob key={i} x={-90 + i * 90} y={-690 + [0, -40, 6][i] + 420 * d} z={60} rz={[-10, 4, 12][i] + 50 * d} s={u} o={1 - d}><text textAnchor="middle" fontFamily="Fraunces" fontWeight={700} fontSize={78} fill="#FFE3BF">{t}</text></Ob>; })}
            <Donne f={f} t={T.drole + 8} a={[-150, -330]} b={[160, -430]} />
          </Lieu>
          {/* et elle rentre avec ce qu'il reste */}
          <Lieu cam={cam} x={X.porte} portee={1600} sol={<Flaque x={150} r={460} o={0.3} />}>
            <Piece id="d28" papier="lambris" c="#2A2C50" lx={170} ly={-560} k={0.75} lum="#FFC98A" />
            <Ob x={-280} z={-430}><Porte ouv={mix(0.7, 0.1, prog(f, T.rentre + 26, 20, ease.std))} c="#4A3448" lum="#4A62A8" l={LUNE} /></Ob>
            <Ob x={mix(-330, -150, entre)} z={mix(-300, 0, entre)}><Elle f={f} k={mix(0.14, 0.05, verse)} pose={souffle(melangePose({ ...POSES.baisseTete, bg: [10, 30] }, { ...POSES.debout, torse: 10, cou: 12, tete: 18, bd: [44, 34], bg: [52, 24] }, verse), f, 1)} l={LUNEG} /></Ob>
            <Ob x={200}><Perso {...LUI} miroir pose={souffle({ ...POSES.debout, tete: -2, bd: [48, 48], bg: [44, 52] }, f, 2)} l={LUMG} /></Ob>
            {/* il tend ses deux mains, et ce qui tombe est minuscule */}
            <Ob x={18} y={mix(-330, -300, verse)} z={50} o={verse}><circle r={14} fill="#FF9A4A" opacity={0.35} /><circle r={6 - 2 * verse} fill="#FFD08A" /></Ob>
            <Ob x={360} z={-60} s={0.9}><Table w={260} h={300} /></Ob><Ob x={360} y={-278} z={-50}><path d="M-70 0H70" stroke="#C9D2F2" strokeWidth={12} strokeLinecap="round" /><path d="M-50 -6C-50 -60 50 -60 50 -6Z" fill="#8E97B8" opacity={0.7} /></Ob>
          </Lieu>
          {/* le soupir, la réponse courte, le « quoi encore » */}
          <Lieu cam={cam} x={X.soupir} sol={<Flaque r={560} o={0.26} c="#A9BEEC" />}>
            <Piece id="e28" papier="uni" c="#1C2342" ly={-520} k={0.55} lum="#A9BEEC" />
            <Ob x={-270}><Perso {...ELLE} miroir temps={f} pose={souffle({ ...POSES.debout, torse: 8, cou: 14, tete: 20, bd: [4, 10] }, f, 1)} l={LUNEG} /></Ob>
            <Ob x={250}><Perso {...LUI} miroir pose={souffle({ ...POSES.debout, cou: 4 + 4 * prog(f, T.soupir, 60), tete: 6 + 16 * prog(f, T.soupir, 60), bd: [10, 20] }, f, 2)} l={LUNEG} /></Ob>
            {([['…', T.soupir], ['fine.', T.court], ['what now?', T.quoi]] as const).map(([t, k], i) => { const u = prog(f, k - 2, 8, ease.back), c = prog(f, k + 4, 12, ease.in), y = -48 - i * 116, w = [190, 260, 420][i]; return <Ob key={i} x={mix(-20, 20 + [0, 12, -14][i], c)} y={mix(-600, y, c)} z={40} rz={[-3, 4, -2][i] * c} s={u * 0.92}><Forme d={rect(-w / 2, -58, w, 116, 26)} c="#5A6284" l={LUNE} /><text y={24} textAnchor="middle" fontFamily="Fraunces" fontWeight={600} fontSize={70} fill="#EAF1FF">{t}</text></Ob>; })}
          </Lieu>
          {/* la version fatiguée : elle pose tout, parce qu'ici elle est à l'abri */}
          <Lieu cam={cam} x={X.canape} sol={<Flaque r={680} o={0.36} />}>
            <Piece id="f28" papier="feuilles" c="#33294C" ly={-560} k={0.75} />
            <Ob x={-60} y={-600} z={-440}><Fenetre id="w28" w={380} h={420} rideau={0.4} cr="#4A3A62" /></Ob>
            <Ob y={-10} z={-60}><Canape w={820} /></Ob>
            <Ob x={mix(-190, -110, effondre)} y={-14} z={0}><Perso {...ELLE} temps={f} pose={souffle(melangePose({ ...POSES.assis, torse: 4 }, { ...POSES.assis, torse: 30, cou: 10, tete: 18, bd: [6, 14], bg: [4, 18] }, effondre), f, 1)} l={LUM} /></Ob>
            <Ob x={150} y={-14} z={10}><Perso {...LUI} miroir pose={souffle({ ...POSES.assis, torse: 6 - 4 * effondre, tete: 10, bd: [44, 30] }, f, 2)} l={LUMG} /></Ob>
            {/* le masque de la journée, par terre */}
            <Ob x={-330} y={mix(-420, -30, prog(f, T.fatigue + 6, 20, ease.in))} z={90} rz={mix(0, -78, prog(f, T.fatigue + 6, 22, ease.in))} s={0.9}><Forme d="M-70 -90C-40 -110 40 -110 70 -90C84 -10 50 70 0 92C-50 70 -84 -10 -70 -90Z" c="#EADFCB" /><path d="M-40 -30q14 -18 28 0M12 -30q14 -18 28 0M-38 14Q0 62 38 14" stroke="#3A2226" strokeWidth={10} fill="none" strokeLinecap="round" /></Ob>
            <Ob x={360} y={0} z={90} s={0.8}><Valise c="#6A4038" /></Ob><Ob x={-60} y={-6} z={120}><Forme d="M-60 0C-64 -20 -40 -34 -24 -30L40 -12Q60 -8 58 0ZM-58 0L-54 -26" c="#8A2F44" /></Ob>
          </Lieu>
          {/* demain, il sera encore là : les jours passent, pas lui */}
          <Lieu cam={cam} x={X.demain} sol={<Flaque r={460} o={0.3} />}>
            <Piece id="g28" papier="uni" c="#28305A" ly={-600} k={0.7} lum="#C9D8FF" />
            {(() => { const j = jours - Math.floor(jours), nuit = 0.5 + 0.5 * Math.cos(j * 6.283); return <><Ob y={-430} z={-440}><Fenetre id="j28" w={640} h={560} ciel={nuit > 0.5 ? ['#0C1230', '#2A3A72'] : ['#5A86C8', '#FFC890']}><circle cx={mix(-360, 360, (j + 0.5) % 1)} cy={-300 - 170 * Math.sin(Math.PI * ((j + 0.5) % 1))} r={50} fill="#FFE3A8" /><circle cx={mix(-360, 360, j)} cy={-300 - 170 * Math.sin(Math.PI * j) + 400 * (1 - nuit)} r={40} fill="#EAF1FF" /></Fenetre></Ob><Lueur y={-640} z={-300} r={560} c="#FFC890" o={0.44 * (1 - nuit)} /></>; })()}
            <Ob><Perso {...LUI} vue="dos" pose={souffle({ ...POSES.dosDroit }, f, 2)} l={LUM} /></Ob>
          </Lieu>
          {/* lui aussi, il est fatigué */}
          <Lieu cam={cam} x={X.fatigue} sol={<Flaque x={60} r={420} o={0.26} />}>
            <Piece id="h28" papier="carrelage" c="#22284A" lx={60} ly={-660} k={mix(0.75, 0.42, las)} lum="#FFD9A0" motif={0.16} />
            <Ob x={60} y={-720} z={-20}><Ampoule abat fil={600} k={mix(1, 0.4, las)} /></Ob><Lueur x={60} y={-660} z={-10} r={480} o={mix(0.44, 0.16, las)} />
            <Ob x={210} z={-60}><Evier w={560} f={f} /></Ob><Ob x={-330} y={-640} z={-420} s={0.9}><Horloge heure={11.7} /></Ob>
            <Ob x={-60}><Perso {...LUI} pose={souffle(melangePose({ ...POSES.debout, torse: 6, bd: [42, 40], bg: [38, 44] }, { ...POSES.debout, torse: 24, cou: 20, tete: 26, bd: [34, 22], bg: [30, 28], jd: [6, 14], jg: [-6, 16] }, las), f, 2)} l={LUM} /></Ob>
          </Lieu>
          {/* ce soir : garder la flamme pour la maison */}
          <Lieu cam={cam} x={X.retour} portee={1600} sol={<Flaque x={20} r={mix(420, 760, rend)} o={mix(0.3, 0.56, rend)} />}>
            <Piece id="i28" papier="lambris" c={'#4A2E3A'} lx={0} ly={-520} k={mix(0.5, 1.05, rend)} lum="#FFC070" />
            <Ob x={-300} z={-430}><Porte ouv={0.72} c="#5A3448" lum="#4A62A8" l={LUNE} /></Ob>
            <Ob x={mix(-350, -150, rentre)} z={mix(-300, 0, rentre)}><Elle f={f} k={mix(0.8, 0.5, rend)} pose={souffle(melangePose({ ...POSES.debout, bg: [14, 40] }, { ...POSES.debout, torse: 4, tete: -6, bd: [66, 14], bg: [30, 50] }, prog(f, T.voix, 24, ease.std)), f, 1)} /></Ob>
            <Ob x={190}><Perso {...LUI} miroir={f < T.soir + 34 ? false : true} pose={souffle({ ...POSES.debout, cou: mix(12, 0, rend), tete: mix(20, -8, rend), torse: mix(8, 0, rend), bd: [mix(8, 46, rend), mix(12, 44, rend)] }, f, 2)} l={LUMG} /></Ob>
            <Donne f={f} t={T.voix + 12} a={[-40, -400]} b={[170, -430]} /><Lueur x={180} y={-420} z={-30} r={mix(1, 520, rend)} o={0.6 * rend} />
            <Ob x={26} y={-690} z={70} s={prog(f, T.voix + 2, 12, ease.back)}><Parole t="hi, you." s={0.74} /></Ob>
            <Lueur y={-430} z={-40} r={760} o={0.3 * chaud} />
          </Lieu>
          <Poussieres cam={cam} f={f} x={cam.x} o={0.5} />
          {f > T.rentre - 16 && f < T.soupir - 4 && <Pluie cam={cam} f={f} x={X.porte - 900} o={0.2} l={900} />}
        </>
      );
    }}
  </Film>
);
