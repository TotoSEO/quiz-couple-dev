# Prépare les plans d'un reel : recadrage 9:16 dans la 4K, lumière réglée sur le plan, étalonnage, halo de pellicule, puis vrai
# ralenti (une image créée entre deux images filmées, modèle RIFE).
#   python3 fabrique/plans.py <id> [indices séparés par des virgules]
# Lit reels/<id>.json (« clips »), les vidéos de .travail/clips, écrit public/plans/<id>-<n>.mp4 et public/grain/<k>.png.
import json, os, subprocess, sys
import numpy as np
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import couleur

RACINE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(RACINE)
W, H = 1184, 2112      # 10 % de marge pour les mouvements ; multiples de 32 pour RIFE
BROUILLON = os.environ.get('BROUILLON') == '1'   # relire un montage vite : petites images, ralenti sans images créées
if BROUILLON:
    W, H = 296, 528
FPS = 24
nom = sys.argv[1]
montage = json.load(open(f'reels/{nom}.json'))
choix = [int(x) for x in sys.argv[2].split(',')] if len(sys.argv) > 2 and sys.argv[2] else range(len(montage['clips']))
os.makedirs('.travail/lut', exist_ok=True)
os.makedirs('public/plans', exist_ok=True)
os.makedirs('public/grain', exist_ok=True)
couleur.ecrire('.travail/lut')

# huit images de grain, toujours les mêmes
hasard = np.random.default_rng(7)
for k in range(8):
    if not os.path.exists(f'public/grain/{k}.png'):
        gros = np.kron(hasard.normal(0, 1, (960, 540)), np.ones((2, 2)))
        Image.fromarray(np.clip(128 + (.55 * gros + .6 * hasard.normal(0, 1, (1920, 1080))) * 46, 0, 255).astype(np.uint8)).save(f'public/grain/{k}.png')

rife = None


def modele():
    global rife
    if rife is None:
        from rife_ncnn_vulkan_python import Rife
        rife = Rife(gpuid=-1, model=os.path.join(RACINE, '.travail/rife-v4.6'), num_threads=int(os.environ.get('T', os.cpu_count() or 4)), width=W, height=H)
    return rife


for i in choix:
    p = montage['clips'][i]
    f = f".travail/clips{'-360' if BROUILLON else ''}/{p['id']}.mp4"
    sonde = subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v', '-show_entries', 'stream=width,height,r_frame_rate', '-of', 'csv=p=0', f], capture_output=True, text=True, check=True).stdout.strip().split(',')
    sw, sh, cadence = int(sonde[0]), int(sonde[1]), (lambda a, b='1': int(a) / int(b))(*sonde[2].split('/'))
    h = int(sh / p.get('z', 1)) // 2 * 2
    w = int(h * W / H) // 2 * 2
    x = int(min(max(p['x'] * sw - w / 2, 0), sw - w))
    y = int(min(max(p.get('y', .5) * sh - h / 2, 0), sh - h))
    crop = f'crop={w}:{h}:{x}:{y}'
    v = p.get('v', .5)                       # vitesse : 1, ou 0.5 pour le ralenti
    brut = 'null'
    if v == 1 and cadence > 26:
        brut = f'fps={FPS}'                  # vitesse réelle : une image filmée sur deux suffit
    elif v < 1 and cadence >= 47:
        v = 1                                # déjà filmé au ralenti : les images d'origine suffisent
    nb = round(p['dur'] * FPS) + 3           # images à écrire
    src = int(nb * v) + 2                    # images filmées à lire
    # la lumière : noir et blanc relevés sur le plan, puis le gris moyen amené à la cible
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-ss', str(p['in']), '-t', str(src / FPS), '-i', f, '-vf', f'{crop},fps=3,scale=148:264,format=rgb24', '-f', 'rawvideo', '-'], capture_output=True, check=True).stdout
    L = (np.frombuffer(raw, np.uint8).reshape(-1, 3).astype(float) / 255) @ [.3, .59, .11]
    n, b = np.percentile(L, .6), np.percentile(L, 99.4)
    m = np.percentile(np.clip((L - n) / max(b - n, .02), 0, 1), 65)
    gam = np.clip(np.log(max(m, .02)) / np.log(p.get('lum', .38)), .7, 2.3)
    ex = '65535*pow(clip((val/65535-%.4f)/%.4f,0,1),%.4f)' % (n, max(b - n, .02), 1 / gam)
    vf = (f"[0:v]{brut},{crop},scale={W}:{H}:flags=lanczos,format=yuv444p16,hqdn3d=2:2:4:4,format=gbrp16,lutrgb=r='{ex}':g='{ex}':b='{ex}',lut3d=.travail/lut/{montage['couleur']}.cube,split[a][b];"
          f"[b]format=gbrp,curves=all='0/0 0.55/0 1/1',scale=iw/4:ih/4,gblur=sigma={W / 1184 * 11:.2f},scale={W}:{H}[h];[a]format=gbrp[a2];[a2][h]blend=all_mode=screen:all_opacity=0.42,format=rgb24")
    dec = subprocess.Popen(['ffmpeg', '-v', 'error', '-ss', str(p['in']), '-i', f, '-filter_complex', vf, '-frames:v', str(src), '-f', 'rawvideo', '-'], stdout=subprocess.PIPE, stderr=subprocess.DEVNULL)
    enc = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '11', '-g', '8', '-pix_fmt', 'yuv420p',
                            '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-vf', 'scale=out_color_matrix=bt709:out_range=tv', f'public/plans/{nom}-{i}.mp4'], stdin=subprocess.PIPE)
    taille = W * H * 3
    lire = lambda: dec.stdout.read(taille)
    k = 0
    avant = lire()
    if len(avant) < taille:
        sys.exit(f"plan {i} ({p['id']}) : aucune image à {p['in']} s")
    if v == 1:
        while len(avant) == taille and k < nb:
            enc.stdin.write(avant)
            k += 1
            avant = lire()
    else:
        A = Image.frombytes('RGB', (W, H), avant)
        while k < nb:
            enc.stdin.write(A.tobytes())
            k += 1
            suite = lire()
            if len(suite) < taille:
                break
            B = Image.frombytes('RGB', (W, H), suite)
            if k < nb:
                enc.stdin.write(A.tobytes() if BROUILLON else modele().process(A, B, .5).tobytes())
                k += 1
            A = B
    dec.stdout.close()
    dec.wait()
    enc.stdin.close()
    enc.wait()
    if k < round(p['dur'] * FPS):
        sys.exit(f"plan {i} ({p['id']}) : {k} images pour {round(p['dur'] * FPS)} demandées, le clip s'arrête trop tôt")
    print(f"plan {i} {p['id']} : {k} images", flush=True)
