# seq.py saida.png clip q0 n x y w h  : n quadros seguidos, recortados
import subprocess,sys,os,numpy as np
from PIL import Image
out,n=sys.argv[1:3]; q0,k,x,y,w,h=map(int,sys.argv[3:9])
f=next(p+n+'.mp4' for p in ('out/clips/','mundo/clips/') if os.path.exists(p+n+'.mp4'))
d=subprocess.run(['ffmpeg','-loglevel','error','-i',f,'-f','rawvideo','-pix_fmt','rgb24','-'],capture_output=True).stdout
v=np.frombuffer(d,np.uint8).reshape(-1,540,960,3)[q0:q0+k,y:y+h,x:x+w]
c=4; v=list(v)+[np.zeros_like(v[0])]*(-len(v)%c)
Image.fromarray(np.vstack([np.hstack(v[i:i+c]) for i in range(0,len(v),c)])).save(out)
