#!/usr/bin/env python3
"""Mixe le son d'une vidéo à partir de cues.ts : voix, bruitages, whooshes de caméra automatiques, musique.

  v son <id>              (équivaut à : python3 -I scripts/son.py <id>, après export des repères)
  --sfx dB                bruitages par rapport à la musique quand elle mène (−6 par défaut)
  --musique dB            musique par rapport à la voix quand elle est en fond (−18 par défaut)
  --sans-whoosh           pas de whoosh automatique sur les mouvements de caméra
  --clic                  écrit aussi .travail/<id>-clic.wav (métronome) pour vérifier la synchro

Trois cas, reconnus tout seuls :
  voix            la voix n'est jamais retouchée ; 0 dB d'un bruitage = niveau de la voix ;
  voix + musique  « fond » : la musique baisse encore de 6 dB pendant la parole ;
  musique         « premier » : elle mène ; si FIN_MUSIQUE est donnée, elle s'éteint sur ce coup dans une grande réverbe.
Sortie : public/audio/<id>.mp3, −14 LUFS, crête vraie ≤ −1,5 dBTP.
"""
import json
import os
import sys

import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import ambiances  # noqa: E402
import sonlib as S  # noqa: E402

FORTS = ['w_swipe', 'w_swing', 'w_whoosh1']
MOYENS = [f'wx{i}' for i in range(13)]


def opt(nom, defaut):
    return float(sys.argv[sys.argv.index(nom) + 1]) if nom in sys.argv else defaut


def whooshes_camera(vit, coupes, sfx, images):
    """Un souffle très léger au pic de vitesse de chaque mouvement de caméra non déjà bruité. Sans lui, l'image bouge
    dans le vide ; trop fort, on n'entend plus que lui."""
    v = np.array([np.hypot(a, b) + abs(c) + abs(d) for a, b, c, d in vit])
    n = len(v)
    libre = np.ones(n, bool)
    for c in coupes:
        libre[max(0, int(c) - 12):int(c) + 14] = False  # une coupe a déjà son propre son
    pris = [q[0] + (0 if len(q) > 4 and q[4] == 'pic' else 5) for q in sfx if q[1].startswith(('w', 'rev_', 'souffle'))]
    actif, out, i, dernier = (v > 14) & libre, [], 0, -99
    while i < n:
        if not actif[i]:
            i += 1
            continue
        j = i
        while j < n and actif[j:j + 4].any():
            j += 1
        pk, duree, sx = i + int(np.argmax(v[i:j])), j - i, sum(vit[k][0] for k in range(i, j))
        i = j
        if pk < 3 or pk > images - 20 or any(abs(pk - m) <= 10 for m in pris) or pk - dernier < 12:
            continue
        if v[pk] >= 90:
            nom, gain = FORTS[len(out) % len(FORTS)], -18
        elif v[pk] >= 30:
            nom, gain = MOYENS[(len(out) * 5) % len(MOYENS)], -20
        elif duree >= 16:
            nom, gain = 'w_little3', -22
        else:
            continue
        out.append([pk, nom, gain, -0.35 * float(np.sign(sx)) if abs(sx) > 60 else 0.0, 'pic'])
        dernier = pk
    return out


def niveau_voix(v):
    """Médiane des RMS sur 100 ms des passages parlés (dBFS)."""
    h = int(0.1 * S.SR)
    d = 20 * np.log10(np.sqrt((v[:len(v) // h * h].reshape(-1, h) ** 2).mean(1)) + 1e-12)
    return float(np.median(d[d > d.max() - 30]))


def parole(voix, n, ref, attaque=0.05, relache=0.35, avance=0.06):
    """Enveloppe 0 → 1 pendant la parole (micro-silences comblés, légère anticipation)."""
    hop = int(0.01 * S.SR)
    m = np.zeros(n)
    m[:min(n, len(voix))] = voix[:n]
    e = 20 * np.log10(np.sqrt((m[:n // hop * hop].reshape(-1, hop) ** 2).mean(1)) + 1e-9)
    on = np.convolve((e > ref - 19).astype(float), np.ones(18), 'same') > 0
    d = int(avance / 0.01)
    on = np.concatenate([on[d:], np.zeros(d, bool)])
    g, cur = np.zeros(len(on)), 0.0
    ca, cr = np.exp(-0.01 / attaque), np.exp(-0.01 / relache)
    for i, o in enumerate(on):
        cur = o + (cur - o) * (ca if o else cr)
        g[i] = cur
    return np.interp(np.arange(n), np.arange(len(g)) * hop, g)


def salle(d=4.6, rt=(3.8, 2.6, 1.2)):
    """Réponse d'une grande salle : bruit décorrélé gauche / droite, aigus plus courts."""
    rng, n = np.random.default_rng(7), int(d * S.SR)
    t, h = np.arange(n) / S.SR, np.zeros((n, 2))
    for c in range(2):
        w = rng.standard_normal(n)
        h[:, c] = sum(b * np.exp(-t * 6.91 / r) for b, r in zip([S.fft_filter(w, None, 800), S.fft_filter(w, 800, 4000), S.fft_filter(w, 4000, None)], rt))
    h = np.pad(h * np.minimum(1, t / 0.045)[:, None], ((int(0.03 * S.SR), 0), (0, 0)))
    return h / np.sqrt((h ** 2).sum(0)).max()


def conv(x, h):
    n = len(x) + len(h) - 1
    m = 1 << (n - 1).bit_length()
    return np.stack([np.fft.irfft(np.fft.rfft(x[:, c], m) * np.fft.rfft(h[:, c], m), m)[:n] for c in range(2)], 1)


def echo(x, d, k=0.45, n=6):
    y, out = x.mean(1), np.zeros((len(x) + int(d * S.SR * (n + 1)), 2))
    for i in range(1, n + 1):
        y = S.fft_filter(y, 180, 7000 * 0.72 ** i) * k
        o, g = int(round(i * d * S.SR)), (0.3, 1.0) if i % 2 else (1.0, 0.3)
        out[o:o + len(y), 0] += y * g[0]
        out[o:o + len(y), 1] += y * g[1]
    return out


def rms(x):
    return float(np.sqrt((x ** 2).mean()) + 1e-12)


def fin_sur_un_coup(m, x, tf, T):
    """La musique claque sur le dernier coup puis meurt dans une réverbe et un écho calé sur le demi-temps."""
    n, nf = len(m), int(round(tf * S.SR))
    t = np.arange(n) / S.SR - tf
    choke = np.where(t < 0.06, 1.0, np.exp(-np.maximum(t - 0.06, 0) / 0.18))[:, None]
    envoi = np.where(t[:, None] < 0, 0.45 * np.clip((t + 2 * T) / (2 * T), 0, 1)[:, None] ** 2, choke)
    a, b = max(0, nf - int(2 * T * S.SR)), min(n, nf + int(1.2 * S.SR))
    w = S.fft_filter(conv(m[a:b] * envoi[a:b] + x[a:b] * (t[a:b, None] > -0.05) * 0.7, salle()), 150, 9000)
    wet, ec = np.zeros((n, 2)), np.zeros((n, 2))
    wet[a:a + len(w)] += w[:n - a]
    e = echo((m * choke)[nf:nf + int(0.45 * S.SR)], T / 2)
    ec[nf:nf + len(e)] += e[:n - nf]
    ref, z0, z1 = rms(m[max(0, nf - int(T * S.SR)):nf]), nf + int(0.25 * S.SR), nf + int(0.75 * S.SR)
    return m * choke + wet * ref * S.db(-5) / rms(wet[z0:z1]) + ec * ref * S.db(-10) / rms(ec[z0:z1])


def main():
    vid = sys.argv[1]
    q = json.load(open(os.path.join(S.ROOT, '.travail', vid + '.json'), encoding='utf-8'))
    fps, n = q['fps'], int(np.ceil(q['images'] / q['fps'] * S.SR))
    sfx = q['sfx'] or []
    auto = whooshes_camera(q['vitesses'], q['coupes'], sfx, q['images']) if q['vitesses'] and '--sans-whoosh' not in sys.argv else []
    banque, fin = S.Banque(), q['finMusique']
    avant, coup = S.Bus(n), S.Bus(n)
    for fr, nom, gain, *r in sfx + auto:
        pan, ancre = (r[0] if r and r[0] is not None else 0.0), (r[1] if len(r) > 1 and r[1] else 'debut')
        (coup if fin is not None and fr >= fin - 0.5 else avant).add(banque[nom], fr / fps, gain, pan, ancre)
    if fin is not None:  # au dernier coup, tout ce qui sonnait encore s'éteint : seul ce coup reste
        u = np.arange(n) / S.SR - fin / fps
        avant.x *= np.where(u < 0.03, 1.0, np.exp(-np.maximum(u - 0.03, 0) / 0.1))[:, None]
    fx = avant.x + coup.x
    for nom, de, a, gain in q.get('amb') or []:  # fonds sonores : fondus d'une demi-seconde, jamais au-dessus de la voix
        x, o = ambiances.fond(nom, (a - de) / fps, int(de)) * S.db(S.REF + gain), int(de / fps * S.SR)
        x = x[:max(0, n - o)]
        fx[o:o + len(x)] += x

    pv = os.path.join(S.ROOT, 'public', 'voix', vid + '.wav')
    voix = S.load(pv) if q['mots'] and os.path.exists(pv) else None
    if q['mots'] and voix is None:
        print('(pas encore de voix : maquette avec les bruitages seuls)')
    mus, M = None, q['musique']
    if M:
        pm = os.path.join(S.ROOT, 'assets', 'musiques', M['fichier'])
        if os.path.exists(pm):
            mus = S.load(pm, stereo=True)[int(M.get('debut', 0) * S.SR):]
            besoin = fin / fps + 1.2 if fin is not None else n / S.SR
            if len(mus) / S.SR < besoin:
                raise SystemExit(f'Musique trop courte : {len(mus) / S.SR:.1f} s pour {besoin:.1f} s.')
            mus = np.pad(mus, ((0, max(0, n - len(mus))), (0, 0)))[:n].copy()
            mus[:int(0.02 * S.SR)] *= np.linspace(0, 1, int(0.02 * S.SR))[:, None]
        else:
            print(f'(musique {pm} absente : mixage sans elle)')

    if voix is not None:
        ref = niveau_voix(voix)
        mix = fx * S.db(ref - S.REF)
        k = min(n, len(voix))
        mix[:k] += voix[:k, None]
        if mus is not None:
            p = parole(voix, n, ref)
            fond = mus * S.db(S.lufs(np.stack([voix, voix], 1))[0] + opt('--musique', -18.0) + 6 - S.lufs(mus)[0]) * S.db(-6 * p)[:, None]
            mix += fond
        detail = f'voix {ref:.1f} dBFS' + (', musique en fond' if mus is not None else '')
    elif mus is not None:
        z = int(fin / fps * S.SR) if fin is not None else n
        m = mus * S.db(-14 - S.lufs(mus[:z])[0])
        x = fx * S.db(-14 + opt('--sfx', -6.0) - S.lufs(fx[:z])[0]) if sfx or auto else fx
        mix = (fin_sur_un_coup(m, x, fin / fps, 60 / (q['bpm'] or 120)) if fin is not None else m) + x
        detail = 'musique en premier'
    else:
        mix, detail = fx, 'bruitages seuls'
    fo = int((0.8 if fin is not None else 0.5) * S.SR)
    mix[-fo:] *= (0.5 + 0.5 * np.cos(np.linspace(0, np.pi, fo)))[:, None]
    if not np.abs(mix).max() > 0:
        raise SystemExit('Rien à mixer : ni voix, ni musique, ni bruitage.')
    y = S.master(mix)
    out = os.path.join(S.ROOT, 'public', 'audio', vid + '.mp3')
    S.write_mp3(out, y)
    i, tp = S.lufs(y)
    if auto:
        print(f'{len(auto)} whooshes de caméra ajoutés : ' + ', '.join(f'{w[0]} {w[1]}' for w in auto))
    print(f'{out} : {n / S.SR:.2f} s, {len(sfx)} bruitages, {detail}, {i:.1f} LUFS, crête {tp:.1f} dBTP')
    if '--clic' in sys.argv and q['bpm']:
        c, T, b = np.zeros_like(y), 60 / q['bpm'], 0
        while q['offset'] + b * T < n / S.SR:
            t = q['offset'] + b * T
            if t >= 0:
                s, o = np.sin(2 * np.pi * (3200 if b % 4 == 0 else 2000) * S.t_(0.03)) * S.env(0.03, 0.006, 0.0005) * 0.5, int(t * S.SR)
                c[o:o + len(s)] += s[:n - o, None]
            b += 1
        p = os.path.join(S.ROOT, '.travail', vid + '-clic.wav')
        S.write_wav(p, y * 0.6 + c)
        print('métronome :', p)


if __name__ == '__main__':
    main()
