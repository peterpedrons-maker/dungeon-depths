from PIL import Image, ImageFilter
import numpy as np, sys
for k in range(8):
    f=Image.open(f's15/w/pt_{k}_1.png').convert('L'); W,H=f.size
    g=f.crop((0,0,W,H)).resize((W//3,H//3),0)
    m=np.array(g.filter(ImageFilter.MedianFilter(5))).astype(int); a=np.array(g).astype(int)
    ys,xs=np.where((m-a>45)&(m>95))
    # so os de fora da figura e da porta: vizinhanca 9x9 clara
    out=[]
    for y,x in zip(ys,xs):
        q=a[max(0,y-6):y+7,max(0,x-6):x+7]
        if (q<90).sum()<=8: out.append((x*3,y*3))
    print(k,out[:12])
