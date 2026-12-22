import React from 'react';
import * as q from './cues';
import { T, X } from './cues';
import { bosse, ease, Film, hasard, Lieu, mix, Ob, prog, type PropsCadre } from '../../nuit/film';
import { ciel, CIELS } from '../../nuit/tournage';
import { Etoiles, Flaque, Lueur, Lune, Neige, Poussieres } from '../../nuit/ambiance';
import { Canape, Fenetre, Lampe, Plante } from '../../nuit/interieur';
import { CanapeDos, Piece } from '../../nuit/pieces';
import { Avion, Mer } from '../../nuit/exterieur';
import { Planete } from '../../nuit/objets';
import { Billet, MainPosee, NuageASoi, Passeport, Plaid, TeleFace, Tuile } from '../../nuit/objets4';
import { melangePose, Perso, POSES, souffle, type Pose, type PropsPerso } from '../../nuit/perso';
import { Forme, LUM, LUMG, LUNE, LUNEG, rect } from '../../nuit/trait';

const ELLE = { sexe: 'f', cheveux: 'queue', haut: '#C2606E' } satisfies PropsPerso;
const LUI = { sexe: 'h', haut: '#C08A4A' } satisfies PropsPerso;
const assis: Pose = { ...POSES.assis, h: 196, torse: -2, tete: 4, bd: [36, 60], bg: [30, 64] };
/** La moitié d'un canapé. */
const Demi: React.FC<{ s: 1 | -1 }> = ({ s }) => <g transform={`scale(${s} 1)`}><Forme d={rect(-10, -400, 330, 260, 40)} c="#262E54" l={s > 0 ? LUNE : LUNEG} /><Forme d={rect(-10, -214, 290, 90, 24)} c="#2C3560" l={s > 0 ? LUNE : LUNEG} /><Forme d={rect(260, -290, 100, 270, 44)} c="#2C3560" l={s > 0 ? LUNE : LUNEG} /><Forme d={rect(-10, -132, 340, 104, 20)} c="#2C3560" l={s > 0 ? LUNE : LUNEG} /><path d="M-10 -396L14 -350L-14 -300L12 -240L-12 -180L10 -120L-10 -30" stroke="#8E97B8" strokeWidth={6} fill="none" opacity={0.7} /></g>;
const MOIS = 'JFMAMJJASOND'.split('');

export const Video: React.FC<PropsCadre> = (p) => (
  <Film {...p} q={q} ciel={(f) => ciel(f, [[0, CIELS.chambre], [T.court, CIELS.profond], [T.billet, CIELS.crepuscule], [T.nuits, CIELS.mer], [T.tele, CIELS.profond], [T.attend, CIELS.chambre], [T.froid, CIELS.neige], [T.annee, CIELS.chaud], [T.mots, CIELS.chambre], [T.ouvre, CIELS.or], [T.douze, CIELS.chaud]])} derriere={(f, cam) => <Etoiles cam={cam} f={f} o={0.95 * prog(f, T.court - 8, 12) * (1 - prog(f, T.tele - 10, 12))} />}>
    {(f, cam) => {
      const ecarte = prog(f, T.ocean - 14, 60, ease.std), repare = prog(f, T.annee + 24, 26, ease.std), ouvre = prog(f, T.ouvre + 8, 24, ease.std), autre = prog(f, T.pose + 6, 26, ease.std), pres = prog(f, T.douze + 2, 30, ease.std);
      return (
        <>
          {/* trente centimètres de canapé */}
          <Lieu cam={cam} x={X.canape} sol={<Flaque r={640} o={0.3} c="#A9BEEC" />}>
            <Piece id="a32" papier="losanges" c="#2E3462" ly={-560} k={0.85} lum="#C9D2FF" />
            <Ob x={-60} y={-600} z={-440}><Fenetre id="w32" w={320} h={360} rideau={0.5} cr="#4A4A82" /></Ob>
            <Ob y={-6} z={-40}><Canape w={860} /></Ob>
            <Ob x={-210} y={-10}><Perso {...ELLE} miroir temps={f} pose={souffle(assis, f, 1)} l={LUNEG} /></Ob><Ob x={210} y={-10}><Perso {...LUI} pose={souffle(assis, f, 2)} l={LUNE} /></Ob>
            <Lueur y={-240} z={10} r={260} o={0.55} />
            {/* la cote */}
            <Ob y={-262} z={30}><path d="M-108 0H108M-108 -26V26M108 -26V26M-84 -16L-106 0L-84 16M84 -16L106 0L84 16" fill="none" stroke="#FFC36B" strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" /><text y={-26} textAnchor="middle" fontFamily="Fraunces" fontWeight={700} fontSize={70} fill="#FFE3BF">12 in</text></Ob>
          </Lieu>
          {/* la plus courte distance du monde */}
          <Lieu cam={cam} x={X.monde} portee={2000}>
            <Ob y={260} z={-200}><Planete r={560} a={f * 0.08} /></Ob><Lueur y={-300} z={-260} r={760} c="#6A8AD8" o={0.34} />
            <Ob y={-292} z={0} s={0.62}><Canape w={760} /><g transform="translate(-170 -4)"><Perso {...ELLE} miroir temps={f} pose={souffle(assis, f, 1)} l={LUM} /></g><g transform="translate(170 -4)"><Perso {...LUI} pose={souffle(assis, f, 2)} l={LUMG} /></g></Ob>
            {/* un avion fait tout le tour, pour rien */}
            {(() => { const a = prog(f, T.court - 6, T.billet - T.court + 6, (t) => t) * 210 - 100; return <Ob y={260} z={-40} rz={a}><g transform="translate(0 -740)"><Avion s={0.8} /></g><path d={`M0 -740A740 740 0 0 0 ${-740 * Math.sin(1.1)} ${-740 * Math.cos(1.1)}`} stroke="#EAF1FF" strokeWidth={4} strokeDasharray="4 18" fill="none" opacity={0.5} /></Ob>; })()}
          </Lieu>
          {/* ni billet, ni avion, ni passeport */}
          <Lieu cam={cam} x={X.objets} portee={1700}>
            {([[-330, T.billet, 0], [0, T.avion, 1], [320, T.passeport, 2]] as const).map(([x, t, k]) => { const u = prog(f, t - 10, 14, ease.back), b = prog(f, t + 10, 8, ease.out); return <Ob key={k} x={x * 0.7} y={-440 + (k === 1 ? -170 : 60) + 10 * Math.sin(f * 0.06 + k)} rz={[-12, -8, 10][k]} s={u * [1.05, 1.7, 1.05][k]} o={1 - 0.45 * b}>{k === 0 ? <Billet /> : k === 1 ? <Avion /> : <Passeport />}<path d={k === 1 ? 'M-110 60L110 -60' : 'M-170 120L170 -120'} stroke="#E4485E" strokeWidth={k === 1 ? 12 : 18} strokeLinecap="round" pathLength={1} strokeDasharray={`${b} 2`} /></Ob>; })}
            <Lueur y={-430} z={-100} r={620} o={0.34} />
          </Lieu>
          {/* certaines nuits, un océan */}
          <Lieu cam={cam} x={X.ocean} portee={2600}>
            <Lune x={300} y={-820} z={-1500} r={120} />
            <Ob y={-170} z={-420}><Mer f={f} a={10} g={2} c="#1A2F66" v={0.9} reflet="#F3EBD8" /></Ob>
            {([[-1, ELLE], [1, LUI]] as const).map(([s, st]) => <Ob key={s} x={s * mix(10, 330, ecarte)} y={-60 + mix(0, 12, ecarte) * Math.sin(f * 0.07 + s)} z={mix(-40, -40 - (s > 0 ? 160 : 0), ecarte)} rz={ecarte * (3 * Math.sin(f * 0.05 + s * 2) + s * 3)} s={0.94}><Demi s={s as 1 | -1} /><g transform={`translate(${s * 176} -4)`}><Perso {...st} miroir={s < 0} temps={f} pose={souffle({ ...assis, cou: 6 * ecarte, tete: 4 + 10 * ecarte }, f, s)} l={s > 0 ? LUNE : LUNEG} /></g></Ob>)}
            <Ob y={-60} z={70}><Mer f={f} a={13} g={7} c="#12234E" v={1} /></Ob>
          </Lieu>
          {/* la même télé */}
          <Lieu cam={cam} x={X.tele} sol={<Flaque r={620} o={0.3} c="#8FB4FF" />}>
            <Piece id="d32" papier="uni" c="#1C2550" ly={-600} k={0.6 + 0.2 * Math.sin(f * 0.7) * Math.sin(f * 0.23)} lum="#8FB4FF" />
            <Ob y={-300} z={-420}><TeleFace f={f} w={640} /></Ob><Lueur y={-560} z={-380} r={640} c="#8FB4FF" o={0.4 + 0.1 * Math.sin(f * 0.5)} />
            <Ob z={0} s={1.04}><CanapeDos w={860} l={LUNE}><g transform="translate(-240 0)"><Perso {...ELLE} vue="dos" temps={f} pose={souffle({ ...POSES.dosDroit, h: 200, jd: [70, 80], jg: [70, 80], tete: -8 }, f, 1)} l={LUNE} /></g><g transform="translate(240 0)"><Perso {...LUI} vue="dos" pose={souffle({ ...POSES.dosDroit, h: 206, jd: [70, 80], jg: [70, 80], tete: 8 }, f, 2)} l={LUNEG} /></g></CanapeDos></Ob>
          </Lieu>
          {/* chacun attend que l'autre bouge */}
          <Lieu cam={cam} x={X.mains}>
            <Piece id="e32" papier="uni" c="#2A3060" ly={-460} k={0.8} lum="#C9D2FF" />
            <Ob y={-240} z={-60}><Forme d={rect(-900, 0, 900, 260, 60)} c="#38447A" l={LUNE} /><Forme d={rect(0, 0, 900, 260, 60)} c="#38447A" l={LUNE} /></Ob>
            <Ob x={-240 + 26 * bosse(f, T.attend + 26, 16)} y={-290} z={10} s={0.92}><MainPosee ouv={0.12 + 0.24 * bosse(f, T.attend + 26, 16)} manche="#C2606E" l={LUNE} /></Ob>
            <Ob x={240 - 26 * bosse(f, T.attend + 48, 16)} y={-290} z={12} s={0.92} ry={0}><g transform="scale(-1 1)"><MainPosee ouv={0.12 + 0.24 * bosse(f, T.attend + 48, 16)} manche="#C08A4A" c="#7A564E" l={LUNE} /></g></Ob>
          </Lieu>
          {/* chacun croit être le seul à avoir froid */}
          <Lieu cam={cam} x={X.froid} portee={1700} sol={<Flaque r={640} o={0.34} c="#C9D8FF" />}>
            <Piece id="f32" papier="losanges" c="#36457E" ly={-560} k={0.7} lum="#DCE8FF" />
            <Ob y={-6} z={-40}><Canape w={880} l={LUNE} c="#3A4A86" /></Ob><Ob y={-216} z={-10} s={0.9}><Plaid w={210} /></Ob>
            <Ob x={-250} y={-10}><Perso {...ELLE} miroir temps={f} pose={{ ...assis, torse: 10 + 1.2 * Math.sin(f * 1.9), cou: 10, tete: 12, bd: [10, 118], bg: [14, 112], av: 0.6 }} l={LUNEG} /></Ob><Ob x={250} y={-10}><Perso {...LUI} pose={{ ...assis, torse: 10 + 1.2 * Math.sin(f * 1.7 + 1), cou: 10, tete: 12, bd: [10, 118], bg: [14, 112], av: 0.6 }} l={LUNE} /></Ob>
            {[-1, 1].map((s) => <Ob key={s} x={s * 260} y={-700 + 6 * Math.sin(f * 0.05 + s)} z={20} s={0.94}><NuageASoi f={f} k={prog(f, T.froid - 10, 14)} h={600} g={s + 2} /></Ob>)}
          </Lieu>
          {f > T.froid - 6 && f < T.annee && <Neige cam={cam} f={f} x={X.froid} o={0.22} />}
          {/* pas toute l'année à réparer ce soir */}
          <Lieu cam={cam} x={X.annee} sol={<Flaque r={620} o={0.34} />}>
            <Piece id="g32" papier="lambris" c="#3E2A36" ly={-560} k={0.8} />
            {MOIS.map((m, i) => { const c = i % 4, r = Math.floor(i / 4), casse = hasard(i + 3) > 0.35, d = casse ? 1 : 0.2; return <Ob key={i} x={-300 + c * 200 + (hasard(i) - 0.5) * 50 * d} y={mix(-610 + r * 190 + (hasard(i + 6) - 0.5) * 60 * d, -610 + r * 190 + 900, i === 11 ? 0 : ease.in(prog(f, T.annee + 30 + i * 2, 24)))} z={-60 + i * 4} rz={(hasard(i + 9) - 0.5) * 34 * d * (i === 11 ? 1 - repare : 1)}><Forme d={rect(-78, -80, 156, 160, 10)} c={i === 11 ? '#FFE3BF' : '#A99A92'} /><rect x={-78} y={-80} width={156} height={38} rx={8} fill={i === 11 ? '#C24A66' : '#6A5A66'} /><text y={48} textAnchor="middle" fontFamily="Fraunces" fontWeight={700} fontSize={78} fill="#3A2226">{m}</text>{casse && i !== 11 && <path d="M-60 -76L-20 -20L-46 20L-6 78" stroke="#2A1A24" strokeWidth={7} fill="none" />}</Ob>; })}
            <Lueur x={300} y={-230} z={-20} r={320} o={0.6 * repare} />
          </Lieu>
          {/* pas les mots justes non plus */}
          <Lieu cam={cam} x={X.mots}>
            <Lueur y={-420} z={-160} r={640} c="#8E97D8" o={0.36} />
            <Ob><Perso {...ELLE} vue="face" temps={f} pose={souffle({ ...POSES.dosDroit, tete: 4 * Math.sin(f * 0.05), bd: [24, -30], bg: [24, -30] }, f, 1)} l={LUM} /></Ob>
            {'SORRYLOVEUHWHYIMISS'.split('').map((t, i) => { const a = i * 2.4 + f * 0.012, r = 250 + 90 * hasard(i), k = prog(f, T.mots - 8 + i * 2, 10, ease.back), ch = ease.in(prog(f, T.mots + 34 + i * 1.6, 22)); return <Ob key={i} x={r * Math.cos(a) * 1.12} y={-430 + r * Math.sin(a) + 640 * ch} z={40 * Math.sin(a)} o={1 - 0.7 * ch}><Tuile t={t} s={k * 0.72} rz={(hasard(i + 5) - 0.5) * 70 + f * 0.3 * (hasard(i) - 0.5)} /></Ob>; })}
          </Lieu>
          {/* ouvre la main, pose-la au milieu */}
          <Lieu cam={cam} x={X.ouvre}>
            <Piece id="i32" papier="uni" c="#5A3A3E" ly={-440} k={0.95} />
            <Ob y={-240} z={-60}><Forme d={rect(-900, 0, 900, 260, 60)} c="#38447A" /><Forme d={rect(0, 0, 900, 260, 60)} c="#38447A" l={LUMG} /></Ob>
            <Lueur y={-310} z={0} r={mix(200, 520, ouvre)} o={0.6} />
            <Ob x={mix(-420, -110, ouvre)} y={mix(-330, -290, ouvre)} z={10}><MainPosee ouv={ouvre} manche="#C2606E" /></Ob>
            <Ob x={mix(720, 200, autre)} y={mix(-460, -352, autre)} z={30} rz={mix(-6, -4, autre)} o={prog(f, T.pose, 8)}><g transform="scale(-1 -1)"><MainPosee ouv={mix(0.95, 0.72, autre)} manche="#C08A4A" c="#7A564E" /></g></Ob>
          </Lieu>
          {/* c'est tout */}
          <Lieu cam={cam} x={X.fin} sol={<Flaque r={640} o={0.52} />}>
            <Piece id="j32" papier="losanges" c="#4E3040" ly={-560} k={1} /><Ob x={-450} z={-150}><Lampe /></Ob><Lueur x={-450} y={-560} z={-140} r={460} o={0.44} /><Ob x={460} z={-150} s={0.9}><Plante f={f} /></Ob>
            <Ob y={-6} z={-40}><Canape w={860} /></Ob>
            <Ob x={mix(-210, -74, pres)} y={-10}><Perso {...ELLE} miroir={pres < 0.3} temps={f} pose={souffle(melangePose(assis, { ...assis, torse: 8, cou: 8, tete: 14, bd: [30, 40] }, pres), f, 1)} l={LUM} /></Ob><Ob x={mix(210, 96, pres)} y={-10} z={4}><Perso {...LUI} miroir={pres > 0.3} pose={souffle(melangePose(assis, { ...assis, torse: 4, tete: 10, bd: [40, 30] }, pres), f, 2)} l={LUMG} /></Ob>
            <Ob x={10} y={-250} z={40} o={pres}><Forme d="M-190 40C-170 -20 -60 -40 20 -36C110 -40 190 -10 200 44L170 190C60 220 -80 216 -170 188Z" c="#A8485E" /><path d="M-150 60C-60 30 90 30 176 64M-150 120C-50 96 90 96 166 126" stroke="#E8A48A" strokeWidth={8} fill="none" opacity={0.6} /></Ob>
          </Lieu>
          <Poussieres cam={cam} f={f} x={cam.x} o={0.45} />
        </>
      );
    }}
  </Film>
);
