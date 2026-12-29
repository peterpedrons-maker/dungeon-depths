import glob,sys
from PIL import Image
P='/tmp/claude-0/s/744101831698/scratchpad/loja2/'
fs=[f for b in sys.argv[2:] for f in sorted(glob.glob(P+b+'/probe/*.jpg'))]
im=Image.new('RGB',(4*500,((len(fs)+3)//4)*281))
for i,f in enumerate(fs): im.paste(Image.open(f).resize((500,281)),((i%4)*500,(i//4)*281))
im.save(P+sys.argv[1]); print([f[len(P):].replace('probe/','') for f in fs])
