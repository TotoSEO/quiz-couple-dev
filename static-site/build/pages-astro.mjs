// Les cinq pages du rapport montrées sur la page du thème astral de couple
// (« Ce que contient votre rapport ») : le vrai rapport d'un couple d'exemple,
// ouvert dans Chromium en 320 px de large, cadré sur ce qui se lit le mieux et
// encodé en WebP de 720 et 360 px, public/astro/page-<id>-<langue>.webp.
// Hors de la construction (21 décembre 2026) ; à refaire si le dessin du
// rapport (js/astro-rapport.js, css/astro-rapport.css) ou ses textes changent.
//
//   npm run build
//   python3 -m http.server 8099 --directory dist &
//   PLAYWRIGHT=/opt/node22/lib/node_modules/playwright/index.js \
//     node build/pages-astro.mjs http://127.0.0.1:8099 [langue ...]
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const RACINE = fileURLToPath(new URL('../../', import.meta.url));
const ASTRO = RACINE + 'supabase/functions/_shared/astro/';
const { cielDuCouple } = await import(ASTRO + 'ciel.mjs');
const { assembler } = await import(ASTRO + 'rapport.mjs');
const TEXTES = (await import(ASTRO + 'textes/index.mjs')).default;
const { CHEMINS, LANGUES } = await import(ASTRO + 'lien.mjs');
const { chromium } = await import(process.env.PLAYWRIGHT || 'playwright').then((m) => m.default || m);

// Le couple d'exemple de chaque langue, celui des autres aperçus du site.
const NOMS = { fr: ['Léa', 'Tom'], en: ['Emma', 'Jake'], es: ['Lucía', 'Pablo'], de: ['Lena', 'Jonas'], it: ['Giulia', 'Luca'], nl: ['Sanne', 'Daan'], ja: ['美咲', '蓮'] };
const QUAND = '2026-12-10T12:00:00Z';
// La page commence à `marge` pixels au-dessus de l'élément.
const PAGES = {
  domaines: ['#ar-domaines .ar-domaines > *', 14],
  astres: ['#ar-lune .ar-duo > *', 14],
  mois: ['.ar-mois.est-meilleur', 14],
  carte: ['#ar-carte svg', 22],
  questions: ['#ar-questions li, #ar-questions .ar-question', 14],
};
const L = 320, H = 448;

const [base, ...demandees] = process.argv.slice(2);
if (!base) { console.error('adresse du site construit attendue, par exemple http://127.0.0.1:8099'); process.exit(2); }
const nav = await chromium.launch();
const encodeur = await (await nav.newContext()).newPage();

for (const lang of demandees.length ? demandees : LANGUES) {
  const fuseau = lang === 'ja' ? 'Asia/Tokyo' : 'Europe/Paris';
  const personnes = [
    { prenom: NOMS[lang][0], genre: 'f', date: '1997-09-08', heure: '04:58', fuseau },
    { prenom: NOMS[lang][1], genre: 'm', date: '1996-04-03', heure: null, fuseau },
  ];
  const rapport = assembler({ ciel: cielDuCouple(personnes, new Date(QUAND), { anneeCivile: lang === 'ja' }), personnes, lang, textes: TEXTES[lang], date: QUAND });
  const contexte = await nav.newContext({ viewport: { width: L, height: 900 }, deviceScaleFactor: 2.25, reducedMotion: 'reduce' });
  const page = await contexte.newPage();
  // La fonction `astro` rend le rapport d'exemple ; rien d'autre ne sort.
  await page.route((u) => !u.href.startsWith(base), (r) => {
    if (!/functions\/v1\/astro/.test(r.request().url())) return r.abort();
    const corps = JSON.parse(r.request().postData() || '{}');
    return r.fulfill({ status: 200, headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' }, contentType: 'application/json', body: JSON.stringify(corps.action === 'rapport' ? { rapport } : {}) });
  });
  await page.goto(base + new URL(CHEMINS[lang], 'https://quiz-couple.com').pathname + '#r=x&t=y', { waitUntil: 'load' });
  await page.waitForSelector('#ar-carte', { timeout: 15000 });
  await page.waitForTimeout(600);
  await page.addStyleTag({ content: '*{animation:none!important;transition:none!important}.ar-revele{opacity:1!important;transform:none!important}' });
  await page.evaluate(() => document.querySelectorAll('#as-rapport *').forEach((e) => { if (/sticky|fixed/.test(getComputedStyle(e).position)) e.style.setProperty('display', 'none', 'important'); }));
  for (const [id, [cible, marge]] of Object.entries(PAGES)) {
    const y = await page.evaluate((s) => document.querySelector(s).getBoundingClientRect().top + scrollY, cible);
    const png = await page.screenshot({ clip: { x: 0, y: y - marge, width: L, height: H }, fullPage: true });
    for (const large of [720, 360]) {
      const webp = await encodeur.evaluate(async ([src, l, h]) => {
        const i = new Image(); i.src = src; await i.decode();
        const c = document.createElement('canvas'); c.width = l; c.height = h;
        const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(i, 0, 0, l, h);
        return c.toDataURL('image/webp', 0.84);
      }, ['data:image/png;base64,' + png.toString('base64'), large, Math.round(large * H / L)]);
      writeFileSync(`${RACINE}public/astro/page-${id}-${lang}${large === 360 ? '-360' : ''}.webp`, Buffer.from(webp.split(',')[1], 'base64'));
    }
  }
  console.log(lang, 'ok');
  await contexte.close();
}
await nav.close();
