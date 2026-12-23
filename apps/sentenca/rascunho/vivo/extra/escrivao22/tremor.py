# conta, por pixel, as idas e voltas (A->B->A) entre quadros seguidos: tremor, não movimento
import subprocess,sys,numpy as np
from PIL import Image
V='escrivao_tecido.mp4' if len(sys.argv)<2 else sys.argv[1]
def le(t,d):
    r=subprocess.run(['ffmpeg','-v','error','-ss',str(t),'-t',str(d),'-i',V,'-vf','scale=640:360:flags=neighbor,format=gray','-f','rawvideo','-'],capture_output=True).stdout
    return np.frombuffer(r,np.uint8).reshape(-1,360,640).astype(np.int16)
for t in range(0,33,1):
    f=le(t,1); d=np.diff(f,axis=0); v=((d[1:]*d[:-1])<0)&(np.minimum(abs(d[1:]),abs(d[:-1]))>14)
    m=v.sum(0); q=m[90:,:]; ys,xs=np.where(m>=5); ys2=ys>95
    c=(int(np.median(xs[ys2]))*2,int(np.median(ys[ys2]))*2) if ys2.any() else None
    print(t,'voltas',int(q.sum()),'pixels que tremem',int(ys2.sum()),'centro',c)
