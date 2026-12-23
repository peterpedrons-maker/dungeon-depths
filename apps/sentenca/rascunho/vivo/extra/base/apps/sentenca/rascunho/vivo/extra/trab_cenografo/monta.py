import json,os,re,subprocess,shutil
u=json.load(open('usos.json')); W=os.getcwd()+'/caixa'; shutil.rmtree(W,ignore_errors=True)
rm=W+'/src/scene/rooms/'; os.makedirs(rm)
REPO='/home/user/dungeon-depths/apps/sentenca/'
out=lambda n:u[n][5][1]; cmd=lambda n:u[n][4]['command']
# bases das 3 salas: as leituras contra o repositorio atual
for f,ns in (('c2contrapeso.ts',(4,5,6)),('c2maquinas.ts',(7,8)),('c2lacuna.ts',(9,10))):
    src=open(REPO+'src/scene/rooms/'+f,encoding='utf8').read()
    ok=[out(n).strip('\ufffd\n') in src for n in ns]
    print(f,'bytes repo',len(src.encode()),'leituras contidas no repo atual:',ok)
    open(rm+f,'w').write(src)
# escrita original
c=cmd(41); m=re.search(r"cat > cap2Props\.ts <<'E'\n(.*?)\nE\n",c,re.S); s=m.group(1)+'\n'
s=''.join(l for l in s.splitlines(True) if not l.startswith('import { uvMetros }') and not l.startswith('void uvMetros;'))
open(rm+'cap2Props.ts','w').write(s)
def py(n,k=0):
    ps=re.findall(r"python3 - <<'E'\n(.*?)\nE\n",cmd(n),re.S); p=ps[k]
    assert '/home/user' not in p and '/tmp/' not in p,n
    r=subprocess.run(['python3','-'],input=p,text=True,cwd=W,capture_output=True); print('edicao',n,'rc',r.returncode,r.stderr[-300:])
py(41)
L=open(rm+'cap2Props.ts').read().splitlines(True); print('linha 391 apagada:',repr(L[390])); del L[390]; open(rm+'cap2Props.ts','w').write(''.join(L))
for n in (47,59,68,70,72): py(n)
print('cap2Props linhas',len(open(rm+'cap2Props.ts').read().splitlines()))
# leituras
q1=out(2); q1=q1[q1.index('\n')+1:]; q2=out(3)
print('quem: linha wc',out(2).splitlines()[0]); print('q1 bytes',len(q1.encode()),repr(q1[-60:])); print(repr(q2[:60]))
i=[m.start() for m in re.finditer(r'^\d+:',q2,re.M)][0]; print('grep comeca em',i,repr(q2[i-120:i+80]),'bytes q2',len(q2[:i].encode()))
print('trunc?',[n for n in range(len(u)) if 'truncated' in out(n)[:99999]])
print('cap1:',repr(out(1)[:160]),repr(out(1)[-200:]))
print('c4vida ini:',repr(out(19)[:80]),'...',repr(out(19)[-150:]),len(out(19).splitlines()))
o=out(20); print('c4vida2',repr(o[:120])); j=o.index('### Sala 37'); print(repr(o[j-300:j+40]),len(o[:j].splitlines()))
d=out(0); print('props_salas fim',repr(d[d.index('=====')-300:d.index('=====')+300])); print(d[d.index('=====')+6:][-3500:])
