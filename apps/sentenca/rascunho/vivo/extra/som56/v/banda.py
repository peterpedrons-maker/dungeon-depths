import subprocess,sys,numpy as np
def le(f): return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-f','f32le','-ac','1','-ar','24000','-'],capture_output=True).stdout,np.float32)
B=((40,150),(150,400),(400,900),(900,4000))
for f,ts in (('amb',((1,3.5),(8,12.5),(14.9,15.4),(15.4,17),(18,25))),('antes',((14.9,15.4),(15.4,17),(18,25))),('so_queda',((8,12.5),(15,15.5))),('so_sopro',((8,12.5),(15,15.5))),('fx',((6,6.7),(13,14.4)))):
    x=le('out/%s.wav'%f)
    for a,b in ts:
        y=x[int(a*24000):int(b*24000)]; X=np.abs(np.fft.rfft(y*np.hanning(len(y))))**2; q=np.fft.rfftfreq(len(y),1/24000)
        print('%-9s %4.1f-%4.1f s'%(f,a,b),' '.join('%s: %.0f'%(p,10*np.log10(X[(q>=p[0])&(q<p[1])].sum()/len(y)**2*5.3+1e-12)) for p in B))
