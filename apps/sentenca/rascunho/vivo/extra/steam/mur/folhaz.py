import glob,sys
from PIL import Image,ImageDraw
P='/tmp/claude-0/s/744101831698/scratchpad/steam/mur/probe/'
fs=sorted(glob.glob(P+sys.argv[1]+'??.jpg')); n=int(sys.argv[2]) if len(sys.argv)>2 else 5
w,h=1920//n,1080//n
im=Image.new('RGB',(1920,((len(fs)+n-1)//n)*h)); d=ImageDraw.Draw(im)
for i,f in enumerate(fs): im.paste(Image.open(f).convert('RGB').resize((w,h),Image.LANCZOS),((i%n)*w,(i//n)*h)); d.text(((i%n)*w+4,(i//n)*h+4),f[-6:-4],fill=(0,255,0))
im.save(P+'z.png'); print(len(fs))
