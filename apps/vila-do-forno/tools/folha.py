# um quadro de sprite; `python3 folha.py nome nome...` monta folha.png para conferir depressa
import sys; from gente import *
from multiprocessing import Pool
def one(a):   # (personagem, passo, anda?, respiro, direção[, golpe[, pisca]])
    f,ph,w,t,y=a[:5]; gol=a[5] if len(a)>5 else 0
    POSE[0],POSE[1],POSE[2]=[((0,0,0),(0,0,0),1),((-.10,0,0),(0,-2.5,-.6),.93),((.16,0,0),(0,3.0,1.2),1.04)][gol]
    return render(f(ph,w,t),y*pi/4,len(a)>6)
if __name__=='__main__':
    fs=[globals()[n] for n in sys.argv[1:]]; J=[(f,0,0,0,y) for f in fs for y in(0,1,2,4,7)]
    with Pool(4) as p: S=p.map(one,J)
    im=Image.new('RGB',(CELL*len(fs),CELL*5),(150,170,130))
    for k,s in enumerate(S): q=Image.fromarray(s); im.paste(q,(k//5*CELL,k%5*CELL),q)
    im.resize((im.width*2,im.height*2),0).save('folha.png')
