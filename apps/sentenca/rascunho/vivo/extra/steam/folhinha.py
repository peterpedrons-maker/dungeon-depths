import sys
from PIL import Image
out,c,*f=sys.argv[1:]; c=int(c); W,H=1920//c,1080//c
im=Image.new('RGB',(1920,H*((len(f)+c-1)//c)))
for i,n in enumerate(f): im.paste(Image.open(n if '.' in n else n+'.jpg').resize((W,H)),((i%c)*W,(i//c)*H))
im.save(out)
