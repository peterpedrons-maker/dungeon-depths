import sys,subprocess,glob,re
for f in sorted(glob.glob(sys.argv[1]+'/*.wav')):
    r=subprocess.run(['ffmpeg','-hide_banner','-ss','9','-i',f,'-af','ebur128','-f','null','-'],capture_output=True,text=True).stderr
    print(f,'assentado',re.findall(r'I:\s+(-?[\d.]+) LUFS',r)[-1])
