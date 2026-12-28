from PIL import Image
import os
f=Image.new('RGB',(1900,1500))
def c(n,x,y,w,hh):
    if not os.path.exists(n): print('falta',n); return
    i=Image.open(n).convert('RGB'); i.thumbnail((w,hh)); f.paste(i,(x,y))
c('j_pc720.png',0,0,1280,720); c('j_creditos.png',1290,0,600,340); c('j_pc1080.png',0,730,1200,700); c('j_deitado.png',1290,350,600,300); c('j_empe.png',1290,680,400,800); f.save('jj.png')
