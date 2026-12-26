import sys,glob
from PIL import Image
pre,cols,out=sys.argv[1],int(sys.argv[2]),sys.argv[3]
fs=sorted(glob.glob(f'/tmp/claude-0/s/744101831698/scratchpad/rec/{pre}_*_*.png'))
a=[Image.open(f).convert('RGB') for f in fs]; w,h=a[0].size
r=-(-len(a)//cols); S=Image.new('RGB',(cols*(w+4),r*(h+4)),'white')
for i,x in enumerate(a): S.paste(x,((i%cols)*(w+4)+2,(i//cols)*(h+4)+2))
S.save(f'/tmp/claude-0/s/744101831698/scratchpad/rec/{out}')
