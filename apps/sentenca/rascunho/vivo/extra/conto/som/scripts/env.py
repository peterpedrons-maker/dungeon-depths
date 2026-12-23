# envelope por passo de tempo: python3 -I env.py arquivo passo -> dB e centroide
import sys,subprocess,numpy as np
for f in sys.argv[2:]:
    x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-f','f32le','-ac','1','-ar','44100','-'],capture_output=True).stdout,np.float32)
    st=int(float(sys.argv[1])*44100); print('##',f,round(len(x)/44100,2))
    o=[]
    for i in range(0,len(x)-st//2,st):
        y=x[i:i+st]; S=np.abs(np.fft.rfft(y*np.hanning(len(y))))**2; fr=np.fft.rfftfreq(len(y),1/44100)
        o.append('%d/%d'%(round(20*np.log10(np.sqrt((y**2).mean())+1e-9)),(S*fr).sum()/(S.sum()+1e-20)))
    print(' '.join(o))
