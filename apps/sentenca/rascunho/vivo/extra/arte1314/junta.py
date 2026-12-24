import sys
from PIL import Image
o,*f=sys.argv[1:]
n=len(f); c=2 if n<=4 else 3
ims=[Image.open(x).convert('RGB') for x in f]
w=1920//c; h=int(w*ims[0].height/ims[0].width)
W=Image.new('RGB',(w*c,h*((n+c-1)//c)))
for i,m in enumerate(ims): W.paste(m.resize((w,h),Image.LANCZOS if m.width>w else 0),((i%c)*w,(i//c)*h))
W.save(o)
