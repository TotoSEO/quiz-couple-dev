import React from 'react';
import * as q from './cues';
import { T, X } from './cues';
import { bosse, ease, Film, hasard, Lieu, mix, Ob, prog, type PropsCadre } from '../../nuit/film';
import { ciel, CIELS } from '../../nuit/tournage';
import { Flaque, Lueur, Poussieres, vacille } from '../../nuit/ambiance';
import { Assiette, Bougie, Canape, Fenetre, Gouttes, Miroir, Table, Tasse } from '../../nuit/interieur';
import { Piece, Projecteur } from '../../nuit/pieces';
import { Frigo } from '../../nuit/objets';
import { GrillePain, Mouchoirs, Tas, TeeShirt, Toast } from '../../nuit/objets2';
import { melangePose, Perso, POSES, souffle } from '../../nuit/perso';
import { Forme, LUM, LUMG, LUNE, poly, rect } from '../../nuit/trait';

/** Couverture sur les épaules de quelqu'un d'assis. */
const Plaid: React.FC<{ c?: string }> = ({ c = '#6A4A7E' }) => <g><Forme d="M-70 -430C-20 -470 60 -440 70 -390C96 -300 190 -240 260 -200C280 -120 270 -60 250 -20H-90C-120 -140 -120 -330 -70 -430Z" c={c} l={LUM} />{[0, 1, 2, 3].map((i) => <path key={i} d={`M${-84 + i * 14} ${-90 - i * 90}H${240 - i * 60}`} stroke="#FFFFFF" strokeWidth={5} opacity={0.12} />)}</g>;
/** Porte de placard à deux battants ; ouv 0 → 1. */
const Placard: React.FC<{ ouv: number; pousse: number }> = ({ ouv, pousse }) => <g><Forme d={rect(-300, -900, 600, 900, 12)} c="#4A3346" l={LUM} /><rect x={-270} y={-870} width={540} height={850} fill="#140F1E" />{ouv < 0.98 && [-1, 1].map((s) => <g key={s} transform={`translate(${s * 270} 0) scale(${1 - 0.86 * ouv} 1) skewY(${-s * 9 * ouv + s * 0.6 * pousse})`}><Forme d={rect(s < 0 ? 0 : -268, -868, 268, 846, 6)} c="#6A4A5E" l={LUM} /><path d={`M${s < 0 ? 34 : -234} -826h200v340h-200ZM${s < 0 ? 34 : -234} -440h200v370h-200Z`} fill="none" stroke="#8A6A7E" strokeWidth={5} /><circle cx={s < 0 ? 240 : -240} cy={-440} r={13} fill="#FFD9A0" /></g>)}</g>;

export const Video: React.FC<PropsCadre> = (p) => (
  <Film {...p} q={q} ciel={(f) => ciel(f, [[0, CIELS.chaud], [T.pleure, CIELS.chambre], [T.tee, CIELS.braise], [T.toast, CIELS.or], [T.scene, CIELS.profond], [T.ventre, CIELS.chambre], [T.rire, CIELS.braise], [T.cache, CIELS.chaud]])}>
    {(f, cam) => {
      const v = vacille(f), saut = prog(f, T.saute - 2, 9, ease.out) * (1 - 0.16 * prog(f, T.saute + 7, 12, ease.std)), ventre = prog(f, T.ventre + 8, 12, ease.back) * (1 - prog(f, T.ventre + 34, 10)), faux = Math.max(0, Math.sin(f * 0.75)) * prog(f, T.rire + 14, 6);
      const ouv = prog(f, T.tout - 6, 12, ease.out), tombe = prog(f, T.tout - 2, 26, ease.in), assis = prog(f, T.reste - 6, 34, ease.std), pousse = Math.sin(f * 0.9) * (f > T.cache + 10 && f < T.tout ? 1 : 0), chaud = prog(f, T.bon - 10, 60, ease.std);
      return (
        <>
          {/* la grippe */}
          <Lieu cam={cam} x={X.grippe} sol={<Flaque x={-40} r={700} o={0.34} />}>
            <Piece id="g20" papier="feuilles" c="#33263E" lx={-330} ly={-640} k={0.7} />
            <Ob x={300} y={-590} z={-440}><Fenetre id="f20" w={300} h={380} rideau={0.5} cr="#4A3A5E"><Gouttes f={f} w={300} h={380} /></Fenetre></Ob>
            <Ob x={-30} z={-30}><Canape w={820} c="#3A3F70" /></Ob>
            <Ob x={-150} y={-10} z={10}><Perso sexe="f" cheveux="chignon" haut="#5E7A6A" peau="#8A4A48" temps={f} pose={souffle({ ...POSES.assis, torse: 6 + 10 * bosse(f, 26, 14), cou: 12, tete: 12 + 18 * bosse(f, 26, 14), bd: [44, 104], jd: [86, 86] }, f, 1)} l={LUM} tient={<g><Forme d="M-18 6L-22 -20L0 -30L22 -16L18 8Z" c="#DDE4F6" l={LUM} /></g>} /><g transform="translate(-24 20)"><Plaid /></g></Ob>
            {/* le thermomètre */}
            <Ob x={-54} y={-486} z={30} rz={-14}><rect x={0} y={-5} width={66} height={11} rx={5} fill="#E9F0FF" /><rect x={8} y={-2} width={40} height={5} rx={2} fill="#E4637C" /></Ob>
            <Ob x={90} z={120}><Mouchoirs n={13} w={760} g={3} /></Ob>
            <Ob x={330} z={70}><Perso sexe="h" miroir haut="#34588E" pose={souffle({ ...POSES.debout, torse: 7, tete: 12, bd: [34, 58], bg: [30, 56] }, f, 2)} l={LUMG} tient={<g transform="translate(-6 -14)"><Tasse f={f} s={0.66} c="#C08A4A" /></g>} /></Ob>
          </Lieu>
          {/* pleurer pour rien, devant le frigo */}
          <Lieu cam={cam} x={X.larmes} sol={<Flaque x={-40} r={520} o={0.5} c="#FFF1CC" />}>
            <Piece id="l20" papier="carrelage" c="#20264A" lx={260} ly={-460} k={0.8} lum="#FFF1CC" r={760} />
            <Ob x={250} z={-160}><Frigo ouv={1} /></Ob><Lueur x={200} y={-300} z={-100} r={520} o={0.44} c="#FFF1CC" />
            <Ob x={-180} s={1.06}><Perso sexe="f" cheveux="chignon" haut="#5E7A6A" temps={f} pose={souffle({ ...POSES.assisSol, torse: 12, cou: 6, tete: 8 + 5 * Math.sin(f * 0.5), bd: [34, 86] }, f, 1)} l={LUM} tient={<g><path d="M0 4L44 -34" stroke="#C9D2F2" strokeWidth={8} strokeLinecap="round" /></g>} /></Ob>
            <Ob x={-28} z={20}><Forme d="M-50 -92H50L42 0H-42Z" c="#C2506C" l={LUM} /><path d="M-56 -92C-40 -132 40 -132 56 -92Z" fill="#F4E6D8" /></Ob>
            {[0, 1, 2].map((i) => { const u = (f * 0.035 + i * 0.34) % 1; return <Ob key={i} x={-62 + 10 * i + 30 * u} y={-262 + 190 * u * u} z={30} o={1 - u}><path d="M0 -14C9 0 10 10 0 12C-10 10 -9 0 0 -14Z" fill="#BFE0FF" /></Ob>; })}
          </Lieu>
          {/* ce tee-shirt */}
          <Lieu cam={cam} x={X.tee}>
            <Lueur y={-430} z={-160} r={760} o={0.42} /><Ob y={-740} z={-10}><path d="M-420 0Q0 34 420 0" stroke="#8E97B8" strokeWidth={6} fill="none" />{[-66, 66].map((x) => <rect key={x} x={x - 9} y={4} width={18} height={56} rx={5} fill="#C08A4A" />)}</Ob>
            <Ob y={-470 + 6 * Math.sin(f * 0.07)} s={1.5}><TeeShirt f={f} /></Ob>
          </Lieu>
          {/* et le lendemain, du pain grillé */}
          <Lieu cam={cam} x={X.toast} sol={<Flaque r={620} o={0.4} c="#FFB88A" />}>
            <Piece id="t20" papier="carrelage" c="#4A3036" lx={-300} ly={-760} k={1} lum="#FFC98A" motif={0.2} />
            <Ob x={-310} y={-600} z={-440}><Fenetre id="h20" w={320} h={400} ciel={['#5A5A9E', '#FFC080']} rideau={0.5} cr="#8A5A52"><circle cx={30} cy={-120} r={52} fill="#FFF0CC" /></Fenetre></Ob>
            <Ob z={-120}><Forme d={rect(-620, -330, 1240, 330, 8)} c="#5A3A3E" l={LUM} /><Forme d={rect(-640, -352, 1280, 30, 8)} c="#8A5A4A" l={LUM} /></Ob>
            <Ob x={110} y={-352} z={-90}><GrillePain saut={saut} /></Ob><Lueur x={110} y={-520} z={-80} r={300} o={0.5 * saut} />
            <Ob x={-200} y={-352} z={-80}><Assiette w={210} /></Ob>
            <Ob x={-210} z={60}><Perso sexe="h" haut="#34588E" pose={souffle({ ...POSES.tendMain, torse: 5, tete: mix(8, -6, saut), bd: [mix(52, 74, saut), mix(24, 34, saut)], bg: [50, 24] }, f, 1)} l={LUM} /></Ob>
          </Lieu>
          {/* impressionner : une estrade, un projecteur */}
          <Lieu cam={cam} x={X.scene} portee={1200} sol={<Flaque r={420} o={0.5} />}>
            <Ob z={-430}>{[-1, 1].map((s) => <Forme key={s} d={poly([[s * 560, -1300], [s * 250, -1300], [s * 330, -700], [s * 420, 40], [s * 760, 40], [s * 760, -1300]])} c="#6E2434" l={s < 0 ? LUMG : LUM} />)}<path d="M-560 -1000Q0 -760 560 -1000V-1300H-560Z" fill="#7E2C3E" /></Ob>
            <Projecteur y={-420} z={-300} r={620} o={0.36} />
            <Ob><path d="M-80 -1500L-330 20H330L80 -1500Z" fill="#FFE9C0" opacity={0.1} /></Ob>
            <Ob z={-20} y={6}><Forme d={rect(-250, -50, 500, 70, 12)} c="#4A3454" l={LUM} /></Ob>
            <Ob y={-50} s={0.94}><Perso sexe="f" vue="face" cheveux="long" robe haut="#C2506C" temps={f} pose={souffle({ ...POSES.dosDroit, bd: [mix(20, 128, prog(f, T.scene + 24, 16, ease.back)), 14], bg: [mix(20, 128, prog(f, T.scene + 24, 16, ease.back)), 14] }, f, 1)} l={LUM} /></Ob>
            {[0, 1, 2, 3, 4].map((i) => <Ob key={i} x={-460 + i * 230} y={180} z={260} s={0.7}><Perso vue="dos" sexe={i % 2 ? 'f' : 'h'} ombre={0.86} sansJambes pose={{ h: 0, ...POSES.dosDroit }} l={LUNE} /></Ob>)}
          </Lieu>
          {/* rentrer le ventre */}
          <Lieu cam={cam} x={X.miroir} sol={<Flaque r={480} o={0.34} />}>
            <Piece id="v20" papier="rayures" c="#2A2646" k={0.7} />
            <Ob x={170} z={-90}><Miroir id="mi20" w={360} h={760}><g transform="translate(0 10) scale(0.92)"><Perso sexe="h" miroir haut="#34588E" pose={{ ...POSES.debout, torse: mix(6, -7, ventre), cou: mix(4, -8, ventre), tete: mix(8, -8, ventre), bd: [mix(4, -20, ventre), 14] }} l={LUMG} /></g></Miroir></Ob>
            <Ob x={-170} z={20}><Perso sexe="h" haut="#34588E" pose={souffle({ ...POSES.debout, torse: mix(6, -7, ventre), cou: mix(4, -8, ventre), tete: mix(8, -8, ventre), bd: [mix(4, -20, ventre), 14] }, f, 1, 0.5)} l={LUM} />{ventre < 0.5 && <g transform="translate(26 -430)"><Forme d="M-24 -50C34 -46 44 30 -14 54Z" c="#34588E" l={LUM} /></g>}</Ob>
          </Lieu>
          {/* rire à une blague pas drôle */}
          <Lieu cam={cam} x={X.diner} sol={<Flaque r={520} o={0.4} />}>
            <Lueur y={-520} z={-120} r={680} o={0.36 * v} />
            <Ob x={-250}><Perso sexe="h" haut="#4A5A9A" pose={souffle({ ...POSES.assis, torse: -4, bd: [52, 60], tete: -4 }, f, 1)} l={LUM} /></Ob>
            <Ob x={250}><Perso sexe="f" miroir cheveux="long" haut="#A8485E" temps={f} pose={souffle({ ...POSES.assis, torse: mix(4, -14, faux), cou: mix(4, -10, faux), tete: mix(6, -20, faux) }, f, 2)} l={LUMG} /></Ob>
            <Ob z={60}><Table w={380} h={280} ronde /></Ob><Ob y={-294} z={70} s={0.6}><Bougie f={f} h={130} /></Ob>
            {/* le sourire, au bout d'un bâton */}
            <Ob x={150} y={-520 + 10 * faux} z={90} rz={-8 - 10 * faux}><path d="M0 60V210" stroke="#C08A4A" strokeWidth={9} strokeLinecap="round" /><Forme d="M-74 -20C-40 30 40 30 74 -20C56 60 -56 60 -74 -20Z" c="#C2506C" l={LUM} /><path d="M-60 -6C-30 24 30 24 60 -6L50 12C24 34 -24 34 -50 12Z" fill="#FFF6EA" /></Ob>
          </Lieu>
          {/* cacher le bazar, puis tout qui tombe */}
          <Lieu cam={cam} x={X.placard} portee={1700} sol={<Flaque x={-40} r={mix(620, 820, chaud)} o={0.36 + 0.24 * chaud} />}>
            <Piece id="p20" papier="lambris" c="#3A2838" lx={-200} ly={-640} k={0.7 + 0.3 * chaud} lum="#FFB870" />
            <Ob x={160} z={-300}><Placard ouv={ouv} pousse={pousse} /></Ob>
            {tombe > 0 && <Ob x={mix(160, 90, tombe)} y={mix(-330, 0, tombe)} z={mix(-260, 20, tombe)} s={mix(0.86, 1, tombe)}><Tas w={760} n={34} g={2} /></Ob>}
            {tombe > 0 && Array.from({ length: 9 }, (_, i) => { const u = prog(f, T.tout - 2 + i * 1.6, 26, ease.out); return <Ob key={i} x={160 + (hasard(i) - 0.5) * 1100 * u} y={-700 + 690 * u * u - 200 * Math.sin(Math.PI * u) * hasard(i + 4)} z={40 + 90 * hasard(i + 2)} rz={u * 500 * (hasard(i + 6) - 0.5)} s={0.5} o={u < 1 ? 1 : 0.95}>{i % 3 === 0 ? <TeeShirt s={0.6} c="#C08A4A" /> : i % 3 === 1 ? <Forme d="M-60 -14H40C70 -14 74 20 50 24H-56C-76 20 -76 -10 -60 -14Z" c="#8E97B8" l={LUM} /> : <circle r={44} fill="#C2506C" />}</Ob>; })}
            {/* elle bloque la porte avec le dos, puis elle abandonne */}
            <Ob x={mix(mix(70, -70, prog(f, T.tout - 4, 16, ease.out)), -50, assis)} y={-96 * assis} z={70}><Perso sexe="f" cheveux="chignon" haut="#5E7A6A" temps={f} miroir={f < T.tout - 4} pose={souffle(f < T.tout - 4 ? { ...POSES.debout, torse: -10, tete: -6, bg: [-40, 10], bd: [-30, -20], jd: [18, 4], jg: [8, 10] } : melangePose({ ...POSES.debout, torse: 5, cou: 10, tete: 20, bd: [44, 120] }, { ...POSES.assisSol, torse: 6, cou: 4, tete: 4, bd: [30, 70] }, assis), f, 1)} l={LUM} tient={assis > 0.8 ? <Toast s={0.62} coeur /> : undefined} /></Ob>
            <Ob x={mix(mix(-620, -330, prog(f, T.voit, 34, ease.out)), 262, assis)} y={-104 * assis - 160 * Math.sin(Math.PI * assis)} z={mix(60, 84, assis)}><Perso sexe="h" miroir={assis > 0.5} haut="#34588E" pose={souffle(melangePose({ ...POSES.debout, torse: 2, tete: f > T.tout ? -6 : 2 }, { ...POSES.assisSol, torse: 6, cou: 4, tete: 6, bd: [26, 66] }, assis), f, 2)} l={assis > 0.5 ? LUMG : LUM} tient={assis > 0.8 ? <Toast s={0.62} /> : undefined} /></Ob>
            <Lueur x={110} y={-300} z={100} r={mix(200, 620, chaud)} o={0.44 * chaud} />
          </Lieu>
          <Poussieres cam={cam} f={f} x={cam.x} o={0.55} />
        </>
      );
    }}
  </Film>
);
