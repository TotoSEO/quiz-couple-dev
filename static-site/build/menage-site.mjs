// Contrôle des fichiers du site que plus rien n'utilise (30 novembre 2026).
//
// Le site est construit par generate.js à partir de gabarits, de feuilles de
// style, de scripts et de fichiers de textes que le générateur choisit par leur
// nom : la page `testRedFlag` prend `pages/quiz-red-flag.ejs`, sa feuille
// critique `css/critique/testRedFlag.css` et ses textes `<langue>/quiz-red-flag.json`.
// Un fichier dont la page est partie reste dans le dépôt sans que rien ne le
// dise. Ce script les liste, sans rien effacer :
//
//   - les gabarits de `templates/` qu'aucune route, aucun appel de generate.js
//     et aucun include ne charge ;
//   - les feuilles critiques et les feuilles de page dont la clé n'est plus une
//     route (ou `blog-article`) ;
//   - les fichiers de textes `<langue>/*.json` qu'aucune route ne déclare dans
//     ses `namespaces` et que ni le générateur, ni un gabarit, ni un script, ni
//     un workflow ne nomme ;
//   - les fichiers de `js/` qu'aucun gabarit, aucun script et ni generate.js ni
//     moteurs.js ne citent ;
//   - les fichiers de `public/` que ni le site construit ni ses sources ne
//     citent (à lancer après `npm run build` : il lit dist/), sauf `email/`,
//     `og/` et `og-image.webp`, qu'un e-mail déjà envoyé ou un aperçu de
//     partage en cache redemande des mois après.
//
// Il préfère manquer un fichier inutile (un nom qui est aussi un mot du code,
// comme « voyages », passe pour cité) que d'en signaler un utile ; ce qu'il
// signale se vérifie quand même à la main avant de retirer quoi que ce soit.
// La méthode complète est dans CLAUDE.md, « Le ménage du dépôt ».
//
// Usage (depuis static-site) : node build/menage-site.mjs
// Code de sortie 1 s'il trouve quelque chose. Une page retirée se retire avec
// ses fichiers : gabarit, feuille critique, feuille de page, textes des six
// langues, image de tête et ses variantes.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { ROUTE_CONFIG, LANGUAGES } from './config.js';

const ICI = path.dirname(fileURLToPath(import.meta.url));
const SITE = path.resolve(ICI, '..');
const DEPOT = path.resolve(SITE, '..');
const DIST = path.join(SITE, 'dist');

const lire = (p) => fs.readFileSync(p, 'utf8');
const lister = (dossier, filtre = () => true) => {
  const sortie = [];
  if (!fs.existsSync(dossier)) return sortie;
  for (const e of fs.readdirSync(dossier, { withFileTypes: true })) {
    const p = path.join(dossier, e.name);
    if (e.isDirectory()) sortie.push(...lister(p, filtre));
    else if (filtre(p)) sortie.push(p);
  }
  return sortie;
};
const rel = (p) => path.relative(DEPOT, p);
const problemes = [];
const signale = (genre, fichier, raison) => problemes.push({ genre, fichier: rel(fichier), raison });

// Les textes où un nom de fichier peut être écrit : code du générateur,
// gabarits, scripts du site, workflows.
const sources = [
  ...lister(path.join(SITE, 'build'), (p) => /\.(js|mjs|cjs)$/.test(p) && !p.endsWith('menage-site.mjs')),
  ...lister(path.join(SITE, 'templates'), (p) => p.endsWith('.ejs')),
  ...lister(path.join(SITE, 'js'), (p) => p.endsWith('.js')),
  ...lister(path.join(DEPOT, '.github', 'workflows'), (p) => /\.ya?ml$/.test(p)),
];
const corpus = sources.map((p) => ({ p, texte: lire(p) }));
const citePar = (mot, sauf) => corpus.filter(({ p, texte }) => p !== sauf && texte.includes(mot)).map(({ p }) => rel(p));

// ── Gabarits ────────────────────────────────────────────────────────────
const gabarits = lister(path.join(SITE, 'templates'), (p) => p.endsWith('.ejs'));
const charges = new Set(['base']);
for (const c of Object.values(ROUTE_CONFIG)) if (c.template) charges.add(`pages/${c.template}`);
const gen = lire(path.join(ICI, 'generate.js'));
for (const m of gen.matchAll(/renderTemplate\(\s*[`'"]([^`'"$]+)[`'"]/g)) charges.add(m[1]);
// Les includes, de proche en proche.
const aVoir = [...charges];
while (aVoir.length) {
  const nom = aVoir.pop();
  const fichier = path.join(SITE, 'templates', `${nom}.ejs`);
  if (!fs.existsSync(fichier)) continue;
  const texte = lire(fichier);
  for (const m of texte.matchAll(/include\(\s*['"]([^'"]+)['"]/g)) {
    // Comme EJS : d'abord à côté du gabarit qui inclut, sinon depuis la racine
    // des gabarits (l'option « views » de generate.js).
    const demande = m[1].replace(/\.ejs$/, '');
    const voisin = path.resolve(path.dirname(fichier), demande);
    const cible = fs.existsSync(`${voisin}.ejs`)
      ? path.relative(path.join(SITE, 'templates'), voisin)
      : demande.replace(/^\/+/, '');
    if (!charges.has(cible)) { charges.add(cible); aVoir.push(cible); }
  }
}
for (const f of gabarits) {
  const nom = path.relative(path.join(SITE, 'templates'), f).replace(/\.ejs$/, '');
  if (!charges.has(nom)) signale('gabarit', f, 'aucune route, aucun rendu de generate.js, aucun include');
}

// ── Feuilles critiques et feuilles de page ─────────────────────────────
const cles = new Set([...Object.keys(ROUTE_CONFIG), 'blog-article']);
for (const f of lister(path.join(SITE, 'css', 'critique'), (p) => p.endsWith('.css'))) {
  const cle = path.basename(f, '.css');
  if (!cles.has(cle)) signale('feuille critique', f, `la clé « ${cle} » n'est plus une route`);
}
for (const f of lister(path.join(SITE, 'css', 'pages'), (p) => p.endsWith('.css'))) {
  const cle = path.basename(f, '.css');
  if (!cles.has(cle)) signale('feuille de page', f, `la clé « ${cle} » n'est plus une route`);
}

// ── Fichiers de textes des langues ─────────────────────────────────────
const espaces = new Set();
for (const c of Object.values(ROUTE_CONFIG)) for (const n of c.namespaces || []) espaces.add(n);
for (const lang of LANGUAGES) {
  for (const f of lister(path.join(DEPOT, lang), (p) => p.endsWith('.json'))) {
    const nom = path.basename(f, '.json');
    if (espaces.has(nom)) continue;
    if (citePar(`${nom}.json`).length || citePar(`'${nom}'`).length || citePar(`"${nom}"`).length || citePar(`${nom}:`).length) continue;
    signale('textes', f, 'aucune route ne le déclare et aucun code ne le nomme');
  }
}

// ── Scripts du site ────────────────────────────────────────────────────
for (const f of lister(path.join(SITE, 'js'), (p) => /\.(js|mjs)$/.test(p))) {
  const nom = path.basename(f);
  if (citePar(nom, f).length) continue;
  // Un script peut être nommé sans son extension (moteurs.js, chargement à la demande).
  if (citePar(`'${nom.replace(/\.m?js$/, '')}'`, f).length) continue;
  signale('script', f, 'aucun gabarit, aucun script ni le générateur ne le chargent');
}

// ── Fichiers servis tels quels (public/) ───────────────────────────────
if (fs.existsSync(DIST)) {
  // Les noms de fichiers écrits dans le site construit et dans ses sources, en
  // un seul passage : chercher chaque nom dans tout le texte prendrait des
  // minutes. Les sources comptent parce que le site construit n'a pas encore les
  // images d'un article programmé, ni celles qu'un script compose à l'exécution
  // (`${id}-240.webp`) : pour celles-ci, la racine du nom suffit.
  // On compare les adresses complètes (/bilan/apercu-carte-fr.webp), pas les
  // noms : /astro/ a des fichiers du même nom que /bilan/.
  const adresses = new Set();
  const noms = new Set();
  const racines = new Set();
  const prefixes = new Set();
  const ajoute = (texte, avecRacines = true) => {
    // Chaque fin d'adresse qui commence à une barre : « https://quiz-couple.com/blog/480/x.webp »
    // donne aussi « /blog/480/x.webp » et « /480/x.webp ».
    for (const m of texte.matchAll(/\/[\w./@-]+\.[a-z0-9]{2,5}/gi)) {
      for (let i = m[0].indexOf('/'); i !== -1; i = m[0].indexOf('/', i + 1)) adresses.add(m[0].slice(i));
    }
    for (const m of texte.matchAll(/[\w.@-]+\.[a-z0-9]{2,5}/gi)) noms.add(m[0]);
    if (avecRacines) for (const m of texte.matchAll(/[\w@-]+/g)) racines.add(m[0]);
    // Un nom composé à l'exécution : 'duo-' + id.
    for (const m of texte.matchAll(/['"`]([\w-]*-)['"`]\s*\+/g)) prefixes.add(m[1]);
  };
  // Les mots du site construit ne comptent pas comme racines : /astro/ y cite
  // apercu-carte-fr.webp, qui ne dit rien de /bilan/apercu-carte-fr.webp.
  for (const p of lister(DIST, (q) => /\.(html|css|js|json|xml|txt|webmanifest|svg)$/.test(q))) ajoute(lire(p), false);
  const textesSources = [
    ...lister(path.join(DEPOT, 'data', 'blog'), (p) => p.endsWith('.ts')),
    ...LANGUAGES.flatMap((l) => lister(path.join(DEPOT, l), (p) => p.endsWith('.json'))),
    ...lister(path.join(DEPOT, 'emails'), (p) => /\.(mjs|html|json)$/.test(p)),
    ...lister(path.join(DEPOT, 'supabase', 'functions'), (p) => /\.(ts|mjs|js|json|html|css)$/.test(p)),
    ...lister(path.join(DEPOT, 'bilan'), (p) => p.endsWith('.mjs')),
  ];
  for (const p of textesSources) ajoute(lire(p));
  for (const { texte } of corpus) ajoute(texte);
  const PUBLIC = path.join(DEPOT, 'public');
  for (const f of lister(PUBLIC)) {
    const adresse = '/' + path.relative(PUBLIC, f).split(path.sep).join('/');
    const nom = path.basename(f);
    const racine = nom.replace(/\.[a-z0-9]+$/i, '');
    // Les variantes réduites d'une image (/blog/480/x.webp, /livre/pages/x-720.webp)
    // sont écrites par le générateur à partir de l'original.
    const original = adresse.replace(/\/\d{3,4}\//, '/').replace(/-\d{3,4}(\.[a-z0-9]+)$/i, '$1');
    const cite = adresses.has(adresse) || adresses.has(original)
      // Un fichier à la racine de public/ est nommé sans barre par generate.js.
      || (!adresse.slice(1).includes('/') && noms.has(nom))
      // Un nom composé à l'exécution : 'duo-' + id, ou un identifiant seul
      // (/quiz/fun/chien-nous/corgi.webp vient de l'axe « corgi »).
      || [...prefixes].some((p) => racine.startsWith(p) && racines.has(racine.slice(p.length)))
      || racines.has(racine.replace(/-\d{3,4}$/, ''));
    // Les images des e-mails déjà envoyés et les images de partage restent :
    // une boîte de réception ou un aperçu de lien les redemande des mois après.
    if (cite || /^\/(email|og)\//.test(adresse) || adresse === '/og-image.webp') continue;
    signale('public', f, 'ni le site construit ni ses sources ne le citent (vérifier les e-mails déjà envoyés, les aperçus de partage et les liens externes avant de retirer)');
  }
} else {
  console.log('(dist/ absent : lancer `npm run build` pour contrôler public/)');
}

if (!problemes.length) {
  console.log('Rien à signaler : chaque fichier contrôlé est utilisé.');
  process.exit(0);
}
const parGenre = {};
for (const p of problemes) (parGenre[p.genre] ||= []).push(p);
for (const [genre, liste] of Object.entries(parGenre)) {
  console.log(`\n${genre} (${liste.length})`);
  for (const p of liste) console.log(`  ${p.fichier} : ${p.raison}`);
}
process.exit(1);
