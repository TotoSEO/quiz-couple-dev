# Saisie semi-automatique de Google au Japon : python3 -I suggest.py graines.json sortie.json
import json, sys, time, urllib.parse, urllib.request
graines = json.load(open(sys.argv[1]))
sortie = sys.argv[2]
try: res = json.load(open(sortie))
except Exception: res = {}
def sugg(q):
    url = 'https://suggestqueries.google.com/complete/search?client=firefox&hl=ja&gl=jp&q=' + urllib.parse.quote(q)
    for essai in range(3):
        try:
            with urllib.request.urlopen(url, timeout=20) as r:
                d = json.loads(r.read().decode('utf-8', 'replace'))
                return d[1]
        except Exception as e:
            time.sleep(1.5)
    return None
for route, seeds in graines.items():
    for s in seeds:
        for q in (s, s + ' '):
            if q in res: continue
            r = sugg(q)
            res[q] = r
            time.sleep(0.25)
    json.dump(res, open(sortie, 'w'), ensure_ascii=False, indent=0)
print(len(res), 'requêtes')
