import json,sys
from PIL import Image,ImageDraw,ImageFont
D='/tmp/claude-0/s/744101831698/scratchpad/gif'
L=json.load(open(D+'/lista.json'))
T={1:('1 · Chegue perto de uma das duas casas de baixo','No celular, toque nela. No PC, olhe para ela e aperte E'),
2:('2 · Na casa da esquerda, ligue os pontos: IR','Toque nos pontos na ordem em que o cursor mostra'),
3:('3 · Na casa da direita: DADO','Os 4 lados, e 2 toques em cada ponto: os 4 cantos e o meio'),
4:('4 · Toque em «Gravar» (no PC, Enter)','O filme do final secreto começa')}
fp='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'; f1=ImageFont.truetype(fp,21); f2=ImageFont.truetype(fp.replace('-Bold',''),16)
for p,(a,b) in T.items():
    fr=[];du=[]
    for q in [q for q in L if q['passo']==p]:
        im=Image.open(q['f']).convert('RGB'); W,H=im.size
        o=Image.new('RGB',(W,H+66),(13,11,18)); o.paste(im,(0,66)); d=ImageDraw.Draw(o)
        d.text((14,8),a,font=f1,fill=(240,194,94)); d.text((14,38),b,font=f2,fill=(239,230,208))
        if q['rato']:
            x,y=q['rato'][0],q['rato'][1]+66
            d.ellipse((x-15,y-15,x+15,y+15),outline=(240,194,94),width=3)
            d.polygon([(x,y),(x,y+22),(x+6,y+17),(x+15,y+15)],fill=(255,255,255),outline=(0,0,0))
        fr.append(o.quantize(96,method=Image.Quantize.MEDIANCUT,dither=Image.Dither.NONE)); du.append(q['ms'])
    du[-1]+=900
    fr[0].save(f'{D}/passo{p}.gif',save_all=True,append_images=fr[1:],duration=du,loop=0,optimize=False)
    print(p,len(fr),sum(du)/1000)
