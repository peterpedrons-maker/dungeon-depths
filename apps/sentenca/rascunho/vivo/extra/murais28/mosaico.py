import sys
from PIL import Image
S='/tmp/claude-0/s/744101831698/scratchpad/murais28/'
out=sys.argv[1]; n=sys.argv[2:]
ims=[Image.open(S+'jogo/probe/'+k+'.jpg') for k in n]
W=max(1,min(2,len(ims))); w,h=(960,540) if len(ims)<=2 else (800,450)
c=Image.new('RGB',(W*w,((len(ims)+W-1)//W)*h))
for i,m in enumerate(ims): c.paste(m.resize((w,h),0 if False else 1),((i%W)*w,(i//W)*h))
c.save(S+out)
