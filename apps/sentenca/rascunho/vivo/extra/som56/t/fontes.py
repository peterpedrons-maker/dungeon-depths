import subprocess,sys,numpy as np
def info(f):
    x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-f','f32le','-ac','1','-ar','44100','-'],capture_output=True).stdout,np.float32)
    X=np.abs(np.fft.rfft(x))**2; fr=np.fft.rfftfreq(len(x),1/44100); s=X.sum(); b=[100*X[(fr>=p)&(fr<q)].sum()/s for p,q in ((0,150),(150,500),(500,1500),(1500,4000),(4000,22050))]
    m=fr[X.argmax()]; ton=X[(fr>m*.98)&(fr<m*1.02)].sum()/s
    n=int(len(x)/16); e=[20*np.log10(np.sqrt((x[i*n:(i+1)*n]**2).mean())+1e-5) for i in range(16)]
    print('%-34s %.2fs pk%5.1f [%s] raia %d %.0f%% env %s'%(f.split('/')[-1][:34],len(x)/44100,20*np.log10(abs(x).max()+1e-9),' '.join('%2d'%v for v in b),m,100*ton,' '.join('%d'%v for v in e)))
for f in sys.argv[1:]: info(f)
