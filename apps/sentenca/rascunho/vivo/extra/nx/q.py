import re,json,glob,os
lx=json.load(open('story/lexicon.json'))
def ids(o):
    s=set()
    if isinstance(o,dict):
        for k,v in o.items():
            s.add(k)
            if isinstance(v,(dict,list)): s|=ids(v)
    elif isinstance(o,list):
        for v in o:
            if isinstance(v,dict) and 'id' in v: s.add(v['id'])
            s|=ids(v)
    return s
I=ids(lx)
rx=re.compile(r'\[\s*((?:"[a-z0-9_]+"|null)(?:\s*,\s*(?:"[a-z0-9_]+"|null))+)\s*\]')
fs=[f for f in glob.glob('scene/**/*.*',recursive=True) if f.endswith(('.ts','.js','.json'))]
for f in sorted(fs):
    if any(k in f for k in ['reserva','/lab','naolab','vitrine','mapa_met']): continue
    t=open(f).read(); out=[]
    for m in rx.finditer(t):
        w=re.findall(r'"([a-z0-9_]+)"|null',m.group(1))
        if sum(1 for x in w if x in I or x=='')==len(w) and len(w)<=8:
            out.append(f"{t.count(chr(10),0,m.start())+1}:{' '.join(x or '_' for x in w)}")
    if out: print(os.path.basename(f),' | '.join(dict.fromkeys(out)))
