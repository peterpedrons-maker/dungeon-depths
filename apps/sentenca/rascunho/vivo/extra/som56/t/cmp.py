import wave,numpy as np,glob,os
for f in sorted(glob.glob('../wav/antes/*.wav')):
    g=f.replace('antes','depois'); r=lambda q: np.frombuffer(wave.open(q).readframes(10**9),np.int16).astype(int)
    a,b=r(f),r(g); print(os.path.basename(f),len(a)==len(b),'dif max',abs(a-b).max())
