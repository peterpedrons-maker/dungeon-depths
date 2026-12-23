import json
P='/root/.claude/projects/-home-user-dungeon-depths/18b32634-8cae-52e0-943d-b710a2854822/subagents/agent-a792bd8660027d854.jsonl'
uses=[];res={}
for i,l in enumerate(open(P)):
    try:d=json.loads(l)
    except Exception as e: print('ruim',i);continue
    c=(d.get('message') or {}).get('content')
    if isinstance(c,list):
        for b in c:
            if b.get('type')=='tool_use': uses.append((i,d.get('timestamp'),b))
            if b.get('type')=='tool_result':
                x=b.get('content')
                t=x if isinstance(x,str) else ''.join(y.get('text','') for y in (x or []) if y.get('type')=='text')
                res[b['tool_use_id']]=(i,t,d.get('toolUseResult'))
json.dump([(i,t,b['id'],b['name'],b['input'],res.get(b['id'],(None,'',None))[:2]) for i,t,b in uses],open('usos.json','w'))
for n,(i,t,b) in enumerate(uses):
    r=res.get(b['id'],(None,'',None))
    s=json.dumps(b['input'],ensure_ascii=False)
    print(n,i,(t or '')[5:16],b['name'],len(s),len(r[1]),'|',s[:170].replace('\\n',' ; '))
