cd /tmp/claude-0/s/744101831698/scratchpad/c6arte/m && node ve.mjs && python3 -c "
from PIL import Image
i=Image.open('m.ppm');i.resize((i.width*2,i.height*2),Image.LANCZOS).save('m.png')"
