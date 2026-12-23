import sys
from PIL import Image
out,cols,w=sys.argv[1],int(sys.argv[2]),int(sys.argv[3])
ims=[Image.open(f).convert('RGB') for f in sys.argv[4:]]
ims=[i.resize((w,i.height*w//i.width),Image.LANCZOS) for i in ims]
h=ims[0].height
rows=-(-len(ims)//cols)
s=Image.new('RGB',(w*cols,h*rows))
for k,i in enumerate(ims): s.paste(i,((k%cols)*w,(k//cols)*h))
s.save(out)
