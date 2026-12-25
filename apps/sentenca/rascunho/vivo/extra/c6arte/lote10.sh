cd /tmp/claude-0/s/744101831698/scratchpad/c6arte; export VW=1280 VH=720 ESP=40
while pgrep -f lote9.sh >/dev/null; do sleep 5; done
r() { n=$1; c=$2; shift 2; for t in 1 2 3; do env "$@" timeout 1700 node varre79.mjs x $c > s78/q_$n.log 2>&1; grep -q "Error" s78/q_$n.log || break; done; }
r s2 s2varre IRP=bocafechada
r s2ab s2varre IRP=bocafechada ABERTA=1
r s5dela dela IRP=corrente
r s5do do IRP=corrente ABERTA=1
r s7off s7 IRP=corrente ABERTA=1 SOMB=desligadas
r voltaoff volta IRP=lanofundo ABERTA=1 SOMB=desligadas
echo fim > s78/q_fim.log
