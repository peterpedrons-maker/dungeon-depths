# mapa.py clip: onde pisca (vermelho = muitas idas e voltas), sobre o quadro do meio
import subprocess,sys,numpy as np
from PIL import Image
for c in sys.argv[1:]:
    w,h=960,540
    d=subprocess.run(['ffmpeg','-loglevel','error','-i',f'clips/{c}.mp4','-vf',f'scale={w}:{h}:flags=neighbor,format=gray','-f','rawvideo','-'],capture_output=True).stdout
    a=np.frombuffer(d,np.uint8).reshape(-1,h,w).astype(np.int16); d1=a[1:-1]-a[:-2]; d2=a[2:]-a[1:-1]
    v=((np.abs(d1)>24)&(np.abs(d2)>24)&(np.sign(d1)!=np.sign(d2))); m=v.mean(0)
    q=v.mean((1,2))*100; print(c,'por meio segundo:',[round(float(x.mean()),2) for x in np.array_split(q,max(1,len(q)//15))])
    f=np.stack([a[len(a)//2]*.6]*3,-1); f[...,0]=np.clip(f[...,0]+m*900,0,255); Image.fromarray(f.clip(0,255).astype(np.uint8)).save(f'folhas/mapa_{c}.png')
