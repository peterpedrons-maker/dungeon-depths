cd /home/user/dungeon-depths/apps/sentenca
pkill -f "port 5388"; sleep 0.5
npx vite --config vite.nohmr.config.ts --port 5388 --host 127.0.0.1 > /tmp/claude-0/s/744101831698/scratchpad/vite.log 2>&1 &
sleep 4
timeout 1200 node tools/verify_c6_jogo.mjs --url http://127.0.0.1:5388/ --sala ${1:-conto4} --fotos /tmp/claude-0/s/744101831698/scratchpad/hist4/jogo > /tmp/claude-0/s/744101831698/scratchpad/hist4/ver_${1:-conto4}.log 2>&1
echo "saiu $?" >> /tmp/claude-0/s/744101831698/scratchpad/hist4/ver_${1:-conto4}.log
