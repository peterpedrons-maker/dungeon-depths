import subprocess,numpy as np
SR=44100
def rd(i,m,r):
    return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f'public/audio/inst/{i}/{m}.mp3','-af',f'asetrate={int(SR*r)},aresample={SR}','-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout,np.float32)
def sim(x,p,tau,secs=7,fi0=.04):
    o=np.zeros(int((secs+4)*SR)); u=0
    while u<secs:
        v=np.exp(-u/tau); fi=p if u else fi0; h=.05 if u else p-fi0; fo=p
        L=len(x)/SR-.04
        if fi+h+fo>L: h=max(0,L-fi-fo)
        if fi+fo>L: k=L/(fi+fo);fi*=k;fo*=k
        n=int((fi+h+fo)*SR); e=np.interp(np.arange(n)/SR,[0,fi,fi+h,fi+h+fo],[0,1,1,0]); i=int(u*SR); o[i:i+n]+=v*e*x[:n]; u+=p
    return o
def db(o):
    w=SR//4; e=[20*np.log10(np.sqrt(np.mean(o[i:i+w]**2))+1e-9) for i in range(0,int(6.5*SR),w)]; return e
for (i,m,b) in (('contrabass',43,42),('contrabass',31,30),('cello',50,51)):
    x=rd(i,b,2**((m-b)/12)); R=[]
    for p in np.arange(1.0,1.45,.0025):
        e=db(sim(x,p,2.4)); d=max(a-c for a,c in zip(e[1:],e[2:])); up=max(c-a for a,c in zip(e[1:],e[2:])); R.append((round(d+max(0,up),1),round(d,1),round(p,4)))
    print(i,m,len(x)/SR,'1.3:',[r for r in R if abs(r[2]-1.3)<.001],'melhores',sorted(R)[:14])
