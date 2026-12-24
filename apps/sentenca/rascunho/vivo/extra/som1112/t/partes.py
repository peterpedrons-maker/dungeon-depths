import subprocess,sys,numpy as np
P={'c5_gente': {'pe00': (0.0, 0.2), 'pe01': (0.22, 0.2), 'pe10': (0.44, 0.2), 'pe11': (0.66, 0.2), 'pe20': (0.88, 0.2), 'pe21': (1.1, 0.2), 'pe30': (1.32, 0.2), 'pe31': (1.54, 0.2), 'pe40': (1.76, 0.2), 'pe41': (1.98, 0.2), 'pedras': (2.25, 0.6), 'tear': (2.95, 0.5), 'pano': (3.5, 0.55), 'cuia': (4.15, 0.38)}, 'c5_calha': {'l': (0, 3)}, 'c5_descida': {'no': (0, 0.3), 'fresta': (0.35, 0.56), 'fundo': (0.95, 0.8)}}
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
