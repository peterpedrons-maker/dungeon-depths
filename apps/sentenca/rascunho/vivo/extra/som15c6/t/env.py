import sys,subprocess,numpy as np
def r(f): return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-f','f32le','-ac','2','-ar','48000','-'],capture_output=True).stdout,np.float32).reshape(-1,2).astype(float)
f=sys.argv[1]; x=r(f)
def kw(x): # peso para o ouvido: tira o grave abaixo de 100 Hz (como um alto falante pequeno) 
    X=np.fft.rfft(x,axis=0); fr=np.fft.rfftfreq(len(x),1/48000); X*=(1/np.sqrt(1+(120/np.maximum(fr,1))**4))[:,None]; return np.fft.irfft(X,len(x),axis=0)
y=kw(x); w=12000
d=lambda z:np.array([20*np.log10(np.sqrt((z[i:i+w]**2).mean())+1e-7) for i in range(0,len(z)-w+1,w)])
a,b=d(x),d(y)
print('por segundo (tudo | sem o grave)')
for s in range(int(sys.argv[2]),int(sys.argv[3])): print(s,'%.0f|%.0f'%(20*np.log10((10**(a[4*s:4*s+4]/20)).mean()),20*np.log10((10**(b[4*s:4*s+4]/20)).mean())),end='  ')
print()
s2=int(sys.argv[2])*4; e2=int(sys.argv[3])*4
for n,q in(('tudo',a),('sem grave',b)):
    q3=np.convolve(q,[1/3]*3,'same'); g=[(q[i]-q[i-1],i/4) for i in range(s2+1,e2)]; g.sort(); print(n,'maiores quedas em 0,25 s',[(round(v,1),t) for v,t in g[:8]])
    g=[(q3[i]-q3[i-8],i/4) for i in range(s2+8,e2)]; g.sort(); print('   quedas em 2 s (alisado)',[(round(v,1),t) for v,t in g[:8]])
