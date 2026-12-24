import subprocess,sys,re,numpy as np
f=sys.argv[1]; P=float(sys.argv[2])
r=subprocess.run(['ffmpeg','-hide_banner','-i',f,'-af','ebur128','-f','null','-'],capture_output=True,text=True).stderr
Q=[(float(a),float(b),float(c)) for a,b,c in re.findall(r't:\s*([\d.]+).*?M:\s*(-?[\d.]+)\s+S:\s*(-?[\d.]+)',r)]
x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-f','f32le','-ac','2','-ar','48000','-'],capture_output=True).stdout,np.float32).reshape(-1,2); m=x.mean(1)
for k in np.arange(0,len(m)/48000,P):
    y=m[int(k*48000):int((k+P)*48000)]; X=np.abs(np.fft.rfft(y))**2; fr=np.fft.rfftfreq(len(y),1/48000); T=X.sum()+1e-12
    b=[100*X[(fr>=p)&(fr<q)].sum()/T for p,q in ((0,80),(80,200),(200,500),(500,1500),(1500,24000))]; v=[c[1] for c in Q if k<=c[0]<k+P]
    print('%5.0f  Mmed %6.1f Mmax %6.1f pico %5.1f  %s'%(k,np.mean(v) if v else -99,max(v) if v else -99,20*np.log10(abs(y).max()+1e-6),' '.join('%2d'%q for q in b)))
print(re.findall(r'I:\s+(-?[\d.]+) LUFS',r)[-1])
