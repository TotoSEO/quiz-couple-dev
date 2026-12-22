#!/usr/bin/env python3
"""Boucle de démonstration synthétique (120 BPM, coupure au temps 6, reprise au temps 8) : assets/musiques/boucle-demo.wav.

Sert à l'exemple « exemple-rythme » et à vérifier tempo.py. Ce n'est pas une musique à publier."""
import os
import sys

import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import sonlib as S  # noqa: E402

T, N = 0.5, 44
bus = S.Bus(int(N * T * S.SR))
kick = S.norm(S._sinus(0.3, 48 + 110 * np.exp(-S.t_(0.3) / 0.03)) * S.env(0.3, 0.11, 0.001))
clap = S.norm(S.fft_filter(S.noise(0.18), 900, 6000) * S.env(0.18, 0.04, 0.001))
hat = S.norm(S.fft_filter(S.noise(0.06), 7000, None) * S.env(0.06, 0.012, 0.0005))
notes = [55.0, 55.0, 65.4, 49.0]
for b in range(N):
    if not 6 <= b < 8:
        bus.add(kick, b * T, 0)
        if b % 2:
            bus.add(clap, b * T, -9)
        f = notes[b // 4 % 4]
        for k in (0.5, 0.75):
            d = 0.22 if k == 0.5 else 0.11
            bus.add(S.norm(np.tanh(2 * S._sinus(d, f * 2)) * S.env(d, 0.12, 0.004)), (b + k) * T, -9)
    bus.add(hat, (b + 0.5) * T, -14, 0.25)
    if b >= 8 and b % 4 == 0:
        for j, r in enumerate((1, 1.2, 1.5)):
            bus.add(S.norm(S._sinus(1.8, notes[b // 4 % 4] * 4 * r) * S.env(1.8, 0.7, 0.05)), b * T, -17, (j - 1) * 0.5)
out = os.path.join(S.ROOT, 'assets', 'musiques', 'boucle-demo.wav')
os.makedirs(os.path.dirname(out), exist_ok=True)
S.write_wav(out, bus.x * S.db(-12 - S.lufs(bus.x)[1] + 10), 'pcm_s16le')
print(out)
