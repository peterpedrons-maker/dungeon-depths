import re,glob
rows=[l.split('|')[1:-1] for l in open('docs/cap5/textos.md') if re.match(r'\| \d+ \|',l)]
rows=[[c.strip().replace('**','').replace(' (fica)','') for c in r] for r in rows]
rn=open('src/story/roomnames.ts').read()
names=set()
for m in re.finditer(r"T\((.*?)\)[,;]",rn):
    for a,b in re.findall(r"'([^']*)'|\"([^\"]*)\"",m.group(1)): names.add((a or b).lower())
subs=set()
for f in glob.glob('src/scene/rooms/*.ts'):
    for m in re.finditer(r"subtitle: Tr?\((.*?)\),",open(f).read()):
        for a,b in re.findall(r"'([^']*)'|\"([^\"]*)\"",m.group(1)): subs.add((a or b).lower())
print(len(rows),len(names),len(subs))
for col in (2,3,4):
    v=[r[col].lower() for r in rows]; print('dup',len(v)-len(set(v)),[x for x in v if x in names])
for col in (5,6,7):
    v=[r[col].lower() for r in rows]; print('dup',len(v)-len(set(v)),[x for x in v if x in subs], max(len(x) for x in v))
print(sorted(n for n in names if any(k in n for k in ['window','frio','casa','quiet','fold','sofa','floor','agua','água','firm'])))
