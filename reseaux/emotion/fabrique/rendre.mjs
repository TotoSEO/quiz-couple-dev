#!/usr/bin/env node
// Fabrique un reel de bout en bout :   node fabrique/rendre.mjs <id>
//   1. télécharge les clips et les bruitages Mixkit (licence : usage commercial et réseaux sociaux permis, pas la redistribution
//      seule, d'où leur absence du dépôt) et le modèle du ralenti (RIFE, licence MIT, empreintes vérifiées) ;
//   2. prépare les plans (fabrique/plans.py), le son (fabrique/son.py), l'image (Remotion) ;
//   3. assemble out/<id>.mp4 et out/<id>.jpg (la couverture), et contrôle le résultat.
// PYTHON : l'interpréteur qui a fabrique/requirements.txt (python3 par défaut). CHROMIUM : un navigateur déjà installé.
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { bundle } from '@remotion/bundler';
import { renderMedia, renderStill, selectComposition } from '@remotion/renderer';

const RACINE = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
process.chdir(RACINE);
const id = process.argv[2];
if (!/^r\d{2,3}$/.test(id || '')) throw new Error('usage : node fabrique/rendre.mjs r01');
const reel = JSON.parse(fs.readFileSync(`reels/${id}.json`, 'utf8'));
const { film } = reel;
const PYTHON = process.env.PYTHON || 'python3';
// BROUILLON=1 : relire un montage en une minute (clips en 360p, ralenti sans images créées, image au tiers) ; out/<id>-planche.jpg
const BROUILLON = process.env.BROUILLON === '1';
const etapes = (process.env.ETAPES || (BROUILLON ? 'telecharger,plans,son,image,assembler,planche' : 'telecharger,plans,son,image,assembler,controler')).split(',');

const lancer = (bin, args, plus = {}) => {
  const r = spawnSync(bin, args, { encoding: 'utf8', maxBuffer: 1 << 28, ...plus });
  if (r.status !== 0) throw new Error(`${path.basename(args[0] ?? bin)} : ${((r.stderr || '') + (r.stdout || '')).trim().slice(-500)}`);
  return (r.stdout || '') + (r.stderr || '');
};

async function telecharger(urls, fichier, { empreinte, min = 1000 } = {}) {
  if (fs.existsSync(fichier)) return;
  fs.mkdirSync(path.dirname(fichier), { recursive: true });
  let derniere = null;
  for (const url of urls) for (let essai = 0; essai < 3; essai++) {
    try {
      const r = await fetch(url);
      if (r.status === 403 || r.status === 404) { derniere = `${url} : ${r.status}`; break; }
      if (!r.ok) throw new Error(String(r.status));
      const b = Buffer.from(await r.arrayBuffer());
      if (b.length < min) throw new Error(`${b.length} octets`);
      if (empreinte && createHash('sha256').update(b).digest('hex') !== empreinte) throw new Error('empreinte inattendue');
      fs.writeFileSync(`${fichier}.tmp`, b);
      fs.renameSync(`${fichier}.tmp`, fichier);
      return;
    } catch (e) {
      derniere = `${url} : ${e.message}`;
      await new Promise((r) => setTimeout(r, 2000 * (essai + 1)));
    }
  }
  throw new Error(`téléchargement impossible, ${derniere}`);
}

const fait = {
  async telecharger() {
    const clips = [...new Set(reel.clips.map((c) => c.id))];
    for (const c of clips) await telecharger((BROUILLON ? [360] : [2160, 1080, 720]).map((h) => `https://assets.mixkit.co/videos/${c}/${c}-${h}.mp4`), `.travail/clips${BROUILLON ? '-360' : ''}/${c}.mp4`, { min: 50000 });
    for (const s of new Set(reel.audio.fx.map((f) => f[0]))) if (s !== 'tic') await telecharger([`https://assets.mixkit.co/active_storage/sfx/${s}/${s}-preview.mp3`], `.travail/sfx/${s}.mp3`);
    if (BROUILLON) return `${clips.length} clips en 360p`;
    const M = 'https://raw.githubusercontent.com/nihui/rife-ncnn-vulkan/20221029/models/rife-v4.6';
    await telecharger([`${M}/flownet.param`], '.travail/rife-v4.6/flownet.param', { empreinte: '724569596bcd1e7b9fa50455c604777ebed99746d2ef40aa86e31b5725f1053c' });
    await telecharger([`${M}/flownet.bin`], '.travail/rife-v4.6/flownet.bin', { empreinte: 'f334ed2260149ce0188a6dcf049844e8b0cdd912e01cbcfb63553157d2508958' });
    return `${clips.length} clips`;
  },
  plans: () => lancer(PYTHON, ['fabrique/plans.py', id]).trim().split('\n').length + ' plans',
  son: () => lancer(PYTHON, ['fabrique/son.py', id]).trim().split('\n').pop(),
  async image() {
    fs.mkdirSync('out', { recursive: true });
    const navigateur = process.env.CHROMIUM ? { browserExecutable: process.env.CHROMIUM } : {};
    const serveUrl = await bundle({ entryPoint: './src/index.tsx', publicDir: './public' });
    const inputProps = { ...film, nom: id };
    const composition = await selectComposition({ serveUrl, id: 'film', inputProps, ...navigateur });
    await renderMedia({ composition, serveUrl, inputProps, codec: 'h264', outputLocation: `out/${id}-brut.mp4`, muted: true, crf: BROUILLON ? 26 : 17, scale: BROUILLON ? 1 / 3 : 1, concurrency: 4, imageFormat: 'jpeg', jpegQuality: 95, x264Preset: 'medium', pixelFormat: 'yuv420p', colorSpace: 'bt709', ...navigateur });
    await renderStill({ composition, serveUrl, inputProps, frame: Math.round(reel.couverture * 24), output: `out/${id}.jpg`, imageFormat: 'jpeg', jpegQuality: 92, ...navigateur });
    return `${composition.durationInFrames} images`;
  },
  assembler() {
    lancer('ffmpeg', ['-v', 'error', '-y', '-i', `out/${id}-brut.mp4`, '-i', `.travail/${id}.wav`, '-map', '0:v', '-map', '1:a', '-c:v', 'libx264', '-preset', 'medium', '-tune', 'film', '-crf', '22', '-maxrate', '9M', '-bufsize', '18M', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '256k', '-movflags', '+faststart', '-shortest', `out/${id}.mp4`]);
    fs.rmSync(`out/${id}-brut.mp4`);
    return `${(fs.statSync(`out/${id}.mp4`).size / 1e6).toFixed(1)} Mo`;
  },
  // quatre images par seconde, pour relire tout le reel d'un coup d'œil
  planche() {
    const n = Math.ceil(film.duree * 4), l = 16;
    lancer('ffmpeg', ['-v', 'error', '-y', '-i', `out/${id}.mp4`, '-vf', `fps=4,scale=156:-1,tile=${l}x${Math.ceil(n / l)}`, '-frames:v', '1', '-q:v', '4', `out/${id}-planche.jpg`]);
    return `${n} images`;
  },
  // les défauts qu'on ne veut plus jamais voir partir : une image figée, un noir qui n'est pas voulu, un son absent ou trop bas
  controler() {
    const f = `out/${id}.mp4`, fautes = [];
    const s = lancer('ffprobe', ['-v', 'error', '-show_entries', 'format=duration:stream=codec_type,width,height', '-of', 'default=nw=1', f]);
    const d = Number(s.match(/duration=([\d.]+)/)?.[1]);
    if (!/width=1080/.test(s) || !/height=1920/.test(s)) fautes.push('taille inattendue');
    if (!/codec_type=audio/.test(s)) fautes.push('pas de son');
    if (Math.abs(d - film.duree) > 0.15) fautes.push(`durée ${d} s pour ${film.duree}`);
    const j = lancer('ffmpeg', ['-hide_banner', '-nostats', '-i', f, '-vf', 'blackdetect=d=0.2:pix_th=0.05,freezedetect=n=0.001:d=0.4', '-af', 'ebur128=peak=true', '-f', 'null', '-']);
    for (const [, a, b] of j.matchAll(/black_start:([\d.]+) black_end:([\d.]+)/g)) if (!film.noirs.some((n) => +a >= n.de - 0.1 && +b <= n.a + 0.1)) fautes.push(`noir de ${a} à ${b} s`);
    for (const [, a] of j.matchAll(/freeze_start: ([\d.]+)/g)) if (!film.noirs.some((n) => +a >= n.de - 0.1 && +a <= n.a)) fautes.push(`image figée à ${a} s`);
    const l = Number(j.match(/I:\s+(-[\d.]+) LUFS\s+Threshold/)?.[1]);
    if (!(l > -17 && l < -12.5)) fautes.push(`volume ${l} LUFS`);
    if (fautes.length) throw new Error(`contrôle : ${fautes.join(' ; ')}`);
    return `${d.toFixed(2)} s, ${l} LUFS, aucune image figée`;
  },
};

for (const e of etapes) {
  const t = Date.now();
  console.log(`${id} ${e} : ${await fait[e]()} (${Math.round((Date.now() - t) / 1000)} s)`);
}
