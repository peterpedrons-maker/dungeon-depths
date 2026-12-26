from lib import *
import sys
st=lambda t,n,g=.55:[t,'steps','stone',n,g]
# ── s13 (32 s): chega da s12, 4 passos no corredor e na sala; para; apanha a folha; o caderno; 0,8 s; a laje; anda, para, sai
S['s13']={'secs':36,'dry':False,'ops':[V,[0,'ambient',a12],G,[.0,'fire',.3,-.2],st(1.2,5),[3.2,'fire',0,0],[3.4,'ambient',a13],st(4.6,9),
 L(12.6,'c6folha',1,0),[13.2,'play','bookOpen',1],[13.7,'play','bookLatch',1],[18.6,'play','bookClose',1],[18.9,'play','bookLatch',1],L(20.2,'c6lajeFunda',1,0),st(24.4,3),st(28.6,7)]}
# ── s14: a linha do tempo da cena (TEMPO e a escrita: 1,1 s por símbolo + 0,2 s)
def cena(tema):
    o=[V,[0,'ambient',a13],G,[.2,'ambient',a14],st(1,9)]                     # anda até ele: 9 passos
    # 6,0 s: a 3,4 m; +0,5 o pensamento (2,9 s, letra a letra), +0,3 o dado se encolhe
    t=6.0; pensa=t+.5; recuo=pensa+2.9
    o+=[[r3(pensa+.1*i),'play','write',1] for i in range(8)]                # (as letras do pensamento)
    o+=[L(recuo+.3,'c6dadoRecua'),L(recuo+1.1,'c6pano',.8,0)]
    fala=recuo+1.1+.8
    n=0
    for g,parts in enumerate(PARTS):
        ini=fala+.2+sum(p*.95+.15 for p in PARTS[:g]); ms=parts*.95+.15; k=0
        while k*.15<ms-.15-1e-9: o.append([r3(ini+k*.15),'play','voz',1,'ar']); k+=1
    fim=fala+.2+sum(p*.95+.15 for p in PARTS)
    lida=fim+1.6                                                            # o jogador lê e fecha
    o+=[L(lida,'c6maoDesce'),[r3(lida+.01),'ambient',dict(a14)]]
    if tema: o.append([r3(lida+.02),'esc','perto',SAI-lida])
    vira=lida+1.8; o.append(L(vira,'c6pano',.8,0))
    anda=vira+.9
    o+=[L(anda+.42+.79*i,'escPasso',1,-.1*i) for i in range(3)]
    enc=anda+2.6; o+=[L(enc,'c6capuz',1,-.3),L(enc+.9,'c6encosta',1,-.3)]
    o+=[st(28.0,3),L(29.3,'c6dadoRecua'),st(29.65,8)]                        # passa rente a ele, sai (32,5 s)
    print(dict(fala=fala,fim=fim,lida=lida,vira=vira,anda=anda,enc=enc))
    return {'secs':42,'dry':False,'ops':o}
PARTS=[1,2,1]; SAI=32.6
if len(sys.argv)>1: PARTS=json.loads(sys.argv[1])
S['s14_sem']=cena(0);S['s14_com']=cena(1)
json.dump(S,open('d.json','w'))

t=[r3(17.05)]
S['tema']={'secs':42,'dry':True,'ops':[V,[0,'ambient',a14],G]+[o for o in S['s14_com']['ops'] if o[1]=='esc']}
json.dump(S,open('d.json','w'))
