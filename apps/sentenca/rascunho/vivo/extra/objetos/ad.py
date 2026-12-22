from PIL import Image, ImageDraw, ImageFont
import os, sys
F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',26)
def folha(k,titulo,vs,perto,cel,out):
    W,H=880,495; linhas=len(vs)+ (len(perto)+1)//2 + 1
    s=Image.new('RGB',(W*2+12,60+len(vs)*(H+8)+40+((len(perto)+1)//2)*(H+8)+40+415),(18,18,18)); d=ImageDraw.Draw(s)
    d.text((14,14),titulo+': antes (esquerda) e depois (direita)',fill='white',font=F); y=60
    def im(n,w,h): return Image.open(f'bruto/{n}.png').convert('RGB').resize((w,h),Image.LANCZOS)
    for v in vs:
        s.paste(im(f'antes_{k}{v}',W,H),(0,y)); s.paste(im(f'depois_{k}{v}',W,H),(W+12,y)); y+=H+8
    d.text((14,y+4),'de perto (depois)',fill='white',font=F); y+=40
    for i,v in enumerate(perto):
        s.paste(im(f'depois_{k}{v}',W,H),((i%2)*(W+12),y)); 
        if i%2: y+=H+8
    if len(perto)%2: y+=H+8
    d.text((14,y+4),'celular 844 x 390: antes e depois',fill='white',font=F); y+=40
    s.paste(im(f'antes_{k}{cel}_cel',W,407),(0,y)); s.paste(im(f'depois_{k}{cel}_cel',W,407),(W+12,y))
    s.save(out,quality=90)
folha('v','2 · Na Fila','1625','ACDEBF','1','antes_depois_02_na_fila.jpg')
folha('c','7 · Atrás das Grades','12346','ABGHEF','1','antes_depois_07_atras_das_grades.jpg')
folha('b','9 · Os Banhos Secos','123587','ABCDEF','1','antes_depois_09_banhos_secos.jpg')
