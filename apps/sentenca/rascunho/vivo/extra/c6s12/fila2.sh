cd /home/user/dungeon-depths/apps/sentenca
while [ ! -f /tmp/claude-0/s/744101831698/scratchpad/c6s12/fila.txt ]; do sleep 2; done
timeout 600 node /tmp/claude-0/s/744101831698/scratchpad/c6s12/quiz.mjs /tmp/claude-0/s/744101831698/scratchpad/c6s12/f/quiz.png > /tmp/claude-0/s/744101831698/scratchpad/c6s12/quiz.txt 2>&1
npm run verificar > /tmp/claude-0/s/744101831698/scratchpad/c6s12/verificar.txt 2>&1
echo "fim $?" > /tmp/claude-0/s/744101831698/scratchpad/c6s12/fila2.txt
