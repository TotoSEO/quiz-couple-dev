// Le document HTML complet d'un rapport à imprimer en PDF : le gabarit
// partagé (supabase/functions/_shared/bilan/rapport.mjs), sa feuille de
// style avec les polices en data: URI (rien à aller chercher pendant
// l'impression), les marges A4 et le pied de page dans la langue du rapport.
// La couverture (première page) n'a ni marge ni pied de page ; depuis le
// 20 octobre 2026, l'ouverture d'un chapitre est un bloc en haut de sa
// première page, dans les marges, plus une page pleine à part. Depuis le
// 30 novembre 2026, la feuille entière est du papier ivoire du rapport, les
// personnages et le logo sont dans le document, et chaque chapitre a son
// onglet et son pied de page (styleDePage de rapport.mjs).

import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { rapportHtml, styleDePage } from '../supabase/functions/_shared/bilan/rapport.mjs';
import { rapportPointHtml, styleDePagePoint } from '../supabase/functions/_shared/bilan/rapport-point.mjs';
import { couperPour } from './cesure.mjs';

const ici = path.dirname(fileURLToPath(import.meta.url));
export const RACINE = path.resolve(ici, '..');
const BILAN = path.join(RACINE, 'supabase', 'functions', '_shared', 'bilan');
const POLICES = path.join(RACINE, 'public', 'fonts', 'bilan');
const MARQUE = path.join(RACINE, 'public', 'bilan', 'marque');

// Les deux personnages de la charte (le même fichier que le site sert en
// /js/mascottes.js) et le logo, en data: URI : rien ne se charge pendant
// l'impression. Sans le fichier des personnages, le rapport sort sans eux.
let charte = null;
export function personnages() {
  if (charte === null) {
    try {
      charte = createRequire(import.meta.url)(path.join(RACINE, 'reseaux', 'charte', 'mascottes.js'));
    } catch (e) {
      charte = false;
    }
  }
  return charte ? { mascotte: charte.mascotte, poses: charte.POSES } : {};
}
let logoCache = null;
export function logoEnLigne() {
  if (!logoCache) logoCache = 'data:image/png;base64,' + fs.readFileSync(path.join(MARQUE, 'logo-quiz-couple.png')).toString('base64');
  return logoCache;
}

// Les mentions de l'éditeur, en bas de la dernière page.
export const EDITEUR = 'Quiz Couple · quiz-couple.com · Visibilitea, entreprise individuelle · 4 rue de Bruges, 67000 Strasbourg · SIRET 940 106 800 00011';

const cache = new Map();
export function textes(lang) {
  if (!cache.has(lang)) {
    const lire = (f) => JSON.parse(fs.readFileSync(path.join(RACINE, lang, f), 'utf8'));
    cache.set(lang, { T: lire('bilan.json').app, Q: lire('bilan-questions.json') });
  }
  return cache.get(lang);
}

// Les textes du point sur ma relation (le seul(e) depuis le 4 novembre 2026).
const cachePoint = new Map();
export function textesPoint(lang) {
  if (!cachePoint.has(lang)) cachePoint.set(lang, JSON.parse(fs.readFileSync(path.join(RACINE, lang, 'bilan-point.json'), 'utf8')));
  return cachePoint.get(lang);
}

let cssCache = null;
export function feuilleEnLigne() {
  if (cssCache) return cssCache;
  const css = fs.readFileSync(path.join(BILAN, 'rapport.css'), 'utf8');
  cssCache = css.replace(/url\(\/fonts\/bilan\/([a-z0-9-]+\.woff2)\)/g, (m, nom) => {
    const octets = fs.readFileSync(path.join(POLICES, nom));
    return 'url(data:font/woff2;base64,' + octets.toString('base64') + ')';
  });
  if (/url\(\/fonts\//.test(cssCache)) throw new Error('rapport.css : police introuvable');
  return cssCache;
}

// Les marges du PDF, en millimètres : reprises par le contrôle du PDF.
export const MARGES = { haut: 16, droite: 16, bas: 18, gauche: 16 };

// Le papier ivoire du rapport (--page de rapport.css) sur toute la feuille,
// marges comprises ; le pied de page ; et la forme des onglets de chapitre
// sur la tranche droite
// (leur couleur, leur numéro et leur hauteur viennent de styleDePage). Le
// numéro de l'onglet est le seul texte hors des marges, et le contrôle du
// PDF le sait (controle-pdf.mjs).
function regleDePage(stylePied) {
  const m = MARGES;
  const pied = 'font-family: "QC Inter", Helvetica, Arial, sans-serif; font-size: 7pt; font-weight: 600; letter-spacing: .06em; color: #75636d; vertical-align: top; padding-top: 5mm;';
  return `@page { size: A4; margin: ${m.haut}mm ${m.droite}mm ${m.bas}mm ${m.gauche}mm; background: #faf6f1;
  @bottom-left { ${pied} }
  @bottom-right { content: counter(page) " / " counter(pages); ${pied} text-align: right; }
  @right-top { content: none; width: 8mm; height: 13mm; margin-left: ${m.droite - 8}mm; color: #fff; text-align: center; vertical-align: middle;
    font-family: "QC Fraunces", "QC Inter", Georgia, serif; font-size: 9pt; font-weight: 400; border-radius: 1.2mm 0 0 1.2mm; } }
@page :first { margin: 0; @bottom-left { content: none; } @bottom-right { content: none; } @right-top { content: none; } }
@page rap-dos { margin: 0; @bottom-left { content: none; } @bottom-right { content: none; } @right-top { content: none; } }
${stylePied}
html, body { margin: 0; padding: 0; background: #faf6f1; }`;
}

// donnees : ce que rend l'action « resultat » (lang, situation, a, b, finiLe,
// et `formule: 'point'` pour le point sur ma relation).
export function documentPdf(donnees) {
  const lang = donnees.lang || 'fr';
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  let r;
  let titre;
  let pied;
  if (donnees.formule === 'point') {
    const TP = textesPoint(lang);
    r = rapportPointHtml(donnees, TP, { format: 'pdf', couper: couperPour(lang), editeur: EDITEUR, logo: logoEnLigne(), ...personnages() });
    titre = (TP.rapport && TP.rapport.surtitre ? TP.rapport.surtitre + ' · ' : '') + donnees.a.prenom;
    pied = styleDePagePoint(TP);
  } else {
    const { T, Q } = textes(lang);
    r = rapportHtml(donnees, T, Q, { format: 'pdf', couper: couperPour(lang), editeur: EDITEUR, logo: logoEnLigne(), ...personnages() });
    titre = (T.rapport && T.rapport.surtitre ? T.rapport.surtitre + ' · ' : '') + donnees.a.prenom
      + (donnees.mode === 'solo' ? '' : ' & ' + donnees.b.prenom);
    pied = styleDePage(T, r.chapitres);
  }
  const html = `<!doctype html>
<html lang="${esc(lang)}"><head><meta charset="utf-8"><title>${esc(titre)}</title>
<style>${feuilleEnLigne()}
${regleDePage(pied)}</style></head>
<body>${r.html}</body></html>`;
  return { html, analyse: r.analyse, titre };
}
