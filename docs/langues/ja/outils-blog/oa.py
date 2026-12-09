# Lit une notice OpenAlex (DOI ou recherche) et affiche titre, année, auteurs, revue, résumé.
# Usage : python3 -I oa.py doi:<doi> | search:<texte>
import json, sys, subprocess, urllib.parse
arg = sys.argv[1]
if arg.startswith('doi:'):
    url = 'https://api.openalex.org/works/' + arg
else:
    url = 'https://api.openalex.org/works?per-page=5&search=' + urllib.parse.quote(arg[7:])
out = subprocess.run(['curl', '-s', '-m', '30', url], capture_output=True, text=True).stdout
d = json.loads(out)
items = d.get('results') if 'results' in d else [d]
for it in items:
    print('==', it.get('title'), '|', it.get('publication_year'), '|', [a['author']['display_name'] for a in it.get('authorships', [])][:4], '|', (it.get('primary_location') or {}).get('source', {}) and ((it.get('primary_location') or {}).get('source') or {}).get('display_name'), '|', it.get('doi'))
    ab = it.get('abstract_inverted_index')
    if ab:
        pos = {}
        for w, ps in ab.items():
            for p in ps:
                pos[p] = w
        print('   ', ' '.join(pos[i] for i in sorted(pos)))
