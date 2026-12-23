import re,glob,math,json
out=[]
for f in glob.glob('s3*.txt'):
    for l in open(f):
        pts={m[0]:(int(m[1]),int(m[2])) for m in re.findall(r' (\w)\((-?\d+),(-?\d+)\)',l)}
        sol=l.split('SOL ')[1].split(); n=int(re.search(r'n=(\d+)',l)[1]); lit=int(re.search(r'lit=(\d+)',l)[1]); tarde=int(re.search(r'tarde=(\d+)',l)[1]); cedo=int(re.search(r'cedo=(\d+)',l)[1]); ok=int(re.search(r'ok=(\d+)',l)[1])
        ce=re.search(r'c (\S+),(\S+) y (\S+),(\S+) ',l); c=(int(ce[1]),int(ce[2])); y=(int(ce[3]),int(ce[4]))
        ed=l.split('|')[-2].split()
        nxt={}
        for a in sol: nxt.setdefault(a[0],[]).append(a[1])
        path=all(len(v)==1 for v in nxt.values()); o='L'
        s='L'
        if path:
            while s in nxt: s=nxt[s][0]; o+=s
        L=sum(abs(pts[a[0]][0]-pts[a[1]][0])+abs(pts[a[0]][1]-pts[a[1]][1]) for a in sol)
        def seg(p,q,r):
            dx,dy=q[0]-p[0],q[1]-p[1]; u=max(0,min(1,((r[0]-p[0])*dx+(r[1]-p[1])*dy)/(dx*dx+dy*dy))); return math.hypot(r[0]-p[0]-u*dx,r[1]-p[1]-u*dy)
        P={'0':(-6,-18),'c':c,'y':y,'a':pts['a'],'p':pts['p'],'q':pts['q']}
        lim=9
        for A,B in ('yp','pa','a0','qc','c0'):
            for k,v in P.items():
                if k not in (A,B): lim=min(lim,seg(P[A],P[B],v))
        out.append(dict(path=path,lim=round(lim,1),n=n,lit=lit,tarde=tarde,cedo=cedo,ok=ok,ar=len(sol),L=L,o=o,pts=pts,c=c,y=y,ed=ed,l=l[l.index('folga'):l.index('N=')]))
out=[x for x in out if x['path'] and x['lim']>=1.4 and x['ar']<=10 and x['lit']>=120]
out.sort(key=lambda x:x['ok']/x['lit'])
json.dump(out,open('cand.json','w'))
print(len(out))
for x in out[:30]: print('tarde',x['tarde'],'cedo',x['cedo'],x['lim'],'n',x['n'],'lit',x['lit'],'ok',x['ok'],'ar',x['ar'],x['L'],x['o'],x['l'],'c',x['c'],'y',x['y'],x['pts'],' '.join(x['ed']))
