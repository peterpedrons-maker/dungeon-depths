import subprocess,sys,numpy as np
# duração, nível, centroide e envelope de cada tomada
for f in sys.argv[1:]:
    x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-f','f32le','-ac','1','-ar','44100','-'],capture_output=True).stdout,np.float32)
    if len(x)<100: print(f,'vazio'); continue
    X=np.abs(np.fft.rfft(x*np.hanning(len(x))))**2; fr=np.fft.rfftfreq(len(x),1/44100)
    b=[X[(fr>=a)&(fr<c)].sum() for a,c in ((0,150),(150,500),(500,1500),(1500,4000),(4000,20000))]; s=sum(b)
    pk=np.sort(fr[np.argsort(X)[-4:]]).round().astype(int)
    n=int(len(x)/12) or 1; e=[20*np.log10(np.sqrt((x[i*n:(i+1)*n]**2).mean())+1e-6) for i in range(12)]
    print('%-34s %.2fs pico %.1f cent %5d  bandas %s  picos %s env %s'%(f.split('/')[-1][:34],len(x)/44100,20*np.log10(abs(x).max()),(X*fr).sum()/s,' '.join('%2d'%(100*q/s) for q in b),pk,' '.join('%d'%v for v in e)))
