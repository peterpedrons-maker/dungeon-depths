# AS MÚSICAS, compostas aqui (originais), nota por nota, e tocadas com amostras de instrumentos de verdade.
# python3 musica.py [pasta das amostras] [nomes…]   → ../public/som/m_*.mp3 e ../public/som/musicas.json (onde cada uma dá a volta)
# Instrumentos: FluidR3_GM (Frank Wen, CC BY 3.0), nota a nota, do projeto midi-js-soundfonts. Bateria: «52 CC0 drums and synths» (fvcalderan, CC0),
# descompactada em <pasta>/x/drums. O que falta é baixado sozinho. Precisa de numpy e ffmpeg.
import sys,os,json,subprocess,urllib.request
from concurrent.futures import ThreadPoolExecutor
from multiprocessing import Pool
import numpy as np
SR=44100; D=sys.argv[1] if len(sys.argv)>1 else '/tmp/som'; OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../public/som'); FONTE='https://raw.githubusercontent.com/gleitz/midi-js-soundfonts/gh-pages/FluidR3_GM/'
NOMES=['C','Db','D','Eb','E','F','Gb','G','Ab','A','Bb','B']; VAL={**{n:i for i,n in enumerate(NOMES)},'C#':1,'D#':3,'F#':6,'G#':8,'A#':10}
def midi(s): return VAL[s[:-1]]+12*(int(s[-1])+1)
def nome(m): return NOMES[m%12]+str(m//12-1)
def lê(p,canais=1): return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',p,'-f','f32le','-ac',str(canais),'-ar',str(SR),'-'],capture_output=True).stdout,np.float32).astype(np.float64)
def nota_arquivo(i,m): return f'{D}/sf/{i}/{nome(m)}.mp3'
def baixa(im):
    i,m=im; p=nota_arquivo(i,m)
    if os.path.exists(p) and os.path.getsize(p)>1000: return
    os.makedirs(os.path.dirname(p),exist_ok=True); urllib.request.urlretrieve(f'{FONTE}{i}-mp3/{nome(m)}.mp3',p)
BAT={'bumbo':'kick1','bumbo2':'kick4','caixa':'snare1','caixa2':'snare0','aro':'side-stick','chimbal':'hihat-closed','aberto':'hihat-open1','ganza':'shaker','prato':'cymbal0','perc':'perc1','perc2':'perc3','sino':'cowbell1'}
mem={}
def amostra(i,m):
    if (i,m) not in mem:
        if i not in BAT: baixa((i,m))
        x=lê(f'{D}/x/drums/'+next(f for f in _acha(BAT[i]))) if i in BAT else lê(nota_arquivo(i,m)); k=np.argmax(np.abs(x)>.02*np.abs(x).max()+1e-9); x=x[max(0,k-60):]; mem[i,m]=x/(np.sqrt(np.mean(x[:SR//3]**2))+1e-6)*.09 if i not in BAT else x/np.abs(x).max()*.5
    return mem[i,m]
def _acha(n):
    for r,_,fs in os.walk(f'{D}/x/drums'):
        if n+'.ogg' in fs: yield os.path.relpath(os.path.join(r,n+'.ogg'),f'{D}/x/drums')
# ── a escrita: 'E5/1.5 -/.5 G5' = nota/duração em tempos (sem número, vale a anterior); compassos separados por |
def lin(t):
    r=[]; b=0; d=1
    for w in t.replace('|',' ').split():
        n,_,q=w.partition('/'); d=float(q) if q else d
        if n!='-': r.append((b,d,midi(n)))
        b+=d
    return r,b
QUAL={'':(0,4,7),'m':(0,3,7),'7':(0,4,7,10),'m7':(0,3,7,10),'M7':(0,4,7,11),'sus':(0,5,7),'9':(0,4,7,14),'m9':(0,3,7,14)}
def acorde(s):
    s,_,bx=s.partition('.'); k=2 if len(s)>1 and s[1] in '#b' else 1; r=VAL[s[:k]]; return [ (r+i) for i in QUAL[s[k:]] ],VAL[bx] if bx else r
class Faixa:
    def __init__(s,nome,bpm,comp,cords,suingue=0): s.nome,s.bpm,s.comp,s.cords=nome,bpm,comp,[acorde(c) for c in cords.replace('|',' ').split()]; s.ev=[]; s.sw=suingue; s.batidas=comp*len(s.cords)
    def poe(s,i,b,d,m,v=1,pan=0,solta=.12): s.ev.append((i,b,d,m,v,pan,solta))
    def canta(s,i,t,em=0,v=1,pan=0,oit=0,solta=.12,lig=1.0):
        r,n=lin(t) if isinstance(t,str) else t
        for b,d,m in r: s.poe(i,em*s.comp+b,d*lig,m+12*oit,v*(1.06 if b%s.comp<.01 else .97),pan,solta)
        return r,n
    def terça(s,i,t,em=0,v=1,pan=0,oit=0): # a segunda voz: a nota do acorde logo abaixo da melodia
        r,_=lin(t)
        for b,d,m in r:
            c=s.cords[(int((em*s.comp+b)//s.comp))%len(s.cords)][0]; q=next(k for k in range(m-3,m-13,-1) if k%12 in [x%12 for x in c]); s.poe(i,em*s.comp+b,d,q+12*oit,v,pan)
    def cada(s,de,ate,f):
        for k in range(de,ate): f(k*s.comp,*s.cords[k%len(s.cords)])
    def baixo(s,i,de,ate,ritmo,v=1,base=36,pan=0,solta=.06): # ritmo: [(tempo, duração, grau 0=raiz 1=quinta 2=oitava 3=terça)]
        def f(b,c,r):
            raiz=base+(r-base)%12; graus=[raiz,raiz+7 if (c[0]%12==r) else raiz+12,raiz+12,raiz+(c[1]-c[0])]
            for t,d,g in ritmo: s.poe(i,b+t,d,graus[g],v,pan,solta)
        s.cada(de,ate,f)
    def notas(s,c,centro): return sorted(centro+((x-centro+6)%12)-6 for x in c)
    def arpejo(s,i,de,ate,ritmo,centro=64,v=1,pan=0,solta=.2): # ritmo: [(tempo, duração, índice da nota)]
        def f(b,c,r):
            n=s.notas(c,centro)
            for t,d,g in ritmo: s.poe(i,b+t,d,n[g%len(n)]+12*(g//len(n)),v*(.92+.16*(t==0)),pan,solta)
        s.cada(de,ate,f)
    def bate(s,i,de,ate,ritmo,centro=60,v=1,pan=0,rasga=.018,solta=.08): # acordes: [(tempo, duração, força)]
        def f(b,c,r):
            for t,d,q in ritmo:
                for k,m in enumerate(s.notas(c,centro)): s.poe(i,b+t+k*rasga*s.bpm/60,d,m,v*q,pan,solta)
        s.cada(de,ate,f)
    def cama(s,i,de,ate,centro=60,v=1,pan=0): s.cada(de,ate,lambda b,c,r:[s.poe(i,b,s.comp*1.02,m,v,pan,.35) for m in s.notas(c,centro)])
    def tambor(s,i,de,ate,t,v=1,pan=0): # t: um desenho por compasso, 'x..o' (x forte, o fraco), dividido por igual
        for k in range(de,ate):
            q=t.split('|')[(k-de)%len(t.split('|'))].replace(' ','')
            for j,c in enumerate(q):
                if c!='.': s.poe(i,k*s.comp+j*s.comp/len(q),1,60,v*(1 if c=='x' else .5),pan,9)
def rever(L,seg,cor): # uma sala de verdade não toca seca: eco curto e difuso, igual para todos
    n=int(seg*SR); r=np.random.default_rng(7); t=np.arange(n)/SR; e=np.exp(-6.2*t/seg)*(t>.012); h=r.standard_normal((2,n))*e
    k=np.exp(-np.arange(64)/cor); k/=k.sum(); return np.stack([np.convolve(x,k)[:n] for x in h])/np.sqrt(n)*5
def mixa(F):
    np.random.seed(3); spb=60/F.bpm; N=int(round(F.batidas*spb*SR)) if F.volta else int((F.batidas*spb+F.cauda)*SR); X=np.zeros((2,N+SR*6)); H=np.random.default_rng(5)
    for i,b,d,m,v,pan,solta in F.ev:
        if F.sw and abs(b%1-.5)<.01: b+=F.sw
        x=amostra(i,m); n=len(x) if i in BAT else min(len(x),int((d*spb+solta)*SR)); y=x[:n]*v*(1+H.uniform(-.05,.05)); 
        if i not in BAT: s=min(int(solta*SR),n-1); y=y.copy(); y[-s:]*=np.cos(np.linspace(0,np.pi/2,s))**2
        p=max(0,int((b*spb+(H.uniform(-.006,.006) if b>.01 else 0))*SR)); a=(pan+1)*np.pi/4; X[0,p:p+n]+=y*np.cos(a)*1.3; X[1,p:p+n]+=y*np.sin(a)*1.3
    h=rever(0,F.sala,6); m=X.shape[1]+h.shape[1]; W=np.stack([np.fft.irfft(np.fft.rfft(X[c],m)*np.fft.rfft(h[c],m),m) for c in(0,1)]); Y=np.zeros((2,m)); Y[:,:X.shape[1]]+=X; Y+=W*F.molha
    if F.volta: # a cauda do fim cai por cima do começo: a volta não tem emenda
        Z=Y[:,:N].copy(); r=Y[:,N:]; 
        while r.shape[1]: q=min(N,r.shape[1]); Z[:,:q]+=r[:,:q]; r=r[:,q:]
        Y=Z
    else: Y=Y[:,:N]; s=SR//2; Y[:,-s:]*=np.linspace(1,0,s)
    f=np.fft.rfftfreq(Y.shape[1],1/SR); Y=np.fft.irfft(np.fft.rfft(Y)*(f/np.sqrt(f**2+45**2)),Y.shape[1]) # sem o ronco abaixo de 45 Hz
    Y*=F.alto*.1/np.sqrt(np.mean(Y**2)); Y=np.tanh(Y*1.05)/1.05; return Y*min(1,.92/np.abs(Y).max())
def grava(F):
    Y=mixa(F); n=Y.shape[1]; B=int(.3*SR)
    if F.volta: Y=np.concatenate([Y[:,-B:],Y,Y[:,:B]],1)
    p=f'{OUT}/m_{F.nome}.mp3'; subprocess.run(['ffmpeg','-y','-v','error','-f','f32le','-ar',str(SR),'-ac','2','-i','-','-c:a','libmp3lame','-b:a','96k',p],input=Y.T.astype(np.float32).tobytes(),check=True)
    r=[.3,round(.3+n/SR,5)] if F.volta else None; print(F.nome,round(n/SR,1),'s ·',os.path.getsize(p)//1024,'KB · pico',round(float(np.abs(Y).max()),2),flush=True); return F.nome,r
def faixa(nome,bpm,comp,cords,volta=True,sala=1.3,molha=.5,alto=1,cauda=1.6,suingue=0): F=Faixa(nome,bpm,comp,cords,suingue); F.volta,F.sala,F.molha,F.alto,F.cauda=volta,sala,molha,alto,cauda; return F
def oito(a=1,n=8): return [(k*.5,.5) for k in range(n)]

# ── o tema da brasa: «ré, sol, lá, si… lá, sol» volta na tela inicial, na vila, na vitória e na evolução ──
def titulo():
    F=faixa('titulo',84,3,'G D.F# Em C | G Am D D7 | G D.F# Em C | Am D G G | C D Bm Em | C G.B Am D | C D Bm Em | Am D G G',sala=2.2,molha=.8)
    A='D5/1 G5/.5 A5 B5/1 | A5/1.5 G5/.5 F#5/1 | E5/1 G5 B5 | A5/.5 G5 E5/2 | D5/1 G5/.5 A5 B5/1 | C6/1 B5/.5 A5 E5/1 | F#5/1.5 G5/.5 A5/1 | D5/3'; A2='D5/1 G5/.5 A5 B5/1 | A5/1.5 G5/.5 F#5/1 | E5/1 G5 B5 | D6/1 C6/.5 B5 G5/1 | C6/1 B5/.5 A5 G5/1 | F#5/1 A5 D5 | G5/3 | -/3'
    B='E5/1 G5 C6 | B5/1.5 A5/.5 F#5/1 | D5/1 F#5 B5 | G5/2 E5/1 | E5/1 G5 C6 | D6/1.5 B5/.5 G5/1 | C6/1 A5 E5 | F#5/2 D5/1'; B2='E5/1 G5 C6 | D6/1.5 A5/.5 F#5/1 | D6/1 B5 F#5 | G5/2 B5/1 | C6/1 B5/.5 A5 E5/1 | F#5/1 G5/.5 A5 C6/1 | B5/3 | -/3'
    F.canta('music_box',A,0,.9,-.1,1); F.canta('music_box',A2,8,.9,-.1,1); F.canta('flute',A2,8,.55,.25); F.canta('flute',B,16,.75,.2); F.canta('music_box',B2,24,.8,-.1,1); F.canta('oboe',B2,24,.5,.25)
    F.arpejo('orchestral_harp',0,32,[(0,1.5,0),(.5,1.2,1),(1,1.2,2),(1.5,1.2,3),(2,1,2),(2.5,1,1)],62,.55,-.35,.6); F.baixo('acoustic_bass',4,32,[(0,2.6,0)],.55,36); F.cama('string_ensemble_1',8,32,60,.2,.1); return F
def vila():
    F=faixa('vila',104,4,'G Em C D | G Em Am D | G Em C D | G Em Am G | C D Bm Em | C D G D7 | G Em C D | G C D G',suingue=.07,molha=.38,sala=1.0)
    A='D5/1 G5/.5 A5 B5/1 A5/.5 G5 | E5/1.5 G5/.5 B5/1 A5 | G5/1 E5/.5 G5 C6/1 B5/.5 A5 | A5/2 D5/1 -/1 | D5/1 G5/.5 A5 B5/1 D6 | B5/1.5 A5/.5 G5/1 E5 | C6/1 B5/.5 A5 E5/1 A5 | F#5/2 D5/1 -/1'
    A2='D5/1 G5/.5 A5 B5/1 A5/.5 G5 | E5/1.5 G5/.5 B5/1 A5 | G5/1 E5/.5 G5 C6/1 D6 | D6/1.5 C6/.5 A5/1 F#5 | G5/.5 A5 B5/1 D6 B5 | E6/1 D6/.5 B5 G5/1 E5 | A5/1 G5/.5 E5 C5/1 E5 | G5/3 -/1'
    B='E5/.5 G5 C6/1 B5/.5 C6 D6/1 | A5/1.5 F#5/.5 D5/2 | D5/.5 F#5 B5/1 A5/.5 B5 D6/1 | B5/1 G5 E5/2 | E5/.5 G5 C6/1 D6/.5 C6 B5/1 | A5/1 B5/.5 C6 A5/2 | B5/1 G5 D5 G5 | A5/2 F#5/1 D5'
    C='D5/1 G5/.5 A5 B5/1 A5/.5 G5 | E5/1.5 G5/.5 B5/1 A5 | G5/1 E5/.5 G5 C6/1 B5/.5 A5 | A5/2 F#5/1 D5 | D5/1 G5/.5 A5 B5/1 D6 | E6/1 C6 G5 C6 | B5/1 A5 F#5 A5 | G5/3 -/1'
    F.canta('flute',A,0,.85,.12); F.canta('clarinet',A2,8,.8,-.15); F.terça('marimba',A2,8,.45,.3); F.canta('accordion',B,16,.5,.15); F.canta('glockenspiel',B,16,.22,.35); F.canta('flute',C,24,.85,.12); F.terça('clarinet',C,24,.42,-.2)
    F.bate('acoustic_guitar_nylon',0,32,[(0,.9,.5),(1,.4,.9),(1.5,.4,.55),(2,.9,.6),(3,.4,.9),(3.5,.4,.6)],59,.36,-.3); F.baixo('acoustic_bass',0,32,[(0,1.3,0),(1.5,.4,0),(2,1.2,1),(3.5,.4,2)],.72,36)
    F.arpejo('pizzicato_strings',8,32,[(.5,.4,1),(1.5,.4,2),(2.5,.4,1),(3.5,.4,2)],67,.32,.35); F.tambor('ganza',4,32,'o.xoo.xo',.10,.3); F.tambor('aro',8,32,'....x.......x..o',.13,-.2); F.tambor('bumbo',8,32,'x.......x.o.....',.24); return F
def estrada():
    F=faixa('estrada',122,4,'D A.C# Bm G | D A G D | D A.C# Bm G | D A G D | G A F#m Bm | Em A D A | G A F#m Bm | Em G A A7',molha=.4,sala=1.2)
    A='A4/.5 D5 F#5/1 E5/.5 F#5 A5/1 | E5/1.5 C#5/.5 A4/1 E5 | D5/.5 F#5 B5/1 A5/.5 B5 F#5/1 | G5/1.5 F#5/.5 E5 D5 B4/1 | A4/.5 D5 F#5/1 E5/.5 F#5 A5/1 | C#6/1 B5/.5 A5 E5/2 | B5/.5 A5 G5 B5 A5 G5 E5 C#5 | D5/3 -/1'
    B='B5/1.5 D6/.5 B5/1 G5 | A5/1.5 C#6/.5 A5/1 E5 | F#5/1 A5 C#6 A5 | B5/1.5 A5/.5 F#5/2 | G5/1 F#5/.5 G5 B5/1 G5 | E5/1 A5 C#6 E6 | D6/1.5 C#6/.5 B5 A5 F#5/1 | E5/2 C#5/1 A4'
    C='D6/1.5 B5/.5 G5/1 B5 | C#6/1.5 A5/.5 E5/1 A5 | C#6/1 A5 F#5 A5 | D6/1.5 C#6/.5 B5/2 | G5/1 B5/.5 E6 D6/1 B5 | D6/1 B5/.5 G5 B5/1 D6 | C#6/1 A5 E5/.5 A5 C#6 E6 | E6/2 -/2'
    F.canta('oboe',A,0,.8,.1); F.canta('trumpet',A,8,.5,.1); F.terça('french_horn',A,8,.5,-.2); F.canta('flute',A,8,.35,.3,1); F.canta('flute',B,16,.8,.15); F.terça('clarinet',B,16,.5,-.2); F.canta('trumpet',C,24,.5,.1); F.canta('oboe',C,24,.5,-.1)
    F.bate('acoustic_guitar_steel',0,32,[(0,.4,.9),(.5,.4,.4),(1,.4,.7),(1.5,.4,.5),(2,.4,.8),(2.5,.4,.45),(3,.4,.75),(3.5,.4,.55)],57,.27,-.32); F.baixo('acoustic_bass',0,32,[(0,.9,0),(1,.9,1),(2,.9,2),(3,.9,1)],.75,38)
    F.cama('string_ensemble_1',16,32,62,.2,.2); F.tambor('bumbo',0,32,'x...x...|x...x.o.',.32); F.tambor('caixa2',0,32,'....x..o....x.oo',.13,.05); F.tambor('ganza',0,32,'oxoxoxox',.08,.35); F.tambor('prato',16,17,'x...............',.12,.2); F.tambor('prato',0,1,'x...............',.10,.2); return F
def nogueiral():
    F=faixa('nogueiral',228,6,'Em D Em A | C G D Em | Em D Em A | C G D Em | G D Am Em | C D Em Bm | G D Am Em | C D Em Em',molha=.6,sala=1.8)
    A='E5/3 G5/1 F#5 E5 | D5/3 F#5/2 D5/1 | E5/2 B4/1 E5/2 G5/1 | A5/3 -/1 G5 A5 | G5/2 E5/1 C5/2 E5/1 | D5/2 G5/1 B5/3 | A5/2 G5/1 F#5/2 D5/1 | E5/5 -/1'
    B='B5/3 D6/2 B5/1 | A5/3 F#5/2 D5/1 | C6/2 B5/1 A5/2 E5/1 | G5/3 B5 | G5/1 A5 B5 C6/2 G5/1 | F#5/1 G5 A5 D6/2 A5/1 | B5/2 G5/1 E5/2 G5/1 | F#5/3 D5/2 B4/1'
    C='B5/1 C6 D6 G5/2 B5/1 | A5/1 B5 A5 F#5/2 D5/1 | E5/2 A5/1 C6/2 A5/1 | B5/3 G5/2 E5/1 | C6/2 B5/1 G5/2 E5/1 | D5/2 E5/1 F#5/2 A5/1 | G5/1 F#5 E5 B4/2 E5/1 | E5/5 -/1'
    F.canta('ocarina',A,0,.75,.1); F.canta('ocarina',A,8,.7,.1); F.terça('clarinet',A,8,.45,-.25); F.canta('recorder',B,16,.7,-.1); F.canta('ocarina',C,24,.75,.1); F.terça('recorder',C,24,.4,-.25)
    F.arpejo('orchestral_harp',0,32,[(0,2,0),(1,2,1),(2,2,2),(3,2,3),(4,2,2),(5,1,1)],62,.5,-.35,.5); F.baixo('acoustic_bass',0,32,[(0,2.6,0),(3,2.2,1)],.62,36); F.arpejo('marimba',8,32,[(0,1,3),(2,1,2),(3,1,4),(5,1,2)],66,.3,.35)
    F.cama('voice_oohs',16,32,62,.17,.1); F.tambor('perc',0,32,'x..o.o',.13,.25); F.tambor('ganza',8,32,'xooxoo',.08,-.3); F.tambor('bumbo2',8,32,'x..o..',.16); return F
def raizes():
    F=faixa('raizes',70,4,'Dm Dm Bb Gm | Dm C Bb A | Dm Dm Bb Gm | F C Gm A',sala=3.2,molha=1.15,alto=.85)
    A='A5/1 F5/.5 E5 D5/2 | -/1 E5/.5 F5 A5/2 | Bb5/1 A5/.5 F5 D5/2 | -/1 G5/.5 A5 Bb5/2 | A5/1 F5/.5 E5 D5/2 | -/1 E5/.5 G5 C6/2 | D6/1 C6/.5 Bb5 F5/2 | E5/1 G5/.5 F5 C#5/2'; B='D5/3 E5/1 | F5/3 A5/1 | G5/2 F5/1 D5 | Bb4/2 D5 | C5/2 F5/1 A5 | G5/2 E5 | D5/2 Bb4/1 G4 | A4/4'
    F.canta('celesta',A,0,1.25,.2,0,1.2); F.canta('celesta',A,8,.8,.25,0,1.2); F.canta('blown_bottle',B,8,.85,-.15); F.cama('string_ensemble_2',0,16,50,.17,-.1); F.cama('voice_oohs',8,16,57,.15,.15)
    F.baixo('contrabass',0,16,[(0,3.6,0)],.45,36,0,.4); F.arpejo('vibraphone',0,16,[(1.5,2,2),(3,1.6,1)],62,.24,-.4,1.2); F.tambor('perc2',0,16,'........|......o.|........|o.......',.07,.45); return F
def brejo(): # o Brejo Baixo ao anoitecer: devagar, com um balanço de quem anda em tábua molhada
    F=faixa('brejo',92,4,'Dm Dm G Dm | Dm C G Dm | Bb C Dm Dm | Gm C Dm A | Dm Dm G Dm | Dm C G Dm',molha=.8,sala=2.4,suingue=.08,alto=.92)
    A='D5/1.5 F5/.5 G5/1 A5 | D6/.5 C6 A5 G5 F5/2 | G5/1.5 A5/.5 B5/1 G5 | A5/3 -/1 | D5/1.5 F5/.5 G5/1 A5 | C6/.5 A5 G5 E5 C5/2 | B4/1 D5 G5 B5 | A5/3 -/1'
    B='F5/1.5 D5/.5 Bb4/1 D5 | E5/1.5 G5/.5 C6/2 | A5/.5 F5 D5 F5 A5/2 | D5/3 -/1 | Bb5/1.5 A5/.5 G5/1 D5 | E5/1 G5 C6/.5 Bb5 G5/1 | F5/1 E5/.5 D5 A4/2 | C#5/2 E5/2'
    C='D5/1.5 F5/.5 G5/1 A5 | D6/.5 C6 A5 C6 D6/2 | B5/1.5 A5/.5 G5/1 D5 | F5/3 -/1 | D5/1.5 F5/.5 A5/1 D6 | E6/.5 D6 C6 G5 E5/2 | D5/1 G5 B5 A5 | D5/3 -/1'
    F.canta('clarinet',A,0,.85,.12); F.canta('flute',B,8,.7,-.12); F.terça('vibraphone',B,8,.4,.3); F.canta('ocarina',C,16,.7,.1); F.terça('clarinet',C,16,.45,-.25)
    F.arpejo('marimba',0,24,[(0,.5,0),(.5,.5,2),(1.5,.5,1),(2,.5,3),(3,.5,2),(3.5,.5,1)],57,.42,-.3); F.arpejo('celesta',4,24,[(1,1,4),(2.5,1,5)],69,.2,.4,.8); F.baixo('acoustic_bass',0,24,[(0,1.4,0),(1.5,.4,0),(2,1.2,1),(3.5,.4,2)],.62,36); F.cama('voice_oohs',8,24,60,.15,.1)
    F.tambor('perc2',0,24,'..o...x.|..o..ox.',.10,.35); F.tambor('ganza',4,24,'o.xoo.xo',.08,-.3); F.tambor('bumbo2',4,24,'x.....o.',.18); return F
def candeia(): # a cidade das lanternas: uma valsa de sanfona. No começo da melodia está escondido o tema da brasa
    F=faixa('candeia',104,3,'F C.E Dm Bb | F Gm C C7 | F C.E Dm Bb | Gm C F F | Dm Am Bb F | Gm Dm A A7 | Dm Am Bb F | Gm C F F',molha=.65,sala=1.9)
    A='C5/1 F5/.5 G5 A5/1 | G5/1.5 F5/.5 E5/1 | D5/1 F5 A5 | Bb5/1.5 A5/.5 F5/1 | C5/1 F5/.5 G5 A5/1 | Bb5/1 A5/.5 G5 D5/1 | E5/1.5 F5/.5 G5/1 | C5/3'
    A2='C5/1 F5/.5 G5 A5/1 | G5/1.5 F5/.5 E5/1 | D5/1 F5 A5 | D6/1.5 C6/.5 Bb5/1 | Bb5/1 A5/.5 G5 D5/1 | E5/1 G5 Bb5 | A5/1.5 G5/.5 F5/1 | F5/3'
    B='F5/1 A5 D6 | C6/1.5 A5/.5 E5/1 | D5/1 F5 Bb5 | A5/2 F5/1 | G5/1 Bb5 D6 | A5/1.5 F5/.5 D5/1 | C#5/1 E5 A5 | E5/3'
    C='F5/1 A5 D6 | E6/1.5 C6/.5 A5/1 | D6/1 C6/.5 Bb5 F5/1 | A5/2 C6/1 | Bb5/1 G5 D5 | E5/1 F5/.5 G5 Bb5/1 | A5/1.5 G5/.5 F5/1 | F5/3'
    F.canta('music_box',A,0,.75,.2,1); F.canta('accordion',A,0,.4,-.1); F.canta('accordion',A2,8,.68,-.05); F.terça('clarinet',A2,8,.4,.25); F.canta('flute',B,16,.75,.12); F.canta('accordion',B,16,.3,-.2); F.canta('flute',C,24,.6,.15); F.canta('accordion',C,24,.6,-.1); F.canta('music_box',C,24,.3,.35,1)
    F.bate('acoustic_guitar_nylon',0,32,[(1,.8,.8),(2,.8,.65)],60,.38,-.3); F.arpejo('orchestral_harp',0,32,[(0,1.5,0),(.5,1.2,1),(1.5,1.2,3),(2.5,1,2)],62,.34,.35,.6); F.baixo('acoustic_bass',0,32,[(0,2.4,0)],.62,36); F.cama('string_ensemble_1',16,32,60,.17,.1)
    F.tambor('ganza',8,32,'..x.x.',.08,.3); F.tambor('perc2',16,32,'....o.|......',.08,-.35); return F
def torre(): # a Torre Afundada: água pingando numa caixa de música parada. É a valsa de Candeia, mais lenta, que alguém esqueceu tocando lá embaixo
    F=faixa('torre',84,3,'Dm Am Bb F | Gm Dm A A7 | Dm C Bb F | Gm A Dm Dm | F C.E Dm Bb | Gm Dm A7 Dm',molha=.9,sala=2.8,alto=.9)
    A='F5/2 E5/1 | C5/3 | D5/1 F5 Bb5 | A5/2 -/1 | G5/1 Bb5/.5 A5 G5/1 | F5/1 D5 A4 | C#5/2 E5/1 | A4/2 -/1'
    B='F5/1 G5 A5 | G5/1.5 E5/.5 C5/1 | D5/1 F5 A5 | C6/2 A5/1 | Bb5/1 A5/.5 G5 D5/1 | E5/1 C#5 A4 | D5/3 | -/3'
    C='C5/1 F5/.5 G5 A5/1 | G5/1.5 F5/.5 E5/1 | D5/1 F5 A5 | Bb5/1.5 A5/.5 F5/1 | D5/1 G5 Bb5 | A5/1.5 F5/.5 D5/1 | C#5/1 E5 G5 | D5/3'
    F.canta('vibraphone',A,0,.8,.1,0,.6); F.canta('clarinet',B,8,.72,-.1); F.canta('vibraphone',B,8,.35,.3,0,.6); F.canta('music_box',C,16,.85,.2,1,.8); F.canta('accordion',C,16,.26,-.25)
    F.arpejo('orchestral_harp',0,24,[(0,1.6,0),(.5,1.4,2),(1.5,1.4,1),(2,1.2,3)],60,.36,-.3,.8); F.arpejo('celesta',0,24,[(1.5,1,4),(2.75,1,5)],72,.16,.45,.9); F.baixo('contrabass',0,24,[(0,2.6,0)],.5,36,0,.3); F.cama('voice_oohs',8,24,57,.16,.1); F.cama('string_ensemble_2',0,24,52,.14,-.1)
    F.tambor('perc2',0,24,'....o.|.o....|....o.|..o..o',.09,.35); F.tambor('bumbo2',8,24,'x.....',.14); return F
def miudo(): # O Afogado: a mesma valsa, agora enorme e furiosa. Três por quatro do começo ao fim: é a dança da Dona Cira, e só ele se lembra
    F=faixa('miudo',184,3,'Dm Dm Bb Bb | Gm Gm A A7 | Dm C Bb F | Gm A Dm Dm | F C Dm Bb | Gm C F A7 | Bb C Dm Am | Gm A Dm A7',molha=.5,sala=1.8,alto=1.08)
    A='D5/1 F5 A5 | G5/1.5 F5/.5 E5/1 | F5/1 Bb5 D6 | C6/1.5 Bb5/.5 A5/1 | Bb5/1 G5 D5 | E5/1 F5 G5 | A5/2 C#6/1 | E6/2 C#6/1'; A2='D6/1 A5 F5 | E5/1 G5 C6 | D6/1.5 C6/.5 Bb5/1 | A5/2 F5/1 | G5/1 Bb5 D6 | C#6/1 E6 A5 | D6/3 | -/3'
    B='C5/1 F5/.5 G5 A5/1 | G5/1.5 F5/.5 E5/1 | D5/1 F5 A5 | Bb5/1.5 A5/.5 F5/1 | D6/1 C6/.5 Bb5 G5/1 | E5/1 G5 Bb5 | A5/1.5 G5/.5 F5/1 | E5/2 C#5/1'
    C='F5/1 Bb5 D6 | E6/1.5 D6/.5 C6/1 | A5/1 D6 F6 | E6/1.5 C6/.5 A5/1 | Bb5/1 D6 G6 | F6/.5 E6 C#6/1 A5 | D6/3 | C#6/1 E6 G6'
    F.canta('french_horn',A,0,.95,-.1); F.canta('trombone',A,0,.45,.2,-1); F.canta('trumpet',A2,8,.8,.05); F.terça('french_horn',A2,8,.5,-.25); F.canta('music_box',B,16,1.3,.2,1,.7); F.canta('accordion',B,16,.6,-.15); F.cama('choir_aahs',16,24,57,.2); F.canta('string_ensemble_1',C,24,.95,.1); F.canta('trumpet',C,24,.6,-.1); F.cama('choir_aahs',24,32,60,.24)
    F.bate('string_ensemble_1',0,16,[(1,.7,.7),(2,.7,.6)],60,.4,-.2,.01); F.bate('accordion',16,24,[(1,.7,.6),(2,.7,.5)],60,.3,-.3,.01); F.bate('string_ensemble_1',24,32,[(1,.7,.8),(2,.7,.7)],60,.42,-.2,.01); F.arpejo('cello',0,32,[(0,.45,0),(.5,.4,1),(1,.45,2),(1.5,.4,1),(2,.45,2),(2.5,.4,1)],48,.36,.3,.05); F.baixo('contrabass',0,32,[(0,2.4,0)],.6,36); F.baixo('timpani',0,16,[(0,1,0),(2,.8,1)],.42,36); F.baixo('timpani',24,32,[(0,1,0),(2,.8,1)],.42,36)
    F.tambor('bumbo',0,16,'x.....|x...x.',.40); F.tambor('caixa',0,16,'..x.x.|..x.xo',.20); F.tambor('chimbal',0,32,'x.x.x.',.08,.3); F.tambor('ganza',16,24,'..x.x.',.10,.3); F.tambor('bumbo',24,32,'x.....|x...x.',.42); F.tambor('caixa',24,32,'..x.x.|..x.xx',.22)
    for k in(0,8,24): F.tambor('prato',k,k+1,'x.....',.18,.2)
    return F
def luta():
    F=faixa('luta',154,4,'Em Em C D | Em Em C B | Em Em C D | Em Em C B | C D Bm Em | C D G B | Am Am Em Em | Am C B B7',molha=.28,sala=.9,alto=1.05)
    A='E5/.5 G5 B5 E5 -/.5 G5 A5 B5 | D6/.75 B5/.25 A5/.5 G5 E5/1 -/1 | C5/.5 E5 G5 C5 -/.5 E5 G5 C6 | A5/.75 F#5/.25 D5/.5 F#5 A5/1 -/1 | E5/.5 G5 B5 E5 -/.5 G5 A5 B5 | E6/.75 D6/.25 B5/.5 A5 G5/1 B5 | C6/.5 B5 A5 G5 E5 G5 A5 C6 | B5/2 D#5/1 F#5'
    B='G5/1.5 E5/.5 C6/2 | A5/1.5 F#5/.5 D6/2 | B5/1 D6 F#5/2 | G5/1 F#5/.5 G5 E5/2 | G5/1.5 E5/.5 C6/1 E6 | D6/1.5 C6/.5 A5/1 F#5 | B5/1 D6 G6/2 | F#6/2 D#6/1 B5'
    C='A5/.5 C6 A5 E5 -/.5 A5 C6 A5 | E5/.5 A5 C6 E6 D6 C6 A5/1 | G5/.5 B5 G5 E5 -/.5 G5 B5 G5 | E5/.5 G5 B5 D6 B5 G5 E5/1 | A5/.5 C6 E6 C6 A5 C6 E6 C6 | G5/.5 C6 E6 C6 G5 C6 E6 C6 | F#5/.5 B5 D#6 B5 F#5 B5 D#6 F#6 | F#6/1.5 D#6/.5 B5/1 A5'
    F.canta('xylophone',A,0,.8,.2); F.canta('trumpet',A,0,.62,-.05,0,.05,.8); F.canta('trumpet',A,8,.74,-.05,0,.05,.85); F.terça('trombone',A,8,.42,-.3); F.canta('flute',A,8,.3,.35,1); F.canta('string_ensemble_1',B,16,.85,.1); F.canta('french_horn',B,16,.6,-.25,-1); F.canta('xylophone',C,24,.9,.2); F.canta('clarinet',C,24,.65,-.15)
    F.baixo('electric_bass_pick',0,32,[(0,.45,0),(.5,.4,0),(1,.4,2),(1.5,.4,0),(2,.45,1),(2.5,.4,0),(3,.4,2),(3.5,.4,1)],.62,28); F.bate('pizzicato_strings',0,32,[(.5,.3,.9),(1.5,.3,.7),(2.5,.3,.9),(3.5,.3,.7)],64,.3,.35,.004); F.cama('string_ensemble_1',0,16,60,.16,.2); F.bate('acoustic_guitar_steel',16,32,[(0,.4,.9),(1,.3,.6),(1.5,.3,.6),(2.5,.4,.9),(3,.3,.6)],57,.25,-.35)
    F.tambor('bumbo',0,24,'x.....x.x.......|x.....x.x...x...',.42); F.tambor('caixa',0,24,'....x.......x..o',.27); F.tambor('chimbal',0,32,'x.o.x.o.x.o.x.oo',.10,.25); F.tambor('bumbo',24,28,'x.......x.......',.42); F.tambor('perc',24,28,'..x...x...x.x.x.',.17,-.3); F.tambor('bumbo',28,32,'x...x...x...x...',.42); F.tambor('caixa',28,32,'....x.......x...|....x.......x...|....x.......x...|x.x.x.x.xxxxxxxx',.24)
    for k in(0,16): F.tambor('prato',k,k+1,'x...............',.18,.2)
    return F
def chefe():
    F=faixa('chefe',162,4,'Cm Cm Ab Ab | Fm Fm G G | Cm Cm Ab Ab | Fm Bb G G7 | Ab Bb Gm Cm | Ab Bb G G | Cm Eb Fm Ab | Cm Ab G G7',molha=.45,sala=1.6,alto=1.08)
    A='C5/1.5 Eb5/.5 G5/1 F5/.5 Eb5 | D5/.5 Eb5 C5/1 G4/2 | C5/1.5 Eb5/.5 Ab5/1 G5/.5 F5 | Eb5/3 -/1 | F5/1.5 Ab5/.5 C6/1 Bb5/.5 Ab5 | G5/.5 Ab5 F5/1 C5/2 | B4/1 D5 G5 F5 | D5/3 -/1'; A2='C5/1.5 Eb5/.5 G5/1 F5/.5 Eb5 | D5/.5 Eb5 C5/1 G5/2 | Ab5/1.5 G5/.5 Eb5/1 C5 | Eb5/3 -/1 | F5/1.5 Ab5/.5 C6/2 | D6/1.5 C6/.5 Bb5/2 | B5/1 D6 G5 B5 | D6/3 -/1'
    B='C6/2 Eb6/1 C6 | D6/2 Bb5/1 F5 | Bb5/1.5 G5/.5 D5/2 | Eb5/1 D5/.5 Eb5 C5/2 | C6/2 Eb6/1 C6 | F6/1.5 D6/.5 Bb5/2 | G5/1 B5 D6 F6 | G6/3 -/1' # no meio, o frio do Tiritão: a caixinha das Raízes por baixo do coro
    T='G5/1 Eb5/.5 D5 C5/2 | -/1 G5/.5 Bb5 Eb6/2 | Ab5/1 G5/.5 F5 C5/2 | -/1 Eb5/.5 Ab5 C6/2 | G5/1 Eb5/.5 D5 C5/2 | C6/1 Ab5/.5 G5 Eb5/2 | D5/1 F5 G5 B5 | D6/4'
    F.canta('french_horn',A,0,1,-.1); F.canta('trombone',A,0,.5,.2,-1); F.canta('trumpet',A2,8,.85,.05); F.terça('french_horn',A2,8,.5,-.25); F.canta('string_ensemble_1',B,16,.95,.1); F.canta('trumpet',B,16,.5,-.1); F.cama('choir_aahs',8,32,60,.2,0); F.canta('celesta',T,24,1.3,.2,0,.8); F.cama('string_ensemble_2',24,32,55,.24,-.1)
    F.arpejo('cello',0,24,[(k*.5,.42,g) for k,g in enumerate((0,0,1,0,2,0,1,0))],48,.42,-.3,.05); F.baixo('contrabass',0,32,[(0,1.4,0),(1.5,.4,0),(2,1,0),(3,.9,1)],.55,36); F.baixo('timpani',0,24,[(0,1,0),(2.5,.5,0),(3,1,0)],.42,36)
    F.tambor('bumbo',0,24,'x..x..x.x..x..x.',.36); F.tambor('caixa',0,24,'....x.......x...|....x.......x.oo',.24); F.tambor('chimbal',0,24,'x.x.x.x.x.x.x.x.',.08,.3); F.tambor('bumbo2',24,31,'x.......o.......',.3); F.tambor('caixa',31,32,'x...x...x.x.xxxx',.22); F.tambor('prato',0,1,'x...............',.18,.2); F.tambor('prato',16,17,'x...............',.18,-.2); return F
def ivo(): # o tema do mascarado: o mesmo «ré, sol, lá, si… lá, sol» da brasa, em tom menor. Quem escuta com atenção desconfia antes da história contar
    F=faixa('ivo',150,4,'Gm Gm Eb F | Gm Bb Cm D | Gm Gm Eb F | Cm D Gm Gm | Eb F Gm Bb | Eb F D D7 | Gm F Eb D | Cm Eb D D7',molha=.4,sala=1.4,alto=1.06)
    A='D5/1 G5/.5 A5 Bb5/1 A5/.5 G5 | D5/1 G5/.5 A5 Bb5/2 | Bb5/1.5 C6/.5 Bb5/1 G5 | A5/3 -/1 | D5/1 G5/.5 A5 Bb5/1 D6 | D6/1.5 C6/.5 Bb5/1 F5 | G5/1 Eb5 C5 Eb5 | D5/3 -/1'
    A2='D5/1 G5/.5 A5 Bb5/1 A5/.5 G5 | D5/1 G5/.5 Bb5 D6/2 | Eb6/1.5 D6/.5 Bb5/1 G5 | C6/2 A5/1 F5 | G5/1 C6 Eb6 D6/.5 C6 | D6/1 A5 F#5 A5 | G5/1.5 A5/.5 Bb5/1 A5 | G5/3 -/1'
    B='G5/1.5 Bb5/.5 Eb6/2 | F5/1.5 A5/.5 C6/2 | D6/1 Bb5 G5 Bb5 | D6/1.5 C6/.5 Bb5/2 | G5/1.5 Bb5/.5 Eb6/1 G6 | F6/1.5 Eb6/.5 C6/1 A5 | F#5/1 A5 D6/2 | D6/2 C6/1 A5'
    C='D5/1 G5/.5 A5 Bb5/2 | A5/1 F5 C5/2 | G5/1 Bb5 G5/2 | F#5/1 A5 D5/2 | C5/1 Eb5/.5 G5 C6/2 | Bb5/1 G5 Eb5/2 | D5/1 F#5 A5 D6 | C6/2 A5/1 F#5' # tudo para, e só a caixinha de música lembra
    F.canta('clarinet',A,0,.85,.1); F.canta('string_ensemble_1',A,0,.45,-.1); F.canta('trumpet',A2,8,.72,-.05,0,.05,.88); F.terça('french_horn',A2,8,.5,-.3); F.canta('flute',A2,8,.3,.35,1); F.canta('string_ensemble_1',B,16,.95,.1); F.canta('french_horn',B,16,.6,-.2,-1); F.canta('trumpet',B,16,.35,.2)
    F.canta('music_box',C,24,1.15,.15,1,.6); F.cama('choir_aahs',24,32,58,.22); F.cama('string_ensemble_2',0,24,57,.18,.15); F.arpejo('cello',0,24,[(k*.5,.4,g) for k,g in enumerate((0,2,1,2,0,2,1,2))],50,.38,.3,.05)
    F.baixo('electric_bass_pick',0,24,[(0,.7,0),(.75,.2,0),(1.5,.4,2),(2,.7,1),(3,.4,0),(3.5,.4,2)],.6,31); F.baixo('contrabass',24,32,[(0,3.6,0)],.5,31,0,.4); F.bate('pizzicato_strings',0,24,[(.5,.3,.8),(1.5,.3,.7),(2.5,.3,.9),(3.5,.3,.7)],62,.26,-.35,.004); F.bate('orchestral_harp',24,32,[(0,2,.8),(2,1.6,.6)],60,.4,-.3,.05,.6)
    F.tambor('bumbo',0,24,'x..x..x...x.x...|x..x..x...x.....',.38); F.tambor('caixa',0,24,'....x.......x...|....x..o....x.oo',.25); F.tambor('chimbal',0,24,'x.xox.x.x.xox.x.',.09,.25); F.tambor('caixa',31,32,'........x.x.xxxx',.22); F.baixo('timpani',24,32,[(0,1,0)],.35,31)
    for k in(0,8,16): F.tambor('prato',k,k+1,'x...............',.17,.2)
    return F
def resumo(): # depois da vitória, enquanto se conta o que ganhou: leve, e dá a volta
    F=faixa('resumo',120,4,'G Em C D | G Em Am D',suingue=.07,molha=.4,sala=1.1,alto=.86)
    A='B5/.5 D6 B5 G5 D5/1 G5 | B5/.5 G5 E5 G5 B5/2 | C6/.5 E6 C6 G5 E5/1 G5 | A5/.5 F#5 D5 F#5 A5/2 | B5/.5 D6 B5 G5 D6/1 B5 | E6/.5 D6 B5 G5 E5/2 | C6/.5 B5 A5 E5 A5/1 C6 | D6/1 A5/.5 F#5 D5/2'
    F.canta('marimba',A,0,.95,.1); F.canta('glockenspiel',A,0,.22,.35); F.terça('clarinet',A,0,.32,-.25); F.bate('acoustic_guitar_nylon',0,8,[(0,.5,.6),(1,.4,.9),(1.5,.4,.5),(2.5,.5,.8),(3,.4,.7)],59,.34,-.3); F.baixo('acoustic_bass',0,8,[(0,.9,0),(1.5,.4,1),(2,.9,2),(3,.8,1)],.7,36); F.tambor('ganza',0,8,'o.xoo.xo',.10,.3); F.tambor('aro',0,8,'....x.......x...',.12,-.2); F.tambor('bumbo',0,8,'x.......x.o.....',.22); return F
def vitoria():
    F=faixa('vitoria',132,4,'G C D G',False,1.4,.5,1.05,1.2); t='D5/.5 G5 A5 B5/1 A5/.5 G5/1 | E5/.5 G5 C6 E6/1 D6/.5 C6/1 | D6/.5 C6 B5 A5/1 F#5/.5 A5/1 | G5/4'
    F.canta('trumpet',t,0,.6,-.05); F.canta('glockenspiel',t,0,.35,.3); F.terça('french_horn',t,0,.5,-.25); F.bate('acoustic_guitar_nylon',0,4,[(0,.9,1),(1.5,.4,.7),(2.5,.9,.8)],59,.4,-.3); F.baixo('acoustic_bass',0,4,[(0,1.3,0),(1.5,.9,1),(2.5,1.3,2)],.75,36); F.tambor('bumbo',0,3,'x.....x...x.....',.36); F.tambor('caixa',0,3,'....x.......x...',.2); F.tambor('prato',3,4,'x...............',.2); return F
def evolui(): # 3,2 s de subida, e o acorde grande na hora em que a forma nova aparece
    F=faixa('evolui',112,4,'G.D D7 G',False,2.4,.9,1.05,2.2)
    for k,n in enumerate('D4 G4 A4 B4 D5 G5 A5 B5 D6 G6 A6 B6'.split()): F.poe('orchestral_harp',k*.5,1.6,midi(n),.45+.035*k,-.3,.8); F.poe('celesta',k*.5+.25,1.2,midi(n)+(0 if k>7 else 12),.2+.03*k,.35,.8)
    F.cama('string_ensemble_1',0,2,62,.4); F.canta('string_ensemble_1','A5/2 C6 | D6/2',1,.4,.1); F.canta('trumpet','D5/.5 G5 A5 B5/1 A5/.5 G5/1',2,.55); F.canta('glockenspiel','D6/.5 G6 A6 B6/1 A6/.5 G6/1',2,.4,.3); F.cama('choir_aahs',2,3,62,.4); F.baixo('timpani',2,3,[(0,3,0)],.8,36); F.baixo('acoustic_bass',2,3,[(0,3.5,0)],.8,36); F.bate('orchestral_harp',2,3,[(0,3,1)],67,.4,-.3,.05,.8); F.tambor('prato',2,3,'x...............',.24); return F
def derrota():
    F=faixa('derrota',80,4,'Em C',False,1.8,.8,.8,1.4); F.canta('clarinet','B4/.5 A4 G4 E4/1.5 F#4/1 | E4/3',0,.7); F.canta('music_box','B5/.5 A5 G5 E5/1.5 F#5/1 | G5/3',0,.4,.3); F.bate('acoustic_guitar_nylon',0,2,[(0,2,1),(2,1.8,.7)],59,.45,-.3,.05,.5); F.baixo('acoustic_bass',0,2,[(0,3,0)],.6,36); return F
def descanso():
    F=faixa('descanso',92,4,'G C.G G',False,2.0,.8,.85,1.4); F.canta('music_box','B5/.5 A5 G5 D5/1 G5/.5 A5/1 | C6/.5 B5 G5 E5/1 A5/.5 G5/1 | G5/3',0,.75); F.arpejo('orchestral_harp',0,2,[(0,2,0),(1,2,1),(2,2,2),(3,1,1)],62,.5,-.3,.8); F.bate('orchestral_harp',2,3,[(0,3,1)],62,.5,-.3,.07,.8); return F
def nivel():
    F=faixa('nivel',150,4,'G',False,1.2,.5,1,.6); F.canta('glockenspiel','D5/.33 G5 B5 D6/1.5',0,.7,.2,1); F.canta('trumpet','D5/.33 G5 B5 D6/1.2',0,.5); F.bate('orchestral_harp',0,1,[(1,1.5,1)],67,.5,-.2,.02,.5); return F
TODAS=[titulo,vila,estrada,nogueiral,raizes,brejo,candeia,torre,miudo,luta,chefe,ivo,resumo,vitoria,evolui,derrota,descanso,nivel]
if __name__=='__main__':
    os.makedirs(OUT,exist_ok=True); quer=sys.argv[2:]; F=[f() for f in TODAS if not quer or f.__name__ in quer]
    with ThreadPoolExecutor(16) as p: list(p.map(baixa,sorted({(e[0],e[3]) for f in F for e in f.ev if e[0] not in BAT})))
    with Pool(4) as p: r=dict(p.map(grava,F,1))
    j=f'{OUT}/musicas.json'; v=json.load(open(j)) if os.path.exists(j) else {}; v.update(r); json.dump(v,open(j,'w'),separators=(',',':'))
