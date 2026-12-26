#!/bin/bash
cd /tmp/claude-0/s/744101831698/scratchpad/finais; rm -f $1_*.png; ../vez.sh timeout 300 node mini.mjs "$@"
python3 - "$1" <<'P'
import sys,glob
from PIL import Image
fs=sorted(glob.glob(sys.argv[1]+'_*.png')); ims=[Image.open(f).convert('RGB') for f in fs]
if ims:
    w,h=ims[0].size; k=2; o=Image.new('RGB',(w*k, (h*k+4)*len(ims)))
    for i,m in enumerate(ims): o.paste(m.resize((w*k,h*k),0),(0,i*(h*k+4)))
    o.save(sys.argv[1]+'.png'); print(o.size)
P
