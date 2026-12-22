import React from 'react';
import * as q from './cues';
import { T, X } from './cues';
import { borne, bosse, ease, Film, Lieu, mix, Ob, prog, type PropsCadre } from '../../nuit/film';
import { ciel, CIELS } from '../../nuit/tournage';
import { Etoiles, Flaque, Lueur, Lune, Nuage, Pluie, Poussieres } from '../../nuit/ambiance';
import { Ampoule, Bougie, Chaise, Fenetre, Table } from '../../nuit/interieur';
import { Piece } from '../../nuit/pieces';
import { Arbre, Barque, Mer, Phare, Ponton, Relief } from '../../nuit/exterieur';
import { Eclair, Icone } from '../../nuit/objets2';
import { BarqueHaut, Bebe, Falot, Seau } from '../../nuit/objets3';
import { melangePose, Perso, POSES, souffle, squelette, type Pose, type PropsPerso } from '../../nuit/perso';
import { Forme, LUM, LUMG, LUNE, LUNEG, poly, rect } from '../../nuit/trait';

const ELLE = { sexe: 'f', cheveux: 'long', haut: '#B8584E' } satisfies PropsPerso;
const LUI = { sexe: 'h', haut: '#3A6A7E' } satisfies PropsPerso;
const NOIR = { haut: '#3C3A5C', bas: '#22203A' };
/** Une rame, tenue par le bout. */
const Aviron: React.FC<{ o?: number }> = ({ o = 1 }) => <g opacity={o} transform="rotate(-34)"><rect x={-6} y={-50} width={12} height={330} rx={5} fill="#C9A070" /><Forme d={rect(-20, 250, 40, 110, 16)} c="#C9A070" /></g>;
/** Rameur assis : u de −1 à 1, le coup de rame. */
const rame = (u: number): Pose => ({ ...POSES.assis, h: 96, torse: 10 + 16 * u, cou: 4, tete: 4, bd: [66 - 26 * u, 34 + 30 * u], bg: [60 - 26 * u, 38 + 30 * u], jd: [70, 74], jg: [64, 70] });

export const Video: React.FC<PropsCadre> = (p) => (
  <Film {...p} q={q} ciel={(f) => ciel(f, [[0, CIELS.orage], [T.calme + 4, CIELS.mer], [T.argent, CIELS.chaud], [T.mere, CIELS.orage], [T.bebe, CIELS.chambre], [T.bateau, CIELS.orage], [T.facile, CIELS.or], [T.matin, CIELS.mer], [T.calme2, CIELS.aube], [T.regarde, CIELS.crepuscule]])} derriere={(f, cam) => <Etoiles cam={cam} f={f} o={0.9 * Math.max(prog(f, T.calme, 20) * (1 - prog(f, T.argent - 10, 10)), 0.7 * prog(f, T.calme2 - 6, 16))} />}>
    {(f, cam) => {
      const paix = prog(f, T.calme - 8, 30, ease.std), a = mix(46, 5, paix), u = Math.sin(f * 0.17), roule = mix(9, 0.8, paix) * Math.sin(f * 0.11), eclair = (bosse(f, 1, 9) + bosse(f, 14, 4) + bosse(f, 40, 7)) * (1 - paix), dos = prog(f, T.calme + 6, 30, ease.std);
      const relais = prog(f, T.bebe + 26, 26, ease.std), jette = (g: number) => Math.sin(f * 0.16 + g), monte = (i: number) => prog(f, T.maison - 4 + i * 12, 14, ease.back), tour = 40 * Math.sin((f - T.matin) * 0.02) * 0 + prog(f, T.rame, T.calme2 - T.rame, (t) => t) * 150;
      return (
        <>
          {/* la tempête, puis le calme, sur la même mer */}
          <Lieu cam={cam} x={X.mer} portee={2200}>
            <Lune x={300} y={-1240} z={-1500} r={120} o={paix} />
            {[[-520, 260], [260, -100], [-60, 420]].map(([x, d], i) => <Nuage key={i} x={x + f * 0.8} y={-1050 + i * 90} z={-900 + i * 80} s={2.1} c="#232C44" o={1 - paix} g={i + 1} />)}
            <Lueur x={-420} y={-640} z={-720} r={900} c="#C9D8FF" o={0.75 * Math.min(1, eclair)} /><Ob x={-520} y={-640} z={-700} s={1.5} o={Math.min(1, eclair * 1.4)}><Eclair /></Ob>
            <Ob y={-190} z={-420}><Mer f={f} a={a} g={2} c="#1A2C5A" v={mix(2.6, 0.5, paix)} /></Ob><Ob y={-130} z={-200}><Mer f={f} a={a * 1.1} g={5} c="#162650" v={mix(3, 0.5, paix)} reflet={paix > 0.6 ? '#F3EBD8' : undefined} /></Ob>
            <Ob y={-120 + mix(56, 3, paix) * Math.sin(f * 0.13)} z={-60} rz={roule}>
              <g transform="translate(-160 6)"><Perso {...ELLE} sansJambes miroir={dos > 0.5} temps={f} vent={mix(16, 0, paix)} pose={dos > 0 ? souffle(melangePose(rame(u), { ...POSES.assis, h: 96, torse: 4, tete: 10, jd: [70, 74], jg: [64, 70], bd: [30, 40] }, dos), f, 1) : rame(u)} l={LUM} tient={<Aviron o={1 - dos} />} /></g>
              <g transform="translate(130 6)"><Perso {...LUI} sansJambes pose={dos > 0 ? souffle(melangePose(rame(u), { ...POSES.assis, h: 96, torse: 4, tete: 10, jd: [70, 74], jg: [64, 70], bd: [30, 40] }, dos), f, 2) : rame(u)} l={LUM} tient={<Aviron o={1 - dos} />} /></g>
              <Barque f={f} w={620} />
            </Ob>
            <Ob y={-20} z={60}><Mer f={f} a={a * 1.2} g={9} c="#0F1C40" v={mix(3.4, 0.5, paix)} /></Ob>
          </Lieu>
          {f < T.calme + 14 && <Pluie cam={cam} f={f} x={0} o={0.6 * (1 - paix)} n={120} pente={16} />}
          {/* plus d'argent : une assiette, deux fourchettes */}
          <Lieu cam={cam} x={X.table} sol={<Flaque r={480} o={0.42} />}>
            <Piece id="b30" papier="uni" c="#3E2A30" ly={-640} k={0.7} /><Ob y={-740} z={-30}><Ampoule fil={500} k={0.8} /></Ob><Lueur y={-700} z={-40} r={420} o={0.4} />
            <Ob x={-240} z={-30}><Chaise /></Ob><Ob x={240} z={-30}><Chaise dossier="d" /></Ob>
            <Ob x={-230}><Perso {...ELLE} temps={f} pose={souffle({ ...POSES.assis, torse: 14, cou: 6, tete: 8 + 4 * Math.sin(f * 0.1), bd: [44, 60 + 10 * Math.sin(f * 0.13)] }, f, 1)} l={LUM} /></Ob>
            <Ob x={230}><Perso {...LUI} miroir pose={souffle({ ...POSES.assis, torse: 14, cou: 6, tete: 8 + 4 * Math.sin(f * 0.1 + 2), bd: [44, 60 + 10 * Math.sin(f * 0.13 + 2)] }, f, 2)} l={LUMG} /></Ob>
            <Ob z={50}><Table w={420} h={272} /></Ob><Ob y={-288} z={60}><Forme d="M-100 -10C-70 16 70 16 100 -10Z" c="#8E97B8" /><path d="M-60 -14C-50 -50 -20 -34 -10 -50C10 -70 40 -36 60 -14Z" fill="#E8C070" /><path d="M-50 -18q20 -20 40 0t40 0t26 -2" stroke="#C99A4A" strokeWidth={6} fill="none" /></Ob>
            <Ob x={-150} y={-288} z={56} s={0.8}><Forme d={rect(-20, -90, 40, 90, 12) + rect(-9, -130, 18, 44, 5)} c="#3E6A52" /><g transform="translate(0 -126)"><Bougie f={f} h={50} /></g></Ob>
            {[0, 1, 2].map((i) => <Ob key={i} x={130 + i * 26} y={-292 - (i % 2) * 7} z={58}><ellipse rx={15} ry={6} fill="#D9A45E" /></Ob>)}
          </Lieu>
          {/* sa mère : un seul parapluie */}
          <Lieu cam={cam} x={X.tombe} portee={1700}>
            <Ob z={-800} y={40}><Relief w={4000} h={230} g={4} /></Ob><Lueur x={-100} y={-420} z={-300} r={620} c="#8FA6DC" o={0.3} /><Ob x={430} z={-220}><Arbre f={f} p={0} s={1.25} g={7} l={LUNE} /></Ob>
            <Ob x={-250} y={10} z={-150}><Forme d="M-120 0V-170C-120 -260 120 -260 120 -170V0Z" c="#5A6284" l={LUNE} /><path d="M-60 -150H60M-40 -116H40" stroke="#B9C4E6" strokeWidth={8} strokeLinecap="round" opacity={0.7} /></Ob><Ob x={-250} y={-6} z={-120} s={0.7}>{[-40, 0, 40].map((x) => <g key={x} transform={`translate(${x} 0) rotate(${x * 0.4})`}><path d="M0 0V-80" stroke="#4F8A5E" strokeWidth={7} /><path d="M-18 -76C-24 -110 0 -118 0 -90C0 -118 24 -110 18 -76C10 -66 -10 -66 -18 -76Z" fill="#F4EFE6" /></g>)}</Ob>
            <Ob x={4} z={40}><Perso {...ELLE} {...NOIR} vue="dos" temps={f} manteau pose={souffle({ ...POSES.dosDroit, torse: 4 + 3 * prog(f, T.equipe2 - 10, 30, ease.std), tete: 16 }, f, 1)} l={LUNE} /></Ob>
            <Ob x={164} z={44}><Perso {...LUI} {...NOIR} vue="dos" manteau pose={souffle({ ...POSES.dosDroit, torse: -3, tete: -8, bg: [mix(8, 26, prog(f, T.equipe2 - 10, 30, ease.std)), 12], bd: [24, -150] }, f, 2)} l={LUNEG} /></Ob>
            <Ob x={94} y={-700} z={46}><path d="M88 0V330" stroke="#8E97B8" strokeWidth={9} /><Forme d="M-270 40C-250 -110 -90 -170 10 -170C120 -170 270 -110 290 40C250 6 200 6 160 40C110 4 60 4 10 40C-40 4 -90 4 -140 40C-190 6 -230 6 -270 40Z" c="#2E3458" l={LUNE} /></Ob>
          </Lieu>
          {f > T.mere - 12 && f < T.bebe + 4 && <Pluie cam={cam} f={f} x={X.tombe} o={0.36} />}
          {/* un an sans dormir : ils se passent le bébé */}
          <Lieu cam={cam} x={X.bebe} sol={<Flaque r={460} o={0.32} />}>
            <Piece id="d30" papier="pois" c="#2A2E5C" ly={-600} k={0.7} lum="#C9D2FF" />
            <Ob x={-300} y={-560} z={-440}><Fenetre id="n30" w={260} h={380} rideau={0.6} cr="#4A4A82"><circle cx={20} cy={-280} r={36} fill="#F3EBD8" /></Fenetre></Ob>
            <Ob x={250} y={-760} z={-430}><Forme d={rect(-130, -56, 260, 104, 18)} c="#12142A" /><text y={20} textAnchor="middle" fontFamily="Texte" fontWeight={700} fontSize={70} fill="#FF7A6A">{`3:${String(7 + Math.floor((f - T.bebe) / 22)).padStart(2, '0')}`}</text></Ob>
            <Ob x={-190}><Perso {...ELLE} cheveux="chignon" haut="#8E97C8" temps={f} pose={souffle({ ...POSES.debout, torse: mix(2, 10, relais), cou: 8, tete: 14, bd: [mix(30, 62, relais), mix(76, 14, relais)], bg: [mix(26, 58, relais), mix(80, 18, relais)] }, f, 1)} l={LUM} /></Ob>
            <Ob x={190}><Perso {...LUI} haut="#6A7AA8" miroir pose={souffle({ ...POSES.debout, torse: mix(10, 2, relais), cou: 8, tete: 14, bd: [mix(62, 30, relais), mix(14, 76, relais)], bg: [mix(58, 26, relais), mix(18, 80, relais)] }, f, 2)} l={LUMG} /></Ob>
            <Ob x={mix(-106, 106, relais)} y={-372 + 8 * Math.sin(f * 0.14)} z={30} s={0.72}><Bebe f={f} /></Ob>
          </Lieu>
          {/* dans le même bateau, à écoper ensemble */}
          <Lieu cam={cam} x={X.eau} portee={2200}>
            <Nuage x={-300} y={-1000} z={-900} s={2.2} c="#232C44" g={2} /><Nuage x={420} y={-940} z={-860} s={1.9} c="#2A3450" g={5} />
            <Ob y={-190} z={-420}><Mer f={f} a={38} g={2} c="#1A2C5A" v={2.2} /></Ob><Ob y={-130} z={-200}><Mer f={f} a={42} g={5} c="#162650" v={2.6} /></Ob>
            <Ob y={-120 + 40 * Math.sin(f * 0.12)} z={-60} rz={5 * Math.sin(f * 0.1)}>
              {([[-140, ELLE, 0], [140, LUI, 3.1]] as const).map(([x, st, g], i) => { const j = jette(g), P: Pose = { h: 170, torse: 26 - 26 * j, cou: 6, tete: 8 - 10 * j, bd: [44 + 34 * j, 20], bg: [40 + 34 * j, 26], jd: [40, 60], jg: [-6, 40] }, m = squelette(P, 'profil', st).bd.main, s = i ? 1 : -1; return <g key={i} transform={`translate(${x} 60)`}><Perso {...st} sansJambes miroir={!i} temps={f} pose={P} l={i ? LUM : LUMG} /><g transform={`translate(${s * m[0]} ${m[1]})`}><Seau s={0.66} rz={s * (10 + 60 * borne(j))} plein={j < 0.4} /></g>{[0, 1, 2, 3, 4, 5].map((k) => { const w = borne(((f * 0.16 + g) % 6.283) / 6.283 * 2.4 - 0.35 - k * 0.03); return w <= 0 || w >= 1 ? null : <circle key={k} cx={s * (m[0] + 40 + (170 + 34 * k) * w)} cy={m[1] - 60 - (240 - 20 * k) * w + 620 * w * w} r={13 - k} fill="#9CC0F4" opacity={0.85} />; })}</g>; })}
              <Barque f={f} w={700} /><path d="M-280 -58Q-140 -76 0 -60T280 -58L250 -20H-250Z" fill="#4A78C8" opacity={0.75} />
            </Ob>
            <Ob y={-20} z={60}><Mer f={f} a={46} g={9} c="#0F1C40" v={3} /></Ob>
          </Lieu>
          {f > T.bateau - 10 && f < T.facile && <Pluie cam={cam} f={f} x={X.eau} o={0.5} pente={14} />}
          {/* puis tout devient facile : la maison grandit */}
          <Lieu cam={cam} x={X.facile} portee={2200} sol={<Flaque r={760} o={0.4} />}>
            <Lueur y={-300} z={-700} r={1200} o={0.4} /><Ob z={-900} y={40}><Relief w={4400} h={300} g={6} l={LUM} c="#3A2A44" /></Ob>
            {[0, 1, 2, 3].map((i) => { const k = i === 0 ? 1 : monte(i - 1), y = -i * 236, w = 460 + i * 90; return k <= 0 ? null : <Ob key={i} y={y + 60 * (1 - Math.min(1, k)) * -1} z={-120} o={Math.min(1, k * 2)}><Forme d={rect(-w / 2, -236, w, 236, 8)} c={['#5A4660', '#64506C', '#6E5A78', '#786484'][i]} />{Array.from({ length: 3 + i }, (_, c) => <g key={c} transform={`translate(${(c - (2 + i) / 2) * 120} -120)`}><rect x={-34} y={-54} width={68} height={104} rx={5} fill="#FFD28A" /><path d="M0 -54V50M-34 -4H34" stroke="#4A3448" strokeWidth={6} /></g>)}</Ob>; })}
            <Ob y={-236 * (1 + monte(0) + monte(1) + monte(2))} z={-110}><Forme d={poly([[-300 - 130 * monte(2), 0], [0, -170], [300 + 130 * monte(2), 0]])} c="#3A2A44" /></Ob>
            <Ob x={-330} y={-300} z={80} s={prog(f, T.emploi - 4, 12, ease.back) * 1.5} rz={-8}><Forme d={rect(-90, -70, 180, 140, 22)} c="#E8B45E" /><Icone t="mallette" /></Ob>
            <Ob x={250} z={60} s={0.52}><Perso {...ELLE} vue="dos" temps={f} pose={souffle({ ...POSES.dosDroit, tete: -4 }, f, 1)} l={LUM} /></Ob><Ob x={330} z={60} s={0.52}><Perso {...LUI} vue="dos" pose={souffle(POSES.dosDroit, f, 2)} l={LUMG} /></Ob>
          </Lieu>
          {/* vu d'en haut : chacun rame de son côté, et le bateau tourne */}
          <Lieu cam={cam} x={X.haut} portee={2200}>
            <Ob z={-40}><rect x={-1400} y={-1900} width={2800} height={2900} fill="#12234E" /></Ob><Lueur y={-430} z={-34} r={900} c="#6A8AD8" o={0.34} />
            {[0, 1, 2, 3, 4].map((i) => { const v = ((f * 0.6 + i * 50) % 250) / 250; return <Ob key={i} y={-430} z={-30} o={0.5 * (1 - v)}><ellipse rx={240 + 520 * v} ry={330 + 470 * v} fill="none" stroke="#A9C4FF" strokeWidth={5} /></Ob>; })}
            <Ob y={-430} rz={tour} s={1}><BarqueHaut a={26 * Math.sin(f * 0.16)} b={-26 * Math.sin(f * 0.16)} ca="#B8584E" cb="#3A6A7E" /></Ob>
            {[-1, 1].map((s) => <Ob key={s} y={-430} z={10} rz={tour} o={prog(f, T.sens - 6, 14)}><g transform={`translate(${s * 210} ${s * 120})`}><path d={`M0 ${s * 60}V${-s * 70}M-30 ${-s * 36}L0 ${-s * 72}L30 ${-s * 36}`} fill="none" stroke="#FFC36B" strokeWidth={13} strokeLinecap="round" strokeLinejoin="round" /></g></Ob>)}
          </Lieu>
          {/* le calme, le bon : un lac au lever du jour */}
          <Lieu cam={cam} x={X.lac} portee={2200}>
            <Ob x={120} y={-330} z={-1400}><circle r={110} fill="#FFD9A0" /></Ob><Lueur x={120} y={-330} z={-1390} r={700} o={0.5} /><Ob z={-1000} y={-100}><Relief w={4600} h={360} g={2} pic={0.8} c="#3A3560" l={LUM} /></Ob>
            <Ob y={-150} z={-420}><Mer f={f} a={3} g={2} c="#4A4878" v={0.4} reflet="#FFD9A0" /></Ob>
            <Ob y={-120} z={-20}><Ponton w={700} /></Ob>
            <Ob x={-78} y={-130} z={0}><Perso {...ELLE} vue="dos" sansJambes temps={f} pose={souffle({ ...POSES.dosDroit, h: 60, torse: 3, tete: 10, bd: [14, 6] }, f, 1)} l={LUM} /></Ob><Ob x={90} y={-130} z={0}><Perso {...LUI} vue="dos" sansJambes pose={souffle({ ...POSES.dosDroit, h: 60, torse: 0, tete: -4, bg: [16, 6] }, f, 2)} l={LUMG} /></Ob>
            <Ob y={40} z={120}><Mer f={f} a={4} g={9} c="#232548" v={0.4} /></Ob>
          </Lieu>
          {/* où est-ce qu'on va ? */}
          <Lieu cam={cam} x={X.ou} portee={2300}>
            <Ob x={330} y={-190} z={-900} s={0.8}><Phare /></Ob><Lueur x={330} y={-860} z={-890} r={360} o={0.7 * prog(f, T.ou - 12, 24)} />
            <Ob y={-180} z={-420}><Mer f={f} a={5} g={2} c="#2C2F66" v={0.5} reflet="#FFC98A" /></Ob>
            <Ob x={mix(-30, 20, prog(f, T.regarde, 90))} y={-120 + 4 * Math.sin(f * 0.06)} z={-60} rz={0.8 * Math.sin(f * 0.05)}>
              <Barque f={f} w={620} />
              <g transform="translate(-150 4)"><Perso {...ELLE} sansJambes temps={f} pose={souffle({ ...POSES.assis, h: 96, torse: 8, tete: -2, jd: [70, 74], jg: [64, 70], bd: [44, 40] }, f, 1)} l={LUM} /></g><g transform="translate(150 4)"><Perso {...LUI} sansJambes miroir pose={souffle({ ...POSES.assis, h: 96, torse: 8, tete: mix(24, -2, prog(f, T.regarde + 20, 24, ease.std)), cou: mix(14, 0, prog(f, T.regarde + 20, 24, ease.std)), jd: [70, 74], jg: [64, 70], bd: [44, 40] }, f, 2)} l={LUMG} /></g>
              <g transform="translate(4 -330)"><Falot f={f} k={0.8} s={0.6} /></g><path d="M4 -330V-420H-4" stroke="#5A3B38" strokeWidth={8} fill="none" /><Forme d="M-290 -66C-250 0 250 0 290 -66L240 40H-240Z" c="#5A3B38" />
            </Ob>
            <Ob y={-10} z={60}><Mer f={f} a={6} g={9} c="#1B1D48" v={0.5} /></Ob>
          </Lieu>
          <Poussieres cam={cam} f={f} x={cam.x} o={0.4} />
        </>
      );
    }}
  </Film>
);
