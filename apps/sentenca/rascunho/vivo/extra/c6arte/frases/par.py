import sys
from PIL import Image
suf,L,out=sys.argv[1],sys.argv[2].split(','),sys.argv[3]
o=Image.new('RGB',(1600,450*len(L)))
for i,q in enumerate(L):
    for k,p in enumerate('ad'):
        try: o.paste(Image.open(f'frases/{p}{suf}_{q}.png').convert('RGB').resize((800,450)),(k*800,i*450))
        except Exception as e: print(e)
o.save(out)
