# folha.py saida.png colunas larg a.png b.png ...
import sys
from PIL import Image, ImageDraw
out,col,lw=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]); fs=sys.argv[4:]
ims=[Image.open(f).convert('RGB') for f in fs]
h=max(int(i.height*lw/i.width) for i in ims)
n=len(ims); r=-(-n//col)
S=Image.new('RGB',(col*(lw+6)+6,r*(h+6)+6),(30,30,32))
for k,(f,i) in enumerate(zip(fs,ims)):
    i=i.resize((lw,int(i.height*lw/i.width)),Image.NEAREST if lw>=i.width else Image.LANCZOS)
    x,y=6+(k%col)*(lw+6),6+(k//col)*(h+6); S.paste(i,(x,y))
    if '--' not in out: ImageDraw.Draw(S).text((x+4,y+4),f.rsplit('/',1)[-1][:-4],fill=(255,220,90))
S.save(out)
