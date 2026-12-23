import subprocess,sys,glob,numpy as np,re
for f in sorted(glob.glob(sys.argv[1]+'/*.wav')):
    x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-f','f32le','-ac','2','-ar','48000','-'],capture_output=True).stdout,np.float32).reshape(-1,2)
    r=subprocess.run(['ffmpeg','-hide_banner','-i',f,'-af','ebur128','-f','null','-'],capture_output=True,text=True).stderr
    M=[float(v) for v in re.findall(r' M:\s*(-?[\d.]+)',r)]; I=re.findall(r'I:\s+(-?[\d.]+) LUFS',r)[-1]
    e=np.sqrt((x[:len(x)//480*480].reshape(-1,960)**2).mean(1)); a=np.where(e>e.max()*.03)[0]
    y=x.mean(1); X=np.abs(np.fft.rfft(y))**2; fr=np.fft.rfftfreq(len(y),1/48000); b=[100*X[(fr>=p)&(fr<q)].sum()/X.sum() for p,q in ((0,150),(150,500),(500,1500),(1500,4000),(4000,24000))]
    print('%-14s Mmax %6.1f  I %6s  pico %5.1f  soa %.2f-%.2f s  bandas %s'%(f.split('/')[-1][:-4],max(M),I,20*np.log10(abs(x).max()+1e-9),a[0]/100,a[-1]/100,' '.join('%2d'%v for v in b)))
