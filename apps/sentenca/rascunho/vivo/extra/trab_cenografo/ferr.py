import json,re,os,subprocess
u=json.load(open('usos.json'));out=lambda n:u[n][5][1];cmd=lambda n:u[n][4]['command']
D='/tmp/claude-0/s/744101831698/scratchpad/recuperado/objetos/'
t=re.split(r'^=== jogar3\.mjs\n',out(14),flags=re.M)[1].encode()[:2189];open(D+'ferramentas_leva1/jogar3.mjs','wb').write(t);print('jogar3',len(t),repr(t[-60:]))
o=out(16);b=o[o.index('// base do teste'):];m=re.search(r'^\S+\.md:\d+:',b,re.M);b=b[:m.start()];open(D+'ferramentas_leva1/base.mjs','w').write(b);print('base.mjs',len(b),repr(b[-120:]))
W=D+'ferramentas_leva2/';os.makedirs(W,exist_ok=True)
def w(n,t):open(W+n,'w').write(t)
def here(n,nome):return re.search(r"cat > "+re.escape(nome)+r" <<'E'\n(.*?\n)E(\n|$)",cmd(n)+'\n',re.S).group(1)
def rd(n):return open(W+n).read()
w('vistas.mjs',here(21,'vistas.mjs'))
s1=open(D+'ferramentas_leva1/fotos.mjs').read()
i=cmd(21).index('sed -e');j=cmd(21).index(' > fotos.mjs',i)
c=cmd(21)[i:j].replace('scripts/fotos.mjs','../ferramentas_leva1/fotos.mjs');assert '/home' not in c
w('fotos.mjs',subprocess.run(['bash','-c',c],cwd=W,capture_output=True,text=True).stdout)
a=cmd(28);i=a.index("sed -i 's/n ===");j=a.index('; (timeout');subprocess.run(['bash','-c',a[i:j]],cwd=W,check=True)
w('folha.py',here(30,'folha.py'))
for n in (42,47):
    p=re.findall(r"python3 - <<'E'\n(.*?)\nE\n",cmd(n),re.S)[-1];r=subprocess.run(['python3','-'],input=p,text=True,cwd=W,capture_output=True);print(n,r.returncode,r.stderr[-200:])
w('var.sh',here(59,'var.sh'));w('jogar.mjs',here(63,'jogar.mjs'))
s=[l for l in cmd(72).split('\n') if l.startswith('sed -i "s/    A:')][0];subprocess.run(['bash','-c',s],cwd=W,check=True)
w('testes.mjs',here(72,'testes.mjs'))
