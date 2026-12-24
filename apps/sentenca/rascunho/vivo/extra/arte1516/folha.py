import sys
from PIL import Image
out,*f=sys.argv[1:]
ims=[Image.open(x).convert('RGB') for x in f]; w,h=ims[0].size
W=Image.new('RGB',(w*2,h*((len(ims)+1)//2)))
for i,m in enumerate(ims): W.paste(m,((i%2)*w,(i//2)*h))
W.save(out)
