import sys; sys.argv=['x']
exec(open('tremor.py').read().split('for t in range')[0])
ims=[]
for t,box in ((13,(230,60,460,330)),(29,(220,60,460,350))):
    f=le(t,2); d=np.diff(f,axis=0); m=(((d[1:]*d[:-1])<0)&(np.minimum(abs(d[1:]),abs(d[:-1]))>14)).sum(0)
    g=np.stack([f[0]*.6]*3,-1).astype(np.uint8); g[m>=6]=(255,40,40); g[(m>=3)&(m<6)]=(255,190,0)
    ims.append(Image.fromarray(g).crop(box).resize((900,int(900*(box[3]-box[1])/(box[2]-box[0]))),0))
w=Image.new('RGB',(1810,max(i.height for i in ims))); w.paste(ims[0],(0,0)); w.paste(ims[1],(910,0)); w.save('mapa_tremor.png')
