import sys
from PIL import Image, ImageDraw
# folha.py saida k vistas fase1 fase2 [suf] [larg]
out,k,vs,f1,f2=sys.argv[1:6]; suf=sys.argv[6] if len(sys.argv)>6 else ''; W=int(sys.argv[7]) if len(sys.argv)>7 else 800
fs=[f1] if f2=='-' else [f1,f2]
rows=[]
vs=vs.split(',')
if f2=='-':
    cells=[(f1,v) for v in vs]; cols=2
else: cells=[(f,v) for v in vs for f in fs]; cols=2
ims=[Image.open(f'bruto/{f}_{k}{v}{suf}.png').convert('RGB') for f,v in cells]
h=int(ims[0].height*W/ims[0].width); n=(len(ims)+1)//2
S=Image.new('RGB',(W*2+6,(h+6)*n),(200,200,200))
for i,im in enumerate(ims): S.paste(im.resize((W,h),Image.LANCZOS),((i%2)*(W+6),(i//2)*(h+6)))
S.save(out,quality=90)
