# mede.py <prefixo> : por plano, nivel da musica e dos efeitos
import sys,wave,numpy as np,subprocess,re
P=[0,5,10.5,15,21,25.5,32,37.5,44,51,56,62,67,74.5,81]
def rd(f):
    w=wave.open(f);a=np.frombuffer(w.readframes(w.getnframes()),np.int16).reshape(-1,w.getnchannels())/32768.;return a.mean(1),w.getframerate()
def lufs(f,a=None,b=None):
    r=subprocess.run(['ffmpeg','-hide_banner','-nostats']+(['-ss',str(a),'-t',str(b)] if b else [])+['-i',f,'-af','ebur128=peak=true','-f','null','-'],capture_output=True,text=True).stderr
    r=r[r.rindex('Summary'):];return float(re.search(r'I:\s+(-?[\d.]+|-inf)',r)[1]),float(re.search(r'Peak:\s+(-?[\d.]+|-inf)',r)[1])
if __name__=='__main__':
    pre=sys.argv[1]
    for k in ('musica','efeitos','tudo'):
        f=f'{pre}_{k}.wav';print(k,'total',lufs(f,6.5,74.5),' '.join(f'{i+1}:{lufs(f,6.5+P[i],P[i+1]-P[i])[0]:.0f}' for i in range(14)))
