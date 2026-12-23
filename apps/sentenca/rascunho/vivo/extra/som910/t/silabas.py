exec(open('f0.py').read().split("if __name__")[0])
import glob
for f in sorted(glob.glob('../src/vom/*.ogg')):
    x=rd(f,af='highpass=f=250,lowpass=f=3000'); n=160
    e=np.sqrt(np.convolve(x**2,np.ones(640)/640,'same'))[::n]  # 10 ms
    d=20*np.log10(e/np.percentile(e,95)+1e-4)
    # picos de silaba
    pk=[i for i in range(4,len(d)-4) if d[i]==d[i-4:i+5].max() and d[i]>-22]
    gaps=np.diff(pk)*.01
    # melhor janela de 9 s: mais silabas e menos pausas
    best=max(range(0,len(d)-900,50),key=lambda a:sum(a<=q<a+900 for q in pk)-40*max(0,(d[a:a+900]<-24).mean()-.15))
    print(f.split('/')[-1],'silabas/s %.1f'%(len(pk)/(len(d)*.01)),'melhor',best*.01,sum(best<=q<best+900 for q in pk)/9,'pausa %.0f%%'%(100*(d[best:best+900]<-24).mean()))
