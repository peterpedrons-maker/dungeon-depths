#!/bin/bash
# fo.sh colunas prefixo... -> f.jpg
cd /tmp/claude-0/s/744101831698/scratchpad/steam/mundo2; W=$1; shift
python3 - "$W" "$@" <<'P'
import sys,glob
from PIL import Image,ImageDraw
W=int(sys.argv[1]); fs=[f for p in sys.argv[2:] for f in sorted(glob.glob(f'probe/{p}*.jpg'))]
w,h=560,315; im=Image.new('RGB',(W*w,((len(fs)+W-1)//W)*(h+13))); d=ImageDraw.Draw(im)
for i,f in enumerate(fs):
    x,y=(i%W)*w,(i//W)*(h+13); im.paste(Image.open(f).resize((w,h)),(x,y+13)); d.text((x+3,y+1),f.split('/')[-1][:-4],fill='white')
im.save('f.jpg',quality=85)
P
