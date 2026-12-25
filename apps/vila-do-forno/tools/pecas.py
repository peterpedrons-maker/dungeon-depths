# python3 pecas.py <lugar> <render da frente> <render «sem»> <render «chao»> <prefixo dos grupos: p_g0, p_g1...>
#   → ../public/<lugar>_tras.png e _tras_fundo.png (o chão, sem nada alto) e <lugar>_pecas.png, _pecas_fundo.png e as peças em <lugar>.json
# Cada árvore, casa, poste ou barraca vira uma peça com cor e profundidade: o jogo tira a que está na frente de alguém e o que há atrás dela aparece inteiro.
import sys,json,glob,numpy as np; from PIL import Image
l,F,T,C,G=sys.argv[1:6]; P='../public/'+l; cor=lambda n:np.array(Image.open(n+'.png').convert('RGB')); prof=lambda n:np.load(n+'_z.npy')
f,zf,k,zt,b=cor(F),prof(F),cor(T).astype(float),prof(T),cor(C).astype(float); H,W=zf.shape
def cresce(m,n=1):
    for _ in range(n): q=np.pad(m,1); m=q[1:-1,1:-1]|q[:-2,1:-1]|q[2:,1:-1]|q[1:-1,:-2]|q[1:-1,2:]|q[:-2,:-2]|q[2:,2:]|q[:-2,2:]|q[2:,:-2]
    return m
def junta16(z): q=(np.clip((z-60)/80,0,1)*65535).round().astype(int); return np.dstack([q>>8,q&255,np.full(z.shape,255)]).astype('u1')
# debaixo das casas e dos troncos não entra luz: usa o chão iluminado, em tom de sombra
g=lambda a:np.asarray(Image.fromarray(a.mean(-1).astype('u1')).resize((W//6,H//6),Image.BOX).resize((W,H),Image.BILINEAR),float); esc=(g(k)<g(b)*.40)|(k.mean(-1)<b.mean(-1)*.30); k[esc]=(b*np.array([.46,.48,.60]))[esc]; k=k.round().astype('u1')
px=np.pad(zf,1,'edge'); fim=np.max([zf-px[:-2,1:-1],zf-px[2:,1:-1],zf-px[1:-1,:-2],zf-px[1:-1,2:]],0)>.35   # pixels que o contorno escureceu
J=json.load(open(G+'_g0.exr.json')); L=[]; tem=np.zeros((H,W),bool); ruim=tr=0
for i,n in enumerate(sorted(glob.glob(G+'_g?.png'))):
    c,z=cor(n[:-4]),prof(n[:-4])
    for p in (p for p in J['pecas'] if p['g']==i):
        x0,y0,x1,y1=p['caixa']; s=np.s_[y0:y1,x0:x1]; m=zt[s]-z[s]>.12
        if m.sum()<12: continue
        zz,cc=z[s].copy(),c[s].copy(); ve=m&(abs(z[s]-zf[s])<.3); u=ve&~fim[s]; baixa=str(p.get('nome')).startswith('agua') and p['nome']!='agua1'; cc[u]=cc[u] if baixa else f[s][u];   # a água de baixo guarda a própria cor: na frente ela ainda está coberta pela de cima
        ruim+=(m&(zf[s]>z[s]+.6)).sum()
        # o que ficou escondido dentro da copa vizinha não pegou luz nenhuma: ali entra a folhagem iluminada da própria peça, copiada em bloco de um lugar ao lado
        lu=cc.mean(-1).astype(float); q=lambda v:np.asarray(Image.fromarray(np.pad(v,3,'edge').astype('f4')).resize((v.shape[1]//5+2,v.shape[0]//5+2),Image.BOX).resize((v.shape[1]+6,v.shape[0]+6),Image.BILINEAR))[3:-3,3:-3]; me=q(np.where(m,lu,0))/np.maximum(q(m*1.),.05); cla=u&(me>30); esc_=m&~ve&((me<.5*lu[u].mean() if u.any() else False)|(lu<14))
        if esc_.any() and cla.sum()>200:
            hh,ww=m.shape; tr+=esc_.sum()
            OF=[(dx,dy) for dx in range(-ww+8,ww,11) for dy in range(-hh+8,hh,11) if abs(dx)+abs(dy)>14]; yy_,xx_=np.mgrid[0:hh,0:ww]; linha=(yy_>hh*.70)&(abs(xx_-ww/2)<ww*(.09+.16*np.clip((yy_/hh-.84)/.16,0,1)))   # o tronco: estreito no meio, aberto nas raízes
            for baixo in(False,True):   # a copa copia da copa, o tronco copia do tronco
                e_=esc_&(linha==baixo); CL=np.pad(cla&(linha==baixo),((hh,hh),(ww,ww)))
                for _ in range(9):   # a cada vez, o deslocamento que cobre mais: blocos grandes, sem padrão repetido
                    yy,xx=np.nonzero(e_)
                    if len(yy)<12: break
                    p_=slice(None,None,max(1,len(yy)//500)); dx,dy=max(OF,key=lambda d:CL[yy[p_]+hh+d[1],xx[p_]+ww+d[0]].sum()-(.6 if baixo else .02)*abs(d[1])); ok=CL[yy+hh+dy,xx+ww+dx]
                    if not ok.any(): break
                    cc[yy[ok],xx[ok]]=cc[yy[ok]+dy,xx[ok]+dx]; e_[yy[ok],xx[ok]]=False
                if baixo and e_.any(): yy,xx=np.nonzero(e_); cc[yy,xx]=np.array([74,48,40])+((xx*7+yy*3)%5)[:,None]*4
        o=cresce(ve,1)&~m&(zf[s]>z[s].min()); o&=(not baixa)&(fim[s]|(abs(f[s].astype(int)-k[s]).sum(-1)>40)); 
        if p.get('nome')=='agua1':   # pelas frestas dela se vê a água de baixo na sombra: esses pontos são dela, e somem com ela
            for g2 in(1,2): c2,z2=cor(f'{G}_g{g2}')[s],prof(f'{G}_g{g2}')[s]; o|=cresce(m,9)&~m&(zt[s]-z2>.12)&(zt[s]-zf[s]>.1)&(zf[s]>z[s].min()-9)&(abs(f[s].astype(int)-c2).sum(-1)>36)
            frente_=np.minimum(*[prof(f'{G}_g{g2}')[s] for g2 in(1,2)])-.02
        cc[o]=f[s][o]; zz[o]=(np.minimum(zf[s]-.01,frente_) if p.get('nome')=='agua1' else zf[s]-.01)[o]; q_=o; m=m|o
        if p.get('nome')=='agua1': k_=zz>zf[s]+.3; zz[k_]=(np.minimum(zf[s],frente_)-.02)[k_]   # a de cima está sempre na frente do que se vê por dentro dela
          # a linha escura em volta sai junto com a peça
        ys,xs=np.where(m); a,b_,d,e=ys.min(),ys.max()+1,xs.min(),xs.max()+1; tem[s]|=m; L.append((p,x0+d,y0+a,cc[a:b_,d:e],zz[a:b_,d:e],m[a:b_,d:e],q_[a:b_,d:e]))
# o que é alto na imagem da frente e nenhuma peça cobriu? (tem de ser quase nada)
falta=(zt-zf>.3)&~tem; print(l,'peças',len(L),'· sem dono',falta.sum(),'· fora do lugar',ruim,'· pixels sem luz trocados',tr)
L.sort(key=lambda p:-p[3].shape[0]); LA=1600; x=y=alt=0; D=[]
for p,X,Y,cc,zz,m,q_ in L:
    h,w=m.shape
    if x+w>LA: x=0; y+=alt; alt=0
    D.append((x,y)); x+=w; alt=max(alt,h)
A=np.zeros((y+alt,LA,4),'u1'); B=np.zeros((y+alt,LA,3),'u1'); S=[]
for (x,y),(p,X,Y,cc,zz,m,q_) in zip(D,L):
    h,w=m.shape; A[y:y+h,x:x+w]=np.dstack([cc*m[...,None],m*255]); B[y:y+h,x:x+w]=junta16(zz)*m[...,None]; B[y:y+h,x:x+w,2][q_]=180;   # 180 = é só a linha do contorno
    S.append([int(v) for v in (X,Y,w,h,x,y)]+[p['z'],round(float(p['pe']),2)]+([p['nome']] if p.get('nome') else []))
Image.fromarray(A).save(P+'_pecas.png',optimize=True); Image.fromarray(B).save(P+'_pecas_fundo.png',optimize=True)
t=cresce(tem,1); k[~t]=0; o=junta16(zt); o[~t]=0; Image.fromarray(np.dstack([k,(t*255).astype('u1')])).save(P+'_tras.png'); Image.fromarray(o).save(P+'_tras_fundo.png')
d=json.load(open(P+'.json')); d['pecas']=S; json.dump(d,open(P+'.json','w')); print('folha',A.shape,f'{t.mean()*100:.0f}% do mapa')
