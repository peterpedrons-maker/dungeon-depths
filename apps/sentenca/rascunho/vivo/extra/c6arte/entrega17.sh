S=/tmp/claude-0/s/744101831698/scratchpad; W=$S/c6arte/s15/w; cd $S/c6arte
for g in f1,f2,f3 claro,deCima; do for t in 1 2 3; do VW=1920 VH=1080 $S/vez.sh timeout 400 node f11x.mjs s15/entrega/pc vintepassos $g > $W/e5_$g.log 2>&1; grep -q "^${g##*,} \[" $W/e5_$g.log && break; done; done
cd /home/user/dungeon-depths/apps/sentenca
$S/vez.sh timeout 1500 node tools/verify_c6_jogo.mjs --url http://127.0.0.1:5321/ --sala vintepassos > $W/t_jogo2.log 2>&1; echo "saiu $?" >> $W/t_jogo2.log
echo fim > $W/e_fim3
