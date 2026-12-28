from x import *
from zf import rec, cola
L=rec(np.load('x.npy')); N=rec(np.load('xn.npy')); W=1900
f=Image.new('RGB',(W,1500),h('#0a0910')); d=ImageDraw.Draw(f); T=lambda x,y,s,c=(140,130,120),n=24: d.text((x,y),s,font=fo(n),fill=c)
t=Image.open('tit1.png').convert('RGB'); a=cola(t.copy(),N,N.width*2 if N.width*2<1100 else 800,y=30); 
k=800
a=cola(t.copy(),N,k,y=34); b=cola(t.copy(),L,round(k*L.width/N.width),y=34)
T(30,14,'só o nome',(255,176,80),32); T(970,14,'nome e dado',(255,176,80),32)
f.paste(a.resize((910,512),Image.LANCZOS),(30,60)); f.paste(b.resize((910,512),Image.LANCZOS),(960,60))
u=fundo('b_fim_tunel.png',1280,720,.42)
a=cola(u.copy(),N,860); b=cola(u.copy(),L,round(860*L.width/N.width))
f.paste(a.resize((910,512),Image.LANCZOS),(30,600)); f.paste(b.resize((910,512),Image.LANCZOS),(960,600))
for x,l in((30,N),(960,L)):
    X=x
    for w in(462,231,120):
        hh=round(w*87/231); q=Image.new('RGB',(w,hh),(16,14,20)); cola(q,l,w-20); f.paste(q,(X,1190)); X+=w+24
T(30,1140,'pequeno, na Steam')
f=f.crop((0,0,W,1400)); f.save('nf.png'); f.save('../env/logo_com_e_sem_dado.png')
