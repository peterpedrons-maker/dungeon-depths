# a cadeia se lê pelo ouvido? cada ataque: quando, de que lado (dB E-D) e quanto salta acima do que vinha soando
import sys,json,subprocess,numpy as np
f,key=sys.argv[1:3]; ops=json.load(open('med2.json'))[key]['ops']
x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-af','highpass=f=700','-f','f32le','-ac','2','-ar','48000','-'],capture_output=True).stdout,np.float32).reshape(-1,2)
r=lambda a,b: 20*np.log10(np.sqrt((x[int(a*48000):int(b*48000)]**2).mean(0))+1e-7)
for o in ops:
    if o[1]=='entao': t=o[0]; a,b=r(t-.06,t-.005),r(t+.004,t+.06); print('%-6s %5.2f s pan %5.2f r%s  salto %5.1f dB  E-D %5.1f  nível %.1f'%(o[2],t,o[3],o[4],b.max()-a.max(),b[0]-b[1],b.max()))
