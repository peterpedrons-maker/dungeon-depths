cd /tmp/claude-0/s/744101831698/scratchpad/c6arte; export VW=1280 VH=720 ESP=40
while ! grep -q "ecos a andar\|Error" s78/k_aberta.log; do sleep 3; done
r() { n=$1; c=$2; shift 2; for t in 1 2 3; do env "$@" timeout 1700 node varre78.mjs x $c > s78/k_$n.log 2>&1; grep -q "TimeoutError" s78/k_$n.log || break; done; }
r nada corr67 IRP=corrente
r L1 corr67 IRP=corrente ANDA=3.1,-13,3.1,1.9,-16
r V corr67 IRP=corrente ANDA=-1,-14.2,-3.6,2.2,-14.2
r dentro s6dentro IRP=corrente ABERTA=1
r s7norte s6fora IRP=letramiuda ABERTA=1
r s5 do IRP=corrente ABERTA=1
r s7sul s7 IRP=corrente ABERTA=1
r s8 s8 IRP=letramiuda ABERTA=1
r volta volta IRP=lanofundo ABERTA=1
echo fim > s78/k_fim.log
