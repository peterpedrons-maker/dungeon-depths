cd /tmp/claude-0/s/744101831698/scratchpad/c6arte/m && node ve2.mjs $1 && python3 -c "
from PIL import Image
i=Image.open('m.ppm').convert('L');w,h=i.size
i=i.crop((int(w*.06),int(h*.04),int(w*.6),h))
pal=[0,14,31,55,95,131,166,235,255]
i=i.point(lambda v:min(pal,key=lambda q:abs(q-v)))
k=1500/i.width
i.resize((1500,int(i.height*k)),Image.NEAREST).save('m.png')"
