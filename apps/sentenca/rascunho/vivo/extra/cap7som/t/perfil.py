import sys,json,subprocess,re,numpy as np
for f in sys.argv[1:]:
    e=subprocess.run(['ffmpeg','-v','info','-i',f,'-filter_complex','ebur128=peak=true','-f','null','-'],capture_output=True,text=True).stderr
    M=[(float(a),float(b)) for a,b in re.findall(r't:\s*([\d.]+)\s+TARGET.*?M:\s*(-?[\d.]+|-inf)',e)]
    I=re.findall(r'I:\s+(-?[\d.]+) LUFS',e)[-1]; pk=re.findall(r'Peak:\s+(-?[\d.]+)',e)[-1]
    print(f,'I',I,'pico',pk)
    x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-f','f32le','-ar','48000','-'],capture_output=True).stdout,np.float32)
    mk=json.load(open(f+'.json'))+[[len(x)/48000,'.']]
    for (a,n),(b,_) in zip(mk,mk[1:]):
        y=x[int(a*48000):int(b*48000)]
        if len(y)<4800: continue
        X=np.abs(np.fft.rfft(y))**2;q=np.fft.rfftfreq(len(y),1/48000);T=X.sum()+1e-20
        B=[round(100*X[(q>=l)&(q<h)].sum()/T) for l,h in((0,150),(150,500),(500,1500),(1500,4000),(4000,24000))]
        m=[v for t,v in M if a+.3<=t<b+.1][::5]
        print('%6.1f %-10s'%(a,n),B,'pk %.1f'%(20*np.log10(np.abs(y).max()+1e-7)),' '.join('%d'%v for v in m))
