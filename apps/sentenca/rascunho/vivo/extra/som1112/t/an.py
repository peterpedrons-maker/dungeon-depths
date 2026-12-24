import numpy as np,subprocess,re,sys,json
F='../wav/demo/demo.wav'; S=44100
x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',F,'-f','f32le','-ac','1','-ar','44100','-'],capture_output=True).stdout,np.float32)
r=subprocess.run(['ffmpeg','-hide_banner','-i',F,'-af','ebur128','-f','null','-'],capture_output=True,text=True).stderr
m=[(float(a),float(b)) for a,b in re.findall(r't:\s*([\d.]+).*? M:\s*(-?[\d.]+)',r)]
N=json.load(open('notas.json')); N.append([len(x)/S,''])
for (a,n),(b,_) in zip(N,N[1:]):
    q=[v for t,v in m if a+.2<t<=b]; s=x[int(a*S):int(b*S)]; X=np.abs(np.fft.rfft(s))**2; f=np.fft.rfftfreq(len(s),1/S); B=[0,150,500,1500,4000,22050]
    print('%6.1f %5.1fs Mmax %6.1f med %6.1f min %6.1f pico %5.1f '%(a,b-a,max(q),np.median(q),min(q),20*np.log10(abs(s).max()+1e-9)),' '.join('%2d'%(100*X[(f>=c)&(f<d)].sum()/X.sum()) for c,d in zip(B,B[1:])),n[:52])
if len(sys.argv)>1:
    a=float(sys.argv[1]); print(' '.join('%.1f:%.0f'%(t-a,v) for t,v in m if a<t<a+24)[:3000:1])
