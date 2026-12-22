"""Bibliothèque sonore : entrées/sorties ffmpeg, traitements, bruitages synthétisés, banque normalisée, bus, mastering.

Banque : un son du dossier assets/sons s'appelle par son nom de fichier sans extension ; les sons de SYNTH sont
fabriqués ici. Tous sont ramenés au même niveau perçu : un gain de −12 dB veut dire la même chose pour tous.
Ajouter un son : le poser dans assets/sons (mp3, wav, m4a) et noter sa licence dans CREDITS.md."""
import glob
import os
import re
import subprocess
import tempfile

import numpy as np

SR = 48000
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SONS = os.path.join(ROOT, 'assets', 'sons')
RNG = np.random.default_rng(7)


# ---------------------------------------------------------------------------------------------------------
# Entrées / sorties
def load(path, stereo=False):
    ch = 2 if stereo else 1
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-vn', '-ac', str(ch), '-ar', str(SR), '-f', 'f32le', '-'],
                         capture_output=True, check=True).stdout
    x = np.frombuffer(raw, np.float32).astype(np.float64)
    return x.reshape(-1, 2) if stereo else x


def write_wav(path, x, codec='pcm_f32le'):
    x = x[:, None] if x.ndim == 1 else x
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f64le', '-ar', str(SR), '-ac', str(x.shape[1]), '-i', '-',
                    '-c:a', codec, path], input=np.ascontiguousarray(x).tobytes(), check=True)


def write_mp3(path, x):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with tempfile.TemporaryDirectory() as d:
        a = os.path.join(d, 'a.wav')
        write_wav(a, x)
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', a, '-c:a', 'libmp3lame', '-b:a', '320k', path], check=True)


def mesure(path):
    """Sonie intégrée (LUFS) et crête vraie (dBTP) d'un fichier."""
    r = subprocess.run(['ffmpeg', '-nostats', '-i', path, '-vn', '-af', 'ebur128=peak=true', '-f', 'null', '-'],
                       capture_output=True, text=True).stderr
    s = r[r.rfind('Summary:'):]
    i = re.search(r'I:\s+(-?[\d.]+|-inf) LUFS', s)
    tp = re.search(r'Peak:\s+(-?[\d.]+|-inf) dBFS', s)
    return (float(i.group(1)) if i else -99.0), (float(tp.group(1)) if tp else -99.0)


def lufs(x):
    with tempfile.TemporaryDirectory() as d:
        p = os.path.join(d, 'm.wav')
        write_wav(p, x)
        return mesure(p)


# ---------------------------------------------------------------------------------------------------------
# Traitements
def db(v):
    return 10 ** (v / 20)


def fft_filter(x, lo=None, hi=None, order=2):
    """Passe-haut / passe-bas à phase nulle."""
    n = len(x)
    m = 1 << int(np.ceil(np.log2(n + SR // 10)))
    f = np.fft.rfftfreq(m, 1 / SR)
    g = np.ones_like(f)
    if lo:
        g *= 1 / np.sqrt(1 + (lo / np.maximum(f, 1e-3)) ** (2 * order))
    if hi:
        g *= 1 / np.sqrt(1 + (f / hi) ** (2 * order))
    if x.ndim == 1:
        return np.fft.irfft(np.fft.rfft(x, m) * g, m)[:n]
    return np.stack([np.fft.irfft(np.fft.rfft(x[:, c], m) * g, m)[:n] for c in range(x.shape[1])], 1)


def fades(x, fi=0.004, fo=0.02):
    x = x.copy()
    a, b = int(fi * SR), int(fo * SR)
    if a:
        r = np.linspace(0, 1, a)
        x[:a] *= r[:, None] if x.ndim == 2 else r
    if b:
        r = np.linspace(1, 0, b)
        x[-b:] *= r[:, None] if x.ndim == 2 else r
    return x


def trim(x, thr=-45, pre=0.004, post=0.08):
    h = int(0.005 * SR)
    e = np.sqrt(np.convolve(np.abs(x) ** 2, np.ones(h) / h, 'same'))
    on = np.where(20 * np.log10(e + 1e-12) > 20 * np.log10(e.max() + 1e-12) + thr)[0]
    if not len(on):
        return x
    a, b = max(0, on[0] - int(pre * SR)), min(len(x), on[-1] + int(post * SR))
    return fades(x[a:b], 0.002, min(0.03, (b - a) / SR / 4))


def level(x, win=0.1):
    """Niveau perçu d'un son court : RMS maximale sur 100 ms (dBFS)."""
    h = int(win * SR)
    if len(x) < h:
        x = np.concatenate([x, np.zeros(h - len(x))])
    c = np.concatenate([[0], np.cumsum(x ** 2)])
    return 20 * np.log10(np.sqrt((c[h:] - c[:-h]) / h).max() + 1e-12)


REF = -20.0  # niveau commun de la banque (dBFS) : gain 0 dB = ce niveau


def norm(x):
    return x * db(REF - level(x))


def peak_at(x):
    """Instant (s) du maximum d'énergie : cale un whoosh sur la vitesse maximale du mouvement."""
    h = int(0.02 * SR)
    return np.argmax(np.convolve(x ** 2, np.ones(h), 'same')) / SR


def reverse(x):
    return fades(x[::-1].copy(), 0.05, 0.004)


# ---------------------------------------------------------------------------------------------------------
# Synthèse. Peu ou pas de hauteur tonale : ces sons ne jurent pas avec une musique dont on ignore la tonalité.
def t_(d):
    return np.arange(int(d * SR)) / SR


def env(d, tau, attack=0.002):
    t = t_(d)
    return np.minimum(1, t / attack) * np.exp(-t / tau)


def noise(d):
    return RNG.standard_normal(int(d * SR))


def _sinus(d, f):
    return np.sin(2 * np.pi * (np.cumsum(f) / SR if np.ndim(f) else f * t_(d)))


def _pincee(notes, ecart, d, tau, brillance):
    """Notes pincées rapprochées, avec leurs harmoniques."""
    out = np.zeros(int((d + ecart * (len(notes) - 1)) * SR) + 1)
    for k, f0 in enumerate(notes):
        s = sum(_sinus(d, f0 * r) * a * env(d, tau * q, 0.003) for r, a, q in [(1, 1, 1), (2, 0.24, 0.6), (3, 0.08, 0.4)])
        o = int(ecart * k * SR)
        out[o:o + len(s)] += s * (0.8 + 0.2 * k / max(1, len(notes) - 1))
    sh = fft_filter(noise(d), 6000, 12000) * env(d, 0.12, 0.02) * brillance
    out[:len(sh)] += sh
    return out


def thump(f0=72, d=0.35):
    t = t_(d)
    return _sinus(d, f0 * (0.65 + 0.35 * np.exp(-t / 0.05))) * env(d, 0.09, 0.003) + fft_filter(noise(d), 800, 4000) * env(d, 0.004) * 0.25


def whoosh(d=0.6, f_a=500, f_b=2600):
    """Souffle filtré qui balaie les fréquences ; monte si f_b > f_a."""
    x, t = noise(d), t_(d)
    out, seg = np.zeros_like(x), int(0.02 * SR)
    for i in range(0, len(x), seg):
        fc = f_a * (f_b / f_a) ** (i / len(x))
        out[i:i + seg] = fft_filter(x[i:i + seg + 512], fc * 0.6, fc * 1.6)[:len(out[i:i + seg])]
    return out * np.sin(np.pi * t / d) ** 2


def riser(d=1.6):
    """Montée dont la fin tombe sur le coup (ancrage « fin »)."""
    u = t_(d) / d
    x = noise(d)
    out, seg = np.zeros_like(x), int(0.02 * SR)
    for i in range(0, len(x), seg):
        fc = 400 * 20 ** (i / len(x))
        out[i:i + seg] = fft_filter(x[i:i + seg + 512], fc * 0.5, fc * 1.5)[:len(out[i:i + seg])]
    return (out + _sinus(d, 220 * 8 ** u) * 0.25) * u ** 2.2


def glitch(d=0.22, seed=0):
    r, n, i = np.random.default_rng(seed), int(d * SR), 0
    out = np.zeros(n)
    while i < n:
        L, hold = int(r.uniform(0.006, 0.03) * SR), int(r.choice([8, 16, 32, 64]))
        v = r.standard_normal(L // hold + 1).repeat(hold)[:L]
        out[i:i + L] = v[:max(0, min(L, n - i))] * r.uniform(0.3, 1) * (r.random() > 0.25)
        i += L
    return fft_filter(out, 300, 9000)


def womp(d=0.75):
    """« Bwoump » descendant : échec, déception, zéro."""
    t = t_(d)
    ph = 2 * np.pi * np.cumsum(196 * 2 ** (-(t / d) * 0.6)) / SR
    saw = sum(np.sin(k * ph) / k for k in range(1, 9))
    wah = 0.5 + 0.5 * np.sin(2 * np.pi * 2.2 * t - 1.2)
    return (fft_filter(saw, None, 700) * (1 - wah) + fft_filter(saw, None, 1800) * wah) * np.minimum(1, t / 0.02) * np.exp(-t / 0.45)


def _coeur():
    a, b = fft_filter(thump(58, 0.22), None, 220), fft_filter(thump(50, 0.3), None, 200) * 0.75
    out = np.zeros(int(0.55 * SR))
    out[:len(a)] += a
    o = int(0.17 * SR)
    out[o:o + len(b)] += b
    return out


def _suite(*parts):
    return np.concatenate([p if isinstance(p, np.ndarray) else np.zeros(int(p * SR)) for p in parts])


def _gribouille(d=0.72):
    t = t_(d)
    return fft_filter(noise(d), 1800, 6500) * (0.5 + 0.5 * np.sin(2 * np.pi * 7.5 * t + 2 * np.sin(2 * np.pi * 1.3 * t))) ** 2 * np.minimum(1, t / 0.03)


def _bande(d=0.5):
    """Arrêt de bande sur un accord grave."""
    src = sum(_sinus(1.0, f) for f in (110, 165, 220)) / 3
    p = np.cumsum((1 - t_(d) / d) ** 1.5) / SR
    return np.interp(p * SR, np.arange(len(src)), src)


SYNTH = {
    'ok': lambda: _pincee([1318.5, 1975.5], 0.07, 0.34, 0.09, 0.03),            # validation, 0,4 s
    'logo': lambda: _pincee([783.99, 1046.5, 1318.5], 0.055, 0.48, 0.16, 0.05),  # apparition de la marque, 0,6 s
    'notif': lambda: _suite(_sinus(0.07, 2093) * env(0.07, 0.018), 0.03, _sinus(0.12, 2794) * env(0.12, 0.03)),
    'ding': lambda: _pincee([1760], 0, 0.7, 0.28, 0),
    'bip': lambda: _suite(_sinus(0.11, 1900) * env(0.11, 0.08), 0.07, _sinus(0.11, 2300) * env(0.11, 0.08)),
    'tic': lambda: _sinus(0.03, 2400) * env(0.03, 0.006, 0.0005),
    'thump': thump,
    'thump_lo': lambda: thump(58, 0.45),
    'tampon': lambda: thump(95, 0.12) + np.pad(fft_filter(noise(0.08), 600, 5000) * env(0.08, 0.02) * 0.6, (0, int(0.12 * SR) - int(0.08 * SR))),
    'subdrop': lambda: np.tanh(1.6 * _sinus(1.0, 35 + 55 * np.exp(-t_(1.0) / 0.18))) * env(1.0, 0.35, 0.004),
    'riser': riser,
    'riser_long': lambda: riser(3.2),
    'cymbale': lambda: fft_filter(noise(1.4), 5000, None, 3) * env(1.4, 0.45, 0.001),
    'rev_cymbale': lambda: reverse(fft_filter(noise(1.2), 5000, None, 3) * env(1.2, 0.45, 0.001)),
    'womp': womp,
    'coeur': _coeur,
    'glitch': glitch,
    'glitch2': lambda: glitch(0.12, 3),
    'zap': lambda: np.sign(_sinus(0.14, 3200 * (260 / 3200) ** (t_(0.14) / 0.14))) * env(0.14, 0.05),
    'photo': lambda: _suite(fft_filter(noise(0.025), 1500, 9000) * env(0.025, 0.004), 0.045, fft_filter(noise(0.04), 900, 6000) * env(0.04, 0.007) * 0.8),
    'ciseaux': lambda: _suite(fft_filter(noise(0.05), 2500, 7000) * env(0.05, 0.012) * 0.6, 0.012, fft_filter(noise(0.09), 3000, 12000) * env(0.09, 0.006)),
    'stylo': _gribouille,
    'bande': _bande,
    'souffle': whoosh,
    'souffle_bas': lambda: whoosh(0.8, 1400, 300),
}


def _derives():
    """Sons tirés d'un fichier de la banque : (fichier, traitement)."""
    d = {f'wx{k}': ('w_13x', lambda w, c=c: fades(w[int((c - 0.28) * SR):int((c + 0.42) * SR)], 0.02, 0.12))
         for k, c in enumerate([0.32, 1.38, 2.36, 3.50, 4.74, 5.84, 6.94, 8.10, 9.26, 10.32, 11.52, 12.54, 13.66])}
    d['clavier'] = ('k_typing2', lambda w: w[:int(3.0 * SR)])
    d['clavier_c'] = ('k_typing2', lambda w: fades(w[:int(0.8 * SR)], 0.004, 0.18))
    d['rev_impact'] = ('i_impact', lambda w: reverse(trim(w)[:int(1.3 * SR)]))
    d['s_sparkle'] = ('s_sparkle', lambda w: fades(trim(w)[:int(1.1 * SR)], 0.002, 0.5))
    return d


DERIVES = _derives()


class Banque:
    """Sons chargés à la demande : un fichier absent n'arrête que la vidéo qui l'utilise."""

    def __init__(self):
        self.cache = {}

    def noms(self):
        f = {os.path.splitext(os.path.basename(p))[0] for p in glob.glob(os.path.join(SONS, '*.*')) if not p.endswith('.md')}
        return sorted((f - {'w_13x', 'k_typing2'}) | set(SYNTH) | set(DERIVES))

    def _fichier(self, nom):
        p = [q for q in glob.glob(os.path.join(SONS, nom + '.*')) if not q.endswith('.md')]
        return load(p[0]) if p else None

    def __getitem__(self, nom):
        if nom not in self.cache:
            if nom in DERIVES:
                src, fx = DERIVES[nom]
                w = self._fichier(src)
                x = fx(w) if w is not None else (whoosh() if nom.startswith('w') or nom == 'rev_impact' else None)
            elif nom in SYNTH:
                x = fades(SYNTH[nom](), 0.002, 0.02)
            else:
                w = self._fichier(nom)
                x = trim(w) if w is not None else (whoosh() if nom.startswith('w_') else None)
            if x is None:
                raise SystemExit(f'Son inconnu : « {nom} ». Disponibles : ' + ', '.join(self.noms()))
            self.cache[nom] = norm(x)
        return self.cache[nom]


# ---------------------------------------------------------------------------------------------------------
class Bus:
    def __init__(self, n):
        self.n, self.x = n, np.zeros((n, 2))

    def add(self, x, t, gain=0.0, pan=0.0, ancre='debut'):
        """Pose un son à l'instant t (s) : son début, son pic d'énergie ou sa fin tombe sur t."""
        off = int(round(t * SR)) - (int(peak_at(x) * SR) if ancre == 'pic' else len(x) if ancre == 'fin' else 0)
        if off < 0:
            x, off = x[-off:], 0
        x = x[:max(0, self.n - off)] * db(gain)
        a = (pan + 1) * np.pi / 4
        self.x[off:off + len(x), 0] += x * np.cos(a)
        self.x[off:off + len(x), 1] += x * np.sin(a)


def master(x, cible=-14.0, crete=-1.5):
    """Sonie visée puis limiteur, resserré tant que la crête vraie dépasse. −1,5 dBTP : l'encodage AAC remonte la
    crête de quelques dixièmes, le fichier final reste sous −1."""
    limite = 0.8
    for _ in range(8):
        y = x * db(cible - lufs(x)[0])
        with tempfile.TemporaryDirectory() as d:
            a, b = os.path.join(d, 'a.wav'), os.path.join(d, 'b.wav')
            write_wav(a, y)
            subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', a, '-af',
                            f'alimiter=limit={limite}:attack=2:release=60:level=false,aresample={SR}', '-c:a', 'pcm_f32le', b], check=True)
            y = load(b, stereo=True)
        y = y * db(cible - lufs(y)[0])
        if lufs(y)[1] <= crete:
            break
        limite *= 0.85
    return y
