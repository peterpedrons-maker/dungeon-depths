from PIL import Image, ImageDraw, ImageFont
import colorsys, glob
INK=(5,4,10); BODY=(42,33,64); GOLD=(212,172,78)
COL={1:(91,231,255),2:(217,160,102),3:(255,138,61),4:(177,140,255),5:(127,255,176),6:(255,127,176)}
k=lambda c,f:tuple(max(0,min(255,round(v*f))) for v in c)
def novo(n=24): return Image.new('RGBA',(n,n),(0,0,0,0))
def rows(im,y0,rs,c):
    for i,r in enumerate(rs):
        if r is None: continue
        for a,b in (r if isinstance(r,list) else [r]):
            for x in range(a,b+1): im.putpixel((x,y0+i),c+(255,))
def cubo(im,x,y,s,c,ghost=0):
    # um dado pequeno: corpo escuro, filete na cor, dois pontos
    for j in range(s):
        for i in range(s):
            if (i in(0,s-1)) and (j in(0,s-1)): continue
            e=i in(0,s-1) or j in(0,s-1)
            if ghost:
                if e and (i+j+ghost)%2==0: im.putpixel((x+i,y+j),k(c,.75 if ghost==1 else .5)+(255,))
            else: im.putpixel((x+i,y+j),(c if e else (26,22,38))+(255,))
    if not ghost:
        m=s//2
        for dx,dy in((-2,-2),(0,0),(1,1)) if s>7 else ((0,0),): im.putpixel((x+m+dx,y+m+dy),k(c,1.2)+(255,))
def contorno(im):
    o=im.copy(); n=im.size[0]
    for y in range(n):
        for x in range(n):
            if im.getpixel((x,y))[3]==0 and any(0<=x+a<n and 0<=y+b<n and im.getpixel((x+a,y+b))[3] for a,b in((1,0),(-1,0),(0,1),(0,-1))): o.putpixel((x,y),INK+(255,))
    return o
def icone(f):
    im=novo(); c=COL[f]
    if f==3:
        rows(im,2,[(12,12),(11,13),(11,14),(10,14),(9,15),[(6,6),(9,15)],[(6,7),(9,16)],[(5,16)],(5,17),(4,18),(4,18),(4,19),(4,19),(4,19),(5,19),(5,18),(6,18),(7,17),(9,15)],(214,72,28))
        rows(im,6,[(12,12),(11,13),(11,13),(10,14),(9,14),(8,15),(7,16),(6,16),(6,17),(6,17),(7,17),(7,16),(8,15),(9,14)],c)
        rows(im,11,[(12,12),(11,13),(10,14),(9,14),(9,15),(9,15),(9,14),(10,13)],(255,211,107)); rows(im,15,[(12,12),(11,13),(11,13)],(255,246,210))
    elif f==2:
        rows(im,2,[(9,14),(8,15),[(8,9),(14,15)],[(8,9),(14,15)],(9,14)],k(c,.95)); rows(im,7,[(8,15),(7,16)],k(c,.62))
        rows(im,9,[(6,17),(6,17),(5,18),(5,18),(5,18),(4,19),(4,19),(4,19),(3,20),(3,20),(3,20)],k(c,.8))
        for i,(a,b) in enumerate([(6,17),(6,17),(5,18),(5,18),(5,18),(4,19),(4,19),(4,19),(3,20),(3,20)]):
            for x in(a,a+1): im.putpixel((x,9+i),k(c,1.22)+(255,))
            for x in(b-1,b): im.putpixel((x,9+i),k(c,.5)+(255,))
        for x in range(4,21): im.putpixel((x-1 if x<21 else 20,19),k(c,.45)+(255,))
        rows(im,12,[(10,13),None,None,(10,13)],k(c,.35))
    elif f==1:
        cubo(im,2,2,11,c,2); cubo(im,6,6,11,c,1); cubo(im,10,10,12,c)
    elif f==4:
        cubo(im,1,1,10,c); cubo(im,13,13,10,k(c,.8))
        W=(238,228,255)
        rows(im,3,[(17,17),(17,18),(13,19),(13,20),(17,19),(17,18),(17,17)],W); rows(im,6,[(19,20),(19,20),(19,20),(19,20)],W)
        rows(im,14,[(6,6),(5,6),(4,10),(3,10),(4,6),(5,6),(6,6)],W); rows(im,13,[(3,4),(3,4)],W)
    elif f==5:
        cubo(im,12,5,11,c)
        for y,a in((6,7),(9,3),(12,5),(15,8)):
            for x in range(a,11): im.putpixel((x,y),(c if x>a+2 else k(c,.55))+(255,))
        rows(im,18,[(1,22),(1,22)],k(c,.7)); [im.putpixel((x,18),(235,255,242,255)) for x in range(2,22,3)]
    else:
        for y in range(1,23):
            for x in range(9,16): im.putpixel((x,y),((92,84,104) if (y%6==0 or (x+(y//6)*3)%7==0) else (150,140,160))+(255,))
        for i in range(12):
            for j in range(10):
                x,y=1+i,7+j; e=i==0 or j in(0,9)
                if x<9: im.putpixel((x,y),(c if e else (26,22,38))+(255,))
        for x,y in((4,10),(6,13)): im.putpixel((x,y),(255,220,235,255))
        for y in range(6,18):
            for x in range(9,16): im.putpixel((x,y),(0,0,0,0))
            im.putpixel((9,y),c+(255,)); im.putpixel((15,y),c+(255,))
        for x in range(9,16): im.putpixel((x,6),c+(255,)); im.putpixel((x,17),c+(255,))
        rows(im,8,[(18,18),(18,19),(17,20),(17,21),(17,20),(18,19),(18,18)],(255,220,235)); rows(im,11,[(10,20)],(255,220,235))
    return contorno(im)
def placa(f,S=32,on=True,tam=24):
    im=Image.new('RGBA',(S,S),(0,0,0,0)); L=S-1; c=COL[f]; g=c if on else (110,100,92)
    for y in range(S):
        for x in range(S):
            ex,ey=min(x,L-x),min(y,L-y)
            if ex+ey<2: continue
            e=min(ex,ey)
            q=INK if e==0 or (ex+ey==2) else (k(g,1.1 if (x<=1 or y<=1) else .65) if e==1 else (k(BODY,.5) if e==2 and(x==2 or y==2) else k(BODY,(1.1-.3*y/S)*(1 if on else .7))))
            im.putpixel((x,y),q+(255,))
    ic=icone(f)
    if not on: ic=Image.blend(ic,Image.merge('RGBA',[ic.convert('L').point(lambda v:v*.62)]*3+[ic.getchannel('A')]),.55)
    im.alpha_composite(ic,((S-24)//2,(S-24)//2)); return im
up=lambda im,z:im.resize((im.width*z,im.height*z),0)
F=ImageFont.truetype(sorted(glob.glob('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf')+glob.glob('/usr/share/fonts/**/*Bold.ttf',recursive=True))[0],25)
def painel(base,tit): 
    q=Image.new('RGBA',(1280,770),(14,12,20,255)); q.paste(base,(0,50)); ImageDraw.Draw(q).text((16,10),tit,font=F,fill=(255,226,160)); return q
def tinge(base,f):
    b=base.copy(); p=b.load(); c=COL[f]
    for y in range(330,625):
        for x in range(755,1065):
            r,g,bb=p[x,y][:3]; h,s,v=colorsys.rgb_to_hsv(r/255,g/255,bb/255)
            if .05<h<.17 and s>.42 and v>.36:
                if 868<x<1022 and 470<y<592: continue # (o rosto continua em ouro)
                p[x,y]=k(c,.25+v*.95)+(255,)
    return b
fogo=Image.open('lv_3.png').convert('RGBA'); peso=Image.open('lv_2.png').convert('RGBA')
def fila(b,f,x1=1256,y1=696):
    x=x1
    for n in(6,5,4,3,2,1):
        on=n==f; q=up(placa(n,32,on),3 if on else 2); x-=q.width; b.alpha_composite(q,(x,y1-q.height)); x-=6
hoje=fogo.copy(); ch=Image.open('link_3.png').convert('RGBA').crop((1206,646,1266,706)); hoje.alpha_composite(ch,(1206,646))
a=fogo.copy(); a.alpha_composite(up(placa(3),3),(1160,600))
b=peso.copy(); fila(b,2)
cc=tinge(peso,2); dd=tinge(fogo,3); 
Q=[painel(hoje,'HOJE: losango igual para todas, só muda a cor'),painel(a,'1. DESENHO DO PODER no lugar do símbolo'),painel(b,'2. FILEIRA que abre na troca (a escolhida cresce)'),painel(dd,'3. O PRÓPRIO DADO muda de cor na mão')]
o=Image.new('RGBA',(2570,1550),(0,0,0,255))
for i,q in enumerate(Q): o.paste(q,((i%2)*1290,(i//2)*780))
o.convert('RGB').save('ideias.png')
# os seis desenhos, grandes
N=['Eco','Peso','Fogo','Troca','Deslizar','Atravessar']; w=Image.new('RGBA',(1500,300),(24,20,32,255)); d=ImageDraw.Draw(w)
for i in range(6): w.alpha_composite(up(placa(i+1),7),(14+i*248,10)); d.text((14+i*248+112,245),N[i],font=F,fill=COL[i+1],anchor='mt')
w.convert('RGB').save('seis.png')
