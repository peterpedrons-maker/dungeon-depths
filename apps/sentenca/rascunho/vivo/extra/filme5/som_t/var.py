import subprocess,sys,numpy as np
T='/tmp/claude-0/s/744101831698/scratchpad/filme5/som_t/'
x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',T+sys.argv[1],'-ac','1','-f','f32le','-ar','48000','-'],capture_output=True).stdout,np.float32)
a=float(sys.argv[2]);b=min(float(sys.argv[3]),len(x)/48000)
print(sys.argv[1],'%.1f s'%(len(x)/48000),' '.join('%d'%(20*np.log10(np.sqrt((x[int(t*48000):int((t+.5)*48000)]**2).mean())+1e-7)) for t in np.arange(a,b-.4,.5)))
