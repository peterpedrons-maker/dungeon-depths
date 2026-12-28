from x import *
from zf import rec, cola
L=rec(np.load('x.npy')); V=rec(np.load('z1.npy'))
W=1900; f=Image.new('RGB',(W,1330),h('#0a0910')); d=ImageDraw.Draw(f); T=lambda x,y,s,c=(140,130,120),n=24: d.text((x,y),s,font=fo(n),fill=c)
cola(f,L,L.width*3,(W-L.width*3)//2,30)
T(60,420,'a letra que o jogo usa nos textos'); f.paste(Image.new('RGB',(840,150),(20,17,24)),(60,460)); T(100,487,'SENTENÇA',(236,226,203),100)
T(960,420,'a anterior, para comparar'); cola(f,V,840,960,462)
t=fundo('b_fim_tunel.png',1060,596,.42); cola(t,L,820); f.paste(t,(60,700)); T(60,664,'no fim do trailer')
T(1180,664,'pequeno, na Steam'); y=700
for w in(462,231,120):
    hh=round(w*87/231); q=Image.new('RGB',(w,hh),(16,14,20)); cola(q,L,w-20); f.paste(q,(1180,y)); y+=hh+26
f.save('xf.png'); f.save('../env/logo_letra_do_jogo.png')
