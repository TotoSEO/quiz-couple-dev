import React from 'react';
import * as q from './cues';
import { T, X } from './cues';
import { bosse, ease, Film, hasard, Lieu, mix, Ob, prog, type PropsCadre } from '../../nuit/film';
import { ciel, CIELS } from '../../nuit/tournage';
import { Etoiles, Flaque, Lueur, Poussieres } from '../../nuit/ambiance';
import { Ampoule, Fenetre, Horloge, Lit, LitDessus, Table, Tasse } from '../../nuit/interieur';
import { Relief } from '../../nuit/exterieur';
import { Piece } from '../../nuit/pieces';
import { Icone, Notif, Papillon } from '../../nuit/objets2';
import { melangePose, Perso, POSES, souffle } from '../../nuit/perso';
import { Forme, LUM, LUMG, LUNE, rect } from '../../nuit/trait';

const COLLE = (f: number, t: number) => prog(f, t - 8, 11, ease.back);
/** Un matin parmi 365 : une petite fenêtre où le soleil se lève. */
const Matin: React.FC<{ i: number; u: number }> = ({ i, u }) => <g><rect x={-62} y={-78} width={124} height={156} rx={10} fill="#10142E" stroke="#3A4478" strokeWidth={5} /><g opacity={u}><rect x={-57} y={-73} width={114} height={146} rx={7} fill={['#6A4A7E', '#8A4F5E', '#4A5F9E', '#7E5A46'][i % 4]} /><circle cy={mix(70, 8 + 22 * hasard(i), u)} r={26} fill="#FFD9A0" /><rect x={-57} y={34} width={114} height={39} fill="#1E2348" /></g><path d="M0 -78V78M-62 -4H62" stroke="#232743" strokeWidth={6} /></g>;

export const Video: React.FC<PropsCadre> = (p) => (
  <Film {...p} q={q} ciel={(f) => ciel(f, [[0, CIELS.nuit], [T.nul, CIELS.profond], [T.demain, CIELS.aube], [T.joie, CIELS.chaud], [T.colere, CIELS.chambre], [T.jours, CIELS.profond], [T.an, CIELS.aube]], 20)} derriere={(f, cam) => <Etoiles cam={cam} f={f} o={0.5 * (1 - prog(f, T.demain - 20, 20)) + 0.6 * prog(f, T.jours - 10, 20) * (1 - prog(f, T.an - 8, 20))} />}>
    {(f, cam) => {
      const penche = prog(f, T.baise - 14, 26, ease.std), mot = prog(f, T.voici - 6, 26, ease.std), leve = prog(f, T.demain - 6, 90, ease.std);
      const dome = prog(f, T.voila + 2, 26, ease.std), bisou = prog(f, T.colere + 26, 26, ease.std), danse = Math.sin(f * 0.11), an = prog(f, T.an - 20, 90, ease.std);
      const arrive = (t: number, d = 24) => prog(f, t, d, ease.in);
      return (
        <>
          {/* le mur des résolutions */}
          <Lieu cam={cam} x={X.mur} sol={<Flaque r={620} o={0.34} />}>
            <Piece id="m17" papier="briques" c="#2A2342" lx={0} ly={-760} k={0.8} r={820} motif={0.24} />
            <Lueur y={-820} z={-380} r={620} o={0.4} />
            <Ob x={90} y={-1080} z={-200}><Ampoule fil={500} abat /></Ob>
            <Ob x={90} y={-690} z={-440}><Forme d={rect(-340, -300, 680, 600, 14)} c="#6A4630" l={LUM} /><rect x={-316} y={-276} width={632} height={552} rx={6} fill="#241B2E" /><text y={-196} textAnchor="middle" fontFamily="Fraunces" fontWeight={700} fontSize={92} fill="#F4E6D0">2027</text></Ob>
            {([['haltere', T.corps, -110, -4, '#E8B45E'], ['piece', T.argent, 90, 3, '#D98C6A'], ['mallette', T.metier, 290, -2, '#8FA9D8']] as const).map(([t, k, x, r, c]) => { const u = COLLE(f, k); return u <= 0 ? null : <Ob key={t} x={x} y={-620 - 90 * (1 - u)} z={-420 + 90 * (1 - u)} o={Math.min(1, u * 2)}><Papillon rz={r + 14 * (1 - u)} w={176} c={c}><Icone t={t} s={0.95} /></Papillon></Ob>; })}
            {/* une quatrième place, vide */}
            <Ob x={90} y={-466} z={-424} o={0.5 + 0.2 * Math.sin(f * 0.1)}><path d="M-80 -40H80V60H-80Z" fill="none" stroke="#FFE3BF" strokeWidth={4} strokeDasharray="14 12" opacity={prog(f, T.metier + 14, 14)} /></Ob>
            <Ob x={-230}><Perso sexe="h" vue="dos" haut="#34588E" pose={souffle(melangePose({ ...POSES.dosDroit, tete: -3 }, { ...POSES.dosDroit, bd: [f < T.argent - 6 ? 158 : f < T.metier - 4 ? 138 : 122, -6], torse: f > T.metier - 6 ? 9 : 4, tete: 6 }, Math.max(0, bosse(f, T.corps - 18, 26), bosse(f, T.argent - 14, 26), bosse(f, T.metier - 14, 30))), f, 1)} l={LUM} /></Ob>
          </Lieu>
          {/* la personne qui dort à côté */}
          <Lieu cam={cam} x={X.lit}>
            <Lueur y={-520} z={-200} r={900} c="#5D78B8" o={0.3} /><Lueur x={150} y={-640} z={40} r={300} o={0.5 * mot} />
            <Ob y={-420} s={0.86} rz={-3}><LitDessus f={f} ecart={0.62} dos couette="#33305E" /></Ob>
            {/* un tout petit mot, qui se pose sur l'oreiller */}
            <Ob x={mix(-420, 140, mot)} y={mix(-1240, -700, mot) + 5 * Math.sin(f * 0.07)} z={80} rz={mix(-40, -6, mot)} s={0.42} o={prog(f, T.voici - 8, 8)}><Papillon w={190} c="#F2C878"><Icone t="coeur" s={1.2} c="#8A2F3E" e={11} /></Papillon></Ob>
          </Lieu>
          {/* demain matin */}
          <Lieu cam={cam} x={X.aube} sol={<><Flaque x={60} r={700} o={0.34} c="#FFB88A" /></>}>
            <Piece id="a17" papier="lambris" c="#3A2A44" lx={240} ly={-760} k={0.5 + 0.5 * leve} lum="#FFB88A" r={900} />
            <Ob x={230} y={-560} z={-440}><Fenetre id="f17" w={400} h={520} ciel={['#4A4A86', '#F0A070']} rideau={0.6} cr="#6A4A62"><circle cy={mix(-20, -190, leve)} r={74} fill="#FFE3B0" /><path d="M-240 0V-90Q-80 -150 40 -80T240 -100V0Z" fill="#3A2F58" /></Fenetre></Ob>
            <Lueur x={230} y={-760} z={-420} r={760} o={0.5 * leve} c="#FFB88A" />
            <Ob x={60}><Lit w={940} f={f} couette="#5A3F66" l={LUM}>
              <g transform={`translate(196 ${-262 + 2 * Math.sin(f * 0.05)}) rotate(-88)`}><Perso sansJambes sexe="f" cheveux="long" haut="#A8485E" l={LUM} pose={{ ...POSES.debout, cou: 4, tete: 4, bd: [-4, 0], bg: [-6, 0] }} /></g>
              <Perso x={-150} miroir sexe="h" haut="#34588E" pose={souffle(melangePose({ h: 262, torse: -6, cou: 4, tete: 4, bd: [10, 60], bg: [14, 60], jd: [88, 4], jg: [84, 6] }, { h: 262, torse: 58, cou: 18, tete: 10, bd: [44, 30], bg: [30, 30], jd: [88, 4], jg: [84, 6] }, penche), f, 1)} l={LUMG} />
            </Lit></Ob>
            <Ob x={-560} z={60}><Table w={200} h={250} /></Ob>
            {/* le téléphone attend, il vibre */}
            <Ob x={-560 + 3 * Math.sin(f * 2.4) * (f > T.avant ? 1 : 0)} y={-286} z={64}><g transform="scale(1 0.42) rotate(-8)"><rect x={-70} y={-60} width={140} height={120} rx={18} fill="#DCE8FF" stroke="#10131F" strokeWidth={9} /></g></Ob><Lueur x={-560} y={-320} z={70} r={190} c="#BFD6FF" o={0.6 * prog(f, T.avant - 6, 10)} />
            {/* une bulle de calme, et tout ce qui frappe dehors */}
            {dome > 0 && <Ob x={-230} y={-330} z={190} s={dome}><circle r={410} fill="#FFD9A0" fillOpacity={0.05} stroke="#FFE3BF" strokeWidth={6} strokeOpacity={0.7} /><path d="M-296 -222A370 370 0 0 1 -90 -358" fill="none" stroke="#FFF6EA" strokeWidth={10} strokeLinecap="round" opacity={0.6} /></Ob>}
            {([['journal', T.infos - 8, 1, -0.4], ['cloche', T.infos + 4, 1, 0.5], ['mail', T.mails - 8, -1, -0.3], ['mail', T.mails + 2, -1, 0.5], ['gens', T.monde - 6, 1, -0.1], ['eclair', T.monde + 6, -1, 0.05], ['cloche', T.monde + 16, 1, 0.75], ['gens', T.monde + 24, -1, -0.7], ['mail', T.monde + 30, 1, -0.75]] as const).map(([t, k, s, a], i) => { const u = arrive(k), r = prog(f, k + 24, 34, ease.out); if (u <= 0) return null; const R = mix(1050, 456, u) + 110 * r; return <Ob key={i} x={-230 + s * Math.cos(a) * R} y={-330 + Math.sin(a) * R * 1.1 + 80 * r * r} z={200} rz={s * 24 * r} s={0.66} o={Math.min(1, u * 3) * (1 - 0.55 * r)}><Notif t={t} c={i % 2 ? '#3A2A5E' : '#24346E'} /></Ob>; })}
          </Lieu>
          {/* quand tout va bien */}
          <Lieu cam={cam} x={X.joie} sol={<Flaque r={600} o={0.44} />}>
            <Piece id="j17" papier="carrelage" c="#38242E" lum="#FFB870" k={0.85} ly={-800} motif={0.2} />
            <Lueur y={-780} z={-120} r={620} o={0.44} />
            <Ob x={-360} z={-320}><Forme d={rect(-170, -330, 340, 330, 10)} c="#4A3038" l={LUM} /><Forme d={rect(-190, -350, 380, 26, 8)} c="#6A4A4A" l={LUM} /></Ob><Ob x={-420} y={-350} z={-300}><Tasse f={f} k={1} s={0.9} /></Ob><Ob x={-300} y={-350} z={-300}><Tasse f={f + 20} k={1} s={0.9} c="#4A6A8A" /></Ob>
            <Ob x={350} y={-560} z={-440}><Fenetre id="g17" w={260} h={360} ciel={['#4A5F9E', '#F0B080']} carreaux={[2, 2]} /></Ob>
            <Ob x={-72 + 14 * danse} rz={2.5 * danse}><Perso sexe="f" cheveux="long" robe haut="#B0506A" temps={f} vent={10 * danse} pose={{ ...POSES.etreint, tete: 2 + 8 * prog(f, T.joie + 10, 20, ease.std) }} l={LUM} /></Ob>
            <Ob x={72 + 14 * danse} rz={2.5 * danse} z={-16}><Perso sexe="h" miroir haut="#3A6098" pose={{ ...POSES.etreint, cou: 8, tete: 14 }} l={LUMG} /></Ob>
          </Lieu>
          {/* et quand on est encore un peu fâché */}
          <Lieu cam={cam} x={X.colere} sol={<Flaque r={520} o={0.26} c="#7F9BE0" />}>
            <Piece id="c17" papier="rayures" c="#20244A" lum="#7F9BE0" lx={-300} k={0.6} />
            <Ob x={330} y={-880} z={-440}><Horloge r={92} heure={7.1} l={LUNE} /></Ob>
            <Ob x={mix(-120, -104, bisou)}><Perso sexe="f" cheveux="long" haut="#8A3A54" temps={f} miroir pose={souffle({ ...POSES.brasCroises, torse: -3, cou: -2, tete: mix(-10, 2, bisou) }, f, 1)} l={LUNE} /></Ob>
            <Ob x={mix(150, 66, bisou)}><Perso sexe="h" miroir={bisou > 0.02} haut="#34588E" pose={souffle(melangePose({ ...POSES.brasCroises, torse: -3 }, { ...POSES.debout, torse: 9, cou: 14, tete: 8, bd: [16, 60], bg: [10, 40] }, bisou), f, 2)} l={bisou > 0.4 ? LUMG : LUNE} /></Ob>
            <Lueur x={-40} y={-610} z={40} r={260} o={0.7 * prog(f, T.colere + 44, 18)} />
          </Lieu>
          {/* 365 matins */}
          <Lieu cam={cam} x={X.jours} portee={1600}>
            <Lueur y={-430} z={-200} r={1300} o={0.34 * prog(f, T.jours, 60)} c="#FFB88A" />
            {Array.from({ length: 91 }, (_, i) => { const c = (i % 13) - 6, r = Math.floor(i / 13) - 3, d = Math.hypot(c, r * 1.25); return <Ob key={i} x={c * 146} y={-430 + r * 182} z={-30 * d}><Matin i={i} u={prog(f, T.jours - 4 + d * 7, 12, ease.out)} /></Ob>; })}
          </Lieu>
          {/* un an plus tard */}
          <Lieu cam={cam} x={X.colline} portee={1700} sol={<Flaque r={560} o={0.4} c="#FFB88A" />}>
            <Lueur y={mix(-120, -520, an)} z={-1300} r={1500} o={0.7} c="#FF9A5E" /><Ob y={mix(120, -430, an)} z={-1250}><circle r={250} fill="#FFE3B0" /></Ob>
            <Ob z={-1000} y={120}><Relief w={4600} h={420} g={3} c="#4A3560" l={LUM} /></Ob><Ob z={-600} y={150}><Relief w={3800} h={260} g={9} c="#2E2850" l={LUM} /></Ob>
            <Ob x={-52}><Perso sexe="f" vue="dos" cheveux="long" haut="#A8485E" temps={f} vent={8} pose={souffle({ ...POSES.dosDroit, torse: 4, tete: mix(4, 18, an) }, f, 1)} l={LUM} /></Ob>
            <Ob x={58} z={-8}><Perso sexe="h" vue="dos" haut="#34588E" pose={souffle({ ...POSES.dosDroit, torse: -3, tete: mix(-2, -12, an), bg: [16, 30] }, f, 2)} l={LUMG} /></Ob>
          </Lieu>
          <Poussieres cam={cam} f={f} x={cam.x} o={0.55} />
        </>
      );
    }}
  </Film>
);
