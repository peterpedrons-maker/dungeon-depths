import subprocess,numpy as np
P={'c5_ferro':dict(tecla=(0,.28),solta=(.3,.2),anda=(.55,1.9),assenta=(2.5,.7)),'c5_bola':dict(chapa=(0,.5),grade=(.55,.42),barra=(1.0,.09),taca=(1.1,.72),aro=(1.85,.33),sucata=(2.2,.8)),'c5_rola':dict(l=(0,2.2)),'c5_folha':dict(cai=(0,.8),corre=(.8,3.6),para=(4.45,.3))}
for f,ps in P.items():
    x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i','out/sfx/'+f+'.mp3','-f','f32le','-ac','1','-ar','44100','-'],capture_output=True).stdout,np.float32)
    print(f,len(x)/44100)
    for k,(a,d) in ps.items():
        y=x[int(a*44100):int((a+d)*44100)]; X=np.abs(np.fft.rfft(y))**2; fr=np.fft.rfftfreq(len(y),1/44100); s=X.sum()
        b=[100*X[(fr>=p)&(fr<q)].sum()/s for p,q in ((0,150),(150,500),(500,1500),(1500,4000),(4000,22050))]
        m=fr[X.argmax()]; ton=X[(fr>m*.97)&(fr<m*1.03)].sum()/s
        n=max(1,len(y)//20); e=[20*np.log10(np.sqrt((y[i:i+n]**2).mean())+1e-5) for i in range(0,len(y)-n+1,n)]
        print('  %-8s pico %.1f rms %.1f bandas %s raia %d Hz %.0f%% env(%dms) %s'%(k,20*np.log10(abs(y).max()+1e-9),20*np.log10(np.sqrt((y**2).mean())),' '.join('%2d'%v for v in b),m,100*ton,n/44.1,' '.join('%d'%v for v in e)))
