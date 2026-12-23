# musica x efeitos acima de 150 Hz, por plano; e a queda do final
import sys,numpy as np
sys.path.insert(0,'/tmp/claude-0/s/744101831698/scratchpad/estrela/som/ver')
from mede import rd,P
pre=sys.argv[1]
def hp(x,sr,f0=150):
    X=np.fft.rfft(x);f=np.fft.rfftfreq(len(x),1/sr);X[f<f0]=0;return np.fft.irfft(X,len(x))
m,sr=rd(pre+'_musica.wav');e,_=rd(pre+'_efeitos.wav');t,_=rd(pre+'_tudo.wav');m=hp(m,sr);e=hp(e,sr)
r=lambda x,a,b:20*np.log10(np.sqrt(np.mean(x[int((6.5+a)*sr):int((6.5+b)*sr)]**2))+1e-7)
for i in range(13):
    w=[(r(m,a,a+.5),r(e,a,a+.5),a) for a in np.arange(P[i],P[i+1]-.4,.5)]
    pior=max(w,key=lambda q:q[1]-q[0])
    print(i+1,f'mus {r(m,P[i],P[i+1]):.0f} ef {r(e,P[i],P[i+1]):.0f}  pior: em {pior[2]:.1f} s mus {pior[0]:.0f} ef {pior[1]:.0f}')
# o final
v=[(a,r(t,a,a+.25)) for a in np.arange(72.75,82.9,.25)]
print('final',' '.join(f'{b:.0f}' for _,b in v)); d=[(v[i][1]-v[i+1][1],v[i][0]) for i in range(4,len(v)-1) if v[i][1]>-60]; print('maior queda em 0,25 s (acima de -60 dB)',max(d))
print('pico',20*np.log10(np.abs(t).max()))
