import json,sys
from PIL import Image,ImageDraw
D='/tmp/claude-0/s/744101831698/scratchpad/finais/'
s=sys.argv[1]; cols=int(sys.argv[2]) if len(sys.argv)>2 else 3
o=json.load(open(D+s+'.json')); im=[Image.open(f).convert('RGB') for f,_ in o]
w,h=im[0].size; rows=-(-len(im)//cols)
S=Image.new('RGB',(cols*w,rows*(h+16)),(30,30,30)); d=ImageDraw.Draw(S)
for i,m in enumerate(im):
  x,y=(i%cols)*w,(i//cols)*(h+16); S.paste(m,(x,y+16)); d.text((x+4,y+2),o[i][1],fill=(255,255,120))
S.save(D+s+'.png'); print(S.size)
