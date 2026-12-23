# python3 -I mede.py arq.wav [t0] : LUFS integrado e, por segundo, o M (400 ms) maximo
import sys,re,subprocess
def M(f):
    r=subprocess.run(['ffmpeg','-hide_banner','-i',f,'-af','ebur128=peak=sample','-f','null','-'],capture_output=True,text=True).stderr
    I=re.findall(r'I:\s+(-?[\d.]+) LUFS',r)[-1]; pk=re.findall(r'Peak:\s+(-?[\d.]+)',r)[-1]
    return float(I),float(pk),[(float(a),float(b)) for a,b in re.findall(r't:\s*([\d.]+).*?M:\s*(-?[\d.]+)',r)]
t0=float(sys.argv[1])
for f in sys.argv[2:]:
    I,pk,m=M(f); L={}
    for t,v in m: L.setdefault(int((t-.2-t0)//1),[]).append(v)
    print('##',f,'I',I,'pico',pk); ks=sorted(L); 
    for a in range(0,len(ks),20): print('  %4d:'%ks[a],' '.join('%4d'%round(max(L[k])) for k in ks[a:a+20]))
