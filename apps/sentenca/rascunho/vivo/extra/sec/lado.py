import sys,glob
from PIL import Image
p=sys.argv[1]; fs=sorted(glob.glob(p+'_*.png'))[:int(sys.argv[3]) if len(sys.argv)>3 else 6]
I=Image.new('RGB',(2*1000,((len(fs)+1)//2)*450))
for i,f in enumerate(fs): im=Image.open(f).convert('RGB').resize((1000,562),0).crop((0,56,1000,506)); I.paste(im,((i%2)*1000,(i//2)*450))
I.save(sys.argv[2])
