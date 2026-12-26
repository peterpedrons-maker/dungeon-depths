import sys
from PIL import Image
n=sys.argv[1]; im=Image.open(n+'.png'); w,h=im.size; r=376*4
for i,y in enumerate(range(0,h-8,r)): im.crop((0,y,w,min(h,y+r))).save(f'{n}{"abcdef"[i]}.png'); print(i)
