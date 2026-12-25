import subprocess,json
D=list(json.load(open('secs.json')).items());inp=[];f=''
for i,(n,s) in enumerate(D):
    inp+=['-i',f'd/{n}.wav']; fi=.03 if n=='f' else .25; fo=.05 if n=='e' else .4
    f+=f'[{i}:a]afade=t=in:d={fi:.2f},afade=t=out:st={s-fo:.2f}:d={fo:.2f}[x{i}];'
f+=''.join(f'[x{i}]' for i in range(len(D)))+f'concat=n={len(D)}:v=0:a=1,volume=3dB,alimiter=limit=0.89:level=disabled[o]'
subprocess.run(['ffmpeg','-y','-v','error',*inp,'-filter_complex',f,'-map','[o]','-b:a','160k','../salas_11_e_12.mp3'],check=True)
