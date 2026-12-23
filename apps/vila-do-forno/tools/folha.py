import sys; from gente import *
from multiprocessing import Pool
def one(a):
    i,ph,w,t,y=a[:5]; gol=a[5] if len(a)>5 else 0
    POSE[0],POSE[1],POSE[2]=[((0,0,0),(0,0,0),1),((-.10,0,0),(0,-2.5,-.6),.93),((.16,0,0),(0,3.0,1.2),1.04),((.14,0,.08),(0,-3.4,.2),.95)][gol]
    return render((CAST+FEITOS)[i](ph,w,t),y*pi/4,len(a)>6)
if __name__=='__main__':
    J=[(i,0,0,0,y) for i in range(len(CAST)) for y in(0,7,6,4)]+[(i,1.2,1,0,1) for i in range(len(CAST))]
    with Pool(3) as p: S=p.map(one,J)
    n=len(CAST); im=Image.new('RGB',(CELL*n,CELL*5),(150,146,150))
    for k,(j,s) in enumerate(zip(J,S)):
        c=k//4 if k<4*n else k-4*n; l=k%4 if k<4*n else 4; q=Image.fromarray(s); im.paste(q,(c*CELL,l*CELL),q)
    im.resize((im.width*2,im.height*2),0).save('folha.png')
