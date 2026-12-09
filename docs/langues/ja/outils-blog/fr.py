# Affiche la structure d'un article français : titres, sections, texte sans balises, liens.
# Usage : python3 -I fr.py <dépôt> <slug interne> [largeur]
import re, sys

depot, slug = sys.argv[1], sys.argv[2]
largeur = int(sys.argv[3]) if len(sys.argv) > 3 else 100000
s = open(f'{depot}/data/blog/fr/{slug}.ts', encoding='utf-8').read()

def champ(nom):
    m = re.search(nom + r"\s*:\s*(['\"`])(.*?)\1\s*,", s, re.S)
    return m.group(2) if m else ''

for nom in ('title', 'metaTitle', 'metaDescription', 'excerpt'):
    v = champ(nom)
    if v:
        print(f'{nom}: {v}')
print()

def nettoie(t):
    t = re.sub(r'<a href="([^"]+)"[^>]*>(.*?)</a>', r'[\2 -> \1]', t, flags=re.S)
    t = re.sub(r'<li>', '\n  • ', t)
    t = re.sub(r'</(p|h3|h4|tr|blockquote|div|aside)>', '\n', t)
    t = re.sub(r'<(td|th)[^>]*>', ' | ', t)
    t = re.sub(r'<[^>]+>', '', t)
    t = re.sub(r'\n\s*\n+', '\n', t)
    return t.strip()

for m in re.finditer(r"(?:id:\s*'([^']+)'\s*,\s*)?title:\s*(['\"`])(.*?)\2\s*,\s*content:\s*`(.*?)`", s, re.S):
    ident, titre, contenu = m.group(1) or '', m.group(3), m.group(4)
    print(f'## [{ident}] {titre}')
    t = nettoie(contenu)
    print(t[:largeur])
    print()

intro = re.search(r"introduction:\s*`(.*?)`", s, re.S)
if intro:
    print('## INTRO')
    print(nettoie(intro.group(1))[:largeur])
qs = re.search(r"quickSummary:\s*\[(.*?)\]", s, re.S)
if qs:
    print('## RESUME')
    for q in re.findall(r"(['\"`])(.*?)\1", qs.group(1), re.S):
        print('  -', q[1])
faq = re.findall(r"question:\s*(['\"`])(.*?)\1\s*,\s*answer:\s*(['\"`])(.*?)\3", s, re.S)
for q in faq:
    print('FAQ Q:', q[1])
    print('    A:', nettoie(q[3])[:largeur])
