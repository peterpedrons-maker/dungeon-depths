# folha de conferencia: le um faceicon.ts, pinta como o facechip.ts. uso: folha.py entrada.ts saida.png
import re,sys
from PIL import Image,ImageOps
COL=['#5be7ff','#c8c3ba','#ff8a3d','#b18cff','#7fffb0','#ff7fb0']
BODY=(42,33,64);B4=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5]
hx=lambda c:tuple(int(c[i:i+2],16) for i in(1,3,5))
bay=lambda x,y:(B4[(y&3)*4+(x&3)]+.5)/16
css=lambda c,k=1:tuple(min(255,round(v*k)) for v in c)
src=open(sys.argv[1]).read();IC={}
for m in re.finditer(r"  (\d): \{\n.*?pal: \{(.*?)\},\s*rows: \[(.*?)\]",src,re.S):
    pal=dict(re.findall(r"(\w): '(#\w+)'",m[2]));rows=re.findall(r"'([^']*)'",m[3])
    assert len(rows)==24 and all(len(r)==24 for r in rows),(m[1],[len(r) for r in rows])
    assert set(''.join(rows))-{'.'}<=set(pal),m[1]
    IC[int(m[1])]=(pal,rows);print(m[1],'cores',len({pal[c] for c in set(''.join(rows))-{'.'}}))
def chip(n,on):
    im=Image.new('RGBA',(32,32));col=hx(COL[n-1]);rim=col if on else (col[0]*.34+34,col[1]*.34+30,col[2]*.34+34)
    for y in range(32):
        for x in range(32):
            ex,ey=min(x,31-x),min(y,31-y);e=min(ex,ey)
            if ex+ey<2: continue
            if e==0 or ex+ey==2:c=(5,4,10)
            elif e==1:c=css(rim,1.12 if x==1 or y==1 else .66)
            elif e==2:c=css(BODY,.45 if x==2 or y==2 else .8)
            else:c=css(BODY,(1 if on else .68)*(1.1-.3*y/32+(.1 if bay(x,y)<.12 else 0)-(.1 if bay(x+2,y+1)<.08 else 0)))
            im.putpixel((x,y),c+(255,))
    pal,rows=IC[n]
    for y,r in enumerate(rows):
        for x,ch in enumerate(r):
            if ch=='.':continue
            c=hx(pal[ch])
            if not on:
                g=(c[0]*.3+c[1]*.59+c[2]*.11)*.62;c=tuple(v*.3+g*.6 for v in c)
            im.putpixel((x+4,y+4),css(c)+(255,))
    return im
W=6*108+12;H=12+108+76+108+76
out=Image.new('RGB',(W,H*2))
for b,bg in enumerate([(20,18,26),(196,178,146)]):
    out.paste(bg,(0,b*H,W,(b+1)*H))
    for i in range(6):
        y=b*H+12;x=12+i*108
        for gray in(0,1):
            for on,s in((1,3),(0,2)):
                im=chip(i+1,on)
                a=im.split()[3]
                if gray: im=im.convert('L').convert('RGBA');im.putalpha(a)
                im=im.resize((32*s,32*s),0);out.paste(im,(x+(3-s)*16,y),im);y+=108 if on else 76
out.resize((W*2,H*4),0).save(sys.argv[2])
