exec(open('f0.py').read().split("if __name__")[0])
import sys
x=rd(sys.argv[1]); 
for a in [float(q) for q in sys.argv[2:]]:
    y=x[int(a*16000):int((a+.2)*16000)]*np.hanning(3200); p,_=f0(x[int(a*16000):int((a+.2)*16000)]); f=np.median(p[p>0]) if (p>0).any() else 150
    X=20*np.log10(np.abs(np.fft.rfft(y,32768))+1e-9); fr=np.fft.rfftfreq(32768,1/16000)
    print(a,'f0 %.0f'%f,' '.join('%d:%.0f'%(k*f,X[(fr>k*f*.95)&(fr<k*f*1.05)].max()) for k in range(1,10)))
