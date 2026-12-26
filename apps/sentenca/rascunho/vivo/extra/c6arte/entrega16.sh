cd /tmp/claude-0/s/744101831698/scratchpad/c6arte
for v in f1 f2 f3 claro deCima; do for t in 1 2 3; do VW=1920 VH=1080 timeout 420 node f11x.mjs s15/entrega/pc vintepassos $v > s15/w/e4_$v.log 2>&1; grep -q "^$v \[" s15/w/e4_$v.log && break; done; done
cd /home/user/dungeon-depths/apps/sentenca
node tools/verify_c6_jogo.mjs --url http://127.0.0.1:5321/ --sala vintepassos > /tmp/claude-0/s/744101831698/scratchpad/c6arte/s15/w/t_jogo2.log 2>&1
echo fim > /tmp/claude-0/s/744101831698/scratchpad/c6arte/s15/w/e_fim2
