# fila única de testes de navegador: python3 fila.py <pasta de saída> <arquivo de tarefas: "nome|cwd|comando"> . No máximo 3 juntos, cada um só com folga de memória; o que cair por memória repete-se (até 2x)
import subprocess,time,os,sys,fcntl
D,arq=sys.argv[1:3]; JUNTOS=int(sys.argv[3]) if len(sys.argv)>3 else 3; os.makedirs(D,exist_ok=True)
tr=open('/tmp/claude-0/s/744101831698/scratchpad/fila.lock','w'); fcntl.flock(tr,fcntl.LOCK_EX)
fila=[tuple(l.strip().split('|')) for l in open(arq) if l.strip()]
livre=lambda: int([l for l in open('/proc/meminfo') if 'MemAvailable' in l][0].split()[1])/1e6
run={}; vez={}; ult=0
def diz(t): open(D+'/resumo','a').write(t+'\n')
while fila or run:
    for n,(p,t0,j) in list(run.items()):
        r=p.poll()
        if r is None and time.time()-t0>1500: os.killpg(p.pid,9); r=124
        if r is None: continue
        try: os.killpg(p.pid,9)
        except ProcessLookupError: pass
        del run[n]; L=open(f'{D}/{n}.log',encoding='utf-8',errors='replace').read()
        if r and ('Target crashed' in L or 'has been closed' in L) and vez.get(n,0)<2: vez[n]=vez.get(n,0)+1; fila.append(j); diz(f'{n} caiu por memoria, repete')
        else: diz(f'{n} saida={r} {int(time.time()-t0)}s')
    if fila and len(run)<JUNTOS and time.time()-ult>25 and livre()>4.8:
        j=fila.pop(0); ult=time.time()
        run[j[0]]=(subprocess.Popen(j[2],shell=True,cwd=j[1],start_new_session=True,stdout=open(f'{D}/{j[0]}.log','w'),stderr=subprocess.STDOUT),time.time(),j)
    time.sleep(2)
diz('FIM')
