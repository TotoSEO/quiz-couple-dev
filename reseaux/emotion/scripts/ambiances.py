"""Fonds sonores synthétisés (aucun fichier, aucun droit) : pluie, vitre, mer, vent, feu, grillons, piece, ville, train,
route, horloge, coeur, oiseaux, vinyle, foule, hopital, avion, eau. fond(nom, durée, graine) → stéréo à 0 dB RMS relatif."""
import numpy as np

import sonlib as S

SR = S.SR


def _bruit(rng, n, a, b, larg=0.8):
    """Bruit filtré entre a et b Hz, légèrement différent à gauche et à droite."""
    c, g, d = (S.fft_filter(rng.standard_normal(n), a, b) for _ in range(3))
    return np.stack([c * (1 - larg) + g * larg, c * (1 - larg) + d * larg], 1)


def _lent(rng, n, f, mini=0.3):
    """Enveloppe aléatoire lente (f changements par seconde), entre mini et 1."""
    k = max(4, int(n / SR * f) + 3)
    v = np.interp(np.linspace(0, k - 1, n), np.arange(k), rng.random(k))
    m = max(1, int(SR / f / 2))
    w = np.cumsum(np.pad(v, (m, 0), mode='edge'))
    v = (w[m:] - w[:-m]) / m
    return (mini + (1 - mini) * v)[:, None]


def _grains(rng, n, parsec, fn, pan=0.7):
    """Petits événements au hasard : gouttes, craquements, chants."""
    x = np.zeros((n, 2))
    for t in np.sort(rng.random(int(parsec * n / SR)) * n).astype(int):
        g = fn(rng)
        g = g[:n - t]
        p = rng.uniform(-pan, pan)
        x[t:t + len(g), 0] += g * np.sqrt((1 - p) / 2)
        x[t:t + len(g), 1] += g * np.sqrt((1 + p) / 2)
    return x


def _t(d):
    return np.arange(int(d * SR)) / SR


def _goutte(r):
    t, f = _t(0.05), r.uniform(1400, 4200)
    return np.sin(2 * np.pi * (f + 900 * t / 0.05) * t) * np.exp(-t * 130) * r.uniform(0.1, 1) ** 2


def _craque(r):
    t = _t(0.03)
    return r.standard_normal(len(t)) * np.exp(-t * r.uniform(180, 700)) * r.uniform(0.05, 1) ** 3


def _grillon(r):
    f, out = r.uniform(4100, 4700), []
    for _ in range(r.integers(2, 5)):
        t = _t(0.018)
        out += [np.sin(2 * np.pi * f * t) * np.hanning(len(t)), np.zeros(int(0.012 * SR))]
    return np.concatenate(out) * r.uniform(0.2, 1)


def _oiseau(r):
    out, f = [], r.uniform(2600, 4400)
    for _ in range(r.integers(2, 6)):
        t = _t(r.uniform(0.05, 0.13))
        g = r.uniform(-1500, 1700)
        out += [np.sin(2 * np.pi * (f * t + g * t ** 2 / (2 * t[-1]))) * np.hanning(len(t)), np.zeros(int(r.uniform(0.03, 0.09) * SR))]
    return np.concatenate(out) * r.uniform(0.15, 0.8)


def _regulier(n, per, fn, dec=0.0):
    x, t, k = np.zeros((n, 2)), dec, 0
    while t * SR < n:
        g, o = fn(k)[:n - int(t * SR)], int(t * SR)
        x[o:o + len(g)] += g[:, None]
        t += per
        k += 1
    return x


def _tic(k):
    t = _t(0.05)
    return (np.sin(2 * np.pi * (2300 if k % 2 else 1900) * t) + 0.5 * np.sin(2 * np.pi * 5200 * t)) * np.exp(-t * 190)


def _battement(k):
    t = _t(0.42)
    b = lambda d, a: np.where(t >= d, np.sin(2 * np.pi * (58 - 60 * np.clip(t - d, 0, 0.3)) * (t - d)) * np.exp(-np.clip(t - d, 0, None) * 24), 0) * a  # noqa: E731
    return b(0, 1) + b(0.17, 0.7)


def _rail(k):
    t = _t(0.3)
    r = np.random.default_rng(k)
    c = lambda d: np.where(t >= d, np.exp(-np.clip(t - d, 0, None) * 46), 0)  # noqa: E731
    return S.fft_filter(r.standard_normal(len(t)), 90, 900) * (c(0.0) + 0.8 * c(0.13))


def _bip(k):
    t = _t(0.11)
    return np.sin(2 * np.pi * 930 * t) * np.hanning(len(t)) ** 0.4


def fond(nom, duree, graine=0):
    rng, n = np.random.default_rng(graine + sum(map(ord, nom))), int(duree * SR)
    B, L = (lambda a, b, l=0.8: _bruit(rng, n, a, b, l)), (lambda f, m=0.3: _lent(rng, n, f, m))
    u = lambda x: x / (np.sqrt((x ** 2).mean()) + 1e-9)  # noqa: E731
    F = {
        'pluie': lambda: u(B(900, 9000)) * L(0.6, 0.75) + 0.5 * u(B(200, 900)) + 0.5 * u(_grains(rng, n, 40, _goutte)),
        'vitre': lambda: 0.6 * u(B(500, 4500)) + 0.9 * u(_grains(rng, n, 26, _goutte)) + 0.4 * u(B(60, 260)),
        'mer': lambda: u(B(120, 2600) * (0.12 + (0.5 + 0.5 * np.sin(2 * np.pi * np.arange(n) / SR / 6.5 - 1.2)) ** 2.2)[:, None]) + 0.5 * u(B(50, 240)),
        'vent': lambda: u(B(140, 700) * L(0.45, 0.15)) + 0.35 * u(B(700, 1700) * L(0.8, 0.02)),
        'feu': lambda: 0.7 * u(B(70, 420) * L(3, 0.4)) + u(_grains(rng, n, 13, _craque)),
        'grillons': lambda: u(_grains(rng, n, 5, _grillon)) + 0.3 * u(B(150, 900)),
        'piece': lambda: u(B(50, 260)) + 0.15 * u(B(900, 3200)),
        'ville': lambda: u(B(45, 300)) + 0.5 * u(B(300, 1300) * L(0.35, 0.05)),
        'route': lambda: u(B(50, 340)) + 0.4 * u(B(600, 2400) * L(0.9, 0.5)),
        'train': lambda: 0.8 * u(B(50, 420)) + 0.7 * u(_regulier(n, 0.86, _rail)),
        'horloge': lambda: u(_regulier(n, 1.0, _tic, 0.2)) + 0.25 * u(B(50, 240)),
        'coeur': lambda: u(_regulier(n, 1.05, _battement, 0.1)),
        'oiseaux': lambda: u(_grains(rng, n, 1.1, _oiseau)) + 0.35 * u(B(200, 1500) * L(0.5, 0.3)),
        'vinyle': lambda: u(_grains(rng, n, 24, _craque)) + 0.4 * u(B(300, 5200)),
        'foule': lambda: u(sum(B(a, a * 1.9) * _lent(rng, n, 3.5, 0.05) for a in (190, 280, 420, 640, 950, 1400))) + 0.2 * u(B(60, 220)),
        'hopital': lambda: 0.6 * u(B(80, 420)) + 0.5 * u(_regulier(n, 1.25, _bip, 0.5)),
        'avion': lambda: u(B(60, 700)) + 0.3 * u(B(900, 3000)),
        'eau': lambda: u(B(350, 2400) * L(2.2, 0.35)) + 0.4 * u(_grains(rng, n, 16, _goutte)),
    }
    if nom not in F:
        raise SystemExit(f'Fond sonore inconnu : « {nom} ». Disponibles : {", ".join(F)}')
    x = u(F[nom]())
    k = min(n // 2, int(0.55 * SR))
    r = np.sin(np.linspace(0, np.pi / 2, k))[:, None] ** 2
    x[:k] *= r
    x[n - k:] *= r[::-1]
    return x
