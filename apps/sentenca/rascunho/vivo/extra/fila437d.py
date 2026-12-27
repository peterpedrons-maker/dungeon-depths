# fila de testes que respeita a memória: no máximo 3 navegadores, cada um só começa com folga; o que cair por falta de memória repete-se sozinho uma vez
import subprocess,time,os,sys
S='/tmp/claude-0/s/744101831698/scratchpad'; D=S+'/p437d'; os.makedirs(D,exist_ok=True)
U=['--url','http://127.0.0.1:5341/']
fila=[]
for x in 'salvo caminho'.split(): fila.append(('g4_'+x,['tools/verify_c6_gema4_jogo.mjs',*U,'--so',x]))
feito='papelempe porumtriz bocafechada portao'.split()
for x in open(S+'/salas6').read().split():
    if x not in feito: fila.append(('c6_'+x,['tools/verify_c6_jogo.mjs',*U,'--sala',x]))
for x in open(S+'/salas5').read().split(): fila.append(('c5_'+x,['tools/verify_c5_jogo.mjs',*U,'--sala',x]))
def livre():
    d=dict(l.split(':') for l in open('/proc/meminfo')); return int(d['MemAvailable'].split()[0])/1e6
run={}; vez={}; ult=0
def diz(t): open(D+'/resumo','a').write(t+'\n')
while fila or run:
    for n,(p,t0,c) in list(run.items()):
        r=p.poll()
        if r is None and time.time()-t0>1500: p.kill(); r=124
        if r is None: continue
        del run[n]; L=open(f'{D}/{n}.log',encoding='utf-8',errors='replace').read()
        caiu='Target crashed' in L or 'has been closed' in L
        if r and caiu and vez.get(n,0)<1: vez[n]=1; os.rename(f'{D}/{n}.log',f'{D}/{n}.caiu'); fila.append((n,c)); diz(f'{n} caiu por memoria, repete')
        else: diz(f'{n} saida={r} {int(time.time()-t0)}s')
    if fila and len(run)<3 and time.time()-ult>25 and livre()>4.6:
        n,c=fila.pop(0); ult=time.time()
        run[n]=(subprocess.Popen(['node',*c],cwd=S+'/pub/apps/sentenca',stdout=open(f'{D}/{n}.log','w'),stderr=subprocess.STDOUT),time.time(),c)
    time.sleep(2)
diz('FIM')
