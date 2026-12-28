from u import *
from PIL import ImageFont, ImageEnhance
import glob
R='/home/user/dungeon-depths/apps/sentenca/'
F=[g for g in glob.glob(R+'**/mdd-pixel.otf',recursive=True) if 'node_modules' not in g][0]; fo=lambda n: ImageFont.truetype(F,n)
def rgba(fn,k,seed,contorno=2,n=.8,fg=OSSO,ac=BRASA):
    it,W,H,*g=fn(); m=pinta(it,W,H,*g,seed=seed,n=n); a=np.zeros((H,W,4),np.uint8); u=m[0]|m[1]; o=u.copy()
    for _ in range(contorno):
        q=np.pad(o,1); o=q[1:-1,1:-1]|q[:-2,1:-1]|q[2:,1:-1]|q[1:-1,:-2]|q[1:-1,2:]
    a[o]=(*PRETO,255); a[m[0]]=(*fg,255); a[m[1]]=(*ac,255); i=Image.fromarray(a); return i.resize((round(W*k),round(H*k)),0) if k==int(k) else i.resize((round(W*k),round(H*k)),Image.LANCZOS)
def fundo(n,w,h,esc,cx=.5,cy=.5):
    i=Image.open(n).convert('RGB'); r=max(w/i.width,h/i.height); i=i.resize((round(i.width*r),round(i.height*r)),Image.LANCZOS); x=int((i.width-w)*cx); y=int((i.height-h)*cy); return ImageEnhance.Brightness(i.crop((x,y,x+w,y+h))).enhance(esc)
def poe(b,l): b.paste(l,((b.width-l.width)//2,(b.height-l.height)//2),l); return b
if __name__=='__main__':
    f=Image.new('RGB',(1640,1500),PRETO); d=ImageDraw.Draw(f); T=lambda x,y,s: d.text((x,y),s,font=fo(24),fill=(140,130,120))
    a=rgba(linha,3,4,0); f.paste(a,((1640-a.width)//2,20),a)
    q=rgba(quadro,2,6,0); f.paste(q,(90,330),q); T(90,320,'quadrado: 3 x 3, como a face do dado')
    c=poe(fundo('b_mundo_abismo.png',920,430,.62),rgba(linha,1.7,4,2)); f.paste(c,(640,350)); T(640,320,'na capa da loja')
    t=poe(fundo('b_fim_tunel.png',1060,596,.5),rgba(linha,2,4,2)); f.paste(t,(90,860)); T(90,828,'no fim do trailer')
    T(1190,828,'pequeno, na Steam'); y=860
    for w in(231,120):
        h=round(w*87/231); p=poe(fundo('b_mundo_abismo.png',w,h,.45),rgba(linha,(w-14)/496,4,2)); f.paste(p,(1190,y)); y+=h+24
    p=poe(Image.new('RGB',(96,96),BRASA),rgba(quadro,.42,6,0,fg=PRETO,ac=PRETO)); f.paste(p,(1190,y)); 
    f.save('v.png'); f.save('../env/logo_lingua.png')
