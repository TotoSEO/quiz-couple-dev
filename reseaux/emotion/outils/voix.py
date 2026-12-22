# Une prise de voix à plusieurs textes -> voix/<id>.mp3 et voix/<id>.mots.json par reel, chaque mot à son instant
#   python outils/voix.py <prise.mp3> <texte.txt> r61 r62 r63
# texte.txt est le texte envoyé à ElevenLabs, balises comprises ; [long pause] sépare les reels. ElevenLabs ne rend plus les temps
# des mots d'une prise longue : faster-whisper les donne (pip install faster-whisper, dans un environnement à part ; le modèle
# small.en se télécharge au premier lancement), calés sur le texte puis ramenés à l'énergie de la voix. Écart médian de 40 ms avec
# les temps d'ElevenLabs. À relire : un mot dont la fin précède le début, ou une phrase entière sur moins d'une demi-seconde.
import sys,json,re,difflib,subprocess,os,numpy as np
from faster_whisper import WhisperModel
M=WhisperModel(os.environ.get('MODELE','small.en'),device='cpu',compute_type='int8',cpu_threads=4)
nu=lambda m:re.sub(r'[^a-z0-9]','',m.lower())
def pcm(f): return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar','16000','-f','s16le','-'],capture_output=True,check=True).stdout,np.int16).astype(np.float32)/32768
def aligner(f,texte):
    x=pcm(f); T=texte.split()
    seg,_=M.transcribe(x,language='en',word_timestamps=True,initial_prompt=texte[:900],condition_on_previous_text=False,beam_size=5,vad_filter=False)
    H=[(nu(w.word),w.start,w.end) for s in seg for w in s.words if nu(w.word)]
    n=160; e=np.array([np.sqrt((x[i*n:(i+1)*n]**2).mean()) for i in range(len(x)//n)]); seuil=e.max()*.022; parle=e>seuil
    d=[None]*len(T); g=[None]*len(T)
    sm=difflib.SequenceMatcher(None,[nu(t) for t in T],[h[0] for h in H],autojunk=False); ok=0
    for a,b,k in sm.get_matching_blocks():
        for i in range(k): d[a+i],g[a+i]=H[b+i][1],H[b+i][2]; ok+=1
    # les mots non reconnus : répartis entre leurs voisins, selon leur longueur
    i=0
    while i<len(T):
        if d[i] is None:
            j=i
            while j<len(T) and d[j] is None: j+=1
            u=g[i-1] if i else 0; v=d[j] if j<len(T) else len(x)/16000
            act=[k/100 for k in range(int(u*100),min(len(parle),int(v*100))) if parle[k]]; u,v=(act[0],act[-1]) if act else (u,v)
            L=[len(nu(t))+1.5 for t in T[i:j]]; c=u
            for k,l in zip(range(i,j),L): d[k]=c; c+=(v-u)*l/sum(L); g[k]=c
            i=j
        else: i+=1
    # whisper fait partir les mots un dixième trop tôt ; un mot qui enjambe un silence commence après lui
    for k in range(1,len(T)):
        if T[k-1][-1] not in '.,': d[k]+=.1
        if k+1<len(T): d[k]=min(d[k],(d[k+1] if d[k+1] else g[k])+.05)
    for k in range(len(T)):
        b=min(len(parle),int(g[k]*100)); vide=0; r=None
        for i in range(max(0,int(d[k]*100)-8),b-6):
            if parle[i]:
                if vide>=12: r=i
                vide=0
            else: vide+=1
        if r is not None: d[k]=r/100
    # après un silence, le mot commence là où la voix reprend ; avant un silence, il finit là où elle s'arrête
    for k in range(len(T)):
        a=int(d[k]*100); debut=k==0 or not parle[max(0,a-60):a+25].all()
        if k==0 or d[k]-g[k-1]>.12 or T[k-1][-1] in '.,':
            lo=int((g[k-1] if k else 0)*100); z=[i for i in range(max(lo-10,a-70,0),min(len(parle),a+45)) if parle[i]]
            # dernier silence d'au moins 12 centièmes avant le mot, dans la fenêtre
            r=None; vide=0
            for i in range(max(lo-25,a-90,0),min(len(parle),a+45)):
                if parle[i]:
                    if vide>=12: r=i
                    vide=0
                else: vide+=1
            if r is not None: d[k]=r/100
        if g[k]<=d[k]: g[k]=d[k]+.08
    for k in range(len(T)-1):
        if g[k]>d[k+1]: g[k]=d[k+1]
    return [[t,round(float(a),3),round(float(b),3)] for t,a,b in zip(T,d,g)],ok/len(T)

prise,texte,ids=sys.argv[1],open(sys.argv[2]).read(),sys.argv[3:]; V=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','voix','')
textes=[' '.join(re.sub(r'\[[^\]]*\]',' ',t).split()) for t in texte.split('[long pause]')]
assert len(textes)==len(ids),(len(textes),len(ids))
A,ok=aligner(prise,' '.join(textes)); n=0
for r,t in zip(ids,textes):
    a,b=n,n+len(t.split()); n=b
    de=max(0,A[a][1]-.2) if a==0 else max(A[a-1][2]+.05,A[a][1]-.2); au=min(A[b][1]-.1,A[b-1][2]+.5) if b<len(A) else A[b-1][2]+.6
    subprocess.run(['ffmpeg','-v','error','-y','-ss',f'{de:.3f}','-t',f'{au-de:.3f}','-i',prise,'-c:a','libmp3lame','-b:a','192k',V+r+'.mp3'],check=True)
    json.dump([[m,round(u-de,3),round(v-de,3)] for m,u,v in A[a:b]],open(V+r+'.mots.json','w'),ensure_ascii=False,separators=(',',':'))
    faux=[m for m,u,v in A[a:b] if v<=u]
    print(r,f'{ok:.0%} des mots reconnus',f'{au-de:.1f} s',f'à relire : {faux}' if faux else '')
