import json,subprocess,numpy as np
def le(f): return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-f','f32le','-ac','2','-ar','48000','-'],capture_output=True).stdout,np.float32).reshape(-1,2)
G=json.load(open('faixa_g.json')); SR=48000; X=int(.6*SR); out=np.zeros((0,2),np.float32); L=[]; q=np.sin(np.linspace(0,np.pi/2,X))[:,None]
for k,(secs,ev) in G.items():
    x=le(f"../fx/{k.replace(' ','_')}.wav")[int(1.5*SR):int((1.5+secs)*SR)].copy(); x[:X]*=q; x[-X:]*=q[::-1]
    if len(out): t0=len(out)-X; out[t0:]+=x[:X]; out=np.concatenate([out,x[X:]])
    else: t0=0; out=x
    for t,s in ev: L.append((round(t0/SR+t,1),k,s))
g=min(10**(9/20),.9/np.abs(out).max()); print('duracao',len(out)/SR,'ganho dB',round(20*np.log10(g),1)); out*=g
open('faixa.f32','wb').write(out.astype(np.float32).tobytes())
subprocess.run(['ffmpeg','-y','-v','error','-f','f32le','-ar','48000','-ac','2','-i','faixa.f32','-b:a','192k','../sons_dos_objetos.mp3'])
for t,k,s in L: print(f'{int(t//60)}:{t%60:04.1f}',k,s)
