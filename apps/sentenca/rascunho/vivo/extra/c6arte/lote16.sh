cd /tmp/claude-0/s/744101831698/scratchpad/c6arte; rm -f s910/l16*; export VW=1920 VH=1080
for t in "porumtriz d4,d4b" "bocafechada e4,e4b" "letramiuda D3,D3b" "vistacansada rn"; do set -- $t; timeout 400 node f910.mjs s910/s $1 $2 >> s910/l16.log 2>&1; done
TOQUE=1 VW=844 VH=390 timeout 400 node f910.mjs s910/t malcontado pass,v3,v1 >> s910/l16.log 2>&1
echo fim > s910/l16_fim
cd /home/user/dungeon-depths/apps/sentenca; L=/tmp/claude-0/s/744101831698/scratchpad/c6arte/s910; rm -f $L/o_*
for s in malcontado vistacansada; do timeout 1500 node tools/verify_c6_jogo.mjs --sala $s > $L/o_$s.log 2>&1; done; echo fim > $L/o_fim
