import sys
from PIL import Image, ImageDraw
fase,k,ns=sys.argv[1],sys.argv[2],sys.argv[3]
out=sys.argv[4]; cols=2; W=960
import os
ims=[Image.open(f'bruto/{fase}_{k}{n}.png').convert('RGB').resize((W,540),Image.LANCZOS) for n in ns]
r=(len(ims)+1)//2
s=Image.new('RGB',(W*2,540*r))
for i,m in enumerate(ims):
    ImageDraw.Draw(m).text((8,8),f'{k}{ns[i]}',fill='white'); s.paste(m,((i%2)*W,(i//2)*540))
s.save(out,quality=88)
