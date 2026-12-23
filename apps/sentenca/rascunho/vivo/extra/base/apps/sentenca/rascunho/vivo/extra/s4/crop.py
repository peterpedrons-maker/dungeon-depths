import sys
from PIL import Image
a=[(sys.argv[i],eval(sys.argv[i+1])) for i in range(2,len(sys.argv),2)]
W=Image.new('RGB',(1920,540*((len(a)+1)//2)))
for i,(f,(x,y)) in enumerate(a): W.paste(Image.open(f).convert('RGB').crop((x-240,y-135,x+240,y+135)).resize((960,540),0),((i%2)*960,(i//2)*540))
W.save(sys.argv[1])
