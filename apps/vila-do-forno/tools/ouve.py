# Confere as músicas sem ouvido: compassos completos, melodia que cabe no acorde e na escala, equilíbrio entre melodia e acompanhamento, a emenda da volta. python3 ouve.py [pasta das amostras]
import sys; from multiprocessing import Pool; import numpy as np, musica as M
MEL={'music_box','flute','oboe','clarinet','accordion','glockenspiel','trumpet','ocarina','recorder','celesta','blown_bottle','xylophone','french_horn'}; ruim=[]
orig=M.Faixa.canta
def canta(s,i,t,em=0,*a,**k):
    s.linhas=getattr(s,'linhas',[])
    c=t.split('|'); d=1; b0=em*s.comp
    for q,x in enumerate(c):
        n=0
        for w in x.split():
            nt,_,v=w.partition('/'); d=float(v) if v else d
            if nt!='-': s.linhas.append((b0+n,d,M.midi(nt),i))
            n+=d
        if abs(n%s.comp)>.02 and abs(n%s.comp-s.comp)>.02: ruim.append(f'{s.nome} {i} compasso {em+q+1}: {n} tempos')
        b0+=n
    return orig(s,i,t,em,*a,**k)
M.Faixa.canta=canta
def stem(F): return F.nome,{}
def mede(f):
    F=f(); fora=[]; bom=0; tot=0
    for b,d,m,i in F.linhas:
        c=[x%12 for x in F.cords[int(b//F.comp)%len(F.cords)][0]]; forte=abs(b%F.comp)<.01
        if forte: tot+=1; bom+=m%12 in c
        if m%12 not in c and min(abs((m-x+6)%12-6) for x in c)==1 and d>=1 and forte: fora.append(f'{i}:{M.nome(m)}@{int(b//F.comp)+1}')
    ev=F.ev; F.ev=[e for e in ev if e[0] in MEL]; F.alto_=F.alto; A=M_bruto(F); F.ev=[e for e in ev if e[0] not in MEL]; B=M_bruto(F)
    Y=M.mixa(f()); salto=float(np.abs(Y[:,0]-Y[:,-1]).max()); dif=float(np.percentile(np.abs(np.diff(Y[0])),99.9)); seg=[float(np.sqrt(np.mean(q**2))) for q in np.array_split(Y[0],8)]
    return f"{F.nome:10} tempos fortes no acorde {bom}/{tot} · choques {sorted(set(fora)) or 'nenhum'} · melodia {20*np.log10(A/B):+.1f} dB · volume por trecho {' '.join(f'{x*100:.0f}' for x in seg)}"+(f' · emenda {salto:.3f} (normal até {dif:.3f})' if F.volta else '')
def M_bruto(F): # energia da faixa seca, sem nivelar
    e=0; spb=60/F.bpm
    for i,b,d,m,v,p,s in F.ev: x=M.amostra(i,m); e+=float(np.sum((x[:int((d*spb+s)*M.SR)]*v)**2))
    return max(1e-9,e)**.5
if __name__=='__main__':
    for f in M.TODAS: f()
    print('compassos errados:',ruim or 'nenhum')
    with Pool(4) as p: [print(x,flush=True) for x in p.imap(mede,M.TODAS,1)]
