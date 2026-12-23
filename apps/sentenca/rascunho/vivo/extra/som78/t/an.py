import subprocess,re,numpy as np
f='wav/demo/demo.wav'
r=subprocess.run(['ffmpeg','-hide_banner','-i',f,'-af','ebur128=peak=true','-f','null','-'],capture_output=True,text=True).stderr
M=[(float(a),float(b)) for a,b in re.findall(r't:\s*([\d.]+).*? M:\s*(-?[\d.]+)',r)]
print(' '.join('%.1f:%.0f'%q for q in M[::4])); print(r[-400:])
x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-f','f32le','-ac','1','-ar','48000','-'],capture_output=True).stdout,np.float32)
X=np.fft.rfft(x); fr=np.fft.rfftfreq(len(x),1/48000)
band=lambda a,b: np.fft.irfft(X*((fr>=a)&(fr<b)),len(x))
A=45.5-.7+.0; lo,hi=band(200,1200),band(2000,6000)
db=lambda y:20*np.log10(np.sqrt((y**2).mean())+1e-7)
for n in range(1,15):
    s=int((44.8+n*.708)*48000)
    w=lambda y,a,b: db(y[s+int(a*48000):s+int(b*48000)])
    print(n,'pe %.0f antes %.0f | giz %.0f antes %.0f | tudo pico %.2f'%(w(lo,0,.12),w(lo,-.1,-.01),w(hi,0,.1),w(hi,-.1,-.01),abs(x[s-2000:s+12000]).max()))
print()
for nm,a,b in (('pe',200,1200),('giz',2000,6000)):
    y=band(a,b)
    print(nm,' '.join('%d'%db(y[int((49.65+i*.03)*48000):int((49.68+i*.03)*48000)]) for i in range(52)))
    print('  silencio',db(y[int(58*48000):int(58.6*48000)]))
