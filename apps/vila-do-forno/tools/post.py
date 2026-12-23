import sys,numpy as np; from PIL import Image; from exr import read
src,SS,out=sys.argv[1],int(sys.argv[2]),sys.argv[3]
d=read(src); k=lambda s:next(v for n,v in d.items() if n.endswith(s)); C=np.stack([k('Combined.R'),k('Combined.G'),k('Combined.B')],-1); H,W=C.shape[0]//SS,C.shape[1]//SS
C=np.minimum(C,2.2); im=C[:H*SS,:W*SS].reshape(H,SS,W,SS,3).mean((1,3))
Z=next(v for n,v in d.items() if '.Depth.' in n or n.endswith('Depth.Z') or n.endswith('.Z') and 'Normal' not in n); z=np.median(Z[:H*SS,:W*SS].reshape(H,SS,W,SS).transpose(0,2,1,3).reshape(H,W,-1),-1)
np.save(out+'_z.npy',z.astype('f4'))
# exposição, ombro e contraste
x=im*1.05; x=x*(1+x/6.0)/(1+x); x=np.clip(x*1.35,0,1)**(1/2.2); x=np.clip(x,0,1); x=x+(x*x*(3-2*x)-x)*.35
l=x.mean(-1,keepdims=True); x=np.clip(l+(x-l)*1.22,0,1)
# céu da batalha: onde não há cenário, um degradê com nuvens de ruído em degraus
if (z>1e4).any():
    yy,xx=np.mgrid[0:H,0:W]; g=np.clip(yy/(H*.42),0,1)[...,None]; ceu=np.array([.30,.62,.86])*(1-g)+np.array([.99,.86,.70])*g; n=np.zeros((H,W)); r=np.random.default_rng(5)
    for f,am in((9,1),(19,.5),(41,.28)):
        G=r.random((f+2,f+2)); u,v=xx/W*f,yy/H*f*2.3%f; i,j=u.astype(int),v.astype(int); a,b=u-i,v-j; a,b=a*a*(3-2*a),b*b*(3-2*b); n+=am*((G[j,i]*(1-a)+G[j,i+1]*a)*(1-b)+(G[j+1,i]*(1-a)+G[j+1,i+1]*a)*b)
    for lim,cor,al in((.98,(.99,.93,.84),.55),(1.10,(1,.97,.92),.9)): ceu=np.where((n>lim)[...,None],ceu*(1-al)+np.array(cor)*al,ceu)
    x=np.where((z>1e4)[...,None],ceu,x); z=np.minimum(z,200)
# nitidez de pixel
p=np.pad(x,((1,1),(1,1),(0,0)),'edge'); bl=(p[:-2,1:-1]+p[2:,1:-1]+p[1:-1,:-2]+p[1:-1,2:])/4; x=np.clip(x+(x-bl)*.55,0,1)
# contorno escuro: onde o vizinho de baixo/lado está bem mais perto... o pixel de trás escurece
pz=np.pad(z,1,'edge'); df=np.max([z-pz[:-2,1:-1],z-pz[2:,1:-1],z-pz[1:-1,:-2],z-pz[1:-1,2:]],0); e=np.clip((df-.35)/.9,0,1)[...,None]*.5; x=x*(1-e)+x*np.array([.30,.24,.42])*e
# paleta: 240 cores por k-means + pontilhado leve
rng=np.random.default_rng(1); f=x.reshape(-1,3); w=np.array([.9,1.15,.8]); s=f[rng.choice(len(f),30000,False)]*w; c=s[rng.choice(len(s),240,False)]
def near(a,c):
    o=np.empty(len(a),int)
    for i in range(0,len(a),20000): q=a[i:i+20000]; o[i:i+20000]=((q**2).sum(1)[:,None]-2*q@c.T+(c**2).sum(1)[None]).argmin(1)
    return o
for _ in range(12):
    q=near(s,c)
    for j in range(240):
        m=q==j
        if m.any(): c[j]=s[m].mean(0)
B=np.array([[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]])/16-.47; th=np.tile(B,(H//4+1,W//4+1))[:H,:W,None]*.022
q=near(np.clip(x+th,0,1).reshape(-1,3)*w,c); o=(np.clip(c[q]/w,0,1)*31).round()/31   # 15 bits, como o PS1
im=Image.fromarray((o.reshape(H,W,3)*255).round().astype('u1')); im.save(out+'.png'); print(W,H,len(set(map(tuple,(o*31).round().astype(int)))))
