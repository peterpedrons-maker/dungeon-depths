cd /tmp/claude-0/s/744101831698/scratchpad/c6arte; export VW=1280 VH=720 ESP=40
r() { n=$1; c=$2; shift 2; for t in 1 2 3; do env "$@" timeout 1700 node varre79.mjs x $c > s78/r_$n.log 2>&1; grep -q "Error" s78/r_$n.log || break; done; }
r s9de8 s9de8 IRP=lanofundo
r s9de10 s9de10 IRP=malcontado
r s10de9 s10de9 IRP=vistacansada ABERTA=1
cd /home/user/dungeon-depths/apps/sentenca
timeout 1700 node tools/verify_colisao.mjs --url http://127.0.0.1:5321/ --cap6 --sala 103 > /tmp/claude-0/s/744101831698/scratchpad/c6arte/s910/col9.log 2>&1
timeout 1700 node tools/verify_colisao.mjs --url http://127.0.0.1:5321/ --cap6 --sala 104 > /tmp/claude-0/s/744101831698/scratchpad/c6arte/s910/col10.log 2>&1
echo fim > /tmp/claude-0/s/744101831698/scratchpad/c6arte/s910/l12_fim
