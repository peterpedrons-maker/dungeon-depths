cd /home/user/dungeon-depths/apps/sentenca
while [ ! -f /tmp/claude-0/s/744101831698/scratchpad/c4joga/final_b.fim ]; do sleep 1; done
for s in 74 78; do node tools/verify_colisao.mjs --cap4 --resolvidas --sala $s --url http://127.0.0.1:5317/; done > /tmp/claude-0/s/744101831698/scratchpad/c4joga/colisao.log 2>&1
node tools/verify_automira.mjs --url http://127.0.0.1:5317/ > /tmp/claude-0/s/744101831698/scratchpad/c4joga/automira.log 2>&1; echo "saida $?" >> /tmp/claude-0/s/744101831698/scratchpad/c4joga/automira.log
