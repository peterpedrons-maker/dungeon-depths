import sys,json,shutil,numpy as np; from PIL import Image
n=sys.argv[1]; shutil.copy(n+'.png','../public/vila.png'); z=np.load(n+'_z.npy'); q=(np.clip((z-60)/80,0,1)*65535).round().astype(int); o=np.zeros(z.shape+(3,),'u1'); o[...,0]=q>>8; o[...,1]=q&255; Image.fromarray(o).save('../public/fundo.png')
d=json.load(open(n+'.exr.json')); json.dump(dict(obst=[[round(v,2) for v in o] for o in d['obst']]),open('../public/dados.json','w')); print(z.min(),z.max(),len(d['obst']))
