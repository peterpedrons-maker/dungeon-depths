from PIL import Image, ImageDraw, ImageFont
F='/tmp/claude-0/s/744101831698/scratchpad/mao/folha/'
Q=[('poco','O Poço',None),('semnome','Sem Nome: segura o dado',None),('lendo','Sem Nome: lê a face',None),('sofa','O Sofá: escreve',None),('varal','O Varal',None),('descida','Descida / Juiz',None),('nota','A nota: segura a folha',(240,150,720,420)),('notagiz','A nota: fala a giz',None),('estante','A Biblioteca',None),('limiar','Passo Curto',None),('maisnova','A Mais Nova',None),('conf_giz_1','Cumprir: o giz',(250,90,690,338)),('conf_giz_3.8','Cumprir: larga-o',(250,90,690,338)),('denovo_giz_4.5','Repetir: apanha o dado',(250,140,690,388))]
W,H=480,270; f=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',17)
c=2; r=-(-len(Q)//c); S=Image.new('RGB',(c*(2*W+18)+10,r*(H+36)+34),(24,24,27)); d=ImageDraw.Draw(S)
for k in range(c): x=10+k*(2*W+18); d.text((x,8),'ANTES',font=f,fill=(220,150,120)); d.text((x+W+4,8),'DEPOIS',font=f,fill=(150,220,150))
for i,(n,t,b) in enumerate(Q):
    x=10+(i%c)*(2*W+18); y=34+(i//c)*(H+36)
    for j,p in enumerate('ad'):
        im=Image.open(F+p+'_'+n+'.png').convert('RGB'); im=im.crop(b) if b else im
        S.paste(im.resize((W,H),Image.NEAREST if b else Image.LANCZOS),(x+j*(W+4),y))
    d.text((x,y+H+4),t,font=f,fill=(230,225,210))
S.save('/tmp/claude-0/s/744101831698/scratchpad/mao/entrega/folha_cenas.png'); print(S.size)
