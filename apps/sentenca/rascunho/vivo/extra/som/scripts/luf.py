import sys; sys.path.insert(0,'/tmp/claude-0/s/744101831698/scratchpad/som/scripts')
from mede import le,lufs
import numpy as np
f=sys.argv[1]; x=le(f)
for w in sys.argv[2:]:
    n,r=w.split('='); a,b=map(float,r.split('-')); y=x[int(a*48000):int(b*48000)]
    m=max(np.sqrt((y[i:i+4800]**2).mean()) for i in range(0,max(1,len(y)-4800),1200))
    print('%-14s rms %.1f  maior100ms %.1f  pico %.1f'%(n,20*np.log10(np.sqrt((y**2).mean())+1e-9),20*np.log10(m+1e-9),20*np.log10(abs(y).max()+1e-9)))
