// Lignes dites trop vite pour être lues (la règle de scripts/controle.py), avant tout rendu : node outils/vite.mjs [e18 …]
import { build } from 'esbuild';
import fs from 'node:fs';
const ids = process.argv.slice(2).length ? process.argv.slice(2) : fs.readdirSync('src/videos').filter((d) => /^e\d\d$/.test(d) && fs.existsSync(`src/videos/${d}/cues.ts`)).sort();
let mal = 0;
for (const id of ids) {
  const sortie = `.travail/vite-${id}.mjs`;
  await build({ stdin: { contents: `export { PLAN, MOTS, T_FIN } from './src/videos/${id}/cues';`, resolveDir: '.', loader: 'ts' }, bundle: true, format: 'esm', platform: 'node', outfile: sortie, logLevel: 'error' });
  const { PLAN, MOTS, T_FIN } = await import(process.cwd() + '/' + sortie + `?${Date.now()}`);
  for (const l of PLAN) {
    const t = MOTS.slice(l.de, l.a + 1).map((m) => m.t).join(' '), d = (Math.min(l.fin, T_FIN) - l.debut) / 30; // 28 signes par seconde au plus
    if (t.length > 28 * d) { mal++; console.log(`${id} ${(l.debut / 30).toFixed(1)} s : ${t.length} signes en ${d.toFixed(2)} s : « ${t} »`); }
  }
}
console.log(mal ? `${mal} ligne(s) trop rapide(s)` : `${ids.length} vidéos : toutes les lignes se lisent.`);
process.exitCode = mal ? 1 : 0;
