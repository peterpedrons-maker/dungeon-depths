import subprocess,sys,numpy as np,glob
for f in sys.argv[1:]:
    x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-f','f32le','-ac','1','-ar','44100','-'],capture_output=True).stdout,np.float32)
    X=np.abs(np.fft.rfft(x))**2; fr=np.fft.rfftfreq(len(x),1/44100); s=X.sum()+1e-12
    n=max(1,len(x)//16); e=[int(20*np.log10(np.sqrt((x[i:i+n]**2).mean())+1e-5)) for i in range(0,len(x)-n+1,n)]
    print(f.split('/')[-1][:34],'%.2f'%(len(x)/44100),[int(100*X[(fr>=a)&(fr<b)].sum()/s) for a,b in ((0,150),(150,500),(500,1500),(1500,4000),(4000,22050))],e)
