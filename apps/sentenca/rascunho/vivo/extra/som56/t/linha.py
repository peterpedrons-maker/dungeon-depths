import subprocess,sys,numpy as np,re
f=sys.argv[1]; p=float(sys.argv[2]) if len(sys.argv)>2 else 1
r=subprocess.run(['ffmpeg','-hide_banner','-i',f,'-af','ebur128','-f','null','-'],capture_output=True,text=True).stderr
M=[(float(a),float(b)) for a,b in re.findall(r't:\s*([\d.]+)\s.*?M:\s*(-?[\d.]+)',r)]
print(re.findall(r'I:\s+(-?[\d.]+) LUFS',r)[-1]); d={}
for t,m in M: d.setdefault(int(t/p),[]).append(m)
print(' '.join('%g:%d'%(k*p,max(v)) for k,v in d.items()))
