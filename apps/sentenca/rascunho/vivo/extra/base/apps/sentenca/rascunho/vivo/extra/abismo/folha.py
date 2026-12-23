import sys
from PIL import Image
out,cols,*fs=sys.argv[1:]
cols=int(cols); ims=[Image.open(f).convert('RGB') for f in fs]
w,h=ims[0].size; k=float(960/w) if cols==2 else 1
w2,h2=int(w*k),int(h*k)
S=Image.new('RGB',(w2*cols,h2*((len(ims)+cols-1)//cols)))
for i,m in enumerate(ims): S.paste(m.resize((w2,h2)),((i%cols)*w2,(i//cols)*h2))
S.save(out)
