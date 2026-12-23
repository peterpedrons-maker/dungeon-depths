import numpy as np,struct
def read(p):
    b=open(p,'rb').read(); i=8; ch=[]; att={}
    def cs(i): j=b.index(0,i); return b[i:j].decode(),j+1
    while b[i]:
        n,i=cs(i); t,i=cs(i); s=struct.unpack('<i',b[i:i+4])[0]; i+=4; v=b[i:i+s]
        if n=='channels':
            k=i
            while b[k]: c,k=cs(k); pt=struct.unpack('<i',b[k:k+4])[0]; k+=16; ch.append((c,pt))
        att[n]=v; i+=s
    x0,y0,x1,y1=struct.unpack('<4i',att['dataWindow']); W,H=x1-x0+1,y1-y0+1; assert att['compression'][0]==0
    i+=1; off=np.frombuffer(b,'<u8',H,i); sz={0:4,1:2,2:4}; dt={0:'<u4',1:'<f2',2:'<f4'}; out={c:np.empty((H,W),'f4') for c,_ in ch}
    for y in range(H):
        o=int(off[y])+8
        for c,p_ in ch: out[c][y]=np.frombuffer(b,dt[p_],W,o); o+=W*sz[p_]
    return out
