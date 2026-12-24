import sys,numpy as np
from PIL import Image
a,b=sys.argv[1:3]
for n in 'entra tit meio alto dir'.split():
    x,y=[np.asarray(Image.open(f't/{p}_{n}.png').convert('RGB')).astype(int) for p in (a,b)]
    d=np.abs(x-y).max(2); print(n,'dif >8:',round(100*(d>8).mean(),2),'%  max',d.max(),' medias',x.mean().round(2),y.mean().round(2))
