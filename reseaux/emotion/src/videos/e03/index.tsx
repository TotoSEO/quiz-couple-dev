import React from 'react';
import * as q from './cues';
import { T, X } from './cues';
import { ease, Film, Lieu, mix, Ob, prog, type PropsCadre } from '../../nuit/film';
import { ciel, CIELS } from '../../nuit/tournage';
import { Etoiles, Flaque, Lueur, Poussieres } from '../../nuit/ambiance';
import { Fenetre, Lampe, Lit, LitDessus, Table, Tasse, Tel } from '../../nuit/interieur';
import { Immeubles, Lampadaire, Maison } from '../../nuit/exterieur';
import { Lanterne, Trace } from '../../nuit/symboles';
import { Foule, Piece } from '../../nuit/pieces';
import { marche, melangePose, Perso, POSES, souffle, type Pose } from '../../nuit/perso';
import { Forme, LUM, LUNE, LUNEG, poly } from '../../nuit/trait';

const VEILLE: Pose = { h: 262, torse: -14, cou: 22, tete: 20, bd: [34, 88], bg: [30, 92], jd: [88, 4], jg: [84, 6] };
const Dormeuse: React.FC<{ f: number; l: typeof LUM; tourne?: number }> = ({ f, l, tourne = 0 }) => (
  <g transform={`translate(196 ${-262 + 2 * Math.sin(f * 0.05)}) rotate(-88)`}><Perso sansJambes sexe="f" cheveux="chignon" haut="#8A3A54" peau="#6E4A50" l={l} pose={{ ...POSES.debout, cou: 6, tete: 6 + 6 * tourne, bd: [-4, 0], bg: [-6, 0], jd: [6, 10] }} /></g>
);
/** La chambre : l'un ne dort pas. */
const Chambre: React.FC<{ f: number; ecran: number; couche?: number; mini?: boolean }> = ({ f, ecran, couche = 0, mini }) => (
  <Lit w={1120} f={f} couette="#2D3A6C" l={LUNE}>
    <Perso x={-372} sexe="h" haut="#33446E" pose={souffle(melangePose(VEILLE, { ...VEILLE, torse: 34, cou: 26, tete: 30, bd: [56, 34], bg: [40, 60] }, couche), f, 1)} l={ecran > 0.3 ? { c: '#CFE0FF', f: '#33406B' } : LUNE} tient={ecran > 0.02 ? <g transform="rotate(-30)"><Tel s={0.16} k={ecran} fond="#DCE8FF" /></g> : undefined} />
    <Dormeuse f={f} l={LUNEG} tourne={mini ? 0 : couche} />
  </Lit>
);

export const Video: React.FC<PropsCadre> = (p) => (
  <Film {...p} q={q} ciel={(f) => ciel(f, [[0, CIELS.chambre], [T.dort, CIELS.profond], [T.rue, CIELS.nuit], [T.video, CIELS.chambre]])} derriere={(f, cam) => <Etoiles cam={cam} f={f} o={0.7 * prog(f, T.rue - 10, 12) * (1 - prog(f, T.video - 6, 8))} />}>
    {(f, cam) => {
      const retour = f > T.video - 8, bas = prog(f, T.bas, 16, ease.in), ecran = retour ? 1 - prog(f, T.bas + 2, 8) : 1, cote = prog(f, T.face - 4, 24, ease.std);
      const lui = prog(f, T.elle - 6, 60, ease.std);
      return (
        <>
          <Lieu cam={cam} x={X.lit} sol={<Flaque x={-200} r={620} o={0.2} c="#8FA9E6" />}>
            <Piece id="c3" papier="panneaux" c="#1E2344" lum="#7F9BE0" lx={330} ly={-760} k={0.5} r={760} motif={0.1} />
            <Ob x={330} y={-560} z={-440}><Fenetre id="f3" w={360} h={500} ciel={['#141F4C', '#4A64B0']} rideau={0.7} cr="#2C3566"><circle cx={40} cy={-380} r={44} fill="#F3EBD8" /></Fenetre></Ob>
            <Lueur x={-250} y={-420} z={40} r={420} c="#BFD6FF" o={0.5 * ecran} />
            <Ob><Chambre f={f} ecran={ecran} couche={prog(f, T.bas + 4, 30, ease.std)} /></Ob>
            <Ob x={-690} z={40}><Table w={170} h={230} l={LUNE} /></Ob><Ob x={-690} y={-240} z={50} s={0.42}><Lampe pied={false} k={0} l={LUNE} /></Ob>
            {/* la vidéo elle-même, dans la main de celui qui la regarde */}
            {retour && <Ob x={mix(-60, 190, cote) - 40 * bas} y={mix(-330, -230, cote) + 900 * bas} z={430} rz={mix(-3, 16, cote) + 14 * bas} s={mix(0.98, 0.62, cote)}>
              <Tel k={ecran} fond="#111831"><g transform="translate(0 120) scale(0.27)"><Chambre f={f} ecran={1} mini /></g><rect x={-104} y={-190} width={208} height={18} rx={9} fill="#F5F2FA" /><rect x={-70} y={-160} width={140} height={18} rx={9} fill="#FFB067" /><rect x={-120} y={262} width={240} height={7} rx={3} fill="#FFFFFF" opacity={0.25} /><rect x={-120} y={262} width={240 * prog(f, 0, q.IMAGES, (t) => t)} height={7} rx={3} fill="#FFFFFF" /></Tel>
            </Ob>}
          </Lieu>
          {/* ce qu'elle sait de vous */}
          <Lieu cam={cam} x={X.dort}>
            <Lueur y={-420} z={-160} r={820} c="#5D78B8" o={0.3} />
            <Ob y={-400} s={0.74} rz={4}><LitDessus f={f} ecart={0.5 + 0.25 * Math.sin(f * 0.05)} vide="g" couette="#4A2F58" /></Ob>
          </Lieu>
          <Lieu cam={cam} x={X.peur} sol={<Flaque r={420} o={0.42} />}>
            <Ob x={60} z={-260} s={2.5} o={0.5}><Forme d={'M-150 0C-150 -160 -120 -300 -40 -330L-70 -400L-10 -346C20 -352 50 -348 70 -338L120 -396L100 -318C160 -280 170 -140 160 0Z'} c="#141A3A" l={{ c: '#3A4A86', f: '#3A4A86' }} /><circle cx={-10} cy={-250} r={9} fill="#6E86D0" /><circle cx={64} cy={-250} r={9} fill="#6E86D0" /></Ob>
            <Ob><Perso sexe="h" enfant cheveux="court" s={1.15} haut="#4A5A9A" pose={souffle({ ...POSES.assisSol, torse: 24 }, f, 2)} l={LUM} /></Ob>
            <Ob x={130} s={0.42} y={-58}><Lanterne f={f} s={0.9} /></Ob><Lueur x={130} y={-90} z={20} r={260} o={0.55} />
          </Lieu>
          <Lieu cam={cam} x={X.livre}>
            <Lueur y={-420} z={-120} r={760} o={0.4} />
            <Ob y={-190} s={1.5} rz={-3}>
              <Forme d={poly([[-250, -300], [-4, -270], [-4, 40], [-250, 10]])} c="#B9AE9E" l={LUM} /><Forme d={poly([[250, -300], [4, -270], [4, 40], [250, 10]])} c="#CDBFAA" l={LUM} />
              {[0, 1, 2, 3, 4, 5, 6].map((i) => <Trace key={i} d={`M-222 ${-262 + i * 36}L-34 ${-240 + i * 36}`} p={prog(f, T.livre - 4 + i * 4, 9)} c="#4A3448" e={4} />)}
              {[0, 1, 2].map((i) => <Trace key={`d${i}`} d={`M34 ${-240 + i * 36}L${i === 2 ? 110 : 222} ${i === 2 ? -249 + i * 36 : -262 + i * 36}`} p={prog(f, T.stop - 14 + i * 7, 9)} c="#4A3448" e={4} />)}
            </Ob>
            <Ob x={330} y={-150} z={60}><Tasse f={f} s={0.9} /></Ob>
          </Lieu>
          {/* des milliers de gens, et un qui rentre */}
          <Lieu cam={cam} x={X.rue} sol={<><Flaque x={430} z={80} r={520} o={0.4} /><Flaque x={-420} z={80} r={460} o={0.28} /></>}>
            <Ob z={-900}><Immeubles w={3600} haut={1050} g={3} allumees={0.24} f={f} /></Ob>
            <Ob x={-420} z={-60}><Lampadaire h={820} /></Ob><Lueur x={-360} y={-800} z={-50} r={420} o={0.4} />
            <Ob x={640} z={-120} s={1.05}><Maison k={0.5 + 0.5 * lui} /></Ob>
            <Ob z={-90}><Foule f={f} n={9} w={2600} v={3} marche={marche} graine={1} ombre={0.62} /></Ob>
            <Ob x={mix(-300, 420, lui)} z={90} o={prog(f, T.elle - 16, 12)}><Perso sexe="f" cheveux="long" manteau haut="#9A3A4E" temps={f} vent={10} pose={marche(f, 1)} l={LUM} /></Ob>
            <Lueur x={mix(-300, 420, lui)} y={-380} z={100} r={330} o={0.32 * prog(f, T.elle - 16, 12)} />
            <Ob z={180}><Foule f={f} n={4} w={3000} v={4.4} marche={marche} graine={7} ombre={0.8} s={1.05} /></Ob>
          </Lieu>
          <Poussieres cam={cam} f={f} x={cam.x} o={0.5} />
        </>
      );
    }}
  </Film>
);
