# refaz, literalmente, as edições registradas na transcrição, em cópias (nunca no repositório)
import json,re,os,subprocess,builtins,io,sys
C=json.load(open('calls.json'))
R='/tmp/claude-0/s/744101831698/scratchpad/trab/caixa'; os.makedirs(R+'/src/scene/rooms',exist_ok=True); os.makedirs(R+'/tools',exist_ok=True)
APP='/home/user/dungeon-depths/apps/sentenca/'
def limpa(t):  # tira os números de linha do Read
    L=t.split('\n'); o=[]
    for l in L:
        m=re.match(r'^\s*(\d+)\t(.*)$',l)
        if m:
            assert int(m[1])==len(o)+1,(m[1],len(o)); o.append(m[2])
        elif o and l.strip(): print('resto:',l[:100])
    return '\n'.join(o)
def res(i): return C[i][1][1]
rel=[]
for i,(c,r) in enumerate(C):
    if i>72: break
    if c[2]=='Read' and c[3]['file_path'].startswith(APP):
        p=R+'/'+c[3]['file_path'][len(APP):]; t=limpa(res(i)); open(p,'w').write(t+('' if t.endswith('\n') else '\n')); rel.append((i,'LIDO',p[len(R):],t.count('\n')+1)); continue
    if i<4 or c[2]!='Bash': continue
    s=c[3]['command']
    # os blocos de python e os sed -i, na ordem
    for m in re.finditer(r"python3 - <<'E'\n(.*?)\nE(?:\n|$)|sed -i ('(?:[^']*)') ([^;\n&]+)",s,re.S):
        if m[1] is not None:
            b=m[1]
            if "open(p,'w')" not in b: continue
            # um arquivo de cada vez: cada trecho começa em p='...'
            partes=re.split(r"(?m)^(?=p='[^']+'(?:;|$))",b); pre=partes[0]
            for q in partes[1:]:
                a=re.match(r"p='([^']+)'",q)[1]
                if a.startswith('/'): 
                    f=R+'/scratch/'+os.path.basename(a)
                else: f=R+'/'+a
                if not os.path.exists(f): rel.append((i,'sem base',a)); continue
                q2=q.replace(f"p='{a}'",f"p={f!r}",1)
                antes=open(f).read()
                try: exec(compile('import re\n'+pre+q2,f'passo{i}','exec'),{})
                except Exception as e: rel.append((i,'ERRO',a,repr(e))); continue
                rel.append((i,'ok' if open(f).read()!=antes else 'sem efeito',a))
        else:
            for a in m[3].split():
                f=R+'/'+a
                if os.path.exists(f):
                    antes=open(f).read(); subprocess.run(['sed','-i',m[2][1:-1],f],check=True); rel.append((i,'sed ok' if open(f).read()!=antes else 'sed sem efeito',a))
for x in rel: print(x)
