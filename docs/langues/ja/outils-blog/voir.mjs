// Ouvre des pages du site construit (servi sur 127.0.0.1:8099) et relève :
// débordement horizontal, erreurs de console, titres, liens morts internes,
// puis une capture pleine page.
//   node voir.mjs <dossier> <L> <H> <clair|sombre> <chemin> [chemin...]
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
const require = createRequire('/opt/node22/lib/node_modules/');
const { chromium } = require('playwright');
const [dossier, L, H, theme, ...chemins] = process.argv.slice(2);
mkdirSync(dossier, { recursive: true });
const BASE = 'http://127.0.0.1:8099';
const navigateur = await chromium.launch();
const ctx = await navigateur.newContext({ viewport: { width: +L, height: +H }, colorScheme: theme === 'sombre' ? 'dark' : 'light', deviceScaleFactor: 1 });
await ctx.addInitScript(([t]) => { try { localStorage.setItem('theme', t); } catch (e) {} }, [theme === 'sombre' ? 'dark' : 'light']);
await ctx.route('**/*', (r) => {
  const u = r.request().url();
  if (u.startsWith(BASE) || u.startsWith('data:')) return r.continue();
  return r.abort();
});
for (const chemin of chemins) {
  const page = await ctx.newPage();
  const erreurs = [];
  page.on('pageerror', (e) => erreurs.push(String(e.message).slice(0, 160)));
  page.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource|ERR_FAILED|net::/.test(m.text())) erreurs.push(m.text().slice(0, 160)); });
  const rep = await page.goto(BASE + chemin, { waitUntil: 'load' });
  await page.waitForTimeout(600);
  const info = await page.evaluate(() => {
    const d = document.documentElement;
    const hors = [];
    for (const el of document.querySelectorAll('main *')) {
      const r = el.getBoundingClientRect();
      if (r.width && (r.right > d.clientWidth + 1 || r.left < -1)) { hors.push((el.className || el.tagName).toString().slice(0, 50)); if (hors.length > 5) break; }
    }
    return {
      titre: document.title,
      h1: (document.querySelector('h1') || {}).textContent?.trim(),
      h2: [...document.querySelectorAll('main h2')].map((h) => h.textContent.trim()).slice(0, 12),
      deborde: d.scrollWidth > d.clientWidth,
      hors,
      liensInternes: [...document.querySelectorAll('main a[href^="/"]')].map((a) => a.getAttribute('href')),
      lecture: (document.querySelector('.blog-signature') || {}).textContent?.replace(/\s+/g, ' ').trim(),
      carteAstro: !!document.querySelector('.at-carte'),
    };
  });
  const morts = [];
  for (const h of [...new Set(info.liensInternes)]) {
    const u = h.split('#')[0];
    if (!u) continue;
    const r = await ctx.request.get(BASE + u).catch(() => null);
    if (!r || r.status() >= 400) morts.push(h);
  }
  const nom = chemin.replace(/[^a-z0-9]+/gi, '_').replace(/^_|_$/g, '') || 'accueil';
  await page.screenshot({ path: `${dossier}/${nom}-${L}-${theme}.png`, fullPage: true });
  console.log(JSON.stringify({ chemin, statut: rep && rep.status(), titre: info.titre, h1: info.h1, h2: info.h2, deborde: info.deborde, hors: info.hors, lecture: info.lecture, carteAstro: info.carteAstro, liens: info.liensInternes.length, morts, erreurs }, null, 1));
  await page.close();
}
await navigateur.close();
