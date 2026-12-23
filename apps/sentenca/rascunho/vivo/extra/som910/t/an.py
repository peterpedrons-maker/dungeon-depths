import numpy as np,subprocess
x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i','../wav/demo/demo.wav','-f','f32le','-ac','1','-ar','44100','-'],capture_output=True).stdout,np.float32)
S=44100
def M(a,b):
    r=subprocess.run(['ffmpeg','-hide_banner','-ss',str(a),'-t',str(max(b-a,.8)),'-i','../wav/demo/demo.wav','-af','ebur128=peak=true','-f','null','-'],capture_output=True,text=True).stderr
    import re
    m=[float(q) for q in re.findall(r' M:\s*(-?[\d.]+)',r)]
    s=x[int(a*S):int(b*S)]; X=np.abs(np.fft.rfft(s))**2; f=np.fft.rfftfreq(len(s),1/S); B=[0,150,500,1500,4000,22050]
    return 'Mmax %6.1f med %6.1f pico %5.1f  '%(max(m),np.median(m),20*np.log10(abs(s).max()+1e-9))+' '.join('%2d'%(100*X[(f>=p)&(f<q)].sum()/X.sum()) for p,q in zip(B,B[1:]))
for n,a,b in [('passos',.6,2.8),('forte',3.2,5),('fraco',6,7.4),('lustra',8,14),('rolam',14.4,16.4),('dente',17.4,18.3),('queda',18.4,19.4),('8 tambores',19.6,25),('alavanca',26.4,27.6),('volta comeco',28,33),('volta embalada',36,40.1),('porta',40.3,43.5),('laje',44.8,47.4),('sobe',48.8,50),('vazio10+tema',54.5,56),('ponto',56,57.5),('manga',59.4,61),('desliza',61,65.5),('vazio+tema',66.5,68.9),('le',69.5,71.3),('silencio lido',72.2,73.3),('escreve',76,79.8),('mao',128-40+.3,90),('le2',91.2,93.5),('manga2',94.7,99),('pousa',104.2,105.5),('curva',106.8,110.1),('silencio',111.5,113),('tema volta',119,122)]: print('%-15s'%n,M(a,b))
