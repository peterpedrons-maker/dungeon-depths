# o que falta provar com a relva e a abertura juntas (cópia de trabalho, 5321), depois da fila das salas
import subprocess,time,os
S='/tmp/claude-0/s/744101831698/scratchpad'; D=S+'/p437d'
while 'FIM' not in (open(D+'/resumo').read() if os.path.exists(D+'/resumo') else ''): time.sleep(3)
W='/home/user/dungeon-depths/apps/sentenca'
ps=[(n,time.time(),subprocess.Popen(c,cwd=W,stdout=open(f'{D}/{n}.log','w'),stderr=subprocess.STDOUT)) for n,c in [
 ('lancar',['node','tools/verify_c7_jogo.mjs','--url','http://127.0.0.1:5321/','--so','lancar']),
 ('verificar',['npm','run','-s','verificar'])]]
for n,t,p in ps: open(D+'/resumo2','a').write(f'{n} saida={p.wait()} {int(time.time()-t)}s\n')
