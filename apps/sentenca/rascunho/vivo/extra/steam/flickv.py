import subprocess,sys,numpy as np
from PIL import Image
W,H=960,540; rows=[]
for a in sys.argv[2:]:
    n,q=a.split(':'); q=int(q)
    f=next(p+n+'.mp4' for p in ('out/clips/','mundo/clips/') if __import__('os').path.exists(p+n+'.mp4'))
    d=subprocess.run(['ffmpeg','-loglevel','error','-i',f,'-f','rawvideo','-pix_fmt','rgb24','-'],capture_output=True).stdout
    v=np.frombuffer(d,np.uint8).reshape(-1,H,W,3)
    g=v.astype(np.int16).mean(3); d1=g[q]-g[q-1]; d2=g[q+1]-g[q]
    m=(abs(d1)>24)&(abs(d2)>24)&(np.sign(d1)!=np.sign(d2))
    o=v[q].copy()//2; o[m]=[255,40,40]
    rows.append(np.hstack([v[q-1],v[q],o]))
Image.fromarray(np.vstack(rows)).save(sys.argv[1])
