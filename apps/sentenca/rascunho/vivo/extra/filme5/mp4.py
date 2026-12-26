import os,subprocess
from folha import D,folha
fs=sorted(os.listdir(D+'fv'),key=lambda f:(f[:3],float(f[4:-4])))
open(D+'l.txt','w').write(''.join(f"file 'fv/{f}'\nduration {1/24:.6f}\n" for f in fs))
subprocess.run(['ffmpeg','-y','-v','error','-f','concat','-safe','0','-i',D+'l.txt','-r','24','-c:v','libx264','-crf','17','-pix_fmt','yuv420p','-movflags','+faststart',D+'tamanho_unico_planos_4_9_14.mp4'])
folha([('p04',t) for t in(.05,.6,1.2,1.9,2.85,3.9,5.05,6.4)]+[('p09',t) for t in(.05,.85,1.7,2.55,3.0,3.6,4.1,5.3)]+[('p14',t) for t in(.4,2.0,2.9,3.8,5.2,6.0,6.6,7.2)],4,640,D+'folha_quadros.png')
