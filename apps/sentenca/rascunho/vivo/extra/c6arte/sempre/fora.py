import numpy as np, sys
from PIL import Image
D='/tmp/claude-0/s/744101831698/scratchpad/c6arte/sempre/'
w,h=map(int,open(D+'_f.txt').read().split()); m=np.frombuffer(open(D+'_f.raw','rb').read(),np.uint8).reshape(h,w,4)[::-1].astype(float)
n=(m[...,:2]-127.5)/127; nz=np.sqrt(np.maximum(.04,1-(n**2).sum(-1)))
l=np.array([.2,.7,.62]); l/=np.linalg.norm(l); fr=np.maximum(n[...,0]*l[0]+n[...,1]*l[1]+nz*l[2],0)
v=(.2+2.3*fr*fr)*m[...,2]/255*m[...,3]/255*.43*1.25*1.0
def tom(v): return (np.clip(v,0,1)**(1/2.2)*255)
im=Image.fromarray(tom(v).astype(np.uint8)); im=im.crop((0,int(h-160),w,h)) if False else im
a=im.resize((w*3,h*3),Image.BICUBIC)
q=Image.fromarray(tom(v).astype(np.uint8)).resize((int(w*.62),int(h*.62)),Image.BOX)
p=np.array(q).astype(float); p=np.round(p/255*8)/8*255
b=Image.fromarray(p.astype(np.uint8)).resize((w*3,h*3),Image.NEAREST)
o=Image.new('L',(w*3,h*3+int(170*3))); 
cut=int(h*3-0.86*200*3)
o=Image.new('L',(w*3,2*(h*3-cut))); o.paste(a.crop((0,cut,w*3,h*3)),(0,0)); o.paste(b.crop((0,cut,w*3,h*3)),(0,h*3-cut)); o.save(sys.argv[1])
