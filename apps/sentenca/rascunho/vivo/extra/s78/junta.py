import sys
from PIL import Image
o,*f=sys.argv[1:]
ims=[Image.open(x) for x in f];w,h=ims[0].size
W=Image.new('RGB',(2*w,h*((len(ims)+1)//2)))
for k,i in enumerate(ims): W.paste(i,((k%2)*w,(k//2)*h))
W.save(o)
