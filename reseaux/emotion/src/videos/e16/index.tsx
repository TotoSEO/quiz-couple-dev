import React from 'react';
import * as q from './cues';
import { T, X } from './cues';
import { ease, Film, hasard, Lieu, mix, Ob, prog, type PropsCadre } from '../../nuit/film';
import { ciel, CIELS, type Ciel } from '../../nuit/tournage';
import { Etoiles, Flaque, Lueur, Poussieres } from '../../nuit/ambiance';
import { Tel } from '../../nuit/interieur';
import { Immeubles } from '../../nuit/exterieur';
import { Trace } from '../../nuit/symboles';
import { Artifice } from '../../nuit/objets';
import { PhotoCouple } from '../../nuit/pieces';
import { melangePose, Perso, POSES, souffle } from '../../nuit/perso';
import { Forme, LUM, LUMG, LUNE, rect } from '../../nuit/trait';
import { POLICE } from '../../lib/theme';

const FETE: Ciel = ['#0A0A24', '#3A2A62', '#141230'];
const Toit: React.FC<{ w: number }> = ({ w }) => <g><Forme d={rect(-w / 2, 0, w, 900, 6)} c="#1E2348" l={LUNE} /><Forme d={rect(-w / 2 - 14, -6, w + 28, 26, 6)} c="#3A4478" l={LUNE} />{Array.from({ length: Math.floor(w / 70) }, (_, i) => <rect key={i} x={-w / 2 + 24 + i * 70} y={-96} width={7} height={92} fill="#5A6694" />)}<rect x={-w / 2} y={-102} width={w} height={10} rx={5} fill="#7A86B8" />{[0, 1, 2, 3].map((r) => [0, 1, 2, 3].map((c) => <rect key={`${r}${c}`} x={-w / 2 + 50 + c * (w - 100) / 4} y={90 + r * 130} width={54} height={74} rx={4} fill={(r * 5 + c * 3) % 4 === 0 ? '#FFC98A' : '#141836'} />))}</g>;
const Chiffre: React.FC<{ f: number; t: number; n: string }> = ({ f, t, n }) => { const u = prog(f, t - 5, 8, ease.back), s = prog(f, t + 26, 12, ease.in); return u <= 0 || s >= 1 ? null : <g transform={`scale(${(1.5 - 0.5 * u) * (1 + s * 0.4)})`} opacity={u * (1 - s)}><text textAnchor="middle" y={170} fontFamily={POLICE.titre} fontWeight={700} fontSize={n.length > 1 ? 500 : 560} fill="none" stroke="#FFC36B" strokeWidth={16} opacity={0.35}>{n}</text><text textAnchor="middle" y={170} fontFamily={POLICE.titre} fontWeight={700} fontSize={n.length > 1 ? 500 : 560} fill="#FFE3BF">{n}</text></g>; };
/** Le prénom qui vient : une ligne de lumière écrit quelque chose qu'on ne lit pas tout à fait. */
const NOM = 'M-270 20C-250 -90 -170 -120 -180 -20C-190 60 -230 60 -200 -10C-170 -70 -130 -50 -130 0C-130 40 -90 30 -80 -10C-72 -50 -40 -50 -44 -6C-48 34 -10 34 0 -8C14 -70 34 -150 40 -120C46 -80 10 10 30 24C56 36 70 -40 92 -34C116 -26 80 30 110 26C140 20 150 -44 176 -38C206 -30 166 34 206 24C236 16 250 -6 268 -30';

export const Video: React.FC<PropsCadre> = (p) => (
  <Film {...p} q={q} ciel={(f) => ciel(f, [[0, FETE], [T.nom, CIELS.profond], [T.cote, FETE], [T.refais, CIELS.chaud], [T.sinon, FETE]])} derriere={(f, cam) => <Etoiles cam={cam} f={f} o={0.8} />}>
    {(f, cam) => {
      const baiser = f < T.ou + 10 ? prog(f, 8, 30, ease.std) : 1, parle = prog(f, T.dis - 4, 22, ease.std), appel = prog(f, T.courage - 4, 26, ease.std), ok = prog(f, T.use - 2, 16, ease.out), loin = prog(f, T.use + 4, 20, ease.out);
      return (
        <>
          <Lieu cam={cam} x={X.toits} portee={1500}>
            <Ob z={-1200} y={120}><Immeubles w={4200} haut={1000} g={21} allumees={0.5} f={f} /></Ob>
            <Ob z={-700} y={240}><Immeubles w={3600} haut={760} g={9} allumees={0.35} c="#10142E" /></Ob>
            {/* feux lointains avant l'heure, puis le compte à rebours */}
            <Ob z={-900}><Artifice f={f} t={20} x={-460} y={-1180} r={150} c="#8FB4FF" /><Artifice f={f} t={62} x={420} y={-1240} r={170} c="#F08AA0" g={2} /><Artifice f={f} t={T.dix + 24} x={-300} y={-1060} r={150} g={4} /><Artifice f={f} t={T.cote + 12} x={-560} y={-1160} r={210} /><Artifice f={f} t={T.cote + 40} x={-60} y={-1240} r={190} c="#F08AA0" g={3} />
              {[0, 1, 2, 3, 4, 5].map((i) => <Artifice key={i} f={f} t={T.use + i * 5} x={-40 + (i % 3) * 330} y={-1250 + (i % 2) * 190} r={240 + (i % 3) * 40} c={['#FFC36B', '#F08AA0', '#8FB4FF'][i % 3]} g={i} />)}</Ob>
            <Ob x={20} y={-820} z={-420}><Chiffre f={f} t={T.dix} n="10" /><Chiffre f={f} t={T.neuf} n="9" /><Chiffre f={f} t={T.huit} n="8" /></Ob>
            <Lueur x={20} y={-840} z={-460} r={760} o={0.3 * prog(f, T.dix - 6, 8) * (1 - prog(f, T.nom - 6, 8))} />
            <Ob x={-330} y={-60} z={0}><Toit w={560} /></Ob><Ob x={430} y={-60} z={30}><Toit w={420} /></Ob>
            <Lueur x={-330} y={-440} z={-40} r={480} o={0.34} />
            <Ob x={-330 - mix(110, 64, baiser)} y={-60} z={-10}><Perso sexe="f" cheveux="long" haut="#A8485E" temps={f} pose={souffle(melangePose({ ...POSES.debout, tete: 0 }, f > T.cote - 6 ? melangePose(POSES.etreint, { ...POSES.debout, tete: -4, bd: [0, 118] }, parle) : POSES.etreint, baiser), f, 1)} l={LUM} /></Ob>
            <Ob x={-330 + mix(110, 66, baiser)} y={-60} z={-24}><Perso sexe="h" miroir haut="#34588E" pose={souffle(melangePose({ ...POSES.debout, tete: 6 }, f > T.cote - 6 ? melangePose({ ...POSES.etreint, tete: 18 }, { ...POSES.debout, tete: 12, bd: [0, 118] }, parle) : { ...POSES.etreint, tete: 18 }, baiser), f, 2)} l={LUMG} /></Ob>
            <Ob x={430} y={-60} z={10}><Perso sexe="h" haut="#4A5A9A" pose={souffle(f < T.sinon - 6 ? { ...POSES.leveTete } : melangePose({ ...POSES.telephone }, { ...POSES.debout, torse: 2, tete: 2, bd: [52, 124] }, appel), f, 3)} l={f > T.sinon ? { c: '#CFE0FF', f: '#5D78B8' } : LUNE} tient={f > T.sinon - 8 ? <g transform={`rotate(${mix(-24, 8, appel)})`}><Tel s={0.13} fond="#DCE8FF" /></g> : undefined} /></Ob>
            {/* le fil jusqu'à une fenêtre qui s'allume, au loin */}
            {ok > 0 && <><Ob z={-300}><Trace d="M500 -650C620 -900 760 -900 820 -760" p={ok} e={7} /></Ob><Lueur x={820} y={-750} z={-310} r={170 * loin} o={0.8} /><Ob x={820} y={-750} z={-305} s={loin}><rect x={-26} y={-34} width={52} height={68} rx={4} fill="#FFE3BF" /></Ob></>}
          </Lieu>
          <Lieu cam={cam} x={X.tete} sol={<Flaque r={360} o={0.34} />}>
            <Ob y={-30}><Perso sexe="h" vue="dos" haut="#4A5A9A" pose={souffle({ ...POSES.dosDroit, tete: 3 }, f, 1)} l={LUM} /></Ob>
            <Lueur y={-900} z={-60} r={520} o={0.44 * prog(f, T.nom, 30)} />
            <Ob y={-838} z={20} s={0.82}><Trace d={NOM} p={prog(f, T.nom + 2, 74, ease.std)} e={11} c="#FFD9A0" /></Ob>
          </Lieu>
          {/* l'année, avec ses mauvais jours */}
          <Lieu cam={cam} x={X.souvenirs}>
            <Lueur y={-560} z={-300} r={1000} o={0.32} />
            {Array.from({ length: 11 }, (_, i) => { const mal = i % 3 === 2, u = prog(f, (mal ? T.mauvais - 6 : T.refais - 14) + i * 2, 18, ease.out), x = ((i * 0.618) % 1 - 0.5) * 1080, y = -930 + (i % 4) * 245 + 30 * hasard(i); return <Ob key={i} x={x} y={y - 420 * (1 - u) + 7 * Math.sin(f * 0.05 + i)} z={(hasard(i + 4) - 0.5) * 420} rz={(hasard(i + 8) - 0.5) * 22} o={u} s={0.92}>{mal ? <g><PhotoCouple i={4} id={`b${i}`} k={0} /><rect x={-110} y={-135} width={220} height={270} fill="#101830" opacity={0.45} />{[-70, -20, 34, 80].map((x) => <path key={x} d={`M${x} -120L${x - 24} 120`} stroke="#BFD6FF" strokeWidth={3} opacity={0.5} strokeDasharray="26 22" strokeDashoffset={-f * 6} />)}</g> : <PhotoCouple i={i} id="a16" />}</Ob>; })}
          </Lieu>
          <Poussieres cam={cam} f={f} x={cam.x} o={0.6} />
        </>
      );
    }}
  </Film>
);
