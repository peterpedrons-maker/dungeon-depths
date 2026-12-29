import json,glob,sys
L=[]
for f in glob.glob('s1_*.json'):
    for r in json.load(open(f)):
        if 'mx' in r: L.append((f[3],r['i'],r['n'],r['mx'],r['js'],r['jx']))
        else: print('ERRO',f,r)
print(len(L))
print('mais lentas (js)'); [print(*x[:3],x[3],x[4],x[5]) for x in sorted(L,key=lambda x:-x[4])[:18]]
print('mais desenhos'); [print(*x[:3],x[3],x[4]) for x in sorted(L,key=lambda x:-(x[3][1]+x[3][2]))[:14]]
print('picos'); [print(*x[:3],x[4],x[5]) for x in sorted(L,key=lambda x:-x[5])[:14]]
print('mais triângulos'); [print(*x[:3],x[3]) for x in sorted(L,key=lambda x:-x[3][3])[:10]]
