# O esboço da s15 «Vinte Passos» (projeto; docs/cap6/s15_projeto.md): de cima e de lado. python3 docs/cap6/esbocos/s15.py
import os
from PIL import Image, ImageDraw, ImageFont
F='/usr/share/fonts/truetype/dejavu/DejaVuSans%s.ttf'
f=lambda n,b='':ImageFont.truetype(F%b,n)
A,B,C=f(30,'-Bold'),f(19),f(16)
im=Image.new('RGB',(1900,1330),(239,232,222)); g=ImageDraw.Draw(im)
INK,ROCHA,SALA,VERM,VERDE,AZUL,OURO,CINZA=(42,36,52),(150,144,148),(226,224,228),(176,50,34),(24,122,72),(40,90,190),(226,176,60),(120,114,130)
g.text((40,20),'s15 · Vinte Passos («Fim da Linha») · esboço do projeto',fill=INK,font=A)
# ── DE CIMA ── x 3.4..18, y 110..126 (norte para cima)
S=52; X=lambda x:60+(x-3.4)*S; Y=lambda y:165+(y-110)*S
def cx(x0,y0,x1,y1,**k): g.rectangle([X(x0),Y(y0),X(x1),Y(y1)],**k)
def t(x,y,s,c=INK,ft=C,a='mm'): g.text((X(x),Y(y)),s,fill=c,font=ft,anchor=a,align='center')
g.text((60,84),'DE CIMA (o norte para cima)',fill=INK,font=f(20,'-Bold'))
cx(2.7,109.3,18.7,126.7,fill=ROCHA); cx(3.4,110,18,126,fill=SALA,outline=INK,width=3)
for i in range(16): cx(3.4,110+i+.12,3.62,110+i+.8,fill=CINZA)
cx(3.4,116.8,18,117.2,fill=ROCHA,outline=INK) # o muro da porta
cx(9.4,116.7,12.6,117.3,fill=OURO,outline=INK,width=3); t(11,116.2,'A PORTA (olha para o sul)',ft=B)
cx(7.2,112.2,9.2,114,fill=(236,214,150),outline=INK,width=2); t(8.2,113.1,'o altar')
cx(13.25,109.3,15.75,110,fill=(255,246,200),outline=INK); t(14.5,110.5,'a porta da luz (cap. 7)')
cx(18,112.25,18.7,112.75,fill=(255,255,255)); t(17.9,113.2,'a fresta, 15 m acima (s1)',AZUL,a='rm')
g.line([X(3.7),Y(112.5),X(18.7),Y(112.5)],fill=AZUL,width=2)
cx(9.5,123.6,12.5,126,fill=(250,246,238),outline=INK,width=3); t(11,124.1,'o patamar\n(a laje que julga)')
for i in range(5): g.line([X(10),Y(123.6-i*.32),X(12),Y(123.6-i*.32)],fill=INK)
cx(9.75,125.05,12.3,125.4,fill=(188,206,222),outline=AZUL); t(11,125.68,'o chão polido',AZUL)
cx(10.35,126,11.65,126.7,fill=SALA,outline=INK); t(11,126.35,'entrada')
cx(12.5,124.2,18,126,fill=(214,208,200),outline=INK,width=2); cx(16.2,119.4,18,124.2,fill=(214,208,200),outline=INK,width=2)
for i in range(10): g.line([X(13+i*.29),Y(124.2),X(13+i*.29),Y(126)],fill=CINZA); g.line([X(16.2),Y(124.1-i*.27),X(18),Y(124.1-i*.27)],fill=CINZA)
t(17.1,120.3,'o alto\n(vê o altar)')
def arco(x0,y0,x1,y1,c): cx(x0,y0,x1,y1,fill=c,outline=INK,width=2)
arco(12.4,124.2,12.7,126,VERM); t(13.3,123.75,'1º ARCO',VERM,B)
arco(16.2,122.6,18,122.9,VERM); t(16,122.75,'2º ARCO',VERM,B,'rm')
arco(9.2,124.2,9.5,126,CINZA); t(9.05,125.1,'ARCO\nENTAIPADO',INK,B,'rm')
cx(7.0,118.3,8.2,118.6,fill=VERM,outline=INK); t(7.6,119.1,'a ESTELA',VERM,B)
g.ellipse([X(12.85),Y(124.3),X(13.1),Y(124.55)],fill=INK)
g.line([X(11),Y(125.9),X(11),Y(123.2),X(11),Y(118.2)],fill=VERM,width=3)
t(3.75,121.5,'a parede do\nfundo, escrita',a='lm')
# ── DE LADO ── olhando para o oeste: y (norte à esquerda) × altura
SX=46; U=lambda y:1010+(y-110)*SX; V=lambda h:165+(-121.6-h)*41
g.text((1010,84),'DE LADO (olhando para o oeste; o norte à esquerda)',fill=INK,font=f(20,'-Bold'))
def cv(y0,h1,y1,h0,**k): g.rectangle([U(y0),V(h1),U(y1),V(h0)],**k)
def tv(y,h,s,c=INK,ft=C,a='mm'): g.text((U(y),V(h)),s,fill=c,font=ft,anchor=a,align='center')
cv(109.3,-121.6,126.7,-145.7,fill=ROCHA); cv(110,-122,126,-145,fill=SALA,outline=INK,width=3)
for i in range(20):
    for k in range(8): cv(110.3+k*2,-122.7-i*1.05,111.8+k*2,-123.0-i*1.05,fill=(196,192,202))
cv(116.8,-140.8,117.2,-145,fill=OURO,outline=INK,width=2); tv(117.4,-142.1,'a porta',a='lm',ft=B)
cv(112.2,-143.9,114,-145,fill=(236,214,150),outline=INK,width=2); tv(113.1,-144.45,'altar')
cv(123.6,-144,126,-145,fill=(250,246,238),outline=INK,width=2); tv(124.8,-144.5,'patamar')
g.line([U(125.8),V(-144),U(124.2),V(-142.2),U(121.4),V(-140.5),U(119.4),V(-140.5)],fill=VERM,width=6)
tv(121.5,-138.0,'a escada dos arcos:\n20 degraus, 3,5 m',VERM,B)
g.line([U(120),V(-138.9),U(117),V(-140.7),U(113.4),V(-143.3)],fill=AZUL,width=2); tv(116.7,-139.6,'do alto, por cima\ndo muro',AZUL,a='rm')
pts=[(116.4,-145),(110.3,-140.1),(110.3,-131.2),(112.5,-130)]
g.line([(U(a),V(b)) for a,b in pts],fill=VERDE,width=6,joint='curve')
tv(110.7,-135.5,'DEPOIS do altar:\nas 20 fileiras saem da\npedra e viram 20 lances\n(oeste, norte) até a fresta',VERDE,B,'lm')
cv(112.25,-124.5,112.75,-130,fill=(255,255,255),outline=AZUL,width=2); tv(113,-127,'a fresta (na parede leste)',AZUL,B,'lm')
for h in range(-125,-146,-5): tv(109.1,h,str(h),a='rm')
g.text((60,1190),'\n'.join(['A porta: ESCURO IR FOGO VIR / SINO DIZER TEMPO, com CONFIRMADO. A parede do fundo diz «FOGO IR ESCURO VIR» e «SINO DIZER TEMPO».',
 '1º arco: DIZER ✕ TEMPO, CONFIRMADO, com a lamparina apagada.   2º arco: TEMPO ✕ SINO.   Arco entaipado: TEMPO ✕ ESCURO, CONFIRMADO.   Estela: FOGO ✕ SINO.',
 'Passar por baixo de um arco, a subir ou a descer, troca as duas pedras na porta. ✕ = EM VEZ DE.']),fill=INK,font=B,spacing=12)
im.save(os.path.join(os.path.dirname(os.path.abspath(__file__)),'s15.png'))
