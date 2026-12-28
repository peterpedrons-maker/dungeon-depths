import sys; from PIL import Image, ImageDraw, ImageFont
import numpy as np
for s in (8,10,11,12,14,16,20,22,24,32):
    f=ImageFont.truetype(sys.argv[1],s); i=Image.new('L',(300,60)); ImageDraw.Draw(i).text((4,4),'SENTENÇA',font=f,fill=255); a=np.asarray(i); print(s,sorted(set(a.ravel()))[:4],len(set(a.ravel())),i.getbbox())
f=ImageFont.truetype(sys.argv[1],int(sys.argv[2])); i=Image.new('L',(300,60)); ImageDraw.Draw(i).text((4,4),'SENTENÇA',font=f,fill=255); a=np.asarray(i.crop(i.getbbox()))
print('\n'.join(''.join('#' if v>127 else '.' for v in r) for r in a))
