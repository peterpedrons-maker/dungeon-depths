import subprocess,sys,numpy as np
P={'c5_cacho':dict(um=(0,.6),dois=(.65,.8),cinco=(1.5,1.2)),'c5_balanca':dict(pino=(0,.32),foge=(.35,.5),range=(.95,.76),assenta=(1.75,.42),encosta=(2.25,.33))}
for f,ps in P.items():
    x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i','out/sfx/'+f+'.mp3','-f','f32le','-ac','1','-ar','44100','-'],capture_output=True).stdout,np.float32)
    for k,(a,d) in ps.items():
        y=x[int(a*44100):int((a+d)*44100)]; X=np.abs(np.fft.rfft(y))**2; fr=np.fft.rfftfreq(len(y),1/44100); s=X.sum()
        b=[100*X[(fr>=p)&(fr<q)].sum()/s for p,q in ((0,150),(150,500),(500,1500),(1500,4000),(4000,22050))]
        # tonalidade: quanto da energia mora na raia mais forte (±3 %)
        m=fr[X.argmax()]; ton=X[(fr>m*.97)&(fr<m*1.03)].sum()/s
        n=1764; e=[20*np.log10(np.sqrt((y[i:i+n]**2).mean())+1e-5) for i in range(0,len(y)-n+1,n)]
        print('%-8s pico %.1f rms %.1f bandas %s raia %d Hz %.0f%% env40ms %s'%(k,20*np.log10(abs(y).max()),20*np.log10(np.sqrt((y**2).mean())),' '.join('%2d'%v for v in b),m,100*ton,' '.join('%d'%v for v in e)))
