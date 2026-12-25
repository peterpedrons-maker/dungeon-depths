import sys
from PIL import Image,ImageDraw
pre,out,c,W,H=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4]),int(sys.argv[5]); n=sys.argv[6].split(',')
S=Image.new('RGB',(W*c,H*((len(n)+c-1)//c)))
for i,q in enumerate(n):
    w=Image.open(f'{pre}_{q}.png').convert('RGB').resize((W,H)); ImageDraw.Draw(w).text((5,5),q,fill=(255,255,0)); S.paste(w,((i%c)*W,(i//c)*H))
S.save(out)
