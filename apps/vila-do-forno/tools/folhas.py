# python3 folhas.py            → todas as folhas de sprites (80×80 por quadro) e as tintas (../public/tintas.json)
# python3 folhas.py feitos1 …  → só essas · ESC=2 python3 folhas.py retratos → os retratos grandes (152×152)
# colunas: 0-7 passo · 8-11 parado · 12 piscando · 13 prepara o golpe · 14 golpe · linhas: 6 personagens × 8 direções
from folha import *; import json
def jobs(f,y): return [(f,2*pi*k/8,1,0,y) for k in range(8)]+[(f,0,0,2*pi*k/4,y) for k in range(4)]+[(f,0,0,0,y,0,1),(f,0,0,0,y,1),(f,0,0,0,y,2)]
def cola(J,col,lin,saida):
    with Pool(4) as p: S=p.map(one,J,15)
    im=Image.new('RGBA',(CELL*col,CELL*lin))
    for k,s in enumerate(S): im.paste(Image.fromarray(s),(CELL*(k%col),CELL*(k//col)))
    im.save('../public/'+saida+'.png'); print(saida,im.size,flush=True)
if __name__=='__main__':
    q=sys.argv[1:] or list(FOLHAS)
    if ESC==2: cola([(f,0,0,2*pi*k/4,.62 if f in(lumari,luzerna) else .9) if k<4 else (f,0,0,0,.62 if f in(lumari,luzerna) else .9,0,1) for f in BICHOS for k in range(5)],5,len(BICHOS),'retratos'); sys.exit()
    for n in q: cola([j for f in FOLHAS[n] for y in range(8) for j in jobs(f,y)],15,8*len(FOLHAS[n]),n)
    json.dump({k:[[int(v) for v in c] for c in RAMP[k]] for k in('skinD','skinL','skinE','hairS','hairK','hairR','brown','straw','pink','teal','red','blue','green','plum','gold')},open('../public/tintas.json','w'))
