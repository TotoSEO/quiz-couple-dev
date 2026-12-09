# Les articles du blog qui ont une adresse japonaise mais pas encore leur texte :
#   python3 -I restants.py <dépôt>
# Une ligne par article, dans l'ordre de publication : date, slug interne, adresse /ja/, catégorie.
import os, re, sys
depot = sys.argv[1]
config = open(os.path.join(depot, 'static-site/build/config.js'), encoding='utf-8').read()
blocs = re.split(r"internalSlug: '", config)[1:]
reste = []
for b in blocs:
    interne = b.split("'", 1)[0]
    # l'entrée s'arrête à sa date de publication (une ligne ou plusieurs)
    m = re.search(r"publishedAt: '[^']+'", b)
    corps = b[:m.end()] if m else b[:1500]
    ja = re.search(r"[\s{,]ja: '([^']+)'", corps)
    if not ja:
        continue
    if os.path.exists(os.path.join(depot, 'data/blog/ja', interne + '.ts')):
        continue
    date = re.search(r"publishedAt: '([^']+)'", corps)
    cat = re.search(r"category: '([^']+)'", corps)
    reste.append(((date.group(1) if date else '?')[:10], interne, ja.group(1), cat.group(1) if cat else '?'))
for d, i, j, c in sorted(reste):
    print(d, i.ljust(46), ('/ja/blog/' + j + '/').ljust(44), c)
print(len(reste), 'article(s) sans texte japonais')
