# brilho do giz por plano (para não arranhar) e se cada toque cai no traço
import subprocess,sys,re,numpy as np
D='/tmp/claude-0/s/744101831698/scratchpad/filme5/som_t/'; n=sys.argv[1]
x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f'{D}{n}_efeitos.wav','-ac','1','-f','f32le','-ar','48000','-'],capture_output=True).stdout,np.float32)
ini=dict(zip(range(1,15),[0,5.5,11,16.5,23,27.5,35,40,45,50.5,56,62,66.5,72.5]))
for l in open(D+'../sons_ms.tsv',encoding='utf8'):
    c=l.rstrip('\n').split('\t')
    if len(c)>4 and c[1]=='giz':
        p=int(c[0]); tr=[tuple(map(int,q.split('-'))) for q in c[4].split('): ')[1].split()]
        E=[];B=np.zeros(4)
        for a,b in tr:
            t=4+ini[p]+a/1000; s=x[int(t*48000):int((t+max(.1,(b-a)/1000))*48000)]
            w=x[int((t-.06)*48000):int((t+.1)*48000)]; e=np.convolve(w**2,np.ones(240)/240,'same'); E.append((e.argmax()/48000-.06)*1000)
            X=abs(np.fft.rfft(s*np.hanning(len(s))))**2; f=np.fft.rfftfreq(len(s),1/48000)
            B+=[X[(f>=lo)&(f<hi)].sum() for lo,hi in((0,800),(800,2000),(2000,4500),(4500,20000))]
        print('p%d'%p,len(tr),'traços; faixas % (<800, 800-2k, 2-4,5k, >4,5k):',(100*B/B.sum()).round().astype(int),'; pico do toque, ms depois do traço: mediana %.0f'%np.median(E))
