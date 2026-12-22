// Aperçu des lignes à l'écran avant d'écrire une vidéo : node outils/lignes.mjs e02 "accent|accent"
import { build } from 'esbuild';
import fs from 'node:fs';
const [id, acc = '', ...avant] = process.argv.slice(2);
await build({ stdin: { contents: `import { tourner } from './src/nuit/tournage'; import d from './src/videos/${id}/mots.json'; const t = tourner(d, ${JSON.stringify(acc)}, { avant: ${JSON.stringify(avant)} }); console.log(t.PLAN.map((l) => t.MOTS.slice(l.de, l.a + 1).map((m) => m.t).join(' ') + ' [' + (l.debut / 30).toFixed(1) + ' ' + ((Math.min(l.fin, t.T_FIN) - l.debut) / 30).toFixed(1) + 's]').join('\\n'));`, resolveDir: '.', loader: 'ts' }, bundle: true, format: 'esm', platform: 'node', outfile: `.travail/lignes-${id}.mjs`, logLevel: 'error' });
await import(process.cwd() + `/.travail/lignes-${id}.mjs`);
