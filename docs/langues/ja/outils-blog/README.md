# Les outils du blog japonais

Ce qui a écrit les articles de `data/blog/ja/` (lots 10b à 10f, voir
`docs/langues/ja/AVANCEMENT.md`). Ils vivaient dans le dossier temporaire
d'une session de travail ; ils sont ici pour qu'une autre session reprenne
les articles qui restent sans rien refaire.

## Ce qui reste

    python3 -I docs/langues/ja/outils-blog/restants.py .

liste, dans l'ordre de publication, les articles qui ont une adresse
japonaise dans `BLOG_ARTICLES` (config.js) mais pas encore de fichier dans
`data/blog/ja/`. Tant qu'il en reste, `PAGES_EN_ATTENTE.ja` reste vide et
présent (config.js) : un article n'existe en japonais qu'une fois écrit, et
un lien vers un article pas encore écrit reste en texte simple. Quand la
liste est vide, on retire la clé `ja` de `PAGES_EN_ATTENTE`.

## Écrire un article

1. Copier ce dossier dans le scratchpad de la session (`cp -r`), et y
   travailler : les modules des articles n'ont pas à entrer dans le dépôt.
2. Lire l'article français : `python3 -I fr.py <dépôt> <slug interne>`
   (s'il échoue sur un fichier écrit avec des guillemets doubles, lire le
   fichier `data/blog/fr/<slug interne>.ts` directement).
3. Chercher ce que tapent les Japonais : une liste de départ dans
   `kw/graines-<lot>.json`, puis `python3 -I kw/suggest.py
   kw/graines-<lot>.json kw/res.json` (la saisie semi-automatique de Google,
   `hl=ja`, `gl=jp`). Le title prend la requête la plus forte, mot-clé en
   tête, 32 signes au plus ; le H1 en prend une autre.
4. Vérifier chaque étude à sa source avant de l'écrire :
   `python3 -I oa.py doi:<doi>` ou `python3 -I oa.py "search:<titre>"`
   (OpenAlex, résumés et affiliations). Un chiffre qui n'est pas dans le
   résumé lu ne s'écrit pas, et l'en-tête du module dit ce qui a été lu et
   ce qui a été retiré du français.
5. Écrire `textes/<slug interne>.py` sur le modèle de
   `textes/mon-ex-etait-il-le-bon.py` (le format est décrit en tête de
   `ecrire.py`) : liens par marqueurs (`@@r:<clé de route>@@`,
   `@@a:<slug interne>@@`), carte « あわせて読みたい » par
   `lire('<slug interne>', '<title de l'article visé>')`, une carte seulement
   vers un article déjà écrit.
6. `bash verif.sh <slug interne>` écrit `data/blog/ja/<slug interne>.ts`
   (dates et image reprises du français) et passe les contrôles : mots
   interdits et ponctuation demi-chasse (`precheck.py`), `tics-redaction`
   (ANNONCE, LONGUEURS, REPRISE, phrase courte...), le gras d'une phrase
   entière (`gras.py`) et les phrases-supports de liens. On corrige jusqu'à
   ce que rien ne sorte.

## À la fin d'un lot

Depuis `static-site` : `npm run build`, `node build/verifie-langue.mjs liens
ja`, `node build/verifie-article.mjs ja/blog/<adresse> ...`, puis le site
servi (`python3 -m http.server 8099 --directory dist`) et
`node <ce dossier>/voir.mjs <dossier des captures> 390 844 clair
/ja/blog/<adresse>/ ...` (débordement, console, liens morts, capture). La
section du lot s'écrit dans `docs/langues/ja/AVANCEMENT.md`, au-dessus de la
précédente.

`articles.tsv` est la liste des articles relevée au début du lot 10 (date,
slug interne, catégorie, adresse anglaise, taille, titre français).
