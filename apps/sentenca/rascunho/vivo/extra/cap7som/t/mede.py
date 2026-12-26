import subprocess,sys,glob,re,numpy as np
for f in sorted(sys.argv[1:]):
    e=subprocess.run(['ffmpeg','-nostats','-i',f,'-af','ebur128=peak=true','-f','null','-'],capture_output=True,text=True).stderr
    M=[float(x) for x in re.findall(r' M:\s*(-?[\d.]+)',e)]
    pk=re.findall(r'Peak:\s*(-?[\d.inf]+)',e)
    x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-f','f32le','-ar','48000','-'],capture_output=True).stdout,np.float32)
    X=abs(np.fft.rfft(x))**2; q=np.fft.rfftfreq(len(x),1/48000); T=X.sum()+1e-20
    print('%-20s M %.1f pico %s | <200 %2d  200-1k %2d  1-3k %2d  3-6k %2d  >6k %2d'%(f.split('/')[-1][:-4],max(M),pk[-1] if pk else '?',*[100*X[(q>=a)&(q<b)].sum()/T for a,b in((0,200),(200,1000),(1000,3000),(3000,6000),(6000,24000))]))
