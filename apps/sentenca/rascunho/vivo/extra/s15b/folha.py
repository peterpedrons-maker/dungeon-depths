import sys
from PIL import Image
n=sys.argv[2:]; W=Image.new('RGB',(640*3,360*((len(n)+2)//3)))
for k,x in enumerate(n): W.paste(Image.open(x).convert('RGB').resize((640,360)),((k%3)*640,(k//3)*360))
W.save(sys.argv[1])
