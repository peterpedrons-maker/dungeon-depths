import sys
from PIL import Image,ImageDraw
out,W=sys.argv[1],int(sys.argv[2]); fs=sys.argv[3:]
w,h=480,270; im=Image.new('RGB',(W*w,((len(fs)+W-1)//W)*(h+13))); d=ImageDraw.Draw(im)
for i,f in enumerate(fs):
    x,y=(i%W)*w,(i//W)*(h+13); im.paste(Image.open(f).resize((w,h)),(x,y+13)); d.text((x+3,y+1),f.split('/')[-1][:-4],fill='white')
im.save(out,quality=88)
