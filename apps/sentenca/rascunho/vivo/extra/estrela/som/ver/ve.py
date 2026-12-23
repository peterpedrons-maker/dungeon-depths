import sys,numpy as np
sys.path.insert(0,'/tmp/claude-0/s/744101831698/scratchpad/estrela/som/ver')
from mede import rd,P
from PIL import Image,ImageDraw
pre,out=sys.argv[1:3]; k=sys.argv[3] if len(sys.argv)>3 else 'musica'; a0=float(sys.argv[4]) if len(sys.argv)>4 else 0; a1=float(sys.argv[5]) if len(sys.argv)>5 else 83
x,sr=rd(f'{pre}_{k}.wav'); x=x[int((6.5+a0)*sr):int((6.5+a1)*sr)]
W=1800;H=600;N=8192
fr=np.fft.rfftfreq(N,1/sr); mid=np.linspace(28,100,H//4)[::-1]; hz=440*2**((mid-69)/12)
im=np.zeros((H//4,W))
h=np.hanning(N); xp=np.pad(x,(N//2,N))
for c in range(W):
    i=int(c/W*len(x)); s=np.abs(np.fft.rfft(xp[i:i+N]*h))
    im[:,c]=np.interp(hz,fr,s)
d=20*np.log10(im+1e-3); d=np.clip((d+10)/50,0,1)
rgb=np.stack([np.clip(d*3,0,1),np.clip(d*3-1,0,1),np.clip(d*3-2,0,1)],-1)
o=Image.fromarray((rgb*255).astype(np.uint8)).resize((W,H)); D=ImageDraw.Draw(o)
for i,p in enumerate(P):
    if a0<=p<=a1: c=int((p-a0)/(a1-a0)*W); D.line([(c,0),(c,H)],fill=(80,160,255)); D.text((c+2,2),str(i+1),fill=(120,255,120))
for m in range(31,100,12): y=int((100-m)/72*H); D.text((0,y-6),'G%d'%(m//12-1),fill=(120,255,120))
o.save(out)
e=[np.sqrt(np.mean(x[int(t*sr):int((t+.5)*sr)]**2)) for t in np.arange(0,len(x)/sr-.5,.5)]
print(k,' '.join(f'{a0+i*.5:.1f}:{20*np.log10(v+1e-7):.0f}' for i,v in enumerate(e)))
