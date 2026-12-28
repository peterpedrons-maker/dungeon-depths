import sys
from PIL import Image
P='/tmp/claude-0/s/744101831698/scratchpad/steam/fim/probe/'
f=sys.argv[2:]
im=Image.new('RGB',(1920,((len(f)+2)//3)*360))
for i,n in enumerate(f): im.paste(Image.open(P+n+'.jpg').convert('RGB').resize((640,360),Image.LANCZOS),((i%3)*640,(i//3)*360))
im.save(P+sys.argv[1]+'.png')
