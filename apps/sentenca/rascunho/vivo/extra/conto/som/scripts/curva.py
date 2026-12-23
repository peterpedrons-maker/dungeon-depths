import sys,subprocess,numpy as np
f=sys.argv[1];a=float(sys.argv[2]);b=float(sys.argv[3]);T0=float(sys.argv[4]) if len(sys.argv)>4 else 6.5
x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-f','f32le','-ac','2','-ar','48000','-'],capture_output=True).stdout,np.float32).reshape(-1,2)
w=12000;prev=None;l=[]
for i in range(int(a*4),min(int(b*4),len(x)//w)):
    s=x[i*w:(i+1)*w];d=10*np.log10((s**2).mean()+1e-12);l.append((i/4,d))
print(' '.join(f"{t-T0:.2f}:{d:.0f}" for t,d in l))
D=[(l[i][0]-T0,l[i+1][1]-l[i][1]) for i in range(len(l)-1)]
print('maiores quedas:',[f"{t:.2f}:{d:.1f}" for t,d in sorted(D,key=lambda q:q[1])[:6]],'max rms',max(d for _,d in l))
