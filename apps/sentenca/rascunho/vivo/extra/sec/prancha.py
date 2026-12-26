import sys,json,glob
from PIL import Image,ImageDraw
d,out,cols=sys.argv[1],sys.argv[2],int(sys.argv[3]); sel=sys.argv[4] if len(sys.argv)>4 else None
fs=sorted(glob.glob(d+'/0*.*')); n=json.load(open(d+'/nomes.json')); it=list(zip(fs,n))
if sel: a,b=map(int,sel.split('-')); it=it[a:b]
w,h=Image.open(fs[0]).size; s=min(1,(2400/cols)/w); W,H=int(w*s),int(h*s)
R=(len(it)+cols-1)//cols; I=Image.new('RGB',(cols*(W+4),R*(H+16)),(30,30,30)); D=ImageDraw.Draw(I)
for i,(f,t) in enumerate(it):
    x,y=(i%cols)*(W+4),(i//cols)*(H+16); D.text((x+3,y+2),t,fill=(255,230,120)); I.paste(Image.open(f).resize((W,H),0 if s==1 else 2),(x,y+14))
I.save(out); print(I.size,len(it))
