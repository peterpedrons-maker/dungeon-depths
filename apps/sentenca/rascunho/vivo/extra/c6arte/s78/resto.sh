cd /home/user/dungeon-depths/apps/sentenca; S=/tmp/claude-0/s/744101831698/scratchpad/c6arte/s78
while ! grep -q saida $S/j6.log; do sleep 3; done
for t in 1 2 3; do timeout 600 node tools/verify_colisao.mjs --cap6 --sala 101 --url http://127.0.0.1:5321/ > $S/col7.log 2>&1; r=$?; echo "saida $r" >> $S/col7.log; grep -q TimeoutError $S/col7.log || break; done
cd ../../../../tmp/claude-0/s/744101831698/scratchpad/c6arte 2>/dev/null || cd /tmp/claude-0/s/744101831698/scratchpad/c6arte
timeout 1500 node verga2.mjs verga > $S/verga2.log 2>&1; echo fim >> $S/verga2.log
