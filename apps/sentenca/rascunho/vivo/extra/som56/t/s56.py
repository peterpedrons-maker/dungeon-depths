import json,math
base={'semMusica':True,'fontes':{},'wind':0,'drip':0,'dripPan':0,'calm':False,'paused':False,'chapter':6}
V=[0,'vol',1,1,1]; G=[0,'scene','game']
y0,y1=1,36
sobe=lambda f:max(0,min(1,(f-y0-8)/(y1-y0-8)))
def ar5(f,px=0,pz=0): # px,pz: onde ele esta em relacao ao meio do poco
    k=round(sobe(f)*10)/10; F={}
    for n,(x,y,z,r,v,lp) in {'canal':(-6,y1+1,-4,26,.52,1200),'queda':(-9,y1,-6,28,.38,700)}.items():
        d=math.dist((x,y,z),(px,f+1.6,pz)); near=max(0,1-d/r); vv=v*near**1.4
        if vv>=.01: F[n]={'v':vv,'pan':-.3,'lp':lp}
    return dict(base,size=.36+.44*sobe(f),fontes=F,quarto={'windTone':.1,'caverna':.03*k,'verbLP':3000+2600*k,'sizeK':.7+.4*k,'nearK':.8})
L=lambda t,k,v=1,p=0:[round(t,3),'play','lugar4',round(v,4),k,p]
C=lambda t,k,v=1,p=0:[round(t,3),'play','cap6',v,k,p]
N=lambda t,e,p=0:[round(t,3),'nao',e,p,1,True]
def viagem(t0,sentido,ouvinte=None,abre=False): # ouvinte None = em cima da laje; senao (altura, distancia)
    o=[]; y=y0 if sentido>0 else y1; t=t0; dt=1/30; n=0; meio=(y0+y1)/2+.7
    vol=lambda y:1/(1+((math.hypot(ouvinte[0]-y,ouvinte[1]) if ouvinte else 0)/9)**1.6)
    o.append(L(t,'c6sai',vol(y)))
    while True:
        t+=dt;n+=1; falta=(y1-y) if sentido>0 else y-y0; feito=(y-y0) if sentido>0 else y1-y; a=y
        y=max(y0,min(y1,y+sentido*dt*max(.25,2.6*min(1,(feito+.12)/1.2,(falta+.05)/1.2))))
        v=vol(y); an=min(1,abs(y-a)/(dt*2.6))*v*(1-.5*max(0,min(1,(y-y0-16)/(y1-y0-18)))); passou=lambda h:(a<h)!=(y<h)
        o+=[L(t,'c6ferro',an),L(t,'c6laje',an)]
        lg=abs(2*(meio-y))
        if lg<6:o.append(L(t,'c6contra',v/(1+(lg/1.7)**2)))
        if passou(meio):o.append(L(t,'c6cruza',v)); print('cruza',round(t,2))
        if sentido>0 and not ouvinte:
            if passou(y1-13):o.append(L(t,'escrita',.4,-.3))
            if passou(y1-6):o.append(L(t,'c6gente',.9,-.3))
            if abre and passou(y1-5):o.append(C(t,'elevAbre',1,-.3)); print('abre',round(t,2))
        if not ouvinte and n%6==0:o.append([round(t,3),'ambient',ar5(y)])
        if falta<.004 or y in(y0,y1):o.append(L(t,'c6para',v)); print('para',round(t,2),y);return o,t
def sopro(v,pan=0):return {'sopro':{'v':v,'pan':pan,'lp':900}}
def ar6(v=.2,pan=.2,size=.6):return dict(base,size=size,fontes=sopro(v,pan),quarto={'windTone':.12,'caverna':0,'shaft':.22,'shaftT':.05})
def passos(t,n,muf,d,pan,pan2=None,laj=1,p0=0): # eco andando: passo .38 m a 1.2 m/s
    o=[]
    for i in range(n):
        vol=1.7*(1-(d+i*.0)/21)*laj; q=pan if pan2 is None else pan+(pan2-pan)*i/max(1,n-1)
        o.append(L(t+i*.317,f"c6passo{'M' if muf else 'L'}{(i+p0)%2}",vol,q))
    return o
S={}
def solo(n,amb,*o,secs=3,dry=True): S[n]={'secs':secs,'dry':dry,'ops':[V,[0,'ambient',amb],G,*o]}
