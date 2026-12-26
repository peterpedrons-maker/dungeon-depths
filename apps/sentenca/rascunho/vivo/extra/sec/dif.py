import sys,glob,os
from PIL import Image,ImageChops
import numpy as np
a,b,out=sys.argv[1:4]; P=[]
for f in sorted(glob.glob(a+'/*.png')):
    g=b+'/'+os.path.basename(f)
    if not os.path.exists(g): print('falta',g); continue
    A,B=Image.open(f).convert('RGB'),Image.open(g).convert('RGB'); d=np.asarray(ImageChops.difference(A,B)).max(2)
    print(os.path.basename(f),'pixels dif >24: %.2f%%'%(100*(d>24).mean()),'media %.2f'%d.mean()); P.append((A,B,Image.fromarray(np.minimum(255,d.astype(int)*3).astype('uint8')).convert('RGB')))
I=Image.new('RGB',(3*400,225*len(P)))
for i,t in enumerate(P):
    for k,x in enumerate(t): I.paste(x.resize((400,225)),(k*400,i*225))
I.save(out)
