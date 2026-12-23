import json,re,os,shutil,difflib
P='/root/.claude/projects/-home-user-dungeon-depths/18b32634-8cae-52e0-943d-b710a2854822/subagents/agent-a792bd8660027d854.jsonl'
u=json.load(open('usos.json'));out=lambda n:u[n][5][1]
D='/tmp/claude-0/s/744101831698/scratchpad/recuperado/objetos/';os.makedirs(D,exist_ok=True)
def g(n,t):
    os.makedirs(os.path.dirname(D+n) or D,exist_ok=True); open(D+n,'w',encoding='utf8').write(t); print('gravado',n,len(t.encode()),'bytes',len(t.splitlines()),'linhas')
# cap1 inteiro em outro campo do registro?
raw=[json.loads(l) for l in open(P)]
r=[d for d in raw if any(b.get('type')=='tool_result' and b.get('tool_use_id')==u[1][2] for b in ((d.get('message') or {}).get('content') or []) if isinstance(b,dict))]
t=r[0].get('toolUseResult'); print('toolUseResult cap1:',type(t).__name__,len(json.dumps(t)),'fim do comeco no registro todo:')
print('trecho do meio em outro lugar?', sum('p.tinaVirada(-8.25' in json.dumps(d,ensure_ascii=False) for d in raw))
# quemPassou
q1=out(2);q1=q1[q1.index('\n')+1:];q2=out(3);i=re.search(r'^19:export const TOM',q2,re.M).start()
q=q1+q2[:i];assert len(q.encode())==30158 and len(q.split('\n'))-1==476;g('quemPassou.ts',q)
# cap1Props
o=out(1);o=o[o.index('// OS OBJETOS DAS SALAS'):];a,b=re.split(r'\n\n\.\.\. \[6323 characters truncated\] \.\.\.\n\n',o)
na=len(a.split('\n'));nb=len(b.split('\n'));print('cap1 ini: linhas 1 a',na,'(a ultima cortada); fim: linhas',256-nb+1,'a 256 (a 1a cortada)')
g('cap1Props.ts.parcial',f'>>>>> LINHAS 1 A {na} (a ultima esta cortada no meio)\n{a}\n>>>>> FALTAM 6323 CARACTERES AQUI (cortados pela ferramenta)\n>>>>> LINHAS {256-nb+1} A 256 (a primeira esta cortada no meio)\n{b}\n')
# c4vida
v1=out(19);v2=out(20);v2=v2[:v2.index('### Sala 37')].rstrip('\n')
assert len(v1.split('\n'))==327 and v1.split('\n')[-1]==v2.split('\n')[0]
L=v1.split('\n')+v2.split('\n')[1:];print('c4vida linhas 19 a',18+len(L));
defs=[x for x in q2[i:].split('\n') if re.match(r'\d+:',x)]
bad=[d for d in defs if 19<=int(d.split(':')[0])<=18+len(L) and L[int(d.split(':')[0])-19]!=d.split(':',1)[1]];print('assinaturas que nao batem',bad)
g('c4vida.ts.parcial',f'>>>>> FALTAM AS LINHAS 1 A 18\n>>>>> LINHAS 19 A {18+len(L)}\n'+'\n'.join(L)+f'\n>>>>> FALTA DA LINHA {19+len(L)} EM DIANTE; das seguintes so ha estas assinaturas:\n'+'\n'.join(d for d in defs if int(d.split(':')[0])>18+len(L))+'\n')
# docs
o=out(0);k=o.index('\n=====\n');g('props_salas.md',o[:k]+'\n');o=o[k+7:];g('pedido12.md',o[:re.search(r'^total \d+$',o,re.M).start()])
# salas e cap2Props
for f in ('cap2Props.ts','c2contrapeso.ts','c2maquinas.ts','c2lacuna.ts'):
    n=open('caixa/src/scene/rooms/'+f).read();g(f,n)
    if f!='cap2Props.ts':
        b=open('/home/user/dungeon-depths/apps/sentenca/src/scene/rooms/'+f).read()
        d=''.join(difflib.unified_diff(b.splitlines(True),n.splitlines(True),'a/'+f,'b/'+f));print(sum(x.startswith('+') and not x.startswith('+++') for x in d.split('\n')),'linhas a mais');g(f+'.diff',d)
# ferramentas da leva 1
for n in (13,14):
    p=re.split(r'^=== (.*)\n',out(n),flags=re.M)
    for nome,t in zip(p[1::2],p[2::2]):
        if nome=='jogar3.mjs': print('fim jogar3:',repr(t[1500:2600]))
        g('ferramentas_leva1/'+nome,t)
print(repr(out(16)[:300]))
