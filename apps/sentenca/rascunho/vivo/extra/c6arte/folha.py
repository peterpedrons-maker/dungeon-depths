import sys
from PIL import Image
out,cols=sys.argv[1],int(sys.argv[2]); fs=sys.argv[3:]
im=[Image.open(f).convert('RGB') for f in fs]
w,h=im[0].size; s=min(1,960/w) if cols>1 else 1
W,H=int(w*s),int(h*s)
rows=(len(im)+cols-1)//cols
o=Image.new('RGB',(W*cols,H*rows))
for i,x in enumerate(im): o.paste(x.resize((W,H),Image.NEAREST),((i%cols)*W,(i//cols)*H))
o.save(out)
