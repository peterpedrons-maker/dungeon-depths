import subprocess,sys,numpy as np
P={'c5_lamparina':dict(bate=(0,.36),solta=(.4,.4),chega=(.85,.45),palavra=(1.35,.2),morre=(1.6,1.12),pequena=(2.8,.7)),'c5_trilho':dict(l=(0,2.4)),'c5_laje':dict(tudo=(0,2.05)),'c5_polida':dict(l=(0,3)),'c5_baque':dict(passa=(0,.36),para=(.5,.42),treme=(1.05,.28),sai=(1.4,.2),vao=(1.7,1.6))}
for f,ps in P.items():
    try: x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i','out/sfx/'+f+'.mp3','-f','f32le','-ac','1','-ar','44100','-'],capture_output=True).stdout,np.float32)
    except Exception as e: print(f,e); continue
    print(f,len(x)/44100)
    for k,(a,d) in ps.items():
        y=x[int(a*44100):int((a+d)*44100)]; X=np.abs(np.fft.rfft(y))**2; fr=np.fft.rfftfreq(len(y),1/44100); s=X.sum()
        b=[100*X[(fr>=p)&(fr<q)].sum()/s for p,q in ((0,150),(150,500),(500,1500),(1500,4000),(4000,22050))]
        m=fr[X.argmax()]; ton=X[(fr>m*.97)&(fr<m*1.03)].sum()/s
        n=max(1,len(y)//20); e=[20*np.log10(np.sqrt((y[i:i+n]**2).mean())+1e-5) for i in range(0,len(y)-n+1,n)]
        print('  %-8s pico %.1f rms %.1f bandas %s raia %d Hz %.0f%% env(%dms) %s'%(k,20*np.log10(abs(y).max()+1e-9),20*np.log10(np.sqrt((y**2).mean())),' '.join('%2d'%v for v in b),m,100*ton,n/44.1,' '.join('%d'%v for v in e)))
