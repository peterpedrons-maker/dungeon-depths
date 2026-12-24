import sys
from PIL import Image
o,*f=sys.argv[1:]
ims=[Image.open(x).convert('RGB') for x in f]
n=2 if len(ims)>1 else 1
w=max(i.width for i in ims);h=max(i.height for i in ims)
S=Image.new('RGB',(w*n,h*((len(ims)+n-1)//n)))
for k,i in enumerate(ims):S.paste(i,((k%n)*w,(k//n)*h))
S.save(o)
