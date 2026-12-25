# python3 seca.py <lugar> <render «sem»>  → onde a água encostava na pedra, o desenho da frente guardava a linha escura e o reflexo dela, que ficavam depois de a água descer: ali entra a cor do desenho seco
import sys,json,numpy as np; from PIL import Image
l,T=sys.argv[1:3]; P='../public/'+l; a=np.array(Image.open(P+'.png').convert('RGB')); b=np.array(Image.open(T+'.png').convert('RGB')); f=np.array(Image.open(P+'_tras_fundo.png').convert('RGB')); B=np.array(Image.open(P+'_pecas_fundo.png').convert('RGB'))
H,W=a.shape[:2]; ag=np.zeros((H,W),bool)
for s in json.load(open(P+'.json'))['pecas']:
    if len(s)>8 and s[8].startswith('agua'): X,Y,w,h,ax,ay=s[:6]; ag[Y:Y+h,X:X+w]|=B[ay:ay+h,ax:ax+w,2]>=128
q=np.asarray(Image.fromarray((ag*255).astype('u1')).resize((W//8,H//8),Image.BOX).resize((W,H),Image.BILINEAR))>4; m=q&~ag&(np.abs(a.astype(int)-b).sum(-1)>18); a[m]=b[m]; Image.fromarray(a).save(P+'.png'); print(l,'beiradas secas:',int(m.sum()))
