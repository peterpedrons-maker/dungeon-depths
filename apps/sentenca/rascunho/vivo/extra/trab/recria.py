import re,os,subprocess
OLD='/tmp/claude-0/-home-user-dungeon-depths/18b32634-8cae-52e0-943d-b710a2854822/scratchpad'
NEW='/tmp/claude-0/s/744101831698/scratchpad'
t=open(NEW+'/recuperado/mira/scripts_de_teste_comandos.txt').read()
ped=re.split(r'(?m)^##### passo (\d+) (\S+)\n',t)[1:]
os.chdir(NEW+'/c4joga')
for k in range(0,len(ped),3):
    n,h,c=ped[k:k+3]
    c=c.replace(OLD,NEW).replace('$S/c4joga',NEW+'/c4joga')
    # os arquivos escritos por heredoc
    for m in re.finditer(r"cat > (\S+) <<'EOF'\n(.*?)\nEOF(?=\n|$)",c,re.S):
        f=os.path.basename(m[1]); open(f,'w').write(m[2]+'\n'); print(n,'cat',f,len(m[2]))
    # as mudancas por python nos scripts (so as que tocam c4joga)
    for m in re.finditer(r"python3 - <<'EOF'\n(.*?)\nEOF(?=\n|$)",c,re.S):
        b=m[1]
        real=open
        def op(p,mode='r'):
            q=p if not p.startswith('/tmp') else NEW+'/c4joga/'+os.path.basename(p)
            if q.startswith(('src/','docs/')):
                class N:
                    def read(s): return Z()
                    def write(s,x): pass
                return N()
            return real(q,mode)
        class Z(str):
            def count(s,a): return 1
            def replace(s,*a): return s
            def index(s,*a): return 0
            def __getitem__(s,i): return s
            def __add__(s,o): return s
        try: exec(b,{'open':op,'print':lambda *a,**k:None}); print(n,'py ok')
        except Exception as e: print(n,'py ERRO',repr(e))
    for m in re.finditer(r'''sed -i ("(?:[^"\\]|\\.)*"|'[^']*') (\w+\.(?:mjs|sh))''',c):
        r=subprocess.run(f'sed -i {m[1]} {m[2]}',shell=True,capture_output=True,text=True); print(n,'sed',m[2],r.stderr)
