import sys
from PIL import Image
pre,ks,out,c=sys.argv[1],sys.argv[2].split(','),sys.argv[3],int(sys.argv[4])
im=[Image.open(f'{pre}_{k}.png') for k in ks];w,h=im[0].size
o=Image.new('RGB',(w*c,h*((len(im)+c-1)//c)))
for i,m in enumerate(im): o.paste(m,((i%c)*w,(i//c)*h))
o.save(out)
