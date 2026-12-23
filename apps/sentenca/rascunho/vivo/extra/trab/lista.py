import json,re
L=[json.loads(l) for l in open('/root/.claude/projects/-home-user-dungeon-depths/18b32634-8cae-52e0-943d-b710a2854822/subagents/agent-a007d0a1503e0346d.jsonl')]
print(len(L), L[0].get('timestamp'), L[-1].get('timestamp'))
calls=[];res={}
for o in L:
    m=o.get('message') or {}
    c=m.get('content')
    if not isinstance(c,list): continue
    for b in c:
        if b.get('type')=='tool_use': calls.append((o.get('timestamp'),b['id'],b['name'],b['input']))
        if b.get('type')=='tool_result':
            t=b.get('content'); t=t if isinstance(t,str) else '\n'.join(x.get('text','') for x in t if isinstance(x,dict))
            res[b['tool_use_id']]=(b.get('is_error'),t)
seen=set();C=[]
for c in calls:
    if c[1] in seen: continue
    seen.add(c[1]);C.append(c)
json.dump([(c,res.get(c[1])) for c in C],open('calls.json','w'))
import collections
print(len(C),collections.Counter(c[2] for c in C))
pat=re.compile(r'scribe|escriva|semnomeCena|DIRECAO')
for i,c in enumerate(C):
    s=json.dumps(c[3],ensure_ascii=False)
    if c[2] in('Write','Edit'): print(i,c[0][5:16],c[2],c[3].get('file_path'),len(s),'ERR' if (res.get(c[1]) or (1,))[0] else '')
