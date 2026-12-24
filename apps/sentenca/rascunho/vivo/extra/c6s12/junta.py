from PIL import Image
import glob,sys
D='/tmp/claude-0/s/744101831698/scratchpad/c6s12/'
fs=sorted(glob.glob(D+'f/'+sys.argv[1]+'_*.png'));w,h=Image.open(fs[0]).size
im=Image.new('RGB',(w*2,h*((len(fs)+1)//2)))
for i,f in enumerate(fs): im.paste(Image.open(f).resize((w,h)),((i%2)*w,(i//2)*h)); print(f)
im.save(D+sys.argv[1]+'.png')
