import re,glob,sys,math
out=[]
for f in glob.glob('p1*.txt'):
    for l in open(f):
        pts={m[0]:(int(m[1]),int(m[2])) for m in re.findall(r' (\w)\((-?\d+),(-?\d+)\)',l)}
        sol=l.split('SOL ')[1].split(); n=int(re.search(r'n=(\d+)',l)[1])
        ce=re.search(r'c (\S+),(\S+) e (\S+),(\S+) ',l); c=(int(ce[1]),int(ce[2])); e=(int(ce[3]),int(ce[4]))
        nxt={}
        for a in sol: nxt.setdefault(a[0],[]).append(a[1])
        path=all(len(v)==1 for v in nxt.values())
        # ordem
        s='L';o='L'
        if path:
            while s in nxt: s=nxt[s][0]; o+=s
        L=sum(abs(pts[a[0]][0]-pts[a[1]][0])+abs(pts[a[0]][1]-pts[a[1]][1]) for a in sol)
        def seg(p,q,r):
            dx,dy=q[0]-p[0],q[1]-p[1]; u=max(0,min(1,((r[0]-p[0])*dx+(r[1]-p[1])*dy)/(dx*dx+dy*dy))); return math.hypot(r[0]-p[0]-u*dx,r[1]-p[1]-u*dy)
        P={'0':(-6,-18),'c':c,'e':e,'a':pts['a'],'b':pts['b'],'d':pts['d']}
        lim=9
        for x,y in ('cb','ba','a0','de','e0'):
            for k,v in P.items():
                if k not in (x,y): lim=min(lim,seg(P[x],P[y],v))
        out.append((path,round(lim,1),n,len(sol),L,o,l.strip()))
out=[x for x in out if x[0] and x[1]>=1.5 and x[3]<=11]
out.sort(key=lambda x:-x[2])
print(len(out))
for x in out[:22]: print(x[1],x[2],x[3],x[4],x[5],x[6][x[6].index('folga'):])
