import subprocess,sys,glob,numpy as np
for f in sys.argv[1:]:
    x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-f','f32le','-ac','1','-ar','44100','-'],capture_output=True).stdout,np.float32)
    if not len(x): continue
    i=np.argmax(abs(x)); y=x[max(0,i-300):i+int(.35*44100)]
    X=np.abs(np.fft.rfft(y*1,65536))**2; fr=np.fft.rfftfreq(65536,1/44100); s=X.sum()
    b=[100*X[(fr>=p)&(fr<q)].sum()/s for p,q in ((0,150),(150,500),(500,1500),(1500,4000),(4000,22050))]
    n=int(.02*44100); e=[20*np.log10(np.sqrt((y[k:k+n]**2).mean())/ (np.sqrt((y[:n]**2).mean())+1e-9)+1e-5) for k in range(0,len(y)-n,n)]
    m=fr[X.argmax()]
    print('%-34s %.2fs pico@%.2f bandas %s raia %4.0f  env20ms %s'%(f.split('/')[-1][:34],len(x)/44100,i/44100,' '.join('%2d'%v for v in b),m,' '.join('%d'%v for v in e[:14])))
