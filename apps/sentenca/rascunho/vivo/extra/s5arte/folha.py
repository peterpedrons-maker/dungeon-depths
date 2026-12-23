import sys
from PIL import Image, ImageDraw
# folha.py saida largura cols arquivos...
out, w, cols, fs = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), sys.argv[4:]
ims=[]
for f in fs:
    i=Image.open(f).convert('RGB'); i=i.resize((w, i.height*w//i.width), Image.LANCZOS if i.width>w else Image.NEAREST); ImageDraw.Draw(i).text((4,4),f.split('/')[-1],fill=(255,255,0)); ims.append(i)
h=max(i.height for i in ims); rows=-(-len(ims)//cols)
s=Image.new('RGB',(w*cols,h*rows))
for k,i in enumerate(ims): s.paste(i,((k%cols)*w,(k//cols)*h))
s.save(out)
