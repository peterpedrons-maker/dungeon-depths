import os,sys
from PIL import Image,ImageDraw
D='/tmp/claude-0/s/744101831698/scratchpad/filme5/'
FQ=open(D+'fq_atual').read().strip()+'/'
p,a,b,cx0,cy0,cx1,cy1,cols,w=sys.argv[1],*map(int,sys.argv[2:])
fs=sorted([f for f in os.listdir(D+FQ) if f.startswith(p)],key=lambda f:float(f[4:-4]))[a:b]
h=w*(cy1-cy0)//(cx1-cx0); r=(len(fs)+cols-1)//cols
o=Image.new('RGB',(cols*(w+3),r*(h+3)))
for i,f in enumerate(fs):
    im=Image.open(D+FQ+f).convert('RGB').crop((cx0,cy0,cx1,cy1)).resize((w,h),Image.LANCZOS); ImageDraw.Draw(im).text((3,3),str(a+i),fill=(255,200,80)); o.paste(im,((i%cols)*(w+3),(i//cols)*(h+3)))
o.save(D+'s.png'); print(o.size)
