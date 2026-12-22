import sys
from PIL import Image, ImageDraw
k,ns,out=sys.argv[1:4]; W,H=760,428
s=Image.new('RGB',(W*4+12,H*((len(ns)+1)//2)),(255,0,255))
for i,n in enumerate(ns):
    for j,f in enumerate(('antes','depois')):
        m=Image.open(f'bruto/{f}_{k}{n}.png').convert('RGB').resize((W,H),Image.LANCZOS); ImageDraw.Draw(m).text((6,6),f'{f[0]} {k}{n}',fill='white')
        s.paste(m,((i%2)*(2*W+12)+j*W,(i//2)*H))
s.save(out,quality=88)
