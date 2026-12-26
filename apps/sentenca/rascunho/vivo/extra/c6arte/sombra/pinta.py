import json,math,sys
from PIL import Image,ImageDraw
d=json.load(open(sys.argv[1])); I=d['idx']; W=300; H=420
im=Image.new('L',(W*8,H*((len(d['out'])+7)//8)),225); 
for k,o in enumerate(d['out']):
    p=o['pos']; a=math.radians(o['vista']); t=Image.new('L',(W*2,H*2),225); dr=ImageDraw.Draw(t)
    q=[(W+ (p[i*3]*math.cos(a)-p[i*3+2]*math.sin(a))*420, H*2-30-p[i*3+1]*420) for i in range(o['n'])]
    for i in range(0,len(I),3): dr.polygon([q[I[i]],q[I[i+1]],q[I[i+2]]],fill=40)
    t=t.resize((W,H),Image.LANCZOS); ImageDraw.Draw(t).text((8,4),o['nome'],fill=0); im.paste(t,(W*(k%8),H*(k//8)))
    if k<2: print(o['n'], max(y for y in p[1::3][:o['n']]), min(p[1::3][:o['n']]))
im.save(sys.argv[2])
