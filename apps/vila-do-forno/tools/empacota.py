# python3 empacota.py <render sem extensão> <nome do lugar>  → ../public/<lugar>.png, <lugar>_fundo.png (profundidade em 16 bits), <lugar>.json e, se houver, <lugar>_chao.png
# python3 empacota.py <render da camada «sem»> <lugar>_tras <render da frente> <render «chao»>  → só os pixels que estão atrás de alguma coisa alta (cor e profundidade)
import sys,json,os,shutil,numpy as np; from PIL import Image
n,l=sys.argv[1],sys.argv[2]; P='../public/'+l; shutil.copy(n+'.png',P+'.png'); z=np.load(n+'_z.npy'); q=(np.clip((z-60)/80,0,1)*65535).round().astype(int); o=np.zeros(z.shape+(3,),'u1'); o[...,0]=q>>8; o[...,1]=q&255; Image.fromarray(o).save(P+'_fundo.png')
if len(sys.argv)>3:
    f=np.load(sys.argv[3]+'_z.npy'); m=z-f>.2; k=np.array(Image.open(n+'.png').convert('RGB')).astype(float); b=np.array(Image.open(sys.argv[4]+'.png').convert('RGB')).astype(float)
    g=lambda a:np.asarray(Image.fromarray(a.mean(-1).astype('u1')).resize((a.shape[1]//6,a.shape[0]//6),Image.BOX).resize((a.shape[1],a.shape[0]),Image.BILINEAR),float); esc=(g(k)<g(b)*.40)|(k.mean(-1)<b.mean(-1)*.30); k[esc]=(b*np.array([.46,.48,.60]))[esc]; k=k.round().astype('u1')   # debaixo das casas e dos troncos não entra luz: usa o chão iluminado, em tom de sombra
    k[~m]=0; o[~m]=0; o[...,2]=m*255; Image.fromarray(np.dstack([k,(m*255).astype('u1')])).save(P+'.png'); Image.fromarray(o).save(P+'_fundo.png'); print(l,f'{m.mean()*100:.0f}% do mapa tem algo alto na frente'); raise SystemExit
d=json.load(open(n+'.exr.json')); c=n+'.exr_chao.npy'; tem=os.path.exists(c)
if tem: Image.fromarray(np.load(c)).save(P+'_chao.png')
json.dump(dict(obst=[[round(v,2) for v in o] for o in d['obst']],chao=tem),open(P+'.json','w')); print(l,z.min(),z.max(),len(d['obst']),tem)
