import sys
from PIL import Image
P='/tmp/claude-0/s/744101831698/scratchpad/steam/fim/probe/'
f=sys.argv[2:]
im=Image.new('RGB',(1920,((len(f)+1)//2)*540))
for i,n in enumerate(f): im.paste(Image.open(P+n+'.jpg').convert('RGB').resize((960,540),Image.LANCZOS),((i%2)*960,(i//2)*540))
im.save(P+sys.argv[1]+'.png')
