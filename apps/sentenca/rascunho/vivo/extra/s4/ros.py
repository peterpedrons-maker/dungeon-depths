import sys
from PIL import Image
ELA={'4a3a7a','7a5ab0','b18cff','4a1020','a02840','ff4d6d','7fffb0'}
for f in sys.argv[1:]:
    im=Image.open(f).convert('RGB').resize((320,180),0) if 0 else Image.open(f).convert('RGB')
    w,h=im.size;d={}
    px=im.load()
    for y in range(1,h,3):
        for x in range(1,w,3):
            r,g,b=px[x,y]
            if (r>1.5*g+12 and b>g+4 and r>50) or (b>1.45*g+25 and r>1.1*g+10 and b>90): d.setdefault('%02x%02x%02x'%(r,g,b),[]).append((x,y))
    print(f,{k:(len(v),v[:6]) for k,v in d.items()})
