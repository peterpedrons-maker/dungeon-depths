import subprocess,re,numpy as np
F='/tmp/claude-0/s/744101831698/scratchpad/filme5/tamanho_unico_com_som.mp4'
e=subprocess.run(['ffmpeg','-i',F,'-vn','-af','ebur128=peak=true','-f','null','-'],capture_output=True,text=True).stderr
print(re.findall(r'I:\s+(\S+)',e)[-1],'LUFS, pico',re.findall(r'Peak:\s+(\S+)',e)[-1])
x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',F,'-vn','-ac','1','-f','f32le','-ar','48000','-'],capture_output=True).stdout,np.float32)
l=lambda a,b:20*np.log10(np.sqrt((x[int(a*48000):int(b*48000)]**2).mean())+1e-7)
print('traço 0,35:',['%.0f'%l(.25+i*.05,.3+i*.05) for i in range(6)])
print('banco 14,42:',['%.0f'%l(14.32+i*.05,14.37+i*.05) for i in range(6)])
print('bota 42,0:',['%.0f'%l(41.9+i*.05,41.95+i*.05) for i in range(6)])
print('silêncio de 81,4:',['%.0f'%l(81.4+i*.2,81.6+i*.2) for i in range(18)])
print('harpa 84,85:',['%.0f'%l(84.85+i*.05,84.9+i*.05) for i in range(6)],'fim de 85,5:',['%.0f'%l(85.5+i*.5,86+i*.5) for i in range(15)])
