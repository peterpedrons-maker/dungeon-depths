import sys
# abismo -> sala: x-13.5,y-11,z-16
o=[]
for a in sys.argv[1:]:
    n,c=a.split(':'); v=[float(q) for q in c.split(',')]
    x,z,ax,ay,az=v[:5]; p=v[5] if len(v)>5 else 0
    s=f"{n}:{x-13.5:.3f},{z-16:.3f},{ax-13.5:.3f},{ay-11:.3f},{az-16:.3f}"
    if p: s+=f",{p}"
    o.append(s)
print(' '.join(o))
