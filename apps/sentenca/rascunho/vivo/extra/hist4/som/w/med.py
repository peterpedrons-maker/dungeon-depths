import subprocess,sys,numpy as np
def ld(f): return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-ss','6.5','-i',f,'-f','f32le','-ac','1','-ar','48000','-'],capture_output=True).stdout,np.float32)
pre=sys.argv[1]
m,e=ld(pre+'_musica.wav'),ld(pre+'_efeitos.wav')
MK=[0,5,10.5,15,20.5,27,31.5,37,42,47.5,54,59,66,71,79,99]
h=24000
db=lambda y:20*np.log10(np.sqrt((y**2).mean())+1e-6)
for i in range(15):
  a,b=int(MK[i]*48000),int(MK[i+1]*48000)
  print('p%2d mus'%(i+1),' '.join('%4d'%db(m[j:j+h]) for j in range(a,min(b,len(m)-h),h)));print('    fx ',' '.join('%4d'%db(e[j:j+h]) for j in range(a,min(b,len(e)-h),h)))
import re
for k in ('musica','efeitos','tudo'):
  r=subprocess.run(['ffmpeg','-hide_banner','-ss','6.5','-i',f'{pre}_{k}.wav','-af','ebur128=peak=true','-f','null','-'],capture_output=True,text=True).stderr
  print(k,re.findall(r'I:\s+(-?[\d.]+) LUFS',r)[-1],re.findall(r'Peak:\s+(-?[\d.]+)',r)[-1])
