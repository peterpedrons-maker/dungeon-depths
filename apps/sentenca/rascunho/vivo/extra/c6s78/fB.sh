cd /tmp/claude-0/s/744101831698/scratchpad/c6s78
while pgrep -f "sala letramiuda" >/dev/null; do sleep 2; done
./roda.sh q8 q8.js 'cap6=1&ir=lanofundo'
./roda.sh q9 q9.js 'cap6=1&ir=lanofundo'
cd /home/user/dungeon-depths/apps/sentenca
timeout 1500 node tools/verify_c6_jogo.mjs --sala fundo > /tmp/claude-0/s/744101831698/scratchpad/c6s78/k8.log 2>&1
timeout 1500 node tools/verify_c6_giz.mjs > /tmp/claude-0/s/744101831698/scratchpad/c6s78/kg.log 2>&1
echo FIM >> /tmp/claude-0/s/744101831698/scratchpad/c6s78/kg.log
cd /tmp/claude-0/s/744101831698/scratchpad/c6s78; ./roda.sh q9b q9b.js 'cap6=1&ir=lanofundo'; echo ACABOU > fB.fim
