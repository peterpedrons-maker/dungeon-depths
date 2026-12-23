import subprocess,sys,numpy as np
P={'c5_relogio':dict(d1=(0,.16),d2=(.22,.16),queda=(.45,.5),trava=(1.1,.4),laje=(1.6,2)),'c5_correntes':dict(forte=(0,1.5),fraco=(1.8,.9)),
 'c5_giz':dict(p1=(0,.12),p2=(.15,.12),p3=(.3,.28),pousa=(.65,.5),dedos=(1.2,1.1),curva=(2.4,3.6)),'c5_murmurio':dict(tudo=(0,99)),'c5_assento':dict(l=(0,2.6))}
for f,ps in P.items():
    if len(sys.argv)>1 and f not in sys.argv[1:]: continue
    x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i','out/sfx/'+f+'.mp3','-f','f32le','-ac','1','-ar','44100','-'],capture_output=True).stdout,np.float32)
    if not len(x): continue
    print(f,'%.2f s'%(len(x)/44100))
    for k,(a,d) in ps.items():
        y=x[int(a*44100):int((a+d)*44100)]; X=np.abs(np.fft.rfft(y,max(len(y),32768)))**2; fr=np.fft.rfftfreq(max(len(y),32768),1/44100); s=X.sum()
        b=[100*X[(fr>=p)&(fr<q)].sum()/s for p,q in ((0,150),(150,500),(500,1500),(1500,3000),(3000,22050))]
        m=fr[X.argmax()]; n=max(1,len(y)//20); e=[20*np.log10(np.sqrt((y[i:i+n]**2).mean())+1e-5) for i in range(0,len(y)-n+1,n)]
        print('  %-6s pico %.1f rms %.1f bandas %s centro %d raia %d env(%dms) %s'%(k,20*np.log10(abs(y).max()+1e-9),20*np.log10(np.sqrt((y**2).mean())),' '.join('%2d'%v for v in b),(X*fr).sum()/s,m,n/44.1,' '.join('%d'%v for v in e)))
