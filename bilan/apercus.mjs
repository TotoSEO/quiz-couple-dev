// Les aperçus du rapport montrés sur la page de l'évaluation (public/bilan/) :
// de vraies pages du gabarit, pour un couple fictif, dans chaque langue. À
// refaire quand le gabarit, sa feuille ou les textes du rapport changent.
//
//   node bilan/apercus.mjs [langue...]
//   node bilan/apercus.mjs --point [langue...]   (le point sur ma relation seul)
//   node bilan/apercus.mjs --celib [langue...]   (le bilan célibataire seul)
//
// Le point sur ma relation (4 novembre 2026) a son aperçu, la page
// « L'essentiel » d'un point fictif (apercu-point-<langue>.webp), montré par
// les encarts des tests où l'on doute seul(e) (encartBilan dans
// quiz-engine-core.js, partials/bilan-banniere.ejs).
//
// Il faut sharp pour le WebP (comme build/variantes-images.cjs : installé
// hors du dépôt, chemin dans SHARP, sinon /tmp/node_modules/sharp).

import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { lancer } from './navigateur.mjs';
import { couple, point, celib } from './exemples.mjs';
import { feuilleEnLigne, policesPour, textes, textesPoint, textesCelib, RACINE, logoEnLigne, personnages } from './document.mjs';
import { rapportHtml } from '../supabase/functions/_shared/bilan/rapport.mjs';
import { rapportPointHtml } from '../supabase/functions/_shared/bilan/rapport-point.mjs';
import { rapportCelibHtml } from '../supabase/functions/_shared/bilan/rapport-celib.mjs';
import { couperPour } from './cesure.mjs';

const require = createRequire(import.meta.url);
const sharp = require(process.env.SHARP || '/tmp/node_modules/sharp');

const SORTIE = path.join(RACINE, 'public', 'bilan');
// Le couple fictif de chaque langue, et le tirage qui donne un rapport
// réaliste : bien alignés, quelques vrais écarts, un point bloquant.
const COUPLES = {
  fr: ['Camille', 'Julien'],
  en: ['Emma', 'Daniel'],
  es: ['Lucía', 'Pablo'],
  de: ['Hannah', 'Lukas'],
  it: ['Giulia', 'Marco'],
  nl: ['Sanne', 'Daan'],
  ja: ['さくら', 'はると'],
};
// Les pages montrées dans le curseur de la page de vente, dans l'ordre du
// rapport : la couverture, la lettre du début, la synthèse, les profils, la
// façon de fonctionner à deux, les conversations, le climat, le début du
// domaine par domaine et le plan (depuis la version 5 du rapport, le
// 29 novembre 2026). L'accueil et les encarts ne montrent que la synthèse
// (et la page du point) : la carte des domaines et la synthèse de fin, que
// plus rien n'affichait, ne sont plus faites depuis le 30 novembre 2026. La
// page d'ouverture de chapitre n'y est plus (20 octobre 2026, Thomas : ce
// n'est pas un avantage à mettre en avant).
const PAGES = ['couverture', 'lecture', 'synthese', 'profils', 'dynamiques', 'conversations', 'climat', 'domaines', 'plan'];
const NOMS = { couverture: 'couverture', lecture: 'lecture', synthese: 'synthese', profils: 'profils', dynamiques: 'dynamiques', conversations: 'conversation', climat: 'climat', domaines: 'domaine', plan: 'plan' };
// 240 px de large, exprès (19 octobre 2026, Thomas : « ça doit rester affiché
// en tout petit et illisible volontairement pour éviter toute copie sans
// payer ») : la mise en page se devine, le texte ne se lit pas, même ouvert
// à part. Le curseur les affiche de 110 à 180 px de large.
const LARGEUR = 240;

function documentApercu(lang, html) {
  return `<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><style>${feuilleEnLigne()}
${policesPour(lang, html)}
html, body { margin: 0; background: #faf6f1; }
.feuille { width: 210mm; height: 297mm; box-sizing: border-box; overflow: hidden; position: relative; background: #faf6f1; }
.feuille--marges { padding: 16mm 16mm 18mm; }
.feuille .rap-chap { break-before: auto; }
</style></head><body>${html}</body></html>`;
}

// L'aperçu du point : la page « L'essentiel » (état, tuiles, par où
// commencer) d'un point fictif, avec ses marges de PDF, coupée au bas de la
// page.
async function apercuPoint(navigateur, lang) {
  const d = point({ lang, graine: 31, biais: 0.4, genres: ['f', 'h'], prenoms: COUPLES[lang], autres: { pd2: 3, pp1: 2, pp2: 1 } });
  const r = rapportPointHtml(d, textesPoint(lang), { format: 'pdf', couper: couperPour(lang), logo: logoEnLigne(), ...personnages() });
  const page = await navigateur.newPage({ viewport: { width: 794, height: 1123 }, deviceScaleFactor: 1.5 });
  await page.setContent(documentApercu(lang, r.html), { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);
  await page.evaluate(() => {
    const rap = document.querySelector('.rap');
    // Dans le PDF du point, les chapitres se suivent sans page neuve : la
    // page montre l'essentiel puis le début du chapitre suivant, coupé en bas.
    const source = rap.querySelector('.rap-chap--essentiel');
    const suite = source.nextElementSibling && source.nextElementSibling.classList.contains('rap-chap') ? source.nextElementSibling : null;
    const feuille = document.createElement('div');
    feuille.className = 'feuille feuille--marges';
    const copie = document.createElement('div');
    copie.className = rap.className;
    copie.setAttribute('lang', rap.getAttribute('lang'));
    copie.appendChild(source.cloneNode(true));
    if (suite) copie.appendChild(suite.cloneNode(true));
    feuille.appendChild(copie);
    document.body.innerHTML = '';
    document.body.appendChild(feuille);
  });
  const png = await page.locator('.feuille').screenshot({ type: 'png' });
  const sortie = path.join(SORTIE, `apercu-point-${lang}.webp`);
  await sharp(png).resize({ width: LARGEUR }).webp({ quality: 80 }).toFile(sortie);
  console.log('  ', path.relative(RACINE, sortie), Math.round(fs.statSync(sortie).size / 1024) + ' Ko');
  await page.close();
}

// Le bilan célibataire (24 décembre 2026) : les six pages du curseur de sa page
// de vente (apercu-celib-<chapitre>-<langue>.webp), et la première sous le nom
// apercu-celib-<langue>.webp pour la carte des tests célibataires. Camille,
// personne fictive : beaucoup de place, une confiance moyenne, peu
// d'occasions et un premier pas qui ne vient pas.
const PAGES_CELIB = ['essentiel', 'freins', 'personne', 'amour', 'rencontres', 'plan'];
async function apercusCelib(navigateur, lang) {
  const d = celib({ lang, graine: 31, biais: 0.25, genre: 'f', prenom: COUPLES[lang][0], autres: { cf1: 3, cf2: 3, cd4: 2 } });
  const { html } = rapportCelibHtml(d, textesCelib(lang), { format: 'pdf', couper: couperPour(lang), logo: logoEnLigne(), ...personnages() });
  const page = await navigateur.newPage({ viewport: { width: 794, height: 1123 }, deviceScaleFactor: 1.5 });
  for (const cle of PAGES_CELIB) {
    await page.setContent(documentApercu(lang, html), { waitUntil: 'load' });
    await page.evaluate(() => document.fonts.ready);
    await page.evaluate((cle) => {
      const rap = document.querySelector('.rap');
      const feuille = document.createElement('div');
      feuille.className = 'feuille feuille--marges';
      const copie = document.createElement('div');
      copie.className = rap.className;
      copie.setAttribute('lang', rap.getAttribute('lang'));
      // Les chapitres se suivent sans page neuve : le chapitre, puis le
      // début du suivant, coupé au bas de la feuille.
      let n = rap.querySelector('.rap-chap--' + cle);
      for (let i = 0; n && i < 3; i++) { copie.appendChild(n.cloneNode(true)); n = n.nextElementSibling; }
      feuille.appendChild(copie);
      document.body.innerHTML = '';
      document.body.appendChild(feuille);
    }, cle);
    const png = await page.locator('.feuille').screenshot({ type: 'png' });
    for (const nom of cle === 'essentiel' ? [`celib-essentiel-${lang}`, `celib-${lang}`] : [`celib-${cle}-${lang}`]) {
      const sortie = path.join(SORTIE, `apercu-${nom}.webp`);
      await sharp(png).resize({ width: LARGEUR }).webp({ quality: 80 }).toFile(sortie);
      console.log('  ', path.relative(RACINE, sortie), Math.round(fs.statSync(sortie).size / 1024) + ' Ko');
    }
  }
  await page.close();
}

async function principal() {
  const args = process.argv.slice(2);
  const seulPoint = args.includes('--point');
  const seulCelib = args.includes('--celib');
  const choisies = args.filter((a) => a !== '--point' && a !== '--celib');
  const langues = choisies.length ? choisies : Object.keys(COUPLES);
  fs.mkdirSync(SORTIE, { recursive: true });
  const navigateur = await lancer();
  try {
    for (const lang of langues) {
      if (seulCelib || !seulPoint) await apercusCelib(navigateur, lang);
      if (seulCelib) continue;
      await apercuPoint(navigateur, lang);
      if (seulPoint) continue;
      const d = couple({ lang, graine: 13, pareil: 0.58, voisin: 0.27, climat: 0.82, prenoms: COUPLES[lang], genres: ['f', 'h'] });
      const { T, Q } = textes(lang);
      const r = rapportHtml(d, T, Q, { format: 'pdf', couper: couperPour(lang), logo: logoEnLigne(), ...personnages() });
      console.log(`${lang} : alignement ${r.analyse.global} %, climat ${r.analyse.meteo} %, ${r.analyse.compte.bloquants} bloquant(s)`);
      const page = await navigateur.newPage({ viewport: { width: 794, height: 1123 }, deviceScaleFactor: 1.5 });
      // Une feuille par aperçu : la couverture telle quelle, chaque chapitre
      // dans les marges du PDF, coupé au bas de la page.
      await page.setContent(documentApercu(lang, r.html), { waitUntil: 'load' });
      await page.evaluate(() => document.fonts.ready);
      for (const cle of PAGES) {
        await page.evaluate(({ cle }) => {
          const rap = document.querySelector('.rap');
          const source = cle === 'couverture' ? rap.querySelector('.rap-couv')
            : rap.querySelector('.rap-chap--' + cle);
          const feuille = document.createElement('div');
          feuille.className = 'feuille' + (cle === 'couverture' ? '' : ' feuille--marges');
          const copie = document.createElement('div');
          copie.className = rap.className;
          copie.setAttribute('lang', rap.getAttribute('lang'));
          copie.appendChild(source.cloneNode(true));
          feuille.appendChild(copie);
          document.body.innerHTML = '';
          document.body.appendChild(feuille);
        }, { cle });
        const png = await page.locator('.feuille').screenshot({ type: 'png' });
        const sortie = path.join(SORTIE, `apercu-${NOMS[cle]}-${lang}.webp`);
        await sharp(png).resize({ width: LARGEUR }).webp({ quality: 80 }).toFile(sortie);
        console.log('  ', path.relative(RACINE, sortie), Math.round(fs.statSync(sortie).size / 1024) + ' Ko');
        // On remet le rapport entier pour la page suivante.
        await page.setContent(documentApercu(lang, r.html), { waitUntil: 'load' });
        await page.evaluate(() => document.fonts.ready);
      }
      await page.close();
    }
  } finally {
    await navigateur.close();
  }
}

principal().catch((e) => { console.error(e); process.exit(1); });
