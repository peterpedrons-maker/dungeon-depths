# Junta o som ao filme de filma.cjs: acha o clarão roxo do começo (o zero do relógio), corta ali e toca cada som na hora em que o jogo tocou. Uso: python3 trilha.py pasta saida.mp4
import sys,json,subprocess as sp,numpy as np,os
D,OUT=sys.argv[1:3]; S=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','public','som'); SR=44100
def le(f): return np.frombuffer(sp.run(['ffmpeg','-v','error','-i',f'{S}/{f}.mp3','-f','f32le','-ac','2','-ar',str(SR),'-'],capture_output=True,check=True).stdout,np.float32).reshape(-1,2)
q=np.frombuffer(sp.run(['ffmpeg','-v','error','-i',D+'/cru.webm','-vf','fps=25,scale=8:8','-f','rawvideo','-pix_fmt','rgb24','-'],capture_output=True,check=True).stdout,np.uint8).reshape(-1,64,3).mean(1)
roxo=np.where((q[:,0]>200)&(q[:,2]>200)&(q[:,1]<60))[0]; z=roxo[0]/25; ini=(roxo[-1]+2)/25; dur=len(q)/25-ini
log=json.load(open(D+'/sons.log.json')); mapa=json.load(open(S+'/sons.json')); voltas=json.load(open(S+'/musicas.json')); fx=le('sons'); N=int((dur+(ini-z)+1)*SR); mus=np.zeros((N,2),np.float32); efe=np.zeros((N,2),np.float32); ult={}
rampa=lambda a,b,s,n: np.interp(np.arange(n)/SR,[0,s],[a,b])[:,None]
ms=[(e[0],e[2],(e[3] if len(e)>3 else {}) or {}) for e in log if e[1]=='musica']; ms=[m for i,m in enumerate(ms) if i==0 or m[1]!=ms[i-1][1]]
vs=[(e[0],e[2],e[3] if len(e)>3 else 1) for e in log if e[1]=='vinheta']; volta={n:le('m_'+n) for n in {v[1] for v in vs}}
for i,(t,n,o) in enumerate(ms):
    if not n: continue
    b=le('m_'+n); a,f=(int(x*SR) for x in voltas[n]); fim=ms[i+1][0] if i+1<len(ms) else N/SR; so=(ms[i+1][2].get('s',.9)) if i+1<len(ms) else .1; k=int(t*SR); m=min(N-k,int((fim-t+so)*SR)); idx=a+np.arange(m)%(f-a); x=b[idx].copy(); x*=rampa(0,1,o.get('s',.9),m); c=int((fim-t)*SR)
    if c<m: x[c:]*=rampa(1,0,so,m-c)
    mus[k:k+m]+=x
as_=[(e[0],e[2]) for e in log if e[1]=='ambiente']   # o ambiente do lugar, por baixo de tudo
for i,(t,n) in enumerate(as_):
    if not n: continue
    b=le('a_'+n); a,f=(int(x*SR) for x in voltas['a_'+n]); fim=as_[i+1][0] if i+1<len(as_) else N/SR; k=int(t*SR); m=min(N-k,int((fim-t)*SR)); efe[k:k+m]+=b[a+np.arange(m)%(f-a)]*.9*rampa(0,1,1.2,m)
for t,n,v in vs:
    k=int(t*SR); b=volta[n]; m=min(N-k,len(b)); g=np.interp(np.arange(m)/SR,[0,.2,max(.3,m/SR-.8),m/SR],[1,.12,.12,1])[:,None]; mus[k:k+m]=mus[k:k+m]*g+b[:m]*v
for e in log:
    if e[1]!='toca' or e[2] not in mapa: continue
    o=(e[3] if len(e)>3 else {}) or {}; t=e[0]
    if t-ult.get(e[2],-9)<.045: continue
    ult[e[2]]=t; de,d=mapa[e[2]][:2]; r=o.get('r',1); a=int(max(0,de-.01)*SR); seg=fx[a:a+int((d+.07)*SR)]; m=int(len(seg)/r); p=np.arange(m)*r; y=np.stack([np.interp(p,np.arange(len(seg)),seg[:,c]) for c in (0,1)],1); y[-400:]*=np.linspace(1,0,min(400,m))[:,None][-len(y[-400:]):]; pan=max(-.7,min(.7,o.get('p',0) or 0)); y*=[min(1,1-pan),min(1,1+pan)]; k=int((t+o.get('t',0))*SR); m=min(m,N-k)
    if m>0: efe[k:k+m]+=y[:m]*o.get('v',1)
x=(mus*.7*.62+efe*.8)[int((ini-z)*SR):]; pico=np.abs(x).max(); x=np.tanh(x*1.25)*.95; x.astype(np.float32).tofile(D+'/t.f32'); print('sons',sum(e[1]=='toca' for e in log),'músicas',[m[1] for m in ms],'pico',round(float(pico),2),'dura',round(dur,1))
sp.run(['ffmpeg','-y','-v','error','-ss',str(ini),'-i',D+'/cru.webm','-f','f32le','-ac','2','-ar',str(SR),'-i',D+'/t.f32','-map','0:v','-map','1:a','-c:v','libx264','-crf','23','-preset','fast','-pix_fmt','yuv420p','-c:a','aac','-b:a','160k','-shortest','-movflags','+faststart',OUT],check=True)
