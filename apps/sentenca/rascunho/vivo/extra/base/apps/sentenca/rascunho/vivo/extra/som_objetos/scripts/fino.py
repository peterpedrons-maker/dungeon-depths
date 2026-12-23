import subprocess,numpy as np,sys
for a in sys.argv[1:]:
    f,hp,lp=a.split(':')
    x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f+'.mp3','-af',f'highpass=f={hp},lowpass=f={lp}','-f','f32le','-ac','1','-ar','48000','-'],capture_output=True).stdout,np.float32)
    n=960; k=len(x)//n; X=x[:k*n].reshape(-1,n); pk=20*np.log10(np.abs(X).max(1)+1e-6); r=20*np.log10(np.sqrt((X**2).mean(1))+1e-6)
    print(f,hp,'\n pico',' '.join(f'{i*20}:{int(p)}' for i,p in enumerate(pk)),'\n rms',' '.join('%d'%v for v in r))
