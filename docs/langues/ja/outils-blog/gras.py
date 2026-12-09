# Liste les <strong> qui couvrent une phrase entière (du début de la phrase jusqu'au 。).
import re, sys
for f in sys.argv[1:]:
    s = open(f, encoding='utf-8').read()
    n = 0
    for m in re.finditer(r'<strong>(.*?)</strong>', s, re.S):
        avant = s[:m.start()]
        apres = s[m.end():m.end()+12]
        # début de phrase : juste après 。 ！ ？ > (balise) ou début de bloc
        debut = re.search(r'(^|[。！？]|<p>|<li>|</strong>|<p class="[^"]*">)\s*$', avant[-40:]) is not None
        txt = re.sub(r'<[^>]+>', '', m.group(1))
        fin = re.match(r'\s*[。！？]', re.sub(r'<[^>]+>', '', apres)) is not None or re.match(r'\s*(です|でした|ます)?[。]', re.sub(r'<[^>]+>', '', apres)) is not None
        if debut and fin:
            n += 1
            print(f.split('/')[-1], '|', txt[:70])
    print('--', f.split('/')[-1], n)
