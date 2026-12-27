import sys
from PIL import Image
out,cols,lw=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]); fs=sys.argv[4:] or open('/tmp/claude-0/s/744101831698/scratchpad/creditos/ultimas.txt').read().split('\n')
im=[Image.open(f).convert('RGB') for f in fs]
im=[i.resize((lw,i.height*lw//i.width),Image.LANCZOS) if i.width!=lw else i for i in im]
h=im[0].height+6; r=-(-len(im)//cols)
S=Image.new('RGB',(cols*(lw+6),r*h),(255,0,255))
for k,i in enumerate(im): S.paste(i,((k%cols)*(lw+6),(k//cols)*h))
S.save(out)
