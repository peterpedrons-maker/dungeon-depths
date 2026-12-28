import re
f='loja/pagina.md';s=open(f,encoding='utf-8').read()
B=dict(re.findall(r'```text (\w+)\n(.*?)\n```',s,re.S))
for k,v in B.items():
    if k[0]!='l': s=s.replace('@%s@'%k.upper(),str(len(v)))
    print(k,len(v),'OK' if k[0]=='l' or len(v)<=300 else 'LONGO')
    for w in ['Contáve','Juiz','Judge','Juez','final','ending','gem','Pedro','Escriv','Scribe','Steam','Witness','—','Casa','House']:
        if re.search(w,v,re.I): print('  !!',k,w)
    if k[0]=='l':
        for t in ('h2','list','img'): assert v.count('[%s]'%t)==v.count('[/%s]'%t),t
s=re.sub(r'```text \w+','```text',s)
open(f,'w',encoding='utf-8').write(s)
print('@' in s)
