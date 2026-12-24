import subprocess,sys,numpy as np
def ld(f): return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-ss','6.5','-i',f,'-f','f32le','-ac','1','-ar','48000','-'],capture_output=True).stdout,np.float32)
x=ld(sys.argv[1]+'_musica.wav')
NN=['do','do#','re','mib','mi','fa','fa#','sol','lab','la','sib','si']
def tops(t,d=.35):
    y=x[int(t*48000):int((t+d)*48000)]*np.hanning(int((t+d)*48000)-int(t*48000)); X=np.abs(np.fft.rfft(y,1<<18)); f=np.fft.rfftfreq(1<<18,1/48000); r=[]
    for m in range(28,92):
        h=440*2**((m-69)/12); s=X[(f>h*.985)&(f<h*1.015)].max(); r.append((s,m))
    top=max(r)[0]; r=[(20*np.log10(s/top),m) for s,m in r]
    r=[(a,m) for i,(a,m) in enumerate(r) if a>-22 and (i==0 or a>=r[i-1][0]) and (i==len(r)-1 or a>=r[i+1][0])]
    return ' '.join('%s%d(%d)'%(NN[m%12],m//12-1,a) for a,m in sorted(r,reverse=True)[:8])
for t,n in ((4.2,'p1 no degrau'),(6.5,'p2 quina'),(7.42,'p2 cai'),(11.6,'p3 no degrau'),(14.6,'p3 fim'),(21.8,'p5 antes'),(22.6,'p5 alto'),(33.0,'p7 dois pontos'),(44.2,'p9 grave'),(46.5,'p9 um so'),(51.2,'p10 frase 1'),(52.2,'fa'),(54.5,'p11 no degrau'),(56,'p11 depois'),(63.44,'p12 antes',),(63.75,'p12 desceu'),(65,'p12 depois'),(73.5,'p14 olha'),(75.3,'p14 volta'),(76.1,'p14 fim'),(79,'ressoa')): print('%5.1f %-16s'%(t,n),tops(t,.13 if n=='p12 antes' else .35))
h=12000; L=[20*np.log10(np.sqrt((x[i:i+h]**2).mean())+1e-9) for i in range(int(76.5*48000),len(x)-h,h)]
print('cauda',' '.join('%.0f'%v for v in L)); d=np.diff([v for v in L if v>-50]); print('maior queda %.1f, maior subida %.1f'%(d.min(),d.max()))
