import sys,subprocess,numpy as np
f,t0=sys.argv[1],float(sys.argv[2])
x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-f','f32le','-ac','1','-ar','24000','-'],capture_output=True).stdout,np.float32)
for w in sys.argv[3:]:
    a,b=map(float,w.split('-')); y=x[int((t0+a)*24000):int((t0+b)*24000)]; S=np.abs(np.fft.rfft(y))**2/len(y)**2; fr=np.fft.rfftfreq(len(y),1/24000)
    print(w,' '.join('%s:%.0f'%(n,10*np.log10(S[(fr>=l)&(fr<h)].sum()*2+1e-12)) for n,l,h in(('<90',0,90),('90-200',90,200),('200-500',200,500),('500-1k',500,1000),('1k-3k',1000,3000))))
