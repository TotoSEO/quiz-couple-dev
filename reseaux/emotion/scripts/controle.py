#!/usr/bin/env python3
"""Contrôle qualité. « v verif <id> » : avant le rendu (textes, accroche, bruitages). « v controle <id> » : tout, sur le rendu.

ERREUR : à corriger. À VOIR : regarder ou écouter avant de décider. Ne remplace pas la revue de toute la vidéo
(« v revue <id> ») : aucun script ne voit qu'une image est laide, vide de sens, ou qu'un objet en traverse un autre."""
import json
import os
import subprocess
import sys

import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import sonlib as S  # noqa: E402

vid, rendu = sys.argv[1], '--avant' not in sys.argv
q = json.load(open(os.path.join(S.ROOT, '.travail', vid + '.json'), encoding='utf-8'))
FPS, N = q['fps'], q['images']
err, voir = [], []


def nb(t):
    return len([w for w in t.replace('|', ' ').split() if any(c.isalnum() for c in w)])


def s(f):
    return f'{f / FPS:.2f} s'


# ------------------------------------------------------------------ textes
# Texte dit en même temps : l'oreille aide l'œil, la ligne peut suivre la voix (jusqu'à 28 signes par seconde).
for l in q['plan'] or []:
    fin = min(l['fin'] if l['fin'] is not None else N, N)
    d, n = (fin - l['debut']) / FPS, nb(l['t'])
    if len(l['t']) > 28 * d:
        err.append(f'{s(l["debut"])} : ligne dite trop vite pour être lue ({d:.1f} s, {n} mots) : « {l["t"]} »')
    elif d < 0.6:
        voir.append(f'{s(l["debut"])} : ligne très brève ({d:.1f} s), à regrouper avec sa voisine : « {l["t"]} »')
    if n > 10:
        voir.append(f'{s(l["debut"])} : ligne de {n} mots, à couper en deux : « {l["t"]} »')
# Texte à lire sans la voix : écrit en entier au moins 1,5 s, et 0,3 s par mot (sous-titrage BBC : 160 à 180 mots par minute).
for l in (q['titres'] or []) + (q['textes'] or []):
    d, n = (min(l['a'], N) - l['ecrit']) / FPS, nb(l['t'])
    if d < max(1.5, 0.3 * n) - 0.02:
        err.append(f'{s(l["ecrit"])} : « {l["t"]} » reste {d:.1f} s une fois écrit, il faut {max(1.5, 0.3 * n):.1f} s')
fins = [(l['ecrit'], l['a'], l['t']) for l in (q['textes'] or [])]
for i, a in enumerate(fins):
    for b in fins[i + 1:]:
        if abs(a[0] - b[0]) < 12 and min(a[1], b[1]) > max(a[0], b[0]):
            voir.append(f'{s(a[0])} : deux textes à lire arrivent ensemble : « {a[2]} » et « {b[2]} »')
if q['mots']:
    if q['mots'][0]['s'] > 0.4:
        err.append(f'La voix ne commence qu’à {q["mots"][0]["s"]:.2f} s : partir tout de suite')
    reste = N / FPS - q['mots'][-1]['e']
    if not 1.2 <= reste <= 4:
        voir.append(f'{reste:.1f} s après le dernier mot (viser 1,5 à 2,5 s pour la carte de fin)')
# ------------------------------------------------------------------ bruitages
sfx = q['sfx'] or []
t = sorted(b[0] for b in sfx)
for i in range(len(t) - 4):
    if t[i + 4] - t[i] < 9:
        voir.append(f'{s(t[i])} : cinq bruitages en moins de 0,3 s, l’oreille n’en distingue plus aucun')
        break
for b in sfx:
    if b[0] > N or b[0] < 0:
        err.append(f'Bruitage {b[1]} hors de la vidéo (image {b[0]:.0f} sur {N})')
    if b[2] > (0 if q['musique'] and q['musique']['role'] == 'premier' else -6):
        voir.append(f'{s(b[0])} : bruitage {b[1]} fort ({b[2]} dB)')

if rendu:
    p = os.path.join(S.ROOT, 'out', vid + '.mp4')
    if not os.path.exists(p):
        raise SystemExit(f'{p} absent : « v rendu {vid} » d’abord.')
    i = json.loads(subprocess.run(['ffprobe', '-v', 'error', '-show_streams', '-show_format', '-of', 'json', p], capture_output=True, check=True).stdout)
    V = next(x for x in i['streams'] if x['codec_type'] == 'video')
    A = next((x for x in i['streams'] if x['codec_type'] == 'audio'), None)
    if (V['width'], V['height']) != (q['L'], q['H']):
        err.append(f'Taille {V["width"]} × {V["height"]} au lieu de {q["L"]} × {q["H"]} (brouillon ?)')
    if V['r_frame_rate'] != f'{FPS}/1' or V['codec_name'] != 'h264' or not V['pix_fmt'].startswith('yuv'):
        err.append(f'Encodage inattendu : {V["codec_name"]} {V["pix_fmt"]} {V["r_frame_rate"]}')
    if abs(int(V.get('nb_frames', N)) - N) > 1:
        err.append(f'{V["nb_frames"]} images au lieu de {N} : rendu incomplet ou périmé')
    if A is None:
        voir.append('Aucune piste audio')
    else:
        lu, tp = S.mesure(p)
        print(f'son : {lu:.1f} LUFS, crête vraie {tp:.1f} dBTP')
        if abs(lu + 14) > 1:
            err.append(f'Sonie {lu:.1f} LUFS (viser −14)')
        if tp > -0.9:
            err.append(f'Crête vraie {tp:.1f} dBTP (rester sous −1)')
        x = S.load(p)
        h = S.SR // 10
        e = 20 * np.log10(np.sqrt((x[:len(x) // h * h].reshape(-1, h) ** 2).mean(1)) + 1e-9)
        if len(e) > 5 and e[:5].max() < -50:
            err.append('La première demi-seconde est muette')
    # images : miniatures en gris
    w, hh = (54, 96) if q['H'] >= q['L'] else (96, 54)
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-vf', f'scale={w}:{hh}', '-f', 'rawvideo', '-pix_fmt', 'gray', '-'], capture_output=True, check=True).stdout
    a = np.frombuffer(raw, np.uint8).reshape(-1, hh, w).astype(float)
    d = np.abs(np.diff(a, axis=0)).mean(axis=(1, 2))

    def plages(m, mini):
        out, k = [], None
        for j, b in enumerate(list(m) + [False]):
            if b and k is None:
                k = j
            elif not b and k is not None:
                if j - k >= mini:
                    out.append((k, j - 1))
                k = None
        return out
    seules = [j for j in range(1, len(a) - 1) if (d[j - 1] + d[j]) / 2 > max(6, 3 * max(np.abs(a[j - 1] - a[j + 1]).mean(), 1.5))]
    if seules:
        voir.append(f'Images isolées, différentes de leurs voisines (défaut de rendu, ou éclair voulu) : {seules}')
    for nom, m in (('blanches', (a >= 252).mean(axis=(1, 2)) > 0.6), ('noires', (a <= 18).mean(axis=(1, 2)) > 0.9), ('unies', a.std(axis=(1, 2)) < 3)):
        for u, v in plages(m, 2):
            (err if v - u > 5 and nom != 'unies' else voir).append(f'Images presque {nom} de {s(u)} à {s(v)} (image {u} à {v}) : scène vide ou défaut de rendu')
    for u, v in plages(d < 0.12, int(1.3 * FPS)):
        if v < N - 2.6 * FPS:
            voir.append(f'Image figée de {s(u)} à {s(v)} : garder au moins une caméra qui respire')
    if a[0].std() < 12:
        err.append('La première image est presque vide : elle sert de vignette et décide si l’on reste')

print(f'{vid} : {N / FPS:.1f} s, {len(q["plan"] or [])} lignes dites, {len((q["titres"] or []) + (q["textes"] or []))} textes à lire, {len(sfx)} bruitages')
for m in err:
    print('ERREUR  ', m)
for m in voir:
    print('À VOIR  ', m)
if not err and not voir:
    print('Rien à signaler.')
if rendu:
    print(f'Reste à faire : « v revue {vid} » et regarder TOUTES les planches, puis écouter une fois en entier.')
sys.exit(1 if err else 0)
