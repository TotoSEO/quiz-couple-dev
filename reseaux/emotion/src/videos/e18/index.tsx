import React from 'react';
import * as q from './cues';
import { T, X } from './cues';
import { ease, Film, hasard, Lieu, mix, Ob, prog, type PropsCadre } from '../../nuit/film';
import { ciel, CIELS, type Ciel } from '../../nuit/tournage';
import { Etoiles, Faisceau, Flaque, Lueur, Lune, Pluie, Poussieres } from '../../nuit/ambiance';
import { Banc, Immeubles, Lampadaire, Relief, Roue, Voiture } from '../../nuit/exterieur';
import { Buste, Habitacle, Icone, Poudre, VoitureFace } from '../../nuit/objets2';
import { souffle } from '../../nuit/perso';
import { Forme, LUM, LUMG, LUNE, rect } from '../../nuit/trait';

const ETE: Ciel = ['#0C1036', '#4A2F6E', '#101230'];
/** Les notes d'une chanson chantée faux : elles sortent de la vitre et partent avec le vent. */
const Notes: React.FC<{ f: number; de: number; n?: number }> = ({ f, de, n = 12 }) => <g>{Array.from({ length: n }, (_, i) => { const u = (f - de - i * 7) / 52; return u <= 0 || u >= 1 ? null : <g key={i} transform={`translate(${-60 - 620 * u} ${-250 - 190 * u * (0.4 + hasard(i)) + 26 * Math.sin(u * 9 + i)}) rotate(${(hasard(i + 2) - 0.5) * 60}) scale(${0.7 + 0.6 * hasard(i + 5)})`} opacity={Math.min(1, 5 * u) * (1 - u)}><Icone t="note" c={i % 3 ? '#FFD9A0' : '#F08AA0'} e={9} /></g>; })}</g>;

export const Video: React.FC<PropsCadre> = (p) => (
  <Film {...p} q={q} ciel={(f) => ciel(f, [[0, CIELS.profond], [T.vitres, ETE], [T.emporte, CIELS.orage], [T.nuit, ETE]], 12)} derriere={(f, cam) => <Etoiles cam={cam} f={f} o={f > T.vitres - 6 && f < T.emporte ? 0.9 : 0.8 * prog(f, T.nuit - 6, 20)} />}>
    {(f, cam) => {
      const part = prog(f, T.emporte + 8, 46, ease.std), seul = f > T.emporte - 14 && f < T.nuit, chante = 0.5 + 0.5 * Math.sin(f * 0.42), rire = Math.sin(f * 0.6), elle = f > T.rit - 6 ? prog(f, T.rit - 6, 16, ease.out) : 0;
      const lum = prog(f, T.conduit - 8, 22, ease.std), eteint = prog(f, T.siege - 8, 30, ease.std), gliss = (k: number, l: number) => -(((f * k) % l) + l) % l;
      return (
        <>
          {/* deux heures du matin, vu de la banquette arrière */}
          <Lieu cam={cam} x={X.dedans}>
            <Lueur y={-330} z={-60} r={760} o={0.26} c={seul ? '#7F9BE0' : '#FFB067'} />
            <Ob y={-520} s={0.96}>
              <Habitacle f={f} v={seul ? 0.45 : 1.15} ciel={seul ? ['#0A0F20', '#2A3658'] : ['#0C1036', '#5A3478']} heure={seul ? '9:40' : '2:00'} k={seul ? 0.4 : 1}
                dehors={!seul && <circle cx={210} cy={-250} r={44} fill="#F3EBD8" opacity={0.9} />}
                chauffeur={<Buste vue="dos" sexe="f" cheveux="long" haut="#A8485E" temps={f} y={420} s={0.92} pose={souffle({ torse: seul ? 0 : 2, tete: seul ? mix(0, 13, prog(f, T.vide - 6, 26, ease.std)) : 5 + 5 * Math.sin(f * 0.16), bd: [30, -10], bg: [58, 60] }, f, 1)} l={seul ? LUNE : LUM} />}
                passager={(!seul || part < 1) && <g opacity={seul ? 1 - part : 1}><Buste vue="dos" sexe="h" haut="#34588E" y={430} s={0.96} pose={souffle({ torse: -2, tete: -6 + 6 * Math.sin(f * 0.16 + 1), bd: [20, 10], bg: [12, 10] }, f, 2)} l={seul ? LUNE : LUM} /></g>} />
              {seul && <g transform="translate(262 210)"><Poudre u={prog(f, T.emporte + 8, 90, (t) => t)} h={430} w={210} c="#BFD6FF" n={90} /></g>}
              {seul && <Lumiere o={prog(f, T.vide, 24)} />}
            </Ob>
          </Lieu>
          {/* vitres baissées */}
          <Lieu cam={cam} x={X.route} portee={1700} sol={<Flaque x={60} r={700} o={0.24} />}>
            <Lune x={-330} y={-1060} z={-1500} r={120} />
            <Ob x={gliss(0.5, 900) + 450} z={-1200} y={120}><Relief w={5600} h={460} g={4} c="#1C1E48" /></Ob><Ob x={gliss(1.6, 1000) + 500} z={-800} y={140}><Relief w={5000} h={240} g={11} c="#141636" /></Ob>
            <Ob x={gliss(26, 1100) + 550} z={-190}><g>{[-1650, -550, 550, 1650].map((x) => <g key={x} transform={`translate(${x} 0)`}><Lampadaire h={820} /></g>)}</g></Ob>
            <Ob y={4} z={30}><rect x={-1700} y={0} width={3400} height={10} fill="#8E97B8" opacity={0.35} /></Ob>
            <Ob y={92} x={gliss(30, 340)} z={160}><g>{Array.from({ length: 14 }, (_, i) => <rect key={i} x={-1900 + i * 340} y={0} width={170} height={13} rx={6} fill="#FFE3BF" opacity={0.55} />)}</g></Ob>
            <Ob s={1.42} y={10}>
              <Voiture f={f} v={1.3} c="#A23A4C" />
              {/* vitres baissées : on les voit chanter */}
              <g><path d="M-196 -160C-164 -214 -124 -238 -56 -240L-56 -160Z M-32 -240C46 -240 90 -214 132 -160L-32 -160Z" fill="#141A3A" /><clipPath id="v18"><path d="M-196 -160C-164 -214 -124 -238 -56 -240L-56 -160Z M-32 -240C46 -240 90 -214 132 -160L-32 -160Z" /></clipPath>
                <g clipPath="url(#v18)"><g transform="translate(34 -152) scale(0.42)"><Buste sexe="f" cheveux="long" haut="#A8485E" temps={f} vent={46 + 12 * Math.sin(f * 0.3)} pose={{ torse: 6, cou: -4, tete: -16 + 10 * chante, bd: [66, 14] }} y={150} l={LUM} /></g><g transform="translate(-126 -152) scale(0.42)"><Buste sexe="h" haut="#34588E" pose={{ torse: 2, cou: -4, tete: -12 + 12 * (1 - chante), bd: [30, 40] }} y={150} l={LUM} /></g></g></g>
              {/* une main dehors, qui joue avec le vent */}
              <g transform={`translate(-150 -172) rotate(${8 + 14 * Math.sin(f * 0.22)}) scale(0.62)`}><Forme d={rect(-128, -11, 130, 22, 11)} c="#34588E" l={LUM} /><Forme d={rect(-160, -9, 38, 18, 9)} c="#6E4A50" l={LUM} /></g>
              <Notes f={f} de={T.chante - 12} n={14} />
            </Ob>
            <Ob x={470} y={-140} z={60}><path d="M0 0L900 -150V190Z" fill="#FFE9C0" opacity={0.13} /></Ob>
          </Lieu>
          {/* les anciens endroits, un par un */}
          <Lieu cam={cam} x={X.lieux} portee={2000} sol={<Flaque x={60} r={620} o={0.18} c="#7F9BE0" />}>
            <Ob x={(T.lieux - f) * 3} z={-900}><Immeubles w={5200} haut={900} g={14} allumees={0.12} c="#0F1430" /></Ob>
            <Ob x={(T.lieux - f) * 11 + 260} z={-220}>
              <g><Lampadaire h={760} k={0.5} /><g transform="translate(300 0)"><Banc w={420} l={LUNE} c="#2E2A3E" /></g><g transform="translate(300 0)" opacity={0.28}><path d="M-60 -160v-150m60 150v-150" stroke="#FFD9A0" strokeWidth={56} strokeLinecap="round" /></g></g>
              <g transform="translate(1250 -420)"><Roue f={f * 0.3} r={330} /></g>
              <g transform="translate(2050 0)"><Forme d={rect(-260, -430, 520, 430, 8)} c="#2A2540" l={LUNE} /><rect x={-210} y={-300} width={270} height={210} rx={6} fill="#FFC98A" opacity={0.5} /><Forme d={rect(96, -300, 120, 300, 6)} c="#3A2A3E" l={LUNE} /><text x={0} y={-356} textAnchor="middle" fontFamily="Fraunces" fontWeight={700} fontSize={52} fill="#FFD9A0" opacity={0.8}>cinema</text></g>
            </Ob>
            <Ob s={1.18} y={16}><Voiture f={f} v={0.5} c="#6E2C3C" phares={0.8} l={LUNE} /><g clipPath="url(#v19)"><clipPath id="v19"><path d="M-32 -240C46 -240 90 -214 132 -160L-32 -160Z" /></clipPath><g transform="translate(34 -152) scale(0.42)"><Buste sexe="f" cheveux="long" haut="#8A3A54" pose={{ torse: 2, tete: -8, bd: [66, 14] }} y={150} l={LUNE} /></g></g></Ob>
          </Lieu>
          {/* la même nuit, vue de face */}
          <Lieu cam={cam} x={X.face} portee={1700} sol={<><Flaque r={760} o={0.4} /></>}>
            <Lune x={360} y={-1180} z={-1500} r={120} />
            <Ob z={-900} y={60}><Relief w={4600} h={420} g={5} c="#1C1E48" /></Ob>
            {Array.from({ length: 8 }, (_, i) => { const u = ((i + f * 0.02) % 8) / 8, z = -1500 + 1500 * (1 - u), s = i % 2 ? 1 : -1; return <Lueur key={i} x={s * 760} y={-900} z={z} r={170} o={0.7 * Math.sin(Math.PI * u)} />; })}
            <Ob y={-20}>
              <VoitureFace f={f} c="#A23A4C" phares={1}
                conducteur={<g><Buste vue="face" sexe="f" cheveux="long" haut="#C2506C" peau="#7E5454" temps={f} y={-190} s={0.98} pose={{ torse: 1.5 * rire * elle, tete: -4 + (5 + 4 * rire) * elle, bd: [16, 128], bg: [16, 128], av: 0.9 }} l={LUMG} /></g>}
                passager={<g opacity={1 - 0.62 * eteint}><Buste vue="face" sexe="h" haut="#34588E" y={-184} s={1} pose={{ torse: 0, tete: 5, bd: [8, 10], bg: [8, 10] }} l={LUNE} /></g>} />
            </Ob>
            <Lueur x={150} y={-500} z={30} r={mix(220, 420, lum)} o={0.25 * elle + 0.5 * lum} />
            {[-340, 340].map((x) => <React.Fragment key={x}><Lueur x={x} y={-258} z={50} r={300} o={0.55} c="#FFF0CC" /><Faisceau x={x} y={-240} z={48} h={560} a={90} b={520} o={0.16} c="#FFF0CC" /></React.Fragment>)}
          </Lieu>
          {seul && f < T.nuit ? <Pluie cam={cam} f={f} x={cam.x} n={50} o={0.22} /> : <Poussieres cam={cam} f={f} x={cam.x} o={0.5} />}
        </>
      );
    }}
  </Film>
);
/** La lumière du plafonnier sur le siège vide. */
const Lumiere: React.FC<{ o: number }> = ({ o }) => <path d="M262 -300L130 330H400Z" fill="#FFE9C0" opacity={0.09 * o} />;
