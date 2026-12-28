from z import *
from PIL import ImageFont
import re,sys
FT='/home/user/dungeon-depths/apps/sentenca/public/fonts/mdd-pixel.otf'
def grade_atual():
    L=re.findall(r"'([.ogyr]{70,})'",open('/home/user/dungeon-depths/apps/sentenca/src/ui/logo.ts').read())
    a=np.array([[c=='o' for c in r] for r in L]); a=a[:,:np.where(a.any(0))[0][-1]+1]
    A_=['...oooo...','..oooooo..','..oo..oo..','..oo..oo..','.oo....oo.','.oo....oo.','.oooooooo.','oooooooooo','oo......oo','oo......oo','oo......oo','','','']
    A_=np.array([[c=='o' for c in r.ljust(10,'.')] for r in A_]); return np.concatenate([a,np.zeros((14,2),bool),A_],1),11
def grade_fonte():
    f=ImageFont.truetype(FT,10); i=Image.new('L',(80,20)); ImageDraw.Draw(i).text((4,4),'SENTENÇA',font=f,fill=255); i=i.crop(i.getbbox()); a=np.asarray(i)>127
    print('\n'.join(''.join('#' if v else '.' for v in r) for r in a)); return a,7
def faz(g,linhas,k,b,fendas=(),com=True):
    m0=np.kron(g,np.ones((k,k),bool)); W=m0.shape[1]+110; Hh=150; y0=22; x=14; m=np.zeros((Hh,W),bool); m[y0:y0+m0.shape[0],x:x+m0.shape[1]]=m0
    alt=linhas*k
    p=pedra(m,y0,[[(x+a,c) for a,c in q] for q in fendas],b=b); o=bloco(p,m)
    D=dado(); dx=x+m0.shape[1]-6; dy=y0+alt+9-D.shape[0]+20; (poe(o,D,dx,dy) if com else None); xs=np.where((o[...,3]>0).any(0))[0]; return o[:,:xs[-1]+15]
if __name__=='__main__':
    ga,la=grade_atual(); gf,lf=grade_fonte()
    r=[faz(ga,la,6,3),faz(gf,lf,10,3)]; ims=[]
    for n,o in zip(('w1','w2'),r): np.save(n+'.npy',o); print(o.shape); ims.append(cena(o,3,o.shape[1]//2,60))
    W=max(i.width for i in ims); f=Image.new('RGB',(W,sum(i.height for i in ims)),h('#0a0910')); y=0
    for i in ims: f.paste(i,(0,y)); y+=i.height
    f.save('ww.png')
