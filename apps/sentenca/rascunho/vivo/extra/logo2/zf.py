from z import *
from v import fo, fundo, PRETO
from PIL import Image, ImageDraw
def rec(o):
    a=o[...,3]>0; ys=np.where(a.any(1))[0]; xs=np.where(a.any(0))[0]; return Image.fromarray(o[ys[0]:ys[-1]+1,xs[0]:xs[-1]+1])
L1,L2=[rec(np.load(f'z{v}.npy')) for v in(1,2)]
W=1840; f=Image.new('RGB',(W,1560),h('#0a0910')); d=ImageDraw.Draw(f); T=lambda x,y,s,c=(140,130,120),n=24: d.text((x,y),s,font=fo(n),fill=c)
def cola(b,l,w,x=None,y=None,fino=True):
    k=w/l.width; q=l.resize((w,round(l.height*k)),Image.NEAREST if k==int(k) else Image.LANCZOS); x=(b.width-q.width)//2 if x is None else x; y=(b.height-q.height)//2 if y is None else y; b.paste(q,(x,y),q); return b
T(24,40,'1',(255,176,80),56); cola(f,L1,L1.width*3,80,40)
T(24,440,'2',(255,176,80),56); cola(f,L2,L2.width*3,80,440)
t=fundo('b_fim_tunel.png',1060,596,.42); cola(t,L1,820); f.paste(t,(60,900)); T(60,864,'no fim do trailer (o 1)')
T(1170,864,'pequeno, na Steam')
for c,l in enumerate((L1,L2)):
    y=900
    for w in(300,231,120):
        hh=round(w*87/231); q=Image.new('RGB',(w,hh),(14,12,18)); cola(q,l,w-16); f.paste(q,(1170+c*330,y)); y+=hh+24
f.save('zf.png'); f.save('../env/logo_pedra.png')
