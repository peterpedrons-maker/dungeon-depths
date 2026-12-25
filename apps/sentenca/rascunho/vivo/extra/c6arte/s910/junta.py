import sys
from PIL import Image
pre=sys.argv[1]; L=sys.argv[2].split(','); out=sys.argv[3]
im=Image.new('RGB',(1920,540*((len(L)+1)//2)))
for i,q in enumerate(L): im.paste(Image.open(f'{pre}_{q}.png').convert('RGB').resize((960,540)),((i%2)*960,(i//2)*540))
im.save(out)
