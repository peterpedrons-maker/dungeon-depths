# Põe o nome nas capas e amplia sem borrar (1 pixel da arte = px pixels do arquivo). python3 tools/loja/capa.py <pasta da arte> <pasta de saída>
import json, subprocess, sys, os
import numpy as np
from PIL import Image
RAIZ=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..')
C=json.loads(subprocess.check_output(['node','--input-type=module','-e',"import {CAPAS} from '%s'; console.log(JSON.stringify(CAPAS))"%os.path.join(RAIZ,'tools/loja/capas.mjs')]))
ent,sai=sys.argv[1:3]; os.makedirs(sai,exist_ok=True)
def nome(im,arq,x,y):
    L=Image.open(os.path.join(RAIZ,'loja/logo/sentenca_%s.png'%arq)).convert('RGBA')
    a=np.asarray(L)[:,:,3]>0; H,W=a.shape; R=6
    m=np.zeros((H+2*R,W+2*R+0),bool); m[R:R+H,R:R+W]=a
    # a sombra das letras: um contorno escuro de 2 pixels, e mais 3 para baixo (as letras são de pedra e pesam)
    s=np.zeros_like(m)
    for dy in range(-2,6):
        for dx in range(-2,3):
            if abs(dx)+abs(dy if dy<0 else max(0,dy-3))<=3: s|=np.roll(np.roll(m,dy,0),dx,1)
    o=np.zeros(m.shape+(4,),np.uint8); o[s]=(7,5,11,255)
    im.alpha_composite(Image.fromarray(o),(x-R,y-R)) if x>=R else im.alpha_composite(Image.fromarray(o[:,R-x:]),(0,y-R))
    im.alpha_composite(L,(x,y))
for n,o in C.items():
    p=os.path.join(ent,n+'.png')
    if not os.path.exists(p): continue
    im=Image.open(p).convert('RGBA')
    if 'nome' in o: nome(im,*o['nome'])
    k=o['px']; im=im.convert('RGB').resize((im.width*k,im.height*k),0)
    w,h=o['fim']; x=(im.width-w)//2; y=(im.height-h)//2
    im.crop((x,y,x+w,y+h)).save(os.path.join(sai,n+'.png'),optimize=True); print(n,w,h)
