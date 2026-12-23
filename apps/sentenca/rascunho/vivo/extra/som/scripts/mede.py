import numpy as np, subprocess, sys, re
def le(f):
    r=subprocess.run(['ffmpeg','-v','error','-i',f,'-f','f32le','-ac','2','-ar','48000','-'],capture_output=True).stdout
    return np.frombuffer(r,np.float32).reshape(-1,2)
def lufs(f,a,b):
    r=subprocess.run(['ffmpeg','-hide_banner','-ss',str(a),'-t',str(b-a),'-i',f,'-af','ebur128','-f','null','-'],capture_output=True,text=True).stderr
    return float(re.findall(r'I:\s+(-?[\d.]+) LUFS',r)[-1])
def salto(x,a,b):
    # estalo: o maior salto entre amostras vizinhas no agudo, contra o vizinho dele
    y=np.abs(np.diff(x[int(a*48000):int(b*48000),0],n=2)); n=480
    m=y[:len(y)//n*n].reshape(-1,n).max(1); med=np.median(m)+1e-9
    i=int(np.argmax(m)); return round(float(m[i]),4), round(float(m[i]/med),1), round(a+i*n/48000,2)
if __name__=='__main__':
    f=sys.argv[1]; x=le(f)
    for w in sys.argv[2:]:
        a,b=map(float,w.split('-')); print(w,'LUFS',lufs(f,a,b),'pico dB',round(20*np.log10(np.abs(x[int(a*48000):int(b*48000)]).max()+1e-9),1),'salto',salto(x,a,b))
    e=[20*np.log10(np.sqrt((x[i:i+24000]**2).mean())+1e-9) for i in range(0,len(x)-24000,24000)]
    print(' '.join(f'{v:.0f}' for v in e))
