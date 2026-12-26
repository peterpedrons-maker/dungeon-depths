# níveis por meio segundo das três camadas, plano a plano; e o loudness
import subprocess,sys,re,numpy as np
D='/tmp/claude-0/s/744101831698/scratchpad/filme5/som_t/'; n=sys.argv[1]
def r(f): return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-f','f32le','-ar','48000','-'],capture_output=True).stdout,np.float32)
W={c:r(f'{D}{n}_{c}.wav') for c in('tudo','musica','efeitos')}
for c in W:
    e=subprocess.run(['ffmpeg','-i',f'{D}{n}_{c}.wav','-af','ebur128=peak=true','-f','null','-'],capture_output=True,text=True).stderr
    print(c,re.findall(r'I:\s+(\S+)',e)[-1],'LUFS; pico',re.findall(r'Peak:\s+(\S+)',e)[-1], 'dur %.1f'%(len(W[c])/48000))
d=[5.5,5.5,5.5,6.5,4.5,7.5,5,5,5.5,5.5,6,4.5,6,7.5,3,8]; t=4.0
st=float(sys.argv[2]) if len(sys.argv)>2 else .5
def lv(x,a,b):
    s=x[int(a*48000):int(b*48000)]; return 20*np.log10(np.sqrt((s**2).mean())+1e-7) if len(s) else -140
print('abre',' '.join('%d'%lv(W['efeitos'],1+k*.25,1.25+k*.25) for k in range(12)))
for k,q in enumerate(d):
    print('p%d'%(k+1),'%.1f'%(t-1))
    for c in('musica','efeitos'): print('   ',c[:3],' '.join('%d'%lv(W[c],t+i*st,t+min(q,(i+1)*st)) for i in range(int(np.ceil(q/st)))))
    t+=q
