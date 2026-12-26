import sys,glob,subprocess,numpy as np
for f in sorted(sum([glob.glob(a) for a in sys.argv[1:]],[])):
    x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-f','f32le','-ac','2','-ar','48000','-'],capture_output=True).stdout,np.float32).reshape(-1,2).mean(1)
    # o último passo começa em 6+3*.55=7.65
    r=lambda a,b:20*np.log10(np.sqrt((x[int(a*48000):int(b*48000)]**2).mean())+1e-9)
    print(f,'golpe %.1f'%r(7.65,7.8),' '.join('%d-%d:%.1f'%(a*1000,b*1000,r(7.65+a,7.65+b)) for a,b in((.2,.35),(.35,.55),(.55,.9),(.9,1.4),(1.4,2.2))))
