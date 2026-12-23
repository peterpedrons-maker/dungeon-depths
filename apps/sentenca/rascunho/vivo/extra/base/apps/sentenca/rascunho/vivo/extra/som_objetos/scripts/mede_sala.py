import re,subprocess,sys,glob,os,numpy as np
D=sys.argv[1]
def M(f):
    r=subprocess.run(['ffmpeg','-hide_banner','-i',f,'-af','ebur128','-f','null','-'],capture_output=True,text=True).stderr
    return [(float(a),float(b)) for a,b in re.findall(r't:\s*([\d.]+)\s.*?M:\s*(-?[\d.]+)',r)]
for f in sorted(glob.glob(D+'/f_*.wav')):
    n=os.path.basename(f)[2:-4]; b=[m for t,m in M(f) if t>3]; s=M(D+'/s_'+n+'.wav')
    a=max(m for t,m in s if 1<t<4.5); c=max(m for t,m in s if 5<t<9)
    print(f'{n:28s} fundo med {np.median(b):6.1f} max {max(b):6.1f} | som {a:6.1f} {c:6.1f} | som-fundo {max(a,c)-np.median(b):+5.1f}')
