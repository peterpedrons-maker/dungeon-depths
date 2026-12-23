import sys,io,contextlib,os,builtins
_o=builtins.open; P=os.path.abspath('tools/planta/planta_cap4.py')
sys.path.insert(0,'tools/planta'); sys.argv=['x','--checar']
G={'__file__':P,'__name__':'p4','open':lambda f,m='r',*a,**k:_o(os.devnull,'w') if 'w' in m else _o(f,m,*a,**k)}
with contextlib.redirect_stdout(io.StringIO()):
    try: exec(compile(_o(P).read(),P,'exec'),G)
    except SystemExit: pass
print(G['problems'],G['FACES'][1])
fx,fy=G['FACES'][1][0]
for R in (1.5,2.5):
  for v in G['ALLVOLS']:
    if G['inter']((fx-R,fy-R,fx+R,fy+R),v[2],0): print('coluna do UM',R,v)
  for c in G['ALLCORS']:
    for a,b in zip(c[2],c[2][1:]):
      if G['inter']((fx-R,fy-R,fx+R,fy+R),G['seg_rect'](a,b,c[4]),0): print('coluna do UM corredor',R,c[1],c[3])
print('salas com chão abaixo de -49 ao sul de y=48:')
for v in G['ALLVOLS']:
    if v[3]<-49 and v[2][3]>48: print(v)
