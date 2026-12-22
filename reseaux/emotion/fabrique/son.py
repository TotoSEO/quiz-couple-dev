# Mixe le son d'un reel : la voix posée groupe par groupe, les bruitages calés sur leur crête, des silences nets. Jamais de
# musique ici : la chanson est attachée par Instagram à la publication.
#   python3 fabrique/son.py <id>   -> .travail/<id>.wav, et l'équilibre voix / bruitages
import json, os, subprocess, sys
import numpy as np

RACINE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(RACINE)
R = 48000
VOIX = ("highpass=f=40,equalizer=f=85:t=q:w=1:g=3,equalizer=f=280:t=q:w=1.2:g=-2,equalizer=f=3000:t=q:w=1.2:g=2,"
        "acompressor=threshold=-24dB:ratio=3:attack=10:release=160:makeup=2.5,aecho=0.92:0.9:31|53|79:0.06|0.04|0.025")
CIBLE = -14.5


def lire(f, filtre='anull'):
    r = subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-af', filtre, '-f', 'f32le', '-ac', '2', '-ar', str(R), '-'], capture_output=True, check=True).stdout
    return np.frombuffer(r, np.float32).reshape(-1, 2).copy()


def lufs(x):
    p = subprocess.run(['ffmpeg', '-hide_banner', '-f', 'f32le', '-ac', '2', '-ar', str(R), '-i', '-', '-af', 'ebur128', '-f', 'null', '-'], input=x.astype(np.float32).tobytes(), capture_output=True).stderr.decode()
    return float(p.split('Integrated loudness:')[1].split('I:')[1].split('LUFS')[0])


def tic():
    n = int(.09 * R)
    t = np.arange(n) / R
    x = (np.sin(2 * np.pi * 2350 * t) * .6 + np.sin(2 * np.pi * 3700 * t) * .35 + np.random.default_rng(3).normal(0, .5, n) * np.exp(-t * 900)) * np.exp(-t * 75)
    return np.repeat((x / np.abs(x).max())[:, None], 2, 1)


banque = {}


def bruit(n):
    if n not in banque:
        x = tic() if n == 'tic' else lire(f'.travail/sfx/{n}.mp3')
        x = x / np.abs(x).max()
        banque[n] = (x, 0 if n == 'tic' else int(np.argmax(np.abs(x).max(1))))
    return banque[n]


def mixer(a, duree, voix):
    N = int(duree * R)
    fx, vo = np.zeros((N, 2)), np.zeros((N, 2))
    v = lire(voix, VOIX)
    v *= 10 ** ((CIBLE - lufs(v)) / 20)
    # la voix : [début et fin dans la prise, instant dans le reel]
    for s0, s1, t in a['groupes']:
        g = v[int(s0 * R):int(s1 * R)].copy()
        f = int(.012 * R)
        g[:f] *= np.linspace(0, 1, f)[:, None]
        f = min(len(g), int(.09 * R))
        g[-f:] *= np.linspace(1, 0, f)[:, None]
        i = int(t * R)
        vo[i:i + len(g)] += g[:max(0, N - i)]
    # les bruitages : [son, instant de la crête, volume, { avant, coupe, sortie, chute }]
    for n, t, gain, *o in a['fx']:
        o = o[0] if o else {}
        x, c = bruit(n)
        avant = int(o.get('avant', .03) * R)
        d = max(c - avant, 0)
        i = int(t * R) - (c - d)
        y = x[d:].copy()
        if i < 0:
            y, i = y[-i:], 0
        fin = int(o['coupe'] * R) - i if 'coupe' in o else len(y)
        y = y[:max(0, min(fin, N - i))]
        if not len(y):
            continue
        f = min(len(y), int(o.get('sortie', .006) * R))
        y[-f:] *= np.linspace(1, 0, f)[:, None]
        if 'avant' in o:
            f = min(len(y), int(avant * .8))
            y[:f] *= np.linspace(0, 1, f)[:, None] ** 1.5
        if 'chute' in o:
            u = np.maximum(0, np.arange(len(y)) - avant - int(.03 * R)) / R
            y *= np.exp(-u / o['chute'])[:, None]
        fx[i:i + len(y)] += y * gain
    # le sifflement d'oreille après un choc
    for t, d, g in a.get('siffle', []):
        n = int(d * R)
        u = np.arange(n) / R
        s = (np.sin(2 * np.pi * 3150 * u) + .5 * np.sin(2 * np.pi * 3158 * u)) * np.minimum(u / .03, 1) * np.exp(-u * 3.1 / d) * g
        i = int(t * R)
        fx[i:i + n] += s[:max(0, N - i), None]
    x = np.tanh((vo + fx) / .94) * .94
    return x * min(10 ** ((CIBLE - lufs(x)) / 20), .97 / np.abs(x).max()), vo, fx


def equilibre(vo, fx):
    # dans la bande de la parole : de combien la voix dépasse les bruitages, par tranches de 0,1 s où elle parle
    def niveau(y):
        Y = np.fft.rfft(y)
        fr = np.fft.rfftfreq(len(y), 1 / R)
        Y[(fr < 250) | (fr > 4500)] = 0
        y = np.fft.irfft(Y, len(y))
        return np.array([20 * np.log10(np.sqrt((y[i:i + 4800] ** 2).mean()) + 1e-6) for i in range(0, len(y) - 4800, 4800)])
    V, F = niveau(vo[:, 0]), niveau(fx[:, 0])
    e = (V - F)[V > -28]
    return float(np.median(e)), float(np.percentile(e, 10))


if __name__ == '__main__':
    nom = sys.argv[1]
    m = json.load(open(f'reels/{nom}.json'))
    x, vo, fx = mixer(m['audio'], m['film']['duree'], f'voix/{nom}.mp3')
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ac', '2', '-ar', str(R), '-i', '-', '-af', 'alimiter=limit=0.89:level=false:attack=2:release=60', '-c:a', 'pcm_s16le', f'.travail/{nom}.wav'], input=x.astype(np.float32).tobytes(), check=True)
    med, bas = equilibre(vo, fx)
    print(f'{nom} : {lufs(x):.1f} LUFS, voix au-dessus des bruitages de {med:.0f} dB (10 % des instants sous {bas:.0f} dB)')
    if bas < 3:
        sys.exit('les bruitages couvrent la voix')
