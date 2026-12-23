import sys
from PIL import Image, ImageDraw
out=sys.argv[1]; cols=int(sys.argv[2]); fs=sys.argv[3:]
ims=[Image.open(f'bruto/{f}.png').convert('RGB') for f in fs]
w=int(1900/cols); h=int(w*ims[0].height/ims[0].width)
rows=-(-len(ims)//cols)
S=Image.new('RGB',(w*cols,rows*(h+16)))
d=ImageDraw.Draw(S)
for k,im in enumerate(ims):
    x,y=(k%cols)*w,(k//cols)*(h+16)
    S.paste(im.resize((w-4,h),Image.LANCZOS),(x,y+16)); d.text((x+4,y+2),fs[k],fill=(255,255,255))
S.save(out)
