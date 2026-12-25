import subprocess,numpy as np
b=subprocess.run(['ffmpeg','-v','error','-i','public/audio/sfx/crackle.mp3','-f','f32le','-ac','1','-ar','44100','-'],capture_output=True).stdout
x=np.frombuffer(b,'<f4');h=441;e=np.array([abs(x[i:i+h]).max() for i in range(0,len(x)-h,h)])
o=[(round(i/100,2),round(float(e[i]),2)) for i in range(3,len(e)) if e[i]>.2 and e[i]>2.2*e[i-3:i].max()]
print(o)
