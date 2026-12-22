#!/usr/bin/env python3
"""Planches à regarder. Lancé par « v images », « v planche » et « v revue ».

  dossier <dossier de PNG> <sortie.png>    une planche de toutes les images
  revue <video.mp4> <dossier>              toute la vidéo, 2 images par seconde, en planches de 24 légendées"""
import glob
import os
import subprocess
import sys

from PIL import Image, ImageDraw


def planche(fichiers, sortie, noms, larg, cols):
    ims = [Image.open(f).convert('RGB') for f in fichiers]
    w, h = larg, round(larg * ims[0].height / ims[0].width)
    rangs = -(-len(ims) // cols)
    out = Image.new('RGB', (cols * (w + 6) + 6, rangs * (h + 24) + 6), 'white')
    dr = ImageDraw.Draw(out)
    for i, (im, n) in enumerate(zip(ims, noms)):
        x, y = 6 + i % cols * (w + 6), 6 + i // cols * (h + 24)
        dr.text((x + 2, y + 3), n, fill='black')
        out.paste(im.resize((w, h)), (x, y + 18))
    out.save(sortie)
    print(sortie)


mode, src, dst = sys.argv[1:4]
if mode == 'dossier':
    fs = sorted(glob.glob(os.path.join(src, '*.png')))
    im = Image.open(fs[0])
    portrait = im.height >= im.width
    cols = min(len(fs), 6 if portrait else 3)
    planche(fs, dst, [os.path.basename(f)[:-4] for f in fs], 300 if portrait else 600, cols)
else:
    os.makedirs(dst, exist_ok=True)
    for f in glob.glob(os.path.join(dst, '*.png')):
        os.remove(f)
    subprocess.run(['ffmpeg', '-v', 'error', '-i', src, '-vf', "fps=2,scale='if(gt(iw,ih),480,270)':-2", os.path.join(dst, 'i%04d.png')], check=True)
    fs = sorted(glob.glob(os.path.join(dst, 'i*.png')))
    im = Image.open(fs[0])
    cols = 8 if im.height >= im.width else 4
    for k in range(0, len(fs), 24):
        planche(fs[k:k + 24], os.path.join(dst, f'planche{k // 24 + 1}.png'), [f'{(k + i) / 2:.1f} s' for i in range(len(fs[k:k + 24]))], im.width, cols)
    for f in fs:
        os.remove(f)
