import subprocess,sys,numpy as np
for f in sys.argv[1:]:
    x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-f','f32le','-ac','1','-ar','48000','-'],capture_output=True).stdout,np.float32)
    X=np.fft.rfft(x); fr=np.fft.rfftfreq(len(x),1/48000)
    for a,b in ((40,150),(150,350),(350,900),(900,4000)):
        y=np.fft.irfft(X*((fr>=a)&(fr<b)),len(x)); n=12000; print(f[-20:],a,b,' '.join('%d'%(20*np.log10(np.sqrt((y[i:i+n]**2).mean())+1e-9)) for i in range(0,len(y)-n+1,n)))
