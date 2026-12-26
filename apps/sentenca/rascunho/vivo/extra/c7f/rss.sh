#!/bin/bash
# rss.sh <log>: de 2 em 2 s, principal/página/gpu (MB) do navegador headless filho do verify_c7_jogo
while :; do
  n=$(pgrep -x node -a | grep verify_c7_jogo | tail -1 | cut -d" " -f1); [ -z "$n" ] && { sleep 2; continue; }
  ps -eo pid,ppid,rss,args | awk -v n=$n '{p[$1]=$2;r[$1]=$3;$1=$2=$3="";a[NR]=$0;} {id[NR]=0}
   END{}' >/dev/null
  python3 - "$n" <<'P'
import subprocess,sys,time
root=int(sys.argv[1]);rows=[l.split(None,3) for l in subprocess.check_output(['ps','-eo','pid,ppid,rss,args'],text=True).splitlines()[1:]]
par={int(a):int(b) for a,b,c,d in rows}
def sub(p):
    while p in par:
        if p==root:return True
        p=par[p]
    return False
o={'main':0,'page':0,'gpu':0}
for a,b,c,d in rows:
    a=int(a)
    if 'chrome' in d and sub(a) and a!=root:
        k='page' if 'type=renderer' in d else 'gpu' if 'gpu-process' in d else 'main' if '--type=' not in d and 'headless' in d else None
        if k:
            s=open(f'/proc/{a}/status').read() if True else ''
            g=lambda f:int(s.split(f+':')[1].split()[0])//1024
            o[k]=max(o[k],0) or f"{g('VmRSS')}(anon{g('RssAnon')},shm{g('RssShmem')})"
print(time.strftime('%H:%M:%S'),o,flush=True)
P
  sleep 3
done
