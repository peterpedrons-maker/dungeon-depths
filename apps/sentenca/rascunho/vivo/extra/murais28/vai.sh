S=/tmp/claude-0/s/744101831698/scratchpad/murais28; cd $S/h
sed 's/o.width = 1640; o.height = 1180/o.width = 408; o.height = 144/; s/for (const det of \[38, 38\])/for (const det of [38])/; s/c.width \* 4, c.height \* 4/c.width, c.height/' $S/h/cist.ts > $S/h/cist1.ts
node folha.mjs $S/h/cist1.ts $S/cist1.png && node poe.mjs 5611 $S/cist1.png 408,144 "$1 await C.place(-2.3,-16,[-5,1.75,-16]); await foto('novo_2m'); await C.place(0.2,-15.2,[-5,1.7,-16]); await foto('novo_5m')"
python3 - <<P
from PIL import Image
a=Image.open('$S/jogo/probe/novo_2m.jpg').crop((250,180,1040,600)); b=Image.open('$S/jogo/probe/novo_5m.jpg').crop((430,250,830,480)).resize((800,460),0)
c=Image.new('RGB',(800,890)); c.paste(a,(0,0)); c.paste(b,(0,425)); c.save('$S/par.png')
P
