import sys,glob
from PIL import Image
W=int(sys.argv[2]); fs=[f for p in sys.argv[3:] for f in sorted(glob.glob(f'/tmp/claude-0/s/744101831698/scratchpad/steam/out/probe/{p}*.jpg'))]
w,h=(1920//W),(1080//W)
im=Image.new('RGB',(W*w,((len(fs)+W-1)//W)*h))
for i,f in enumerate(fs): im.paste(Image.open(f).resize((w,h)),((i%W)*w,(i//W)*h))
im.save('/tmp/claude-0/s/744101831698/scratchpad/steam/'+sys.argv[1])
