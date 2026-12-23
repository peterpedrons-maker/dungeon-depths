import subprocess,numpy as np,sys
for f in sys.argv[1:]:
    x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f+'.mp3','-f','f32le','-ac','1','-ar','32000','-'],capture_output=True).stdout,np.float32)
    n=1600; e=[20*np.log10(np.sqrt((x[i:i+n]**2).mean())+1e-6) for i in range(0,len(x),n)]
    S=np.abs(np.fft.rfft(x))**2; fr=np.fft.rfftfreq(len(x),1/32000); c=np.cumsum(S)/S.sum()
    print(f,'cent10/50/90',[int(fr[np.searchsorted(c,q)]) for q in(.1,.5,.9)],' '.join('%d'%v for v in e))
