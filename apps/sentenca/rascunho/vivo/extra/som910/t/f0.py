import subprocess,sys,numpy as np
def rd(f,sr=16000,af=None):
    return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f]+(['-af',af] if af else [])+['-f','f32le','-ac','1','-ar',str(sr),'-'],capture_output=True).stdout,np.float32)
def f0(x,sr=16000,w=.06,h=.02,lo=65,hi=400):
    W=int(w*sr);H=int(h*sr);out=[];e=[];win=np.hanning(W);aw=np.fft.irfft(np.abs(np.fft.rfft(win,4096))**2);aw/=aw[0]
    for i in range(0,len(x)-W,H):
        y=x[i:i+W]*win;e.append(np.sqrt((y**2).mean()))
        a=np.fft.irfft(np.abs(np.fft.rfft(y,4096))**2);a/=a[0]+1e-12
        a[:W//2]/=np.maximum(aw[:W//2],.05); L0,L1=int(sr/hi),int(sr/lo)
        c=[k for k in range(L0,L1) if a[k]>a[k-1] and a[k]>=a[k+1]]
        if not c: out.append(0);continue
        m=max(a[k] for k in c); k=next(k for k in c if a[k]>=.87*m or a[k]==m); out.append(sr/k if m>.55 else 0)
    e=np.array(e);out=np.array(out);out[e<np.percentile(e,95)*.12]=0
    return out,e
if __name__=='__main__':
    for f in sys.argv[1:]:
        x=rd(f,af='highpass=f=70,lowpass=f=1000');p,e=f0(x);v=p[p>0]
        d=20*np.log10(np.maximum(e,1e-6))
        # trechos longos com voz
        print('%-18s %.0fs'%(f.split('/')[-1],len(x)/16000),'f0 %s voz %.0f%%'%(np.percentile(v,[10,50,90]).round() if len(v) else '-',100*len(v)/len(p)),'p5 %.0f p90 %.0f'%(np.percentile(d,5),np.percentile(d,90)))
        if '-v' in sys.argv: print(' '.join('%d'%q for q in p[::5]))
