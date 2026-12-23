# folha da batalha: ESC=2 python3 luta.py → ../public/luta.png (152×152 por quadro)
# linhas: Telhinho, Fornalho, Cobalto, Lazúli, Vitral, Rosácea, e os seis de FEITOS · colunas: 0-3 parado, 4 piscando, 5 prepara, 6 golpe, 7 apanha
from folha import *
IDS=[3,4,5,6,7,8]+list(range(len(CAST),len(CAST)+len(FEITOS)))
def quadro(a):
    n,c=a; i=IDS[n]; y=1.25 if n<6 else 7.0      # os nossos olham para a direita; os outros, para a esquerda e para quem vê
    gol={5:1,6:2}.get(c,0); q=(i,0,0,c*pi/2 if c<4 else 0,y,gol)+((1,) if c in(4,7) else ())
    if c==7: q=(i,0,0,0,y,3,1)
    return one(q)
if __name__=='__main__':
    J=[(n,c) for n in range(12) for c in range(8)]
    with Pool(4) as p: S=p.map(quadro,J,4)
    im=Image.new('RGBA',(CELL*8,CELL*12))
    for k,s in enumerate(S): im.paste(Image.fromarray(s),(CELL*(k%8),CELL*(k//8)))
    im.save('../public/luta.png'); print(im.size)
