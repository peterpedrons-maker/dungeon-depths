import sys,glob,os
from PIL import Image,ImageDraw
pre,cols,out=sys.argv[1],int(sys.argv[2]),sys.argv[3]
D='/tmp/claude-0/s/744101831698/scratchpad/sec/'
fs=sorted(glob.glob(f'{D}{pre}_*.png')); a=[Image.open(f).convert('RGB') for f in fs]; w,h=a[0].size
r=-(-len(a)//cols); S=Image.new('RGB',(cols*(w+4),r*(h+18)),'#222'); d=ImageDraw.Draw(S)
for i,x in enumerate(a):
  X,Y=(i%cols)*(w+4)+2,(i//cols)*(h+18); S.paste(x,(X,Y+16)); d.text((X+4,Y+3),os.path.basename(fs[i])[len(pre)+4:-4],fill='#fd6')
S.save(D+out)
