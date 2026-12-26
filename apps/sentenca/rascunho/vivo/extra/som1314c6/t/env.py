import sys,subprocess,numpy as np
def r(f): return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-f','f32le','-ac','2','-ar','48000','-'],capture_output=True).stdout,np.float32).reshape(-1,2)
a,b,c=[r(f'od/{n}.wav') for n in('s14_sem','s14_com','tema')]
d=b-a; db=lambda x:20*np.log10(np.sqrt((x**2).mean())+1e-9)
for i in range(30,84): s=slice(i*24000,(i+1)*24000); print('%.1f'%(i/2),'sem %.1f com %.1f dif %.1f tema %.1f'%tuple(db(x[s]) for x in(a,b,d,c)))
j=np.abs(np.diff(d,axis=0)).max(1); print('maior salto entre amostras (tema) %.4f em %.2f s'%(j.max(),j.argmax()/48000))
