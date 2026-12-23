import sys,subprocess,numpy as np
def L(f):
    x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-af','highpass=f=150','-f','f32le','-ac','1','-ar','48000','-'],capture_output=True).stdout,np.float32)
    return np.array([10*np.log10((x[i:i+24000]**2).mean()+1e-12) for i in range(0,len(x)-24000,24000)])
m,e=L(sys.argv[1]+'_musica.wav'),L(sys.argv[1]+'_efeitos.wav')
print('efeito acima da música -4dB (t do filme: fx/mus):',' '.join(f"{i/2-6.5:.1f}:{e[i]:.0f}/{m[i]:.0f}" for i in range(13,min(len(m),len(e))) if e[i]>m[i]-4 and e[i]>-55))
