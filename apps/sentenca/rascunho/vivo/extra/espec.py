import sys,subprocess,numpy as np
for f in sys.argv[1:]:
    b=subprocess.run(['ffmpeg','-v','error','-i',f,'-f','f32le','-ac','1','-ar','44100','-'],capture_output=True).stdout
    x=np.frombuffer(b,'<f4'); X=np.abs(np.fft.rfft(x*np.hanning(len(x))))**2; F=np.fft.rfftfreq(len(x),1/44100)
    pk=[];Y=X.copy()
    for _ in range(6):
        i=Y.argmax(); pk.append((round(F[i]),round(10*np.log10(Y[i]/X.max())))); Y[(F>F[i]*.94)&(F<F[i]*1.06)]=0
    env=[round(20*np.log10(np.sqrt((x[int(t*44100):int((t+.25)*44100)]**2).mean()+1e-12))) for t in np.arange(0,len(x)/44100-.2,.5)]
    print(f.split('/')[-1],round(len(x)/44100,2),'pico',round(20*np.log10(abs(x).max())),pk,env)
