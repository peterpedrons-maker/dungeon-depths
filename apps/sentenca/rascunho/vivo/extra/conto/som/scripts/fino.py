# RMS por 0,1 s de um trecho: fino.py arq t0 a b
import sys,subprocess,numpy as np
f,t0,a,b=sys.argv[1],*map(float,sys.argv[2:5])
x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-ss',str(t0+a),'-t',str(b-a),'-i',f,'-f','f32le','-ac','2','-ar','48000','-'],capture_output=True).stdout,np.float32).reshape(-1,2)
print(a,' '.join('%d'%round(20*np.log10(np.sqrt((x[i:i+4800]**2).mean())+1e-9)) for i in range(0,len(x)-2400,4800)))
