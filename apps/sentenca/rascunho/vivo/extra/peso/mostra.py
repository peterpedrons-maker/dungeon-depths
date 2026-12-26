import sys
from PIL import Image,ImageChops
out=sys.argv[1]; ims=[]
for a in sys.argv[2:]:
    A=Image.open(a+'_antes.png').convert('RGB');B=Image.open(a+'_depois.png').convert('RGB')
    d=ImageChops.difference(A,B).convert('L').point(lambda v:255 if v>6 else 0)
    M=Image.composite(Image.new('RGB',A.size,(255,0,255)),B.point(lambda v:v//2),d)
    r=Image.new('RGB',(1280*3//2,360));
    for i,x in enumerate((A,B,M)): r.paste(x.resize((640,360),Image.NEAREST),(i*640,0))
    ims.append(r)
W=Image.new('RGB',(1920,360*len(ims)))
for i,x in enumerate(ims): W.paste(x,(0,360*i))
W.save(out)
