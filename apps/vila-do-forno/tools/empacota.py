# python3 empacota.py <render sem extensão> <nome do lugar>  → ../public/<lugar>.png, <lugar>_fundo.png (profundidade em 16 bits), <lugar>.json e, se houver, <lugar>_chao.png
import sys,json,os,shutil,numpy as np; from PIL import Image
n,l=sys.argv[1],sys.argv[2]; P='../public/'+l; shutil.copy(n+'.png',P+'.png'); z=np.load(n+'_z.npy'); q=(np.clip((z-60)/80,0,1)*65535).round().astype(int); o=np.zeros(z.shape+(3,),'u1'); o[...,0]=q>>8; o[...,1]=q&255; Image.fromarray(o).save(P+'_fundo.png')
d=json.load(open(n+'.exr.json')); c=n+'.exr_chao.npy'; tem=os.path.exists(c)
if tem: Image.fromarray(np.load(c)).save(P+'_chao.png')
json.dump(dict(obst=[[v if isinstance(v,str) else round(v,2) for v in o] for o in d['obst']],chao=tem,**({'lumes':d['lumes']} if 'lumes' in d else {}),**({k:d[k] for k in('a','b','redonda','porta','caixas')} if 'caixas' in d else {})),open(P+'.json','w')); print(l,z.min(),z.max(),len(d['obst']),tem)
if tem: from margem import filtra; filtra(l)   # ninguém pisa onde não há chão desenhado
