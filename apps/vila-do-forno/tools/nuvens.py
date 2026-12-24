# python3 nuvens.py <render das nuvens> → ../public/nuvens.png: seis nuvens recortadas (3×2), com a borda em pontinhos
import sys,numpy as np; from PIL import Image
n=sys.argv[1]; c=np.array(Image.open(n+'.png').convert('RGB')); m=np.load(n+'_z.npy')<200; Image.fromarray(np.dstack([c,m*255]).astype('u1')).crop((30,0,1170,750)).save('../public/nuvens.png'); print('nuvens',m.mean().round(2))
