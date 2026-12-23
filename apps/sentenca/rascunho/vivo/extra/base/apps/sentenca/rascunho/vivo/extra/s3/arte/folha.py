import sys
from PIL import Image
out,*fs=sys.argv[1:]
ims=[Image.open(f).convert('RGB') for f in fs]
w=960;ims=[i.resize((w,int(i.height*w/i.width))) for i in ims]
c=2;h=ims[0].height
S=Image.new('RGB',(c*w,((len(ims)+1)//2)*h))
for k,i in enumerate(ims):S.paste(i,((k%c)*w,(k//c)*h))
S.save(out)
