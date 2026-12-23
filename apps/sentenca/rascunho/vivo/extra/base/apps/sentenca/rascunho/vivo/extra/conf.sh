cd /home/user/dungeon-depths/apps/sentenca
while pgrep -f tools/verificar.mjs >/dev/null; do sleep 2; done
(node tools/verify_recusa.mjs --url http://127.0.0.1:5321/ > /tmp/claude-0/s/744101831698/scratchpad/recusa.log 2>&1; echo "recusa $?" >> /tmp/claude-0/s/744101831698/scratchpad/conf.log; node tools/verify_metades.mjs --url http://127.0.0.1:5321/ > /tmp/claude-0/s/744101831698/scratchpad/metades.log 2>&1; echo "metades $?" >> /tmp/claude-0/s/744101831698/scratchpad/conf.log) &
(node tools/verify_automira.mjs --url http://127.0.0.1:5321/ > /tmp/claude-0/s/744101831698/scratchpad/automira.log 2>&1; echo "automira $?" >> /tmp/claude-0/s/744101831698/scratchpad/conf.log; node tools/verify_c5_jogo.mjs --url http://127.0.0.1:5321/ > /tmp/claude-0/s/744101831698/scratchpad/c5jogo.log 2>&1; echo "c5jogo $?" >> /tmp/claude-0/s/744101831698/scratchpad/conf.log) &
wait; echo fim >> /tmp/claude-0/s/744101831698/scratchpad/conf.log
