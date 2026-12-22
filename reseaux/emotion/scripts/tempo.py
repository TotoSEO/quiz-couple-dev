#!/usr/bin/env python3
"""Tempo, phase et temps forts d'un morceau. Lancé par « v tempo <fichier> [id] ».

  python3 -I scripts/tempo.py assets/musiques/x.m4a [id] [--bpm 128] [--debut 12.5] [--decale 0.5] [--titre "…"]

Autocorrélation des attaques pour le tempo, puis peigne au centième de BPM et à la milliseconde de phase. Affiche
l'énergie du grave et de l'ensemble temps par temps : c'est là que se lisent breaks, drops et débuts de phrase.
  id : écrit src/videos/<id>/carte.json (lue par src/lib/rythme.ts et le mixage)
  --bpm : tempo attendu si la détection part sur la moitié ou le double
  --debut : seconde du fichier posée sur l'image 0
  --decale : décale le temps 0, en temps (0.5 est appliqué tout seul si le grave tombe entre les temps)
"""
import json
import os
import subprocess
import sys

import numpy as np

SR, HOP, N = 22050, 128, 1024
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def opt(a, nom, defaut=None):
    if nom not in a:
        return defaut
    i = a.index(nom)
    v = a[i + 1]
    del a[i:i + 2]
    return v


def main():
    a = sys.argv[1:]
    bpm0, debut, decale, titre = opt(a, '--bpm'), float(opt(a, '--debut', 0)), opt(a, '--decale'), opt(a, '--titre')
    if not a:
        raise SystemExit(__doc__)
    path, vid = a[0], a[1] if len(a) > 1 else None
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-vn', '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    x = np.frombuffer(raw, np.float32).astype(np.float64)[int(debut * SR):]
    dur = len(x) / SR
    fr = np.lib.stride_tricks.sliding_window_view(x, N)[::HOP] * np.hanning(N)
    Sp = np.abs(np.fft.rfft(fr, axis=1))
    flux = np.concatenate([[0], np.maximum(0, np.diff(np.log1p(Sp * 20), axis=0)).sum(1)])
    env = np.maximum(0, flux - np.convolve(flux, np.ones(31) / 31, 'same'))
    env /= env.max() + 1e-9
    t = (np.arange(len(env)) * HOP + N / 2) / SR + 0.012  # le flux culmine 12 ms avant l'attaque (étalonné sur boucle-demo.wav)
    fps = SR / HOP

    if bpm0 is None:
        m = 1 << int(np.ceil(np.log2(2 * len(env))))
        ac = np.fft.irfft(np.abs(np.fft.rfft(env - env.mean(), m)) ** 2, m)[:len(env)]
        cand = np.arange(60, 190, 0.25)
        lag = fps * 60 / cand
        s = sum(w * np.interp(lag * k, np.arange(len(ac)), ac) for k, w in [(1, 1), (2, 0.5), (4, 0.25)])
        bpm0 = cand[np.argmax(s * np.exp(-0.5 * (np.log2(cand / 120) / 0.9) ** 2))]
        print(f'tempo estimé {bpm0:.1f} BPM (si le morceau paraît deux fois plus lent ou rapide : --bpm)')
    bpm0 = float(bpm0)

    def score(bpm, phs):
        T = 60 / bpm
        bt = np.arange(0, dur - 0.05 - T, T)
        return np.interp((np.asarray(phs)[:, None] + bt).ravel(), t, env).reshape(len(phs), -1).mean(1)

    best = (-1, 0, 0)
    for bpm in np.arange(bpm0 - 1.5, bpm0 + 1.5, 0.01):
        phs = np.arange(0, 60 / bpm, 0.002)
        s = score(bpm, phs)
        i = int(np.argmax(s))
        if s[i] > best[0]:
            best = (s[i], bpm, phs[i])
    bpm, T = best[1], 60 / best[1]
    phs = np.arange(best[2] - 0.004, best[2] + 0.004, 0.0005)
    ph = float(phs[int(np.argmax(score(bpm, phs)))])

    grave, plein = Sp[:, np.fft.rfftfreq(N, 1 / SR) < 150].sum(1), Sp.sum(1)

    def pic(v, b, d):
        m = (t >= b - 0.01) & (t < b + d)
        return v[m].max() if m.any() else 0.0
    bt = np.arange(ph, dur - 0.05, T)
    sur, entre = np.mean([pic(grave, b, 0.08) for b in bt]), np.mean([pic(grave, b + T / 2, 0.08) for b in bt])
    if decale is None and entre > sur * 1.15:
        decale = 0.5
        print('le grave tombait entre les temps : grille décalée d’un demi-temps (--decale 0 pour l’empêcher)')
    ph += float(decale or 0) * T
    while ph - T >= -0.02:
        ph -= T
    bt = np.arange(ph, dur - 0.05, T)
    err = []
    for b in bt:
        m = (t > b - 0.045) & (t < b + 0.045)
        if m.any() and env[m].max() > 0.15:
            err.append(t[m][np.argmax(env[m])] - b)
    res = float(np.sqrt(np.mean(np.square(err)))) * 1000 if err else float('nan')
    print(f'grille {bpm:.2f} BPM, temps 0 à {ph:.3f} s, un temps = {T:.4f} s ({T * 30:.2f} images), écart {res:.1f} ms sur {len(err)} temps')
    if res > 25:
        print('⚠ écart élevé : tempo variable, ou détection sur le mauvais multiple. Essayer --bpm, écouter le métronome (« v son <id> --clic »).')
    G, F = np.array([pic(grave, b, 0.12) for b in bt]), np.array([pic(plein, b, 0.12) for b in bt])
    g, f = 20 * np.log10(G / G.max() + 1e-9), 20 * np.log10(F / F.max() + 1e-9)
    print(' temps  instant  grave  plein   ( | = phrase de 16, . = mesure )')
    for k, b in enumerate(bt):
        print(f'{k:5d}{" |" if k % 16 == 0 else " ." if k % 4 == 0 else "  "} {b:6.2f}  {g[k]:5.1f}  {f[k]:5.1f}  {"#" * max(0, int(30 + g[k]))}')
    if len(f) > 8:
        saut = [(f[k:k + 4].mean() - f[max(0, k - 4):k].mean(), k) for k in range(4, len(f) - 3)]
        print('montées d’énergie les plus nettes (candidats pour le « drop ») : ' + ', '.join(f'temps {k} (+{s:.0f} dB)' for s, k in sorted(saut, reverse=True)[:4]))
    if vid:
        p = os.path.join(ROOT, 'src', 'videos', vid, 'carte.json')
        c = json.load(open(p, encoding='utf-8')) if os.path.exists(p) else {}
        c.update({'titre': titre or c.get('titre', os.path.basename(path)), 'bpm': round(float(bpm), 2), 'offset': round(ph, 3), 'debut': debut,
                  'musique': os.path.basename(path), 'source': f'mesuré (écart {res:.0f} ms)'})
        json.dump(c, open(p, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
        print('écrit :', p)


if __name__ == '__main__':
    main()
