import subprocess,sys,numpy as np
def rd(f):
    return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar','22050','-f','f32le','-'],capture_output=True).stdout,np.float32)
for f in sys.argv[1:]:
    x=rd(f);n=len(x)
    S=np.abs(np.fft.rfft(x))**2;fr=np.fft.rfftfreq(n,1/22050);c=np.cumsum(S)/S.sum()
    w=int(.05*22050);e=[20*np.log10(np.sqrt(np.mean(x[i:i+w]**2))+1e-6) for i in range(0,n-w,w)]
    print(f.split('/')[-1],f'{n/22050:.2f}s med{fr[np.searchsorted(c,.5)]:.0f} p10 {fr[np.searchsorted(c,.1)]:.0f} p90 {fr[np.searchsorted(c,.9)]:.0f}',' '.join(f'{v:.0f}' for v in e))
