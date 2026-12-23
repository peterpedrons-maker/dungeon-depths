# no lugar de cada som: o pico de 50 ms do som sozinho contra o fundo, na faixa de frequencias do som (f10..f90)
import json,subprocess,numpy as np
from numpy.fft import rfft,irfft,rfftfreq
def le(f): return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-f','f32le','-ac','1','-ar','48000','-'],capture_output=True).stdout,np.float32)
G=json.load(open('faixa_g.json')); n=2400
def env(x): k=len(x)//n; return 10*np.log10((x[:k*n].reshape(-1,n)**2).mean(1)+1e-12)
for k,(secs,ev) in G.items():
    q=k.replace(' ','_'); m=le(f'../fx/{q}.wav'); s=le(f'../fx/so_{q}.wav'); N=min(len(m),len(s))//48000*48000; m,s=m[:N],s[:N]
    for t,som in ev[:2] if ev[0][1]!=ev[1][1] else ev[:1]:
        a=int((t+1.45)*48000); w=s[a:a+90000]; P=abs(rfft(w))**2; c=np.cumsum(P)/P.sum(); fr=rfftfreq(len(w),1/48000); lo,hi=fr[np.searchsorted(c,.1)],fr[np.searchsorted(c,.9)]
        F=rfftfreq(N,1/48000); B=(F>lo)&(F<hi); f=lambda x: irfft(rfft(x)*B,N)
        em,es=env(f(m)),env(f(s)); fundo=np.median(em[40:]); print(f'{k:24s} {som:11s} {int(lo)}-{int(hi)} Hz  som {es[int(a/n):int(a/n)+37].max():6.1f}  fundo {fundo:6.1f} (p95 {np.percentile(em[40:],95):6.1f})  dif {es[int(a/n):int(a/n)+37].max()-fundo:+5.1f}')
