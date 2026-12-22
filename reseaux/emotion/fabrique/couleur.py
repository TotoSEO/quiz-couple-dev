# Les étalonnages des reels : une image toujours un peu nostalgique et sombre (Thomas, 22 décembre 2026 : « jaunâtre, sombre
# violette etc »). Chacun est une table 3D pour ffmpeg, écrite dans .travail/lut/<nom>.cube.
#   ambre       vieux film jaune, les verts tirent vers l'or
#   violette    nuit violette, hautes lumières rosées
#   crepuscule  ombres prune, lumières orangées
#   petrole     ombres bleu pétrole, lumières jaune pâle
#   rouille     brun et rouge délavés
import os

import numpy as np


def rampe(L, pts):
    x = [p[0] for p in pts]
    return np.stack([np.interp(L, x, [p[1][k] for p in pts]) for k in range(3)], -1)


def verts_vers(c, force, bleu=.55):
    r, g, b = c[..., 0], c[..., 1], c[..., 2]
    r = r + force * np.clip(g - r, 0, 1)
    e = np.clip(b - r, 0, 1)
    return np.stack([r + .25 * e * (bleu > 0), g, b - bleu * e], -1)


def teinter(c, sat, part, pts):
    L = (c @ [.3, .59, .11])[..., None]
    c = L + (c - L) * sat
    return c * (1 - part) + rampe(L[..., 0], pts) * part


GRADES = {
    'ambre': lambda c: teinter(verts_vers(c, .85), .45, .68, [(0, (.045, .026, .012)), (.22, (.245, .165, .075)), (.5, (.60, .455, .235)), (.78, (.90, .755, .47)), (1, (1.0, .93, .70))]),
    'violette': lambda c: teinter(c, .8, .60, [(0, (.038, .018, .075)), (.22, (.185, .115, .285)), (.5, (.50, .36, .56)), (.78, (.86, .68, .76)), (1, (1.0, .90, .88))]),
    'crepuscule': lambda c: teinter(verts_vers(c, .7), .6, .62, [(0, (.045, .016, .045)), (.22, (.215, .105, .175)), (.5, (.60, .375, .32)), (.78, (.93, .70, .50)), (1, (1.0, .91, .74))]),
    'petrole': lambda c: teinter(verts_vers(c, .35, 0), .55, .62, [(0, (.010, .030, .042)), (.22, (.095, .175, .205)), (.5, (.40, .47, .43)), (.78, (.82, .80, .62)), (1, (1.0, .97, .80))]),
    'rouille': lambda c: teinter(verts_vers(c, .8), .5, .64, [(0, (.050, .016, .012)), (.22, (.25, .115, .085)), (.5, (.60, .39, .30)), (.78, (.89, .71, .57)), (1, (1.0, .92, .80))]),
}


def ecrire(dossier, n=33):
    a = np.linspace(0, 1, n)
    B, G, R = np.meshgrid(a, a, a, indexing='ij')
    for nom, f in GRADES.items():
        o = np.clip(f(np.stack([R, G, B], -1)), 0, 1).reshape(-1, 3)
        with open(f'{dossier}/{nom}.cube.{os.getpid()}', 'w') as s:
            s.write(f'LUT_3D_SIZE {n}\n' + '\n'.join('%.5f %.5f %.5f' % tuple(x) for x in o) + '\n')
        os.replace(f'{dossier}/{nom}.cube.{os.getpid()}', f'{dossier}/{nom}.cube')  # deux fabrications peuvent tourner ensemble
