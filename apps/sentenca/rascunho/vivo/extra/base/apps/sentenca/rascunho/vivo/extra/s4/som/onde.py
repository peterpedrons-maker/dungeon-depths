import subprocess,sys,numpy as np
x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',sys.argv[1],'-f','f32le','-ac','1','-ar','48000','-'],capture_output=True).stdout,np.float32)
X=np.fft.rfft(x); fr=np.fft.rfftfreq(len(x),1/48000); y=np.fft.irfft(X*((fr>=350)&(fr<4000)),len(x)); n=4800
e=np.array([20*np.log10(np.sqrt((y[i:i+n]**2).mean())+1e-9) for i in range(0,len(y)-n+1,n)])
print([(round(i/10,1),round(e[i])) for i in range(3,len(e)) if e[i]-np.median(e[max(0,i-6):i])>5 and e[i]>=e[i-1]])
