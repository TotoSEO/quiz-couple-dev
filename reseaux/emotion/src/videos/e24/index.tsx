import React from 'react';
import * as q from './cues';
import { T, X } from './cues';
import { ease, Film, hasard, Lieu, mix, Ob, prog, type PropsCadre } from '../../nuit/film';
import { ciel, CIELS } from '../../nuit/tournage';
import { Etoiles, Flaque, Lueur, Lune, Nuage, Pluie, Poussieres } from '../../nuit/ambiance';
import { Ampoule, Canape, Fenetre, Horloge, Porte, Table, Tasse, Tel, Valise } from '../../nuit/interieur';
import { Mer, Parapluie, Ponton } from '../../nuit/exterieur';
import { Fleurs } from '../../nuit/objets';
import { Chat, Eclair } from '../../nuit/objets2';
import { Piece, Projecteur } from '../../nuit/pieces';
import { Allumette, Ephemeride, Trace } from '../../nuit/symboles';
import { melangePose, Perso, POSES, souffle, type PropsPerso } from '../../nuit/perso';
import { LUM, LUMG, LUNE } from '../../nuit/trait';

const ELLE = { sexe: 'f', cheveux: 'carre', haut: '#B0506A' } satisfies PropsPerso;
const LUI = { sexe: 'h', haut: '#3E7A72' } satisfies PropsPerso;
const NOEUD = 'M-70 10C-90 -60 40 -80 60 -20C80 50 -60 60 -40 0C-20 -60 70 -30 20 30C-20 74 -84 20 -20 -20C40 -56 90 40 10 50C-50 56 -60 -40 30 -50';

export const Video: React.FC<PropsCadre> = (p) => (
  <Film {...p} q={q} ciel={(f) => ciel(f, [[0, CIELS.chaud], [T.tel, CIELS.profond], [T.noeud, CIELS.braise], [T.trois, CIELS.chambre], [T.huit, CIELS.chaud], [T.orage, CIELS.orage], [T.calme, CIELS.mer], [T.piege, CIELS.chaud], [T.temps, CIELS.crepuscule]], 14)} derriere={(f, cam) => <Etoiles cam={cam} f={f} o={f > T.calme - 6 && f < T.piege ? 1 : 0.6 * prog(f, T.temps, 20)} />}>
    {(f, cam) => {
      const denoue = prog(f, T.noeud + 14, 28, ease.std), heure = mix(7.72, 8, prog(f, T.huit, T.appelle - T.huit - 4, ease.std)), sonne = prog(f, T.appelle - 4, 6), flash = Math.max(0, 1 - Math.abs(f - (T.orage + 10)) / 5) + 0.6 * Math.max(0, 1 - Math.abs(f - (T.orage + 26)) / 4);
      const feu = prog(f, T.dispute + 12, 10, ease.out), nuee = prog(f, T.dispute + 14, 30, ease.std), n = [0, 1, 2, 3].map((i) => prog(f, T.corps - 12 + i * 17, 16, ease.in)), droit = prog(f, T.corps - 10, 76, ease.std);
      return (
        <>
          {/* un puzzle, un chat, une horloge : rien ne se passe */}
          <Lieu cam={cam} x={X.puzzle} sol={<Flaque r={700} o={0.4} />}>
            <Piece id="p24" papier="feuilles" c="#3A2838" ly={-680} k={0.85} />
            <Ob x={-330} y={-560} z={-440}><Fenetre id="pf24" w={290} h={370} rideau={0.5} cr="#5A3A4A" /></Ob><Ob x={330} y={-790} z={-440}><Horloge r={88} heure={9 + f * 0.0006} /></Ob>
            <Ob y={-930} z={0}><Ampoule abat fil={800} /></Ob><Lueur y={-760} z={-60} r={640} o={0.46} />
            <Ob x={-250}><Perso {...ELLE} temps={f} pose={souffle({ ...POSES.assis, torse: 14, cou: 12, tete: 16, bd: [48 + 4 * Math.sin(f * 0.05), 34] }, f, 1)} l={LUM} /></Ob>
            <Ob x={250}><Perso {...LUI} miroir pose={souffle({ ...POSES.assis, torse: 10, cou: 12, tete: 16 }, f, 2)} l={LUMG} /></Ob>
            <Ob z={60}><Table w={420} h={262} /></Ob>
            <Ob y={-276} z={74}>{Array.from({ length: 11 }, (_, i) => <g key={i} transform={`translate(${-150 + i * 30} ${-6 - (i % 3) * 7}) rotate(${(hasard(i) - 0.5) * 70}) scale(0.32 0.18)`}><path d="M-60 -60H60V-20C100 -40 100 40 60 20V60H20C40 100 -40 100 -20 60H-60Z" fill={['#E4637C', '#FFB067', '#7F9BE0', '#7FC8A0'][i % 4]} /></g>)}</Ob>
            <Ob x={-170} y={-276} z={80}><Tasse f={f} s={0.6} /></Ob>
            <Ob x={0} z={150} s={0.86}><Chat f={f} /></Ob>
          </Lieu>
          {/* attendre près du téléphone */}
          <Lieu cam={cam} x={X.tel} sol={<Flaque x={60} r={320} o={0.3} c="#BFD6FF" />}>
            <Projecteur x={90} y={-260} z={-60} r={420} c="#BFD6FF" o={0.5} />
            <Ob x={100} z={-20}><Table w={240} h={230} l={LUNE} ronde /></Ob><Ob x={100} y={-250} z={10}><g transform="scale(1 0.36)"><rect x={-60} y={-60} width={120} height={120} rx={18} fill="#0E1226" stroke="#8E97B8" strokeWidth={6} /></g></Ob>
            <Ob x={-150}><Perso {...ELLE} temps={f} pose={souffle({ ...POSES.assisSol, h: 60, tete: 0, cou: 0, torse: 12 }, f, 1)} l={LUNE} /></Ob>
          </Lieu>
          {/* le nœud dans le ventre, qui se défait */}
          <Lieu cam={cam} x={X.noeud} sol={<Flaque r={420} o={0.36} />}>
            <Lueur y={-470} z={-120} r={620} o={0.34} />
            <Ob><Perso {...ELLE} vue="face" haut="#6A2F44" pose={souffle({ ...POSES.dosDroit, bd: [22, -8], bg: [22, -8] }, f, 1)} l={LUM} /></Ob>
            <Ob y={-410} z={40} s={mix(0.78, 0.9, denoue)} o={1 - 0.7 * prog(f, T.noeud + 40, 12)}><Trace d={NOEUD} p={1 - denoue * 0.96} c="#FFB067" e={9} /></Ob>
          </Lieu>
          {/* trois jours, puis des fleurs */}
          <Lieu cam={cam} x={X.fleurs} sol={<Flaque x={40} r={520} o={0.3} />}>
            <Piece id="f24" w={1240} papier="lambris" c="#26284E" lx={60} k={0.7} />
            <Ob x={40} z={-400}><Porte ouv={0.8 * prog(f, T.fleurs - 8, 14, ease.std)} w={360} h={800} c="#4A3452" /></Ob>
            {['MON', 'TUE', 'WED'].map((t, i) => <Ob key={t} x={-330} y={-640} z={-300 - i} s={0.8}><Ephemeride t={String(4 + i)} h={t} e={i < 2 ? prog(f, T.trois + 2 + i * 10, 14, ease.in) : 0} /></Ob>).reverse()}
            <Ob x={60} z={-330} o={prog(f, T.fleurs - 6, 8)}><Perso sexe="h" ombre={0.9} haut="#141024" bas="#141024" poil="#141024" peau="#1A1428" miroir pose={{ ...POSES.debout, bd: [70, 30] }} l={LUM} /></Ob>
            <Ob x={-60} y={-560} z={-280} s={0.7 + 1.0 * prog(f, T.fleurs - 4, 16, ease.back)} o={prog(f, T.fleurs - 6, 6)}><Fleurs /></Ob>
          </Lieu>
          {/* huit heures : il appelle */}
          <Lieu cam={cam} x={X.huit} sol={<Flaque r={560} o={0.4} />}>
            <Piece id="h24" papier="pois" c="#4A2E38" ly={-660} k={0.9} />
            <Ob x={-190} y={-640} z={-430} s={1.35}><Horloge r={130} heure={heure} /></Ob>
            <Ob x={150} z={0}><Perso {...ELLE} temps={f} miroir={false} pose={souffle(melangePose({ ...POSES.debout, torse: 2 }, { ...POSES.debout, bd: [34, 122], tete: 4, cou: 4 }, prog(f, T.appelle + 10, 16, ease.std)), f, 1)} l={LUM} /></Ob>
            <Ob x={-120} z={40}><Table w={300} h={260} ronde /></Ob>
            <Ob x={-120 + 3 * Math.sin(f * 2.3) * sonne} y={-300} z={56} rz={sonne * 2 * Math.sin(f * 2)}><Tel s={0.5} k={0.15 + 0.85 * sonne} fond="#24346E"><circle cy={-60} r={76} fill="#5E8A80" /><path d="M-30 -40A44 44 0 0 1 30 -40M0 -96m-24 0a24 24 0 1 0 48 0a24 24 0 1 0 -48 0" fill="#EAF1FF" /><circle cx={-70} cy={190} r={42} fill="#E4637C" /><circle cx={70} cy={190} r={42} fill="#7FC8A0" /></Tel></Ob><Lueur x={-120} y={-420} z={70} r={300} c="#BFD6FF" o={0.6 * sonne} />
          </Lieu>
          {/* grandir dans l'orage */}
          <Lieu cam={cam} x={X.orage} sol={<Flaque r={480} o={0.22} c="#BFD6FF" />}>
            <Piece id="o24" papier="rayures" c="#1A2140" lum="#BFD6FF" ly={-700} k={0.4 + 0.6 * flash} />
            <Ob y={-430} z={-430}><Fenetre id="of24" w={560} h={640} ciel={flash > 0.3 ? ['#8FA9E6', '#DCE8FF'] : ['#0E1530', '#33457E']} carreaux={[2, 2]}><g transform="translate(110 -280)" opacity={flash}><Eclair s={0.9} /></g>
              <g transform="translate(-130 20) scale(0.62)" opacity={0.92}><Perso sexe="h" ombre={0.97} haut="#0B0F22" bas="#0B0F22" peau="#0B0F22" poil="#0B0F22" pose={souffle({ ...POSES.debout, torse: 10, bd: [70 + 16 * Math.sin(f * 0.5), 20] }, f, 1)} l={LUNE} /></g><g transform="translate(90 20) scale(0.6)" opacity={0.92}><Perso sexe="f" miroir ombre={0.97} haut="#0B0F22" bas="#0B0F22" peau="#0B0F22" poil="#0B0F22" pose={souffle({ ...POSES.debout, torse: 8, bd: [60 - 18 * Math.sin(f * 0.5), 40] }, f, 2)} l={LUNE} /></g></Fenetre></Ob>
            <Ob x={0} z={60} s={1.05}><Perso {...ELLE} enfant cheveux="queue" vue="dos" s={1.1} pose={souffle({ ...POSES.dosDroit, bd: [30, 150], bg: [30, 150], av: 0.9 }, f, 3)} l={LUNE} /></Ob>
          </Lieu>
          {/* le calme, un parapluie ouvert sous un ciel sans nuage */}
          <Lieu cam={cam} x={X.calme} portee={1700}>
            <Lune x={-240} y={-1180} z={-1600} r={150} /><Lueur x={-240} y={-1100} z={-1500} r={700} c="#A9BEEC" o={0.4} />
            {[0, 1, 2, 3].map((i) => <Ob key={i} y={20 + i * 26} z={-900 + i * 230}><Mer f={f} g={i * 3} a={7} v={0.5} w={5000} h={760} c={['#16275A', '#142352', '#121F4A', '#101A40'][i]} reflet="#A9BEEC" /></Ob>)}
            <Ob y={16} z={-20}><Ponton w={620} l={LUNE} /></Ob>
            <Ob y={2} z={0}><Perso {...ELLE} manteau vue="dos" temps={f} pose={souffle({ ...POSES.dosDroit, bd: [22, 124] }, f, 1)} l={LUNE} /></Ob><Ob x={122} y={-560} z={-4} rz={4}><Parapluie r={230} manche={210} c="#8A2F44" l={LUNE} /></Ob>
          </Lieu>
          {/* chercher le piège, puis craquer une allumette */}
          <Lieu cam={cam} x={X.sous} sol={<Flaque r={620} o={0.38} />}>
            <Piece id="s24" papier="losanges" c="#3A2838" lx={260} ly={-620} k={0.8} />
            <Ob x={240} z={-120}><Canape w={620} /></Ob><Ob x={300} y={-10} z={-60}><Perso {...LUI} miroir pose={souffle({ ...POSES.assis, tete: 6 }, f, 2)} l={LUMG} /></Ob>
            {f < T.dispute - 6 ? <Ob x={-200} z={50}><Perso {...ELLE} temps={f} pose={souffle({ h: 150, torse: 74, cou: 10, tete: -6 + 8 * Math.sin(f * 0.16), bd: [30, 20], bg: [6, 6], jd: [70, 96], jg: [30, 104], pg: 50, pd: 40 }, f, 1)} l={LUM} tient={<g transform="rotate(-8)"><rect x={-8} y={-12} width={64} height={24} rx={8} fill="#8E97B8" /><path d="M56 -16L330 -96V110L56 16Z" fill="#FFF0CC" opacity={0.28} /></g>} /></Ob>
              : <Ob x={-180} z={50}><Perso {...ELLE} temps={f} pose={souffle({ ...POSES.debout, bd: [58, 52], tete: 4 }, f, 1)} l={LUM} tient={<g transform="translate(6 6) rotate(14)"><Allumette f={f} k={feu} /></g>} /></Ob>}
            <Lueur x={0} y={-690} z={70} r={300} o={0.75 * feu} />
            {nuee > 0 && <><Nuage x={190} y={-900} z={-40} s={0.8 * nuee} c="#3A3F62" o={nuee} g={3} /><Ob x={210} y={-760} z={-20} s={0.34} o={nuee * Math.max(0, Math.sin(f * 0.5)) ** 6}><Eclair /></Ob></>}
          </Lieu>
          {/* poser les sacs */}
          <Lieu cam={cam} x={X.sacs} portee={1700} sol={<Flaque r={640} o={0.44} c="#FFB88A" />}>
            <Lueur y={-420} z={-900} r={1300} o={0.4 * droit} c="#FFB88A" />
            {[0, 1].map((i) => <Ob key={i} y={-20 + i * 14} z={-900 + i * 200}><Mer f={f} g={i * 5} a={6} v={0.4} w={5200} h={420} c={['#4A3A6A', '#2E2A58'][i]} reflet="#FFC9A0" /></Ob>)}
            <Ob><Perso {...ELLE} vue="dos" temps={f} vent={8 * droit} pose={souffle(melangePose({ ...POSES.dosDroit, torse: 0, tete: 0, bd: [18, 6], bg: [18, 6], jd: [6, 10], jg: [6, 10] }, { ...POSES.dosDroit, bd: [10, 4], bg: [10, 4] }, droit), f, 1)} l={LUM} s={mix(0.94, 1, droit)} /></Ob>
            {[[-128, -300, -340, 0.8, '#5A3A34'], [128, -300, 330, 0.86, '#34588E'], [-96, -520, -230, 0.6, '#5E7A6A'], [96, -520, 220, 0.62, '#8A5A7E']].map(([x, y, x2, s, c], i) => <Ob key={i} x={mix(Number(x), Number(x2), n[i])} y={mix(Number(y) + 210 * Number(s), 0, n[i])} z={40 + i * 6 + 40 * n[i]} rz={(i % 2 ? 1 : -1) * 6 * (1 - n[i])} s={Number(s)}><Valise c={String(c)} /></Ob>)}
          </Lieu>
          {Math.abs(cam.x - X.orage) < 700 ? <Pluie cam={cam} f={f} x={cam.x} n={26} o={0.12} /> : <Poussieres cam={cam} f={f} x={cam.x} o={0.5} />}
        </>
      );
    }}
  </Film>
);
