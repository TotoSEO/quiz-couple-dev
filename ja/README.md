# Japonais (ja)

Les textes japonais du site, rangés comme ceux des autres langues (`fr/`,
`en/`, `es/`, `de/`, `it/`, `nl/`) : un fichier JSON par espace de noms, même
nom, mêmes clés.

La langue est construite mais cachée tant qu'elle figure dans
`LANGUES_CACHEES` (`static-site/build/config.js`) : ses pages sont publiées en
noindex, hors des sitemaps, du hreflang, des flux RSS et du sélecteur de
langue des autres pages. Une page n'existe en japonais qu'une fois son adresse
écrite dans `ROUTE_SLUGS`, un article qu'une fois son adresse écrite dans
`BLOG_ARTICLES` et son fichier posé dans `data/blog/ja/` ; une clé absente
d'ici retombe sur le français.

Le chantier est décrit dans `docs/langues/CADRAGE-JA.md`, son avancement dans
`docs/langues/ja/AVANCEMENT.md`, le ton et la typographie dans
`docs/langues/ja/STYLE.md`. Contrôle : `node build/verifie-langue.mjs <contrôle> ja`
depuis `static-site/`.
