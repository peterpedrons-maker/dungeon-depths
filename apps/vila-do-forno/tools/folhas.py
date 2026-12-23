from folha import *
# colunas: 0-7 passo · 8-11 parado · 12 piscando · 13 prepara o golpe · 14 golpe
def jobs(i,y):
    return [(i,2*pi*f/8,1,0,y) for f in range(8)]+[(i,0,0,2*pi*f/4,y) for f in range(4)]+[(i,0,0,0,y,0,1),(i,0,0,0,y,1),(i,0,0,0,y,2)]
if __name__=='__main__':
    # python3 folhas.py → o elenco; python3 folhas.py desfeitos → os Desfeitos e as formas consertadas
    D='desfeitos' in sys.argv; ids=range(len(CAST),len(CAST)+len(FEITOS)) if D else range(len(CAST)); J=[j for i in ids for y in range(8) for j in jobs(i,y)]
    with Pool(4) as p: S=p.map(one,J,15)
    im=Image.new('RGBA',(CELL*15,CELL*8*len(ids)))
    for k,s in enumerate(S): im.paste(Image.fromarray(s),(CELL*(k%15),CELL*(k//15)))
    im.save('../public/desfeitos.png' if D else '../public/sprites.png'); print(im.size)
