import sys
from PIL import Image
P=sys.argv[1]; f=sys.argv[2].split(','); c=int(sys.argv[3]) if len(sys.argv)>3 else 2
im=[Image.open(P+n+'.png').convert('RGB') for n in f]
w,h=im[0].size
W=Image.new('RGB',(w*c,h*((len(f)+c-1)//c)))
for i,x in enumerate(im): W.paste(x,((i%c)*w,(i//c)*h))
W.save(P+'folha.png')
