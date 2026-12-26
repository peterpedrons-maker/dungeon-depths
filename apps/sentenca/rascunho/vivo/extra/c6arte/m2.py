from PIL import Image
S=Image.new('RGB',(1900,1380))
for i,q in enumerate(['l22','l2c']):
    a=Image.open(f's15/w/n_{q}.png').convert('RGB'); S.paste(a.resize((950,439)),(0,i*440))
    S.paste(a.crop((330,130,550,330)).resize((484,440),0),(950,i*440))
P=[('cima',(880,495),(0,885)),('porta',(880,495),(885,885)),('arco1v',(460,259),(1438,0))]
for q,t,o in P: S.paste(Image.open(f's15/w/p_{q}.png').convert('RGB').resize(t),o)
S.save('s15/w/p.png')
