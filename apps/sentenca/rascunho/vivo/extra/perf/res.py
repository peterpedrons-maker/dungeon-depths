import re,sys
skip={'','WebGLRenderer.render','o.renderer.render','renderObject','renderObjects','renderScene','WebGLRenderer.renderBufferDirect','mapas.render','m.render'}
for f in sys.argv[1:]:
    p=''
    for l in open(f,encoding='utf-8'):
        m=re.match(r'== (\S+)',l)
        if m: p=m[1]; print(l.strip()[:120]); continue
        m=re.match(r'\s+(\d+) ms:(.*)',l)
        if not m or int(m[1])<60: continue
        it=[]
        for x in m[2].split('|'):
            y=re.match(r'\s*(\S*) (\S+):(\d+) (\d+)',x)
            if y and y[1] not in skip and int(y[4])>=.12*int(m[1]): it.append(f'{y[1]} {y[2][:18]}:{y[3]} {y[4]}')
        print('  ',m[1],'|',' | '.join(it[:9]))
