import sys,glob,re
from PIL import Image
p,c,out=sys.argv[1],int(sys.argv[2]),sys.argv[3]
fs=sorted(glob.glob(p+'_*.png'),key=lambda f:int(re.findall(r'_(\d+)\.png',f)[0]))
im=[Image.open(f).convert('RGB') for f in fs]; w,h=im[0].size
o=Image.new('RGB',(w*c,h*((len(im)+c-1)//c))); [o.paste(i,(w*(k%c),h*(k//c))) for k,i in enumerate(im)]; o.save(out)
