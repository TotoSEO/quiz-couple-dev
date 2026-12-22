#!/usr/bin/env node
// Relire des montages sans les fabriquer : une image par plan et par écran noir, dix par rangée -> out/<id>-apercu.jpg
//   node outils/apercu.mjs r03 r04 ...        (les plans en 360p, comme BROUILLON=1 ; une dizaine de secondes par reel)
// PYTHON et CHROMIUM : comme pour fabrique/rendre.mjs.
import { spawn, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { bundle } from '@remotion/bundler';
import { openBrowser, renderStill, selectComposition } from '@remotion/renderer';

process.chdir(path.join(path.dirname(fileURLToPath(import.meta.url)), '..'));
const ids = process.argv.slice(2), N = 10;
const file = async (taches, large) => { const reste = [...taches]; await Promise.all(Array.from({ length: large }, async () => { while (reste.length) await reste.shift()(); })); };

await file(ids.map((id) => () => new Promise((ok, ko) => {
  const p = spawn('node', ['fabrique/rendre.mjs', id], { env: { ...process.env, BROUILLON: '1', T: '2', ETAPES: 'telecharger,plans' } });
  let s = ''; p.stderr.on('data', (x) => { s += x; }); p.on('close', (c) => (c ? ko(new Error(`${id} : ${s.slice(-400)}`)) : ok()));
})), 3);

const navigateur = process.env.CHROMIUM ? { browserExecutable: process.env.CHROMIUM } : {};
// le projet empaqueté ne contient que les plans demandés : le dossier public garde ceux de tous les reels déjà relus
const serveUrl = await bundle({ entryPoint: './src/index.tsx', publicDir: './public', symlinkPublicDir: true });
const puppeteerInstance = await openBrowser('chrome', navigateur);
fs.mkdirSync('out', { recursive: true });
for (const id of ids) {
  const { film } = JSON.parse(fs.readFileSync(`reels/${id}.json`, 'utf8')), inputProps = { ...film, nom: id }, acc = film.accroches[0].a;
  const t = [...film.plans.map((p) => (p.a < acc - 0.01 ? p.de + Math.min(0.12, (p.a - p.de) / 2) : p.a <= acc + 0.01 ? p.a - 0.15 : (p.de + Math.min(p.a, film.fin)) / 2 + 0.1)), ...film.noirs.map((n) => n.a - 0.3), film.duree - 0.6].sort((a, b) => a - b);
  const composition = await selectComposition({ serveUrl, id: 'film', inputProps, puppeteerInstance, ...navigateur });
  const d = `.travail/apercus/${id}`;
  fs.rmSync(d, { recursive: true, force: true }); fs.mkdirSync(d, { recursive: true });
  await file(t.map((x, k) => () => renderStill({ composition, serveUrl, inputProps, puppeteerInstance, frame: Math.min(composition.durationInFrames - 1, Math.round(x * 24)), output: `${d}/${String(k).padStart(2, '0')}.jpg`, imageFormat: 'jpeg', jpegQuality: 85, scale: 0.2, ...navigateur })), 4);
  const r = spawnSync('ffmpeg', ['-v', 'error', '-y', '-i', `${d}/%02d.jpg`, '-vf', `tile=${N}x${Math.ceil(t.length / N)}`, '-frames:v', '1', '-q:v', '3', `out/${id}-apercu.jpg`], { encoding: 'utf8' });
  if (r.status) throw new Error(r.stderr);
  console.log(`${id} : ${t.length} images`);
}
await puppeteerInstance.close({ silent: true });
