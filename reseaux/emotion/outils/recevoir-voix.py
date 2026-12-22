#!/usr/bin/env python3
"""Range les prises ElevenLabs rendues par le connecteur : python3 -I outils/recevoir-voix.py <reponse.json>...
Chaque réponse porte `media` (texte, adresse du fichier, minutage de chaque mot). Le script du reel est retrouvé par
son texte dans atelier/scripts-*.txt. Écrit assets/voix/<id>/a.mp3, a.json et src/videos/<id>/script.txt."""
import glob, json, os, re, subprocess, sys
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
nu = lambda s: re.sub(r'[^a-z0-9]', '', re.sub(r'\[[^\]]*\]', '', s).lower())
scripts = {}
for p in sorted(glob.glob(os.path.join(R, 'atelier', 'scripts-*.txt'))):
    for bloc in re.split(r'(?m)^@ ', open(p, encoding='utf-8').read())[1:]:
        tete, texte = bloc.split('\n', 1)
        scripts[nu(texte)] = tete.split('|')[0].strip()
faits, manque = [], []
for f in sys.argv[1:]:
    d = json.load(open(f, encoding='utf-8'))
    etats = {g['id']: g['status'] for g in d['generations']}
    print(os.path.basename(f), {s: list(etats.values()).count(s) for s in set(etats.values())})
    for m in d['media']:
        vid = scripts.get(nu(m['prompt']))
        if not vid:
            manque.append(m['prompt'][:60]); continue
        a = os.path.join(R, 'assets', 'voix', vid); v = os.path.join(R, 'src', 'videos', vid)
        os.makedirs(a, exist_ok=True); os.makedirs(v, exist_ok=True)
        json.dump({'voix': m['voice']['voice_id'], 'modele': m['model_id'], 'generation': m['generation_id'], 'words': m['words']}, open(os.path.join(a, 'a.json'), 'w'), ensure_ascii=False)
        open(os.path.join(v, 'script.txt'), 'w', encoding='utf-8').write(m['prompt'] + '\n')
        if not os.path.exists(os.path.join(a, 'a.mp3')):
            subprocess.run(['curl', '-sS', '--fail', '-m', '90', '-o', os.path.join(a, 'a.mp3'), m['url']], check=True)
        faits.append(vid)
print(len(faits), 'prises :', ' '.join(sorted(faits)))
print('pas encore :', ' '.join(sorted(set(scripts.values()) - set(faits))))
print('sans script :', manque)
