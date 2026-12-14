# Écrit les articles japonais du blog (data/blog/ja/<slug interne>.ts)
#   python3 -I ecrire.py <dépôt> <slug interne>[,<slug interne>...]
# Les textes sont dans textes/<slug interne>.py, un dictionnaire A :
#   meta (title de la page, le mot-clé en tête), h1 (différent du title),
#   desc (description), alt (texte de l'image), excerpt, intro (HTML),
#   resume (liste de phrases), sections (liste de tuples
#   (id, titre, HTML[, [(id, titre, HTML), ...]])).
# Les liens s'écrivent avec des marqueurs :
#   @@r:<clé de route>@@        adresse japonaise d'une page du site
#   @@a:<slug interne>@@        adresse japonaise d'un article
#   @@a:<slug interne>#ancre@@  la même, avec une ancre
# et une carte « あわせて読みたい » avec lire('<slug interne>', 'titre').
# Les dates et l'image viennent du fichier français, qui fait foi.
import os, re, sys, importlib.util
ICI = os.path.dirname(os.path.abspath(__file__))
depot = sys.argv[1]
QUELS = sys.argv[2].split(',')
CONFIG = open(os.path.join(depot, 'static-site/build/config.js'), encoding='utf-8').read()

# STYLE.md § 5 : les marqueurs de rédaction automatique, et les mots des titres
INTERDITS = ['ふたりとも', 'まさに', 'さまざま', '多様な', 'することで、', 'を解説します', 'について解説',
             'いかがでしたか', 'してみてはいかが', 'も多いのではないでしょうか', 'と言っても過言ではありません',
             'をご存知でしょうか', 'この記事では', 'を紹介します', 'することが重要です', 'がポイントです', 'の秘訣',
             'こそが', '――', '徹底解説', '完全ガイド',
             # ROBOT et CREUX de build/tics-redaction.mjs (japonais)
             'と言えるでしょう', 'ではないでしょうか', '本記事では', '結論から言うと', '結論から言えば', '重要なのは',
             '注目すべきは', 'ことが重要です', 'ことが大切です', 'ことが不可欠です', '言うまでもなく', '現代社会において',
             'まとめると', '総じて', '重要な役割', '鍵となる', '絆を深める', '絆が深まる', '絆を強める',
             '忘れられない思い出', 'かけがえのない時間', '素敵な時間を', '最高の時間', '必見', '圧倒的', '唯一無二',
             'ぜひ試して', 'お気軽に', '完全無料', '広告なし', 'にぴったり', 'に最適',
             # liens-supports : la recommandation qui porte un lien
             'のもおすすめです', 'もおすすめです']
INTERDITS_TITRE = ['本当に', '本当の', '実は', 'ホントに', '具体的に', '要するに', 'つまり', 'ちなみに', 'まとめ']


def route(cle):
    m = re.search(r"\n  " + re.escape(cle) + r": \{[^}\n]*ja: '([^']+)'", CONFIG)
    assert m, 'route sans adresse japonaise : ' + cle
    return '/ja/' + m.group(1) + '/'


def slug_ja(interne):
    i = CONFIG.find("internalSlug: '" + interne + "'")
    assert i >= 0, 'article inconnu : ' + interne
    j = CONFIG.index('slugs: {', i)
    k = CONFIG.index('}', j)
    m = re.search(r"ja: '([^']+)'", CONFIG[j:k])
    assert m, 'article sans adresse japonaise : ' + interne
    return m.group(1)


def lire(interne, titre):
    return ('<a href="/ja/blog/' + slug_ja(interne) + '/" class="blog-read-also"><span class="blog-read-also-icon">'
            '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">'
            '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg></span>'
            '<span class="blog-read-also-content"><span class="blog-read-also-label">あわせて読みたい</span>'
            '<span class="blog-read-also-title">' + titre + '</span></span>'
            '<svg class="blog-read-also-arrow" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">'
            '<path d="M5 12h14"/><path d="M12 5l7 7-7 7"/></svg></a>')


def liens(html):
    def r(m):
        return route(m.group(1))

    def a(m):
        cible = m.group(1)
        ancre = ''
        if '#' in cible:
            cible, ancre = cible.split('#', 1)
            ancre = '#' + ancre
        return '/ja/blog/' + slug_ja(cible) + '/' + ancre
    html = re.sub(r'@@r:([A-Za-z0-9]+)@@', r, html)
    html = re.sub(r'@@a:([a-z0-9\-#]+)@@', a, html)
    assert '@@' not in html, html[:120]
    return html


def visible(html):
    return re.sub(r'<[^>]+>', '', html)


def propre(texte, titre=False):
    assert '`' not in texte and '${' not in texte, texte[:80]
    nu = visible(texte)
    assert not re.search(r'[?!]', nu), 'ponctuation demi-chasse : ' + nu[:80]
    for mot in INTERDITS:
        assert mot not in nu, mot + ' : ' + nu[max(0, nu.find(mot) - 30):nu.find(mot) + 30]
    if titre:
        for mot in INTERDITS_TITRE:
            assert mot not in nu, 'titre : ' + mot + ' : ' + nu
    for href in re.findall(r'href="([^"]+)"', texte):
        assert href.startswith('/ja/') or href.startswith('#') or href.startswith('https://'), href
    return texte


def module(interne):
    spec = importlib.util.spec_from_file_location('t_' + interne.replace('-', '_'), os.path.join(ICI, 'textes', interne + '.py'))
    m = importlib.util.module_from_spec(spec)
    m.__dict__['lire'] = lire
    spec.loader.exec_module(m)
    return m.A


def champ_fr(fr, nom):
    m = re.search(r"\n  " + nom + r": '([^']*)'", fr) or re.search(r'\n  ' + nom + r': "([^"]*)"', fr)
    return m.group(1) if m else None


for interne in QUELS:
    A = module(interne)
    fr = open(os.path.join(depot, 'data/blog/fr', interne + '.ts'), encoding='utf-8').read()
    image = champ_fr(fr, 'featuredImage')
    pub = champ_fr(fr, 'publishedAt')
    mod = champ_fr(fr, 'modifiedAt')
    # un article français sans image (featuredImage: '') reste sans image en japonais
    assert image is not None and pub, interne

    sections = []
    for s in A['sections']:
        sid, titre, contenu = s[0], s[1], s[2]
        sous = s[3] if len(s) > 3 else None
        bloc = "    {\n      id: '" + sid + "',\n      title: `" + propre(titre, True) + "`,\n      content: `" + propre(liens(contenu)) + "`,\n"
        if sous:
            bloc += '      subsections: [\n'
            for ssid, st, sc in sous:
                bloc += ("        {\n          id: '" + ssid + "',\n          title: `" + propre(st, True)
                         + "`,\n          content: `" + propre(liens(sc)) + "`,\n        },\n")
            bloc += '      ],\n'
        bloc += '    },\n'
        sections.append(bloc)

    ts = ("import type { BlogArticleData } from '@/types/blog';\nimport { AUTHORS } from '@/data/blog/authors';\n\n"
          'const article: BlogArticleData = {\n'
          "  slug: '" + slug_ja(interne) + "',\n"
          '  title: `' + propre(A['h1'], True) + '`,\n'
          '  metaTitle: `' + propre(A['meta'], True) + '`,\n'
          '  metaDescription: `' + propre(A['desc']) + '`,\n'
          "  featuredImage: '" + image + "',\n"
          '  featuredImageAlt: `' + propre(A['alt']) + '`,\n'
          "  publishedAt: '" + pub + "',\n"
          + ("  modifiedAt: '" + mod + "',\n" if mod else '')
          + "  author: AUTHORS['thomas'],\n"
          '  excerpt: `' + propre(A['excerpt']) + '`,\n'
          '  introduction: `' + propre(liens(A['intro'])) + '`,\n'
          '  quickSummary: [\n' + ''.join('    `' + propre(p) + '`,\n' for p in A['resume']) + '  ],\n'
          '  sections: [\n' + ''.join(sections) + '  ],\n'
          '};\n\nexport default article;\n')
    f = os.path.join(depot, 'data/blog/ja', interne + '.ts')
    open(f, 'w', encoding='utf-8').write(ts)
    corps = A['intro'] + ''.join(s[2] + ''.join(x[2] for x in (s[3] if len(s) > 3 else [])) for s in A['sections'])
    nb = len(visible(corps))
    nl = len(re.findall(r'href="/ja/', liens(corps)))
    print(interne.ljust(42), '| title', len(A['meta']), '| desc', len(A['desc']), '|', nb, 'signes |', nl, 'liens internes')
