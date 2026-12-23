import sys; sys.argv=[sys.argv[0]]+sys.argv[1:]
exec(open('f0.py').read().split("if __name__")[0])
import numpy as np
x=rd(sys.argv[1],af='highpass=f=70,lowpass=f=1000');p,e=f0(x)
d=20*np.log10(np.maximum(e,1e-6))
for i in range(0,len(p),50): print('%5.1f'%(i*.02),' '.join('%3d'%q for q in p[i:i+50:3]),'|',' '.join('%3d'%q for q in d[i:i+50:5]))
