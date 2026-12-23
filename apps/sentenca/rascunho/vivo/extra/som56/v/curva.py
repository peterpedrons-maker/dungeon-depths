import subprocess,sys,re
for f in sys.argv[1:]:
    r=subprocess.run(['ffmpeg','-hide_banner','-i',f,'-af','ebur128=peak=sample','-f','null','-'],capture_output=True,text=True).stderr
    M=[float(v) for v in re.findall(r' M:\s*(-?[\d.]+)',r)]
    print(f,'M a cada 0,5 s:',' '.join('%.0f'%M[i] for i in range(4,len(M),5)), re.findall(r'I:\s+(-?[\d.]+) LUFS',r)[-1], re.findall(r'Peak:\s+(-?[\d.]+)',r)[-1])
