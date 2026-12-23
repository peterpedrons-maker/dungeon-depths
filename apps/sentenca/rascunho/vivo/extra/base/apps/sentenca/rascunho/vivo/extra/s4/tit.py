from PIL import Image,ImageDraw
n=['s6','s8','s12','s13','s14','portao6','boca6']
W=Image.new('RGB',(1920,1080)); d=ImageDraw.Draw(W)
for i,k in enumerate(n):
    im=Image.open(f'f_t_{k}.png').convert('RGB').crop((360,180,600,360)).resize((480,360),0)
    x,y=(i%4)*480,(i//4)*540+60
    W.paste(im,(x,y)); d.text((x+8,y-24),f'{k} (centro da tela de 960x540, 2x)',fill='white')
W.save('arte/4_titulos.png')
