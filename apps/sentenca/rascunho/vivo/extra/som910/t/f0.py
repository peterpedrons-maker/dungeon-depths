import subprocess,sys,numpy as np
def rd(f,sr=16000):
    return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-f','f32le','-ac','1','-ar',str(sr),'-'],capture_output=True).stdout,np.float32)
def f0(x,sr=16000,w=.05,h=.02,lo=60,hi=450):
    W=int(w*sr);H=int(h*sr);out=[];e=[]
    for i in range(0,len(x)-W,H):
        y=x[i:i+W]*np.hanning(W);r=np.sqrt((y**2).mean());e.append(r)
        Y=np.fft.rfft(y,4096);a=np.fft.irfft(np.abs(Y)**2);a/=a[0]+1e-12
        L=slice(int(sr/hi),int(sr/lo));k=int(np.argmax(a[L]))+L.start;out.append(sr/k if a[k]>.5 else 0)
    e=np.array(e);out=np.array(out);out[e<e.max()*.05]=0
    return out,e
if __name__=='__main__':
    for f in sys.argv[1:]:
        x=rd(f);p,e=f0(x[:16000*90]);v=p[p>0]
        X=np.abs(np.fft.rfft(x))**2;fr=np.fft.rfftfreq(len(x),1/16000);c=(X*fr).sum()/X.sum()
        d=20*np.log10(np.maximum(e,1e-6)); print(f.split('/')[-1],'%.0fs'%(len(x)/16000),'f0 p10/50/90 %s voz %.0f%%'%(np.percentile(v,[10,50,90]).round() if len(v) else '-',100*len(v)/len(p)),'centro %.0f'%c,'ruido p5 %.0f  voz p90 %.0f'%(np.percentile(d,5),np.percentile(d,90)))
