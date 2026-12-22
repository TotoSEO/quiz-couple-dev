#!/usr/bin/env python3
"""Voix off : du script aux repères mot à mot. Lancé par « v voix <commande> <id> ».

  estimer <id>                    minutage estimé d'après script.txt : monter une maquette AVANT de payer la voix
  generer <id> --voix <voice_id>  prise ElevenLabs avec minutage, puis import. Sans --payer : affiche seulement ce qui
                                  serait envoyé et le solde. [--modele eleven_v4] [--langue fr] [--graine 7]
                                  Une prise déjà payée (même texte, même voix, même modèle) n'est jamais refaite
  importer <id> <prise> <temps>   prise audio + minutage (JSON ElevenLabs) → voix.wav + mots.json, et compare ce qui
                                  est dit avec ce qui est écrit. <temps> : réponse « with-timestamps » de l'API,
                                  transcription Scribe, ou liste {text, start, end}
  monter <id>                     refait voix.wav + mots.json depuis voix.json (pauses ajoutées, mots écrits en chiffres,
                                  plusieurs prises)
  hauteur <id> <fin accroche s>   hauteur et vivacité de l'accroche comparées au reste

La voix n'est jamais accélérée, ni nettoyée de ses silences : cela s'entend tout de suite (« robotique »). On ne fait
que l'inverse : ajouter du silence là où il y en a déjà un.

voix.json : {
  "prises":  [{"audio": "assets/voix/<id>/a.mp3", "temps": "assets/voix/<id>/a.json", "de": 0, "a": 12.4}, …],
             (de, a : facultatifs ; pour ne garder qu'un passage, coupé au plus silencieux à ± 0,15 s)
  "pauses":  [{"apres": "fin de l'accroche ?", "duree": 0.3}],        (n: 2 pour la 2e occurrence)
  "affiche": [["cinq cents", "500"]]                                    (dit → écrit à l'écran)
}"""
import base64
import difflib
import hashlib
import json
import os
import re
import subprocess
import sys
import urllib.error
import urllib.request

import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import sonlib as S  # noqa: E402

DEBIT = 2.9  # mots par seconde, respirations comprises (mesuré sur une voix française posée)


def chemin(*p):
    return os.path.join(S.ROOT, *p)


def lire(p):
    return json.load(open(p, encoding='utf-8'))


def ecrire(p, o):
    os.makedirs(os.path.dirname(p), exist_ok=True)
    json.dump(o, open(p, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    open(p, 'a').write('\n')


def norme(s):
    return re.sub(r"[^\w']", '', s.lower().replace('’', "'"))


def mots_du_script(vid):
    """Mots du script, sans les indications de jeu [entre crochets] ; la ponctuation isolée rejoint le mot d'avant."""
    p = chemin('src', 'videos', vid, 'script.txt')
    if not os.path.exists(p):
        raise SystemExit(f'Écrire d’abord le texte dit dans {p}.')
    texte = open(p, encoding='utf-8').read()
    texte = re.sub(r'(?m)^#.*$', '', texte)
    pauses = {}
    out = []
    for w in re.findall(r'\[[^\]]*\]|[^\s\[\]]+', texte):
        if w.startswith('['):
            if 'pause' in w and out:
                pauses[len(out) - 1] = {'[short pause]': 0.3, '[long pause]': 1.0}.get(w, 0.6)
        elif not norme(w) and out:
            out[-1] += ' ' + w if w[0] in '?!:;»' else w
        else:
            w = re.sub(r'/[^/\s]+/', lambda m: m.group(0).strip('/'), w)
            out.append(w)
    return out, pauses


def estimer(vid):
    mots, pauses = mots_du_script(vid)
    poids = [1.5 + len(norme(w)) for w in mots]
    silence = [pauses.get(i, 0) + (0.42 if re.search(r'[.?!…]\W*$', w) else 0.18 if re.search(r'[,;:]\W*$', w) else 0) for i, w in enumerate(mots)]
    dispo = max(len(mots) / DEBIT - sum(s for i, s in enumerate(silence) if i not in pauses), len(mots) * 0.2)
    t, out = 0.15, []
    for w, p, s in zip(mots, poids, silence):
        d = dispo * p / sum(poids)
        out.append({'t': w, 's': round(t, 3), 'e': round(t + d * 0.92, 3)})
        t += d + s
    ecrire(chemin('src', 'videos', vid, 'mots.json'), {'source': f'estimé à {DEBIT} mots/s : maquette, à remplacer par la vraie voix', 'duree': round(t, 3), 'mots': out})
    print(f'{len(out)} mots, ≈ {t:.1f} s (estimation). Construire et relire la maquette, puis générer la voix.')


def lire_temps(p):
    """Liste (mot, début, fin) depuis un JSON ElevenLabs (caractères ou mots) ou équivalent."""
    d = lire(p)
    a = d.get('alignment') or (d if 'characters' in d else None) if isinstance(d, dict) else None
    if a and 'characters' in a:
        out, w, s, e, crochet = [], '', None, None, False
        for c, t0, t1 in zip(a['characters'], a['character_start_times_seconds'], a['character_end_times_seconds']):
            if c == '[':
                crochet = True
            if crochet:
                crochet = c != ']'
                continue
            if c.isspace():
                if w:
                    out.append((w, s, e))
                w = ''
                continue
            s = t0 if not w else s
            w, e = w + c, t1
        return out + ([(w, s, e)] if w else [])
    ws = d.get('words', d.get('mots', [])) if isinstance(d, dict) else d
    out, crochet = [], False
    for w in ws:
        t = w.get('text', w.get('word', w.get('t', '')))
        crochet = crochet or t.lstrip().startswith('[')  # une indication de jeu en deux mots : « [calmly, » « warmly] »
        if crochet or w.get('type', 'word') != 'word' or not t.strip():
            crochet = crochet and not t.rstrip().endswith(']')
            continue
        out.append((t.strip(), float(w.get('start', w.get('s', 0))), float(w.get('end', w.get('e', 0)))))
    return out


def aligner(script, dits):
    """Garde l'orthographe du script et les temps de la voix. Rend les mots et les écarts à écouter."""
    dits = [d for d in dits if norme(d[0])]
    sm = difflib.SequenceMatcher(None, [norme(w) for w in script], [norme(d[0]) for d in dits], autojunk=False)
    out, ecarts = [None] * len(script), []
    for op, a0, a1, b0, b1 in sm.get_opcodes():
        if op == 'equal':
            for i, j in zip(range(a0, a1), range(b0, b1)):
                out[i] = [dits[j][1], dits[j][2]]
            continue
        ecrit, dit = ' '.join(script[a0:a1]), ' '.join(d[0] for d in dits[b0:b1])
        if op == 'insert':
            ecarts.append(f'{dits[b0][1]:.2f} s : dit en plus « {dit} »')
            continue
        if op == 'replace':
            s, e = dits[b0][1], dits[b1 - 1][2]
            if norme(ecrit) != norme(dit):
                ecarts.append(f'{s:.2f} s : écrit « {ecrit} », entendu « {dit} »')
        else:
            s = dits[b0 - 1][2] if b0 else 0.0
            e = dits[b0][1] if b0 < len(dits) else s + 0.2 * (a1 - a0)
            ecarts.append(f'{s:.2f} s : écrit « {ecrit} », non entendu')
        p = np.cumsum([0] + [1 + len(norme(w)) for w in script[a0:a1]]) / sum(1 + len(norme(w)) for w in script[a0:a1])
        for k, i in enumerate(range(a0, a1)):
            out[i] = [s + (e - s) * p[k], s + (e - s) * p[k + 1]]
    return [{'t': w, 's': float(t[0]), 'e': float(max(t[1], t[0] + 0.03))} for w, t in zip(script, out)], ecarts


def energie(x, pas=0.005):
    h = int(pas * S.SR)
    e = np.sqrt((x[:len(x) // h * h].reshape(-1, h) ** 2).mean(1))
    return 20 * np.log10(np.convolve(e, np.ones(5) / 5, 'same') + 1e-9), pas


def creux(x, a, b):
    """Instant le plus silencieux entre a et b, et son niveau par rapport à la voix."""
    e, pas = energie(x)
    i, j = max(0, int(a / pas)), min(len(e), max(int(b / pas), int(a / pas) + 1))
    k = i + int(np.argmin(e[i:j]))
    return k * pas, float(e[k] - np.percentile(e, 90))


def niveau(x):
    h = int(0.1 * S.SR)
    d = 20 * np.log10(np.sqrt((x[:len(x) // h * h].reshape(-1, h) ** 2).mean(1)) + 1e-12)
    return float(np.median(d[d > d.max() - 30]))


def monter(vid):
    cfg = lire(chemin('src', 'videos', vid, 'voix.json'))
    script, _ = mots_du_script(vid)
    parts, dits, t0, ref = [], [], 0.0, None
    seul = len(cfg['prises']) == 1
    for p in cfg['prises']:
        x = S.load(chemin(p['audio']))
        ref = niveau(x) if ref is None else ref
        g = 1.0 if seul else S.db(ref - niveau(x))  # les prises suivantes au niveau de la première
        a, b = p.get('de', 0.0), p.get('a', len(x) / S.SR)
        if a > 0:
            a = creux(x, a - 0.15, a + 0.15)[0]
        if b < len(x) / S.SR:
            b = creux(x, b - 0.15, b + 0.15)[0]
        seg = x[int(a * S.SR):int(b * S.SR)] * g
        parts.append(seg if seul and 'de' not in p and 'a' not in p else S.fades(seg, 0.010, 0.010))
        dits += [(w, s - a + t0, min(e, b) - a + t0) for w, s, e in lire_temps(chemin(p['temps'])) if a - 0.02 <= s < b]
        t0 += len(seg) / S.SR
    y = np.concatenate(parts)
    mots, ecarts = aligner(script, dits)

    # pauses : au creux du silence qui suit le mot donné, du plus tard au plus tôt
    ajouts = []
    for p in cfg.get('pauses', []):
        veut, k, trouve = [norme(w) for w in p['apres'].split() if norme(w)], 0, None
        for i in range(len(mots) - len(veut) + 1):
            if [norme(m['t']) for m in mots[i:i + len(veut)]] == veut:
                k += 1
                if k == p.get('n', 1):
                    trouve = i + len(veut) - 1
                    break
        if trouve is None or trouve + 1 >= len(mots):
            raise SystemExit(f'Pause : « {p["apres"]} » introuvable (ou en toute fin).')
        t, prof = creux(y, mots[trouve]['e'] - 0.06, mots[trouve + 1]['s'] + 0.04)
        if prof > -22:
            print(f'⚠ pause après « {p["apres"]} » : les mots s’enchaînent sans silence ({prof:.0f} dB), à écouter ou à retirer')
        ajouts.append((t, float(p['duree']), trouve))
    for t, d, i in sorted(ajouts, reverse=True):
        k = int(t * S.SR)
        y = np.concatenate([S.fades(y[:k], 0, 0.012), np.zeros(int(d * S.SR)), S.fades(y[k:], 0.012, 0)])
        for m in mots[i + 1:]:
            m['s'] += d
            m['e'] += d
    for dit, ecrit in cfg.get('affiche', []):
        veut, k = [norme(w) for w in dit.split()], 0
        while k + len(veut) <= len(mots):
            g = mots[k:k + len(veut)]
            if [norme(m['t']) for m in g] == veut:
                ponct = re.search(r'[\s.,:;?!…»]*$', g[-1]['t']).group(0)
                mots[k:k + len(veut)] = [{'t': ecrit + ponct, 's': g[0]['s'], 'e': g[-1]['e']}]
            k += 1
    out = chemin('public', 'voix', vid + '.wav')
    os.makedirs(os.path.dirname(out), exist_ok=True)
    S.write_wav(out, y, 'pcm_s16le')
    for m in mots:
        m['s'], m['e'] = round(m['s'], 3), round(m['e'], 3)
    ecrire(chemin('src', 'videos', vid, 'mots.json'), {'source': ' + '.join(p['audio'] for p in cfg['prises']), 'duree': round(len(y) / S.SR, 3), 'mots': mots})
    print(f'{out} : {len(y) / S.SR:.2f} s, {len(mots)} mots, {len(mots) / (mots[-1]["e"] - mots[0]["s"]):.2f} mots/s')
    if mots[0]['s'] > 0.35:
        print(f'⚠ la voix ne commence qu’à {mots[0]["s"]:.2f} s : l’accroche doit partir tout de suite (« de » dans voix.json)')
    if ecarts:
        print('À écouter (dit ≠ écrit) :\n  ' + '\n  '.join(ecarts))
    else:
        print('Le texte dit est le texte écrit.')


def importer(vid, audio, temps):
    d = chemin('assets', 'voix', vid)
    os.makedirs(d, exist_ok=True)
    prises = []
    if os.path.dirname(os.path.abspath(audio)) == os.path.abspath(d):
        prises = [os.path.relpath(os.path.abspath(x), S.ROOT) for x in (audio, temps)]
    for src, ext in () if prises else ((audio, os.path.splitext(audio)[1]), (temps, '.json')):
        n = 'a'
        while os.path.exists(os.path.join(d, n + ext)) and open(os.path.join(d, n + ext), 'rb').read() != open(src, 'rb').read():
            n = chr(ord(n) + 1)
        dst = os.path.join(d, n + ext)
        if not os.path.exists(dst):
            open(dst, 'wb').write(open(src, 'rb').read())
        prises.append(os.path.relpath(dst, S.ROOT))
    p = chemin('src', 'videos', vid, 'voix.json')
    cfg = lire(p) if os.path.exists(p) else {'pauses': [], 'affiche': []}
    cfg['prises'] = [{'audio': prises[0], 'temps': prises[1]}]
    ecrire(p, cfg)
    print(f'Prise gardée dans {prises[0]} (à conserver : elle a coûté des crédits).')
    monter(vid)


def generer(vid, args):
    def opt(n, d=None):
        return args[args.index(n) + 1] if n in args else d
    voix, modele, langue, graine = opt('--voix'), opt('--modele', 'eleven_v4'), opt('--langue', 'fr'), opt('--graine')
    if not voix:
        raise SystemExit('Donner --voix <voice_id> (choisie dans la bibliothèque ElevenLabs, jamais inventée).')
    texte = '\n'.join(l for l in open(chemin('src', 'videos', vid, 'script.txt'), encoding='utf-8').read().splitlines() if l.strip() and not l.startswith('#'))
    base = os.environ.get('ELEVENLABS_URL', 'https://api.elevenlabs.io')
    # clé : variable d'environnement, ou ajoutée par le proxy de l'environnement (la valeur ci-dessous est alors remplacée)
    tete = {'xi-api-key': os.environ.get('ELEVENLABS_API_KEY', 'ajoutee-par-le-proxy'), 'Content-Type': 'application/json'}

    def appel(route, corps=None):
        q = urllib.request.Request(base + route, json.dumps(corps).encode() if corps else None, tete)
        return json.load(urllib.request.urlopen(q, timeout=300))
    empreinte = hashlib.sha256(f'{texte}|{voix}|{modele}|{graine}'.encode()).hexdigest()[:16]
    d = chemin('assets', 'voix', vid)
    journal = os.path.join(d, 'demandes.json')
    faites = lire(journal) if os.path.exists(journal) else []
    deja = next((x for x in faites if x['empreinte'] == empreinte), None)
    if deja:
        raise SystemExit(f'Déjà générée et payée : {deja["fichier"]}. La reprendre avec « importer », ou changer le texte ou la --graine pour une autre prise.')
    print(f'{len(texte)} signes, modèle {modele}, voix {voix} :\n{texte}\n')
    try:
        s = appel('/v1/user/subscription')
        print(f'solde : {s["character_limit"] - s["character_count"]} crédits sur {s["character_limit"]}')
    except (urllib.error.URLError, KeyError) as e:
        print(f'(solde illisible : {e} ; le vérifier avant de payer)')
    if '--payer' not in args:
        print('Rien n’a été généré. Relire le texte à voix haute, puis relancer avec --payer.')
        return
    corps = {'text': texte, 'model_id': modele, 'language_code': langue}
    if graine:
        corps['seed'] = int(graine)
    try:
        r = appel(f'/v1/text-to-speech/{voix}/with-timestamps?output_format=' + opt('--format', 'mp3_44100_128'), corps)
    except urllib.error.HTTPError as e:
        raise SystemExit(f'Refusé ({e.code}) : {e.read().decode(errors="replace")[:400]}\nNe pas relancer à l’aveugle : vérifier d’abord dans l’historique ElevenLabs si une prise a été créée.')
    os.makedirs(d, exist_ok=True)
    f = os.path.join(d, f'{empreinte}.mp3')
    open(f, 'wb').write(base64.b64decode(r.pop('audio_base64')))
    ecrire(f[:-4] + '.json', r)
    ecrire(journal, faites + [{'empreinte': empreinte, 'fichier': os.path.relpath(f, S.ROOT), 'voix': voix, 'modele': modele, 'graine': graine, 'texte': texte}])
    importer(vid, f, f[:-4] + '.json')


def f0(y, sr=16000, W=640, H=160):
    """Fréquence fondamentale par YIN (différence calculée par FFT), toutes les 10 ms."""
    tmin, tmax = sr // 450, sr // 70
    N = 1 << int(np.ceil(np.log2(2 * W + tmax)))
    idx = np.arange(0, len(y) - W - tmax, H)
    out = np.full(len(idx), np.nan)
    for i0 in range(0, len(idx), 512):
        bloc = idx[i0:i0 + 512]
        X = y[bloc[:, None] + np.arange(W + tmax)]
        c = np.cumsum(np.pad(X ** 2, ((0, 0), (1, 0))), 1)
        e = c[:, W:W + tmax] - c[:, :tmax]
        r = np.fft.irfft(np.conj(np.fft.rfft(X[:, :W], N)) * np.fft.rfft(X, N), N)[:, :tmax]
        d = e[:, :1] + e - 2 * r
        dn = np.ones_like(d)
        dn[:, 1:] = d[:, 1:] * np.arange(1, tmax) / np.maximum(np.cumsum(d[:, 1:], 1), 1e-9)
        for k in np.where(np.sqrt((X[:, :W] ** 2).mean(1)) > 0.02)[0]:
            sous = np.where(dn[k, tmin:] < 0.15)[0]
            if len(sous):
                t = tmin + sous[0]
                while t + 1 < tmax and dn[k, t + 1] < dn[k, t]:
                    t += 1
                out[i0 + k] = sr / t
    return idx / sr, out


def hauteur(vid, fin):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', chemin('public', 'voix', vid + '.wav'), '-ac', '1', '-ar', '16000', '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    t, h = f0(np.frombuffer(raw, np.float32).astype(float))

    def stat(m):
        x = h[m & ~np.isnan(h)]
        a, b = np.percentile(x, [10, 90])
        return np.median(x), 12 * np.log2(b / a)
    (h1, v1), (h2, v2) = stat(t < fin), stat(t >= fin)
    print(f'accroche {h1:.0f} Hz, {v1:.1f} demi-tons d’amplitude · reste {h2:.0f} Hz, {v2:.1f} demi-tons')
    # repères relevés sur des accroches jugées bonnes ou plates par des auditeurs : l'amplitude compte plus que la hauteur
    if v1 < 6.5 and h1 < h2 * 1.08:
        print('⚠ accroche probablement plate : ni plus haute que le reste, ni modulée. Réécoute, puis reprise de cette seule phrase si besoin.')
    else:
        print('accroche modulée (l’oreille décide : écouter les 3 premières secondes).')


if __name__ == '__main__':
    a = sys.argv[1:]
    try:
        {'estimer': lambda: estimer(a[1]), 'generer': lambda: generer(a[1], a[2:]), 'importer': lambda: importer(a[1], a[2], a[3]), 'monter': lambda: monter(a[1]),
         'hauteur': lambda: hauteur(a[1], float(a[2]))}[a[0]]()
    except (KeyError, IndexError):
        raise SystemExit(__doc__)
