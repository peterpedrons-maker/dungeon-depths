import os,sys
from PIL import Image
D='/tmp/claude-0/s/744101831698/scratchpad/filme5/'
def ac(p,t):
    fs=[f for f in os.listdir(D+'fv') if f.startswith(p+'_')]
    return min(fs,key=lambda f:abs(float(f[4:-4])-t))
def folha(l,cols,w,out,g=8):
    h=w*9//16; r=(len(l)+cols-1)//cols
    o=Image.new('RGB',(cols*(w+g)+g,r*(h+g)+g),(20,20,24))
    for i,(p,t) in enumerate(l): o.paste(Image.open(D+'fv/'+ac(p,t)).convert('RGB').resize((w,h),Image.LANCZOS),(g+(i%cols)*(w+g),g+(i//cols)*(h+g)))
    o.save(out)
if __name__=='__main__': folha([('p04',1.45),('p04',5.05),('p09',.85),('p09',3.0)],2,1000,D+'c.png')
