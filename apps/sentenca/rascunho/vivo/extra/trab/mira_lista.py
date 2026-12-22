import json,sys
F='/root/.claude/projects/-home-user-dungeon-depths/18b32634-8cae-52e0-943d-b710a2854822/subagents/agent-af6735b221010f0ae.jsonl'
res={};uses=[];n=0
from collections import Counter
types=Counter()
for i,l in enumerate(open(F)):
    d=json.loads(l);types[d.get('type')]+=1
    c=d.get('message',{}).get('content')
    if not isinstance(c,list):continue
    for b in c:
        if b.get('type')=='tool_use':uses.append((i,d.get('timestamp'),b))
        if b.get('type')=='tool_result':res[b['tool_use_id']]=(i,b,d.get('toolUseResult'))
if __name__=='__main__':
    print(types,Counter(b['name'] for _,_,b in uses),len(res))
    for i,t,b in uses:
        r=res.get(b['id']);e=r and r[1].get('is_error')
        inp=b['input'];s=inp.get('file_path') or inp.get('command','')
        import re
        if b['name'] in('Edit','Write') or re.search(r'sed -i|write_text|writeFile|open\([^)]*[\'"]w|cat >|tee |>\s*/|<<|\.write\(|git (checkout|stash)|perl|\bcp\b|\bmv\b',s):
            print(i,t,b['name'],'ERR' if e else 'ok',len(json.dumps(inp)),repr(s[:170]))
