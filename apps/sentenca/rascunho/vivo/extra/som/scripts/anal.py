import numpy as np,subprocess,sys
for f in sys.argv[1:]:
    x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-f','f32le','-ac','1','-ar','44100','-'],capture_output=True).stdout,np.float32)
    S=np.abs(np.fft.rfft(x))**2; fr=np.fft.rfftfreq(len(x),1/44100)
    b=[60,125,250,500,1000,2000,4000,8000,16000]; e=[10*np.log10(S[(fr>=a)&(fr<c)].sum()/S.sum()+1e-9) for a,c in zip(b,b[1:])]
    n=2205; r=[20*np.log10(np.sqrt((x[i:i+n]**2).mean())+1e-6) for i in range(0,len(x)-n,n)]
    print(f.split('/')[-1],'%.2fs'%(len(x)/44100),'rms %.1f'%(20*np.log10(np.sqrt((x**2).mean()))),'banda60..16k',' '.join('%.0f'%v for v in e))
    if len(x)<4.2*44100: print('   env50ms',' '.join('%.0f'%v for v in r))
    else: print('   env p5/p50/p95',np.percentile(r,[5,50,95]).round(1))
