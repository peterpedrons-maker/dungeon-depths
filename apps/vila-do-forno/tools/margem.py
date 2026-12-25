# Ninguém pisa onde não há chão (pedido do Pedro): tira de public/<lugar>_chao.png cada ponto em que o chão desenhado está abaixo do pé (água funda, vazio, buraco), olhando a profundidade do cenário. O empacota.py já chama; sozinho: python3 margem.py candeia estrada
import sys,re,numpy as np; from PIL import Image
S=.25
DEGRAU={'brejo':[(.75,3.25,15.5,-.3,.28)]}
def filtra(l):
    P='../public/'+l; f=np.array(Image.open(P+'_fundo.png').convert('RGB')).astype(float); d=60+(f[...,0]*256+f[...,1])/65535*80; H,W=d.shape; cy=cy_(l)
    im=Image.open(P+'_chao.png'); m=np.array(im); m=m[...,0] if m.ndim==3 else m; n=0; sai=m.copy()
    for j,i in zip(*np.nonzero(m)):
        u,v=-28+i*S,-33+j*S; z=(m[j,i]-1)/254*7-3; px=W/2+36*u; py=H/2-36*(v*.5+z*.8660254-cy); q=-9
        for s,t in((0,0),(5,0),(-5,0),(0,3),(0,-3)):
            a,b=int(px+s),int(py+t)
            if 0<=a<W and 0<=b<H: q=max(q,.8660254*((H/2-b)/36+cy)+.5*(100-d[b,a])-z)
        if q<-.2 and q>-9: sai[j,i]=0; n+=1
    for u0,u1,v0,z0,z1 in DEGRAU.get(l,()):   # o degrau que se sobe da água para a ponte
        for i in range(int((u0+28)/S),int((u1+28)/S)+1):
            for k in range(-4,1): sai[int((v0+33)/S)+k,i]=round((( z0 if k<0 else (z0+z1)/2)+3)/7*254+1)
    Image.fromarray(sai).save(P+'_chao.png'); print(l,'margem:',n,'pontos sem chão, de',int((m>0).sum())); return n
def cy_(l):
    s=open('../src/mundo.js').read(); k=re.search(r"\n  "+l+r": \{\n\s*nome: '[^']*', W: \d+, H: \d+, CY: (-?[\d.]+)",s); return float(k.group(1)) if k else 1.0
if __name__=='__main__': [filtra(l) for l in sys.argv[1:]]
