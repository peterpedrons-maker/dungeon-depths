# reinicia o vite e corre um script em segundo plano: vai.sh script.mjs [nao]
cd /home/user/dungeon-depths/apps/sentenca
if [ "$2" != nao ]; then pkill -f "port 5388"; sleep 0.5; (setsid nohup npx vite --config vite.nohmr.config.ts --port 5388 --host 127.0.0.1 > /tmp/claude-0/s/744101831698/scratchpad/vite.log 2>&1 < /dev/null &); sleep 4; fi
cd /tmp/claude-0/s/744101831698/scratchpad/hist4
(setsid nohup node $1 > ${1%.mjs}.log 2>&1 < /dev/null &)
