import sys,io,contextlib
P='/home/user/dungeon-depths/apps/sentenca/tools/planta/planta_cap5.py'
import builtins,os
_o=builtins.open
def ro(f,m='r',*a,**k): return _o(os.devnull,'w') if ('w' in m or 'a' in m) else _o(f,m,*a,**k)
sys.argv=['x','--checar']; G={'__file__':P,'__name__':'p5','open':ro}
with contextlib.redirect_stdout(io.StringIO()):
    try: exec(compile(_o(P).read(),P,'exec'),G)
    except SystemExit: pass
print('BB',G['BB_HOJE'],G['SC_HOJE'],G['BB5'],'UM',G['UM'],'problemas',G['problems'])
for c,n,r,a,b in G['ALLVOLS']:
    if a<-60: print(c,n,[round(v,1) for v in r],a,b)
for c,n,p,y,h in G['ALLCORS']:
    if y<-60 and c!='c5': print('cor',c,n,p,y)
print('---')
ms=G['map_scale']; R=G['RECTS']
for x in (3.4,0,-4,-8,-12,-16,-20,-30): print(x, ms(R+[(x,90,x+1,120)]))
for y in (145,150,155,160): print('y',y, ms(R+[(20,140,30,y)]))
