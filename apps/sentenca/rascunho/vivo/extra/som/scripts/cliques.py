import sys,numpy as np; sys.path.insert(0,'/tmp/claude-0/s/744101831698/scratchpad/som/scripts')
from mede import le
x=le(sys.argv[1])[:,:].mean(1); sr=48000
d=np.abs(np.diff(x,2)) # 2a diferenca: estalo = degrau isolado
w=sr//4; n=len(d)//w
r=[d[i*w:(i+1)*w] for i in range(n)]
print('dur %.1f pico %.1f dBFS'%(len(x)/sr,20*np.log10(abs(x).max()+1e-9)))
a,b=(float(sys.argv[2]),float(sys.argv[3])) if len(sys.argv)>3 else (0,1e9)
for i,q in enumerate(r):
    t=i/4
    if a<=t<b:
        rms=20*np.log10(np.sqrt((x[i*w:(i+1)*w]**2).mean())+1e-9); k=q.max()/(np.median(q)+1e-7)
        if len(sys.argv)>3 or k>40: print('%.2f rms %.1f salto2 %.5f x%.0f'%(t,rms,q.max(),k))
