# zoom.py plano cx0 cy0 cx1 cy1 cols larg quadros...
import os,sys
from PIL import Image,ImageDraw
D='/tmp/claude-0/s/744101831698/scratchpad/filme5/'
FQ=open(D+'fq_atual').read().strip()+'/'
p=sys.argv[1]; x0,y0,x1,y1,cols,w=map(int,sys.argv[2:8]); qs=list(map(int,sys.argv[8].split(',')))
fs=sorted([f for f in os.listdir(D+FQ) if f.startswith(p)],key=lambda f:float(f[4:-4]))
h=w*(y1-y0)//(x1-x0); r=(len(qs)+cols-1)//cols
o=Image.new('RGB',(cols*(w+3),r*(h+3)))
for i,q in enumerate(qs):
    im=Image.open(D+FQ+fs[q]).convert('RGB').crop((x0,y0,x1,y1)).resize((w,h),Image.LANCZOS); ImageDraw.Draw(im).text((3,3),str(q),fill=(255,200,80)); o.paste(im,((i%cols)*(w+3),(i//cols)*(h+3)))
o.save(D+'z.png'); print(o.size)
