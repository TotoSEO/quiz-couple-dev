import React from 'react';
import * as q from './cues';
import { T, X } from './cues';
import { borne, C, ease, Film, Lieu, mix, Ob, prog, type PropsCadre } from '../../nuit/film';
import { ciel, CIELS } from '../../nuit/tournage';
import { Etoiles, Flaque, Lueur, Poussieres, vacille } from '../../nuit/ambiance';
import { Ampoule, Assiette, Bougie, Canape, Chaise, Etagere, Fenetre, Gouttes, Horloge, Lampe, LitDessus, Photo, Plante, Porte, Table, Valise } from '../../nuit/interieur';
import { melangePose, Perso, POSES, souffle } from '../../nuit/perso';
import { LUM, LUMG, LUNE } from '../../nuit/trait';

export const Video: React.FC<PropsCadre> = (p) => (
  <Film {...p} q={q} ciel={(f) => ciel(f, [[0, CIELS.chaud], [T.nuit, CIELS.chambre], [T.vieux, CIELS.or], [T.porte, CIELS.chaud]])}>
    {(f, cam) => {
      const v = vacille(f), part = prog(f, T.porte + 20, 40), reste = prog(f, T.humain, 30, ease.std);
      return (
        <>
          {/* la table : deux personnes, une lumière */}
          <Lieu cam={cam} x={X.cuisine} sol={<Flaque r={700} o={0.4} />}>
            <Ob x={-330} y={-560} z={-420} s={1.05}><Fenetre id="f1" ciel={['#101A3C', '#33457E']}><Gouttes f={f} /></Fenetre></Ob>
            <Ob x={360} y={-620} z={-430}><Etagere n={2} w={380} g={2} /></Ob>
            <Ob x={480} y={-40} z={-400}><Plante f={f} p={0.7} /></Ob>
            <Lueur y={-760} z={-60} r={760} o={0.5 * v} />
            <Ob y={-905} z={0}><Ampoule abat fil={900} k={v} /></Ob>
            <Ob x={-265} z={-30}><Chaise /></Ob><Ob x={265} z={-30}><Chaise dossier="d" /></Ob>
            <Ob x={-250} z={0}><Perso sexe="f" cheveux="long" temps={f} pose={souffle({ ...POSES.assis, bd: [40, 44], cou: 6 }, f, 0)} l={LUM} /></Ob>
            <Ob x={250} z={0}><Perso sexe="h" miroir pose={souffle(melangePose(POSES.assis, POSES.assisPenche, prog(f, q.M('forgets'), 20)), f, 1)} l={LUMG} /></Ob>
            <Ob z={70}><Table w={400} h={262} /></Ob>
            <Ob x={-90} y={-276} z={90}><Assiette /></Ob><Ob x={90} y={-276} z={90}><Assiette /></Ob>
            <Ob y={-276} z={80} s={0.8}><Bougie f={f} h={90} /></Ob><Lueur y={-400} z={100} r={150} o={0.5 * v} c="#FFC36B" />
          </Lieu>
          {/* la nuit, dos à dos */}
          <Lieu cam={cam} x={X.lit}>
            <Lueur x={260} y={-560} z={-100} r={900} c="#5D78B8" o={0.3} />
            <Ob y={-330} z={0} s={0.92} rz={-3}><LitDessus f={f} ecart={1 - 0.55 * prog(f, q.M("And they'll"), 50)} dos={f < q.M('with you, too')} ecran="g" /></Ob>
            <Lueur x={-330} y={-600} z={60} r={230} c="#BFD6FF" o={0.4} />
          </Lieu>
          {/* quarante ans plus tard */}
          <Lieu cam={cam} x={X.vieux} sol={<Flaque r={760} o={0.4} />}>
            {[0, 1, 2, 3, 4, 5].map((i) => <Ob key={i} x={-420 + (i % 3) * 420} y={-1010 - Math.floor(i / 3) * -310 + (i % 2) * 30} z={-460} s={0.8 * prog(f, T.vieux + 14 + i * 7, 14, ease.back)}><Photo id={`v${i}`} fond={[['#37406B', '#8A5B50'], ['#5A3B50', '#C98A5A'], ['#26444A', '#8AA08A']][i % 3] as [string, string]}><g transform="translate(-34 150) scale(0.32)"><Perso sexe="f" cheveux={i > 3 ? 'chignon' : 'long'} age={i > 3} vue="dos" pose={POSES.dosDroit} /></g><g transform="translate(36 150) scale(0.32)"><Perso sexe="h" age={i > 3} vue="dos" pose={POSES.dosDroit} /></g></Photo></Ob>)}
            <Lueur x={420} y={-720} z={-80} r={640} o={0.6 * v} />
            <Ob x={450} z={-60}><Lampe k={v} /></Ob>
            <Ob z={0}><Canape w={840} /></Ob>
            <Ob x={-96} y={-20} z={40}><Perso sexe="f" cheveux="chignon" age temps={f} pose={souffle({ ...POSES.assis, h: 200, cou: 10, tete: 20 * prog(f, q.M("they've"), 30), torse: 8 }, f, 2)} l={LUM} /></Ob>
            <Ob x={86} y={-20} z={60}><Perso sexe="h" age pose={souffle({ ...POSES.assis, h: 200, torse: -3, bd: [28, 40] }, f, 3)} l={LUM} /></Ob>
          </Lieu>
          {/* la porte */}
          <Lieu cam={cam} x={X.porte} sol={<Flaque x={280} z={40} r={620} o={0.45} c="#FFD9A0" />}>
            <Lueur x={300} y={-420} z={-240} r={760} c="#FFD9A0" o={0.42} />
            <Ob x={300} z={-200}><Porte ouv={0.62 - 0.3 * reste} /></Ob>
            <Ob x={-420} y={-700} z={-260}><Horloge heure={9.3 + f * 0.002} /></Ob>
            <Ob x={mix(-40, 130, part) - 60 * reste} z={30}><Perso sexe="h" manteau miroir={reste > 0.5} pose={souffle(reste > 0.5 ? { ...POSES.debout, cou: 8, tete: 10 } : { ...POSES.porte, tete: 10 }, f, 1)} l={reste > 0.5 ? LUMG : LUM} tient={reste > 0.5 ? undefined : <g transform="translate(0 232) scale(0.8)"><Valise /></g>} /></Ob>
            {reste > 0.5 && <Ob x={190} z={60} s={0.8}><Valise /></Ob>}
            <Ob x={-330} z={20}><Perso sexe="f" cheveux="long" temps={f} pose={souffle(melangePose(POSES.brasCroises, POSES.tendMain, reste), f, 4)} l={LUM} /></Ob>
          </Lieu>
          <Poussieres cam={cam} f={f} x={cam.x} />
        </>
      );
    }}
  </Film>
);
