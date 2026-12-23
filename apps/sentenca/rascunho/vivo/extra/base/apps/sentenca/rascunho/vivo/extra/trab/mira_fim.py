import json,os,subprocess,re,sys
sys.stdout=open(os.devnull,'w')
from mira_grava import *
sys.stdout=sys.__stdout__
A='/home/user/dungeon-depths/apps/sentenca/'
pares=json.load(open(D+'edits.json'))
if not any('alto?: boolean' in p['depois'] for p in pares):
    cmd=next(b['input']['command'] for i,t,b in uses if i==259)
    m=re.search(r's=s\.replace\("(readonly arcTo:.*?)","(readonly arcTo:.*?)"\)',cmd)
    k=next(i for i,p in enumerate(pares) if p['passo']==259 and p['arquivo'].endswith('die.ts'))
    pares.insert(k+1,dict(n=0,passo=259,hora_utc=pares[k]['hora_utc'],arquivo='src/scene/engine/die.ts',ocorrencias_na_copia=1,antes=m[1],depois=m[2]))
arq={}
for n,p in enumerate(pares):
    p['n']=n+1; p.pop('ocorrencias_na_copia',None)
    s=arq.setdefault(p['arquivo'],open(A+p['arquivo'],newline='').read())
    c=s.count(p['antes']); p['ocorrencias_em_f566c16_na_ordem']=c
    assert c==1,(n,p['arquivo'],c)
    arq[p['arquivo']]=s.replace(p['antes'],p['depois'])
json.dump(pares,open(D+'edits.json','w'),ensure_ascii=False,indent=1)
SB='/tmp/claude-0/s/744101831698/scratchpad/trab/copia/'
for f,s in arq.items(): print(f,'reaplicado == copia dos scripts:',s==open(SB+f,newline='').read())
print(len(pares),'pares')
def W(n,s): open(D+n,'w').write(s); print('gravado',n,s.count('\n'),'linhas')
W('c4embaixodorio.ts',emb); W('c4quatrolinhas.ts',qua)
W('c4ceupequeno.linhas_001-600.parcial.txt','\n'.join(ceu)+'\n')
W('c4ceupequeno.linhas_617-659.parcial.txt','\n'.join(tail)+'\n')
rio=o(56).rstrip('\n').split('\n'); rod=o(75).rstrip('\n').split('\n')
print('rio cortadas',[60+i for i,l in enumerate(rio) if len(l)>=230],'rodas cortadas',[180+i for i,l in enumerate(rod) if len(l)>=240],len(rio),len(rod))
W('c4rioArte.linhas_060-392.parcial.txt','\n'.join(rio)+'\n')
W('c4rodasArte.linhas_180-609.parcial.txt','\n'.join(rod)+'\n')
li=[l for l in o(95).split('\n') if re.match(r'\d+:\s+(rects|boxes|vd|va|if|else|no)\b',l)]
W('c4linhasArte.fragmentos_grep.parcial.txt','\n'.join(li)+'\n'); print('linhas cortadas em 200 (contando o prefixo):',[l.split(':')[0] for l in li if len(l)>=200])
W('arte.md.linhas_074-133.parcial.txt','\n'.join(re.sub(r'^\s*\d+\t','',l) for l in o(23).rstrip('\n').split('\n'))+'\n')
df=o(167); W('diff_1529_die_types_ceupequeno.sem_contexto.parcial.txt',df[df.index('--- a/'):]+'\n')
# scripts de teste, literais, como foram gravados (na ordem)
with open(D+'scripts_de_teste_comandos.txt','w') as f:
    for i,t,b in uses:
        c=b['input'].get('command','')
        if 60<i<380 and 'c4joga' in c and re.search(r"<<'EOF'|sed -i",c): f.write(f'##### passo {i} {t}\n{c}\n\n')
# git status inicial nao; so confere o que o commit tem dos arquivos parciais
for n,ini,ls in(('c4rioArte.ts',60,rio),('c4rodasArte.ts',180,rod)):
    r=set(open(R+n).read().split('\n')); print(n,'linhas lidas que ja estao no commit:',sum(l in r for l in ls),'de',len(ls))
