import json,re,subprocess,numpy as np,sys
D=sys.argv[1]; nomes=json.load(open('solo_nomes.json'))
for f,ns in nomes.items():
    x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f'{D}/{f}.wav','-f','f32le','-ac','2','-ar','48000','-'],capture_output=True).stdout,np.float32).reshape(-1,2)
    r=subprocess.run(['ffmpeg','-hide_banner','-i',f'{D}/{f}.wav','-af','ebur128','-f','null','-'],capture_output=True,text=True).stderr
    M=[(float(a),float(b)) for a,b in re.findall(r't:\s*([\d.]+).*?M:\s*(-?[\d.]+)',r)]
    for i,n in enumerate(ns):
        a=1+i*4; s=x[a*48000:(a+4)*48000].mean(1); m=max(b for t,b in M if a<=t<a+3.6)
        S=np.abs(np.fft.rfft(s))**2; c=np.cumsum(S)/S.sum(); fr=np.fft.rfftfreq(len(s),1/48000)
        e=np.sqrt(np.convolve(s**2,np.ones(480)/480,'same')); on=np.where(e>e.max()*.1)[0]
        print(f'{f} {n:22s} M {m:6.1f} pico {20*np.log10(np.abs(s).max()+1e-9):6.1f} dur {(on[-1]-on[0])/48000:4.2f}s  f10/50/90',[int(fr[np.searchsorted(c,q)]) for q in(.1,.5,.9)])
