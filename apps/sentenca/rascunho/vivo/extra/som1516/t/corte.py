import subprocess,numpy as np,os,glob,sys
I='/home/user/dungeon-depths/apps/sentenca/public/audio/inst/'; O='/tmp/claude-0/s/744101831698/scratchpad/som1516/inst/'
S=44100
def dec(f): return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-f','f32le','-ac','1','-ar','44100','-'],capture_output=True).stdout,np.float32)
def cut(f,g):
    # quadros MP3: 1152 amostras a 44,1 kHz
    x=dec(f); w=int(.02*S); e=np.array([np.sqrt((x[i:i+w]**2).mean()) for i in range(0,len(x)-w,w)]); ok=np.where(e>abs(x).max()*10**(-66/20))[0]
    return x,(ok[-1]+1)*.02+.08
tot=0; antes=0
for d in sorted(os.listdir(I)):
    if not os.path.isdir(I+d): continue
    a=b=0; pior=-999; shift=set(); L=[]
    os.makedirs(O+d,exist_ok=True)
    for f in sorted(glob.glob(I+d+'/*.mp3')):
        g=O+d+'/'+os.path.basename(f); x,fim=cut(f,g); n=os.path.getsize(f); a+=n
        if len(x)/S-fim>.1:
            subprocess.run(['ffmpeg','-y','-v','error','-i',f,'-t','%.3f'%fim,'-c','copy',g]); m=os.path.getsize(g)
            y=dec(g); k=min(len(x),len(y)); r=abs(x[:k-1200]-y[:k-1200]).max(); shift.add(round(20*np.log10(r+1e-9))); res=abs(x[k-1200:]).max()/abs(x).max(); pior=max(pior,20*np.log10(res+1e-9)); L.append(round(k/S,2)); b+=m
        else: subprocess.run(['cp',f,g]); b+=n
    antes+=a; tot+=b
    if a!=b: print(d,a,b,a-b,'dif max dB',shift,'pico do que sai %.0f dB'%pior,L)
print(antes,tot,antes-tot)
