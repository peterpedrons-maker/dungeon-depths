from PIL import Image, ImageDraw
# por pose: perto antes (2), perto depois (2), jogo antes, jogo depois (recorte 200x200 px de ecra = 100x100 do jogo, x3)
C={'repouso':(390,270),'mesa':(480,250),'dado':(480,215),'dadoCima':(455,190),'giz':(480,215),'aponta':(430,190)}
N={'repouso':('repouso','em repouso'),'mesa':('pousada','pousada na pedra'),'dado':('dado','a segurar o dado'),'dadoCima':('oferece','palma estendida, com o dado'),'giz':('giz','a segurar o giz'),'aponta':('aponta','a apontar')}
W=300; H=W+22; cols=6
im=Image.new('RGB',(cols*(W+6),30+len(N)*(H+6)),(28,28,32)); d=ImageDraw.Draw(im)
for i,t in enumerate(['ANTES: modelo','ANTES: modelo, outro lado','ANTES: no jogo (recorte 3x)','DEPOIS: modelo','DEPOIS: modelo, outro lado','DEPOIS: no jogo (recorte 3x)']): d.text((i*(W+6)+4,9),t,fill=(255,230,120))
for r,(k,(b,t)) in enumerate(N.items()):
    y=30+r*(H+6)
    for h,L in enumerate('AN'):
        x0=h*3*(W+6)
        for j in (0,1):
            a=Image.open(f'b/{L}_{b}{j}.png').convert('RGB'); a=a.resize((W,W),0); im.paste(a,(x0+j*(W+6),y+20))
        g=Image.open(f'g/{L}_{k}.png').convert('RGB'); cx,cy=C[k]; g=g.crop((cx-100,cy-100,cx+100,cy+100)).resize((W,W),0); im.paste(g,(x0+2*(W+6),y+20))
    d.text((4,y+4),t,fill=(235,235,235))
im.save('folha_mao.png')
