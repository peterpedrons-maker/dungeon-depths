# mede o pisca-pisca: pixels que vão e voltam (A-B-A) entre três quadros seguidos, por plano
import subprocess,sys,numpy as np
from concurrent.futures import ThreadPoolExecutor
def m(f):
    w,h=960,540
    d=subprocess.run(['ffmpeg','-loglevel','error','-i',f,'-vf',f'scale={w}:{h}:flags=neighbor,format=gray','-f','rawvideo','-'],capture_output=True).stdout
    a=np.frombuffer(d,np.uint8).reshape(-1,h,w).astype(np.int16)
    d1=a[1:-1]-a[:-2]; d2=a[2:]-a[1:-1]
    v=((np.abs(d1)>24)&(np.abs(d2)>24)&(np.sign(d1)!=np.sign(d2))).mean((1,2))*100
    mov=(np.abs(d1)>24).mean((1,2))*100
    return f.split('/')[-1][:-4], v.mean(), v.max(), int(v.argmax()), mov.mean()
with ThreadPoolExecutor(4) as e:
    r=sorted(e.map(m,sys.argv[1:]),key=lambda x:-x[1])
for x in r: print('%-18s pisca %.2f%%  pior %.2f%% (quadro %d)  mudança %.2f%%'%x)
