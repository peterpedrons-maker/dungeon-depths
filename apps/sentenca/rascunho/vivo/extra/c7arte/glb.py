import json,struct,sys
d=open(sys.argv[1],'rb').read()
n=struct.unpack('<I',d[12:16])[0]; j=json.loads(d[20:20+n])
for m in j['meshes']:
    for p in m['primitives']:
        a=j['accessors']; print(m['name'],{k:(a[v]['count'],a[v]['componentType'],a[v]['type'],a[v].get('min'),a[v].get('max')) for k,v in p['attributes'].items()},a[p['indices']]['count'],m.get('extras'))
for nn in j['nodes']: print(nn.get('name'),nn.get('extras'),{k:nn[k] for k in ('scale','mesh','skin') if k in nn})
print(j.get('extensionsUsed'))
