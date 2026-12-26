import sys,glob
from PIL import Image,ImageChops
for a in sorted(glob.glob(sys.argv[1]+'/*_antes.png')):
    A=Image.open(a).convert('RGB');B=Image.open(a.replace('_antes','_depois')).convert('RGB')
    d=ImageChops.difference(A,B).convert('L').point(lambda v:255 if v>6 else 0); n=sum(1 for v in d.getdata() if v); print(a.split('/')[-1],n,d.getbbox())
