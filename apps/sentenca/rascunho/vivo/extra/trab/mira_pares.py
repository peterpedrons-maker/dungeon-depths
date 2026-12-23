from mira_leit import *
import ast,os,json,shutil
A='/home/user/dungeon-depths/apps/sentenca/'
SB='/tmp/claude-0/s/744101831698/scratchpad/trab/copia/'
shutil.rmtree(SB,ignore_errors=True)
D='/tmp/claude-0/s/744101831698/scratchpad/recuperado/mira/'
pares=[];falhas=[]
cur=[None]
class S(str):
    def replace(self,a,b,n=-1):
        ok=str.count(self,a)
        pares.append(dict(n=len(pares)+1,passo=cur[0][0],hora_utc=cur[0][1],arquivo=self.f,ocorrencias_na_copia=ok,antes=str(a),depois=str(b)))
        r=S(str.replace(self,a,b,n)); r.f=self.f; return r
    def count(self,a): return 1       # os asserts nao param a repeticao; o que nao casa fica anotado acima
class F:
    def __init__(s,p,m='r'):
        s.p=p;s.m=m;s.sb=SB+p
        if not os.path.exists(s.sb):
            os.makedirs(os.path.dirname(s.sb),exist_ok=True);shutil.copy(A+p,s.sb)
    def read(s):
        r=S(open(s.sb,newline='').read());r.f=s.p;return r
    def write(s,t): open(s.sb,'w',newline='').write(str(t))
    def close(s):pass
for i,t,b in uses:
    c=b['input'].get('command','')
    if i>380 or 'python3 -' not in c: continue
    for m in re.finditer(r"python3 - <<'EOF'\n(.*?)\nEOF(?:\n|$)",c,re.S):
        body=m.group(1)
        if "'src/" not in body and "'docs/" not in body and "f'src/" not in body: continue
        cur[0]=(i,t)
        # so os trechos do jogo: os scripts de teste (c4joga) ficam de fora
        def op(p,m='r'):
            if p.startswith('/tmp'):
                class N:
                    def read(s): 
                        x=S('');x.f='(script de teste)';return x
                    def write(s,t):pass
                return N()
            return F(p,m)
        pre=len(pares)
        if "i=s.index(\"      toL(cx.dieRoom" in body:
            # passo 259: o trecho do die.ts trocado por indice
            real=open(SB+'src/scene/engine/die.ts').read()
            i0=real.index("      toL(cx.dieRoom, tmpV.copy(mag));\n");j0=real.index("    dieW.set((Math.random() - 0.5) * 14")
            novo=next(n.value for n in ast.walk(ast.parse(body)) if isinstance(n,ast.Constant) and isinstance(n.value,str) and 'const vMin' in n.value)
            pares.append(dict(n=len(pares)+1,passo=i,hora_utc=t,arquivo='src/scene/engine/die.ts',ocorrencias_na_copia=1,antes=real[i0:j0],depois=novo))
            impresso=out(res[b['id']]).split('\n\n')[0]
            print('259: o ANTES impresso na hora = o da copia?',real[i0:j0].strip() in out(res[b['id']]))
        ns={'open':op,'print':lambda *a,**k:None}
        try: exec(compile(body,f'passo{i}','exec'),ns)
        except Exception as e: falhas.append((i,repr(e)))
    if i==259:
        p=SB+'src/scene/engine/die.ts';x=open(p).read();k=x.count('trocaMira }')
        pares.append(dict(n=len(pares)+1,passo=i,hora_utc=t,arquivo='src/scene/engine/die.ts',ocorrencias_na_copia=k,antes='trocaMira }',depois='trocaLivre, trocaMira }'))
        open(p,'w').write(x.replace('trocaMira }','trocaLivre, trocaMira }'))
pares=[p for p in pares if p['arquivo']!='(script de teste)']
for k,p in enumerate(pares):p['n']=k+1
print('falhas',falhas)
for p in pares: print(p['n'],p['passo'],p['hora_utc'][11:19],p['arquivo'],'casa',p['ocorrencias_na_copia'],len(p['antes']),len(p['depois']))
json.dump(pares,open(D+'edits.json','w'),ensure_ascii=False,indent=1)
