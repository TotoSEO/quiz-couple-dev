// Les repères de chaque vidéo se suivent-ils ? Une phrase dite deux fois donne sinon l'image de la première.
// node outils/ordre.mjs [ids] : signale un repère qui recule, une ambiance qui finit avant de commencer, un son hors du film,
// un bruitage ou une ambiance qui n'existe pas (le rendu s'arrêterait avant l'image).
import { readdirSync, existsSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { execFileSync } from 'node:child_process';
import { build } from 'esbuild';

const ids = process.argv.slice(2).length ? process.argv.slice(2) : readdirSync('src/videos').filter((d) => /^e\d\d$/.test(d)).sort();
mkdirSync('.travail/ordre', { recursive: true });
let fautes = 0;
const { sons, ambiances } = JSON.parse(execFileSync('python3', ['-c', `
import sys, json, re
sys.path.insert(0, 'scripts')
import sonlib
print(json.dumps({'sons': sonlib.Banque().noms(), 'ambiances': re.findall(r"^        '(\\w+)': lambda", open('scripts/ambiances.py', encoding='utf-8').read(), re.M)}))`], { encoding: 'utf8' }));
for (const id of ids) {
  if (!existsSync(`src/videos/${id}/cues.ts`)) continue;
  const sortie = join('.travail/ordre', `${id}.mjs`);
  await build({ entryPoints: [`src/videos/${id}/cues.ts`], bundle: true, format: 'esm', platform: 'node', outfile: sortie, logLevel: 'error', loader: { '.json': 'json' } });
  const q = await import(pathToFileURL(sortie).href), dit = (m) => { fautes++; console.log(`${id} : ${m}`); };
  let avant = -Infinity, nom = 'début';
  for (const [k, t] of Object.entries(q.T ?? {})) if (typeof t === 'number') { if (t < avant) dit(`${k} (${t}) recule après ${nom} (${avant})`); avant = t; nom = k; }
  for (const [a, d, f] of q.AMB ?? []) {
    if (f <= d) dit(`ambiance ${a} : ${d} → ${f}`);
    if (!ambiances.includes(a)) dit(`ambiance inconnue : ${a}`);
  }
  for (const [t, s] of q.SFX ?? []) {
    if (t < 0 || t > q.IMAGES) dit(`son ${s} à ${t}`);
    if (!sons.includes(s)) dit(`bruitage inconnu : ${s}`);
  }
}
console.log(fautes ? `${fautes} à regarder` : `${ids.length} vidéo(s) : repères dans l'ordre, sons connus`);
