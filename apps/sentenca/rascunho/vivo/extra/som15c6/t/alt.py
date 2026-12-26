import subprocess,numpy as np
def r(f): return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-f','f32le','-ar','48000','-'],capture_output=True).stdout,np.float32)
for n,ts in(('ida',(1.35,1.52)),('volta',(1.35,1.52)),('escuro_tempo',(1.35,1.52)),('fala',(1,1.12))):
    x=r(f'os/{n}.wav'); o=[]
    for t in ts:
        s=x[int((t+.005)*48000):int((t+.12)*48000)]; X=abs(np.fft.rfft(s*np.hanning(len(s)),48000))**2; X[:300]=0;X[1200:]=0; o.append('%d Hz (%.0f dB)'%(X.argmax(),10*np.log10((s**2).mean())))
    print(n,o)
