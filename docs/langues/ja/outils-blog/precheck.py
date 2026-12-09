# Liste toutes les fautes d'un module avant écriture : python3 -I precheck.py <id>
import re, sys, importlib.util
spec = importlib.util.spec_from_file_location('ecr', 'ecrire.py')
src = open('ecrire.py', encoding='utf-8').read()
ns = {}
# On ne prend que les listes de mots interdits du script d'écriture.
for nom in ('INTERDITS', 'INTERDITS_TITRE'):
    m = re.search(r'^' + nom + r'\s*=\s*(\[.*?\])\s*$', src, re.S | re.M)
    if m:
        ns[nom] = eval(m.group(1), {})
texte = open('textes/%s.py' % sys.argv[1], encoding='utf-8').read()
nu = re.sub(r'<[^>]+>', '', texte)
for mot in ns.get('INTERDITS', []):
    for m in re.finditer(re.escape(mot), nu):
        print('INTERDIT', mot, '…' + nu[max(0, m.start() - 25):m.end() + 15].replace('\n', ' '))
for ligne in texte.splitlines():
    if re.search(r'[?!](?![^<]*>)', re.sub(r'<[^>]+>|https?://\S+|@@[^@]+@@', '', ligne)) and not ligne.lstrip().startswith('#'):
        print('DEMI-CHASSE', ligne.strip()[:80])
print('fin')
