# abre.sh sala porta : reinicia o vite proprio e abre a bancada
S=/tmp/claude-0/s/744101831698/scratchpad/murais28; cd /home/user/dungeon-depths/apps/sentenca
pkill -f "bancada.mjs [a-z0-9]* 56" ; pkill -f "port 5333"; sleep 1
(setsid nohup node node_modules/vite/bin/vite.js --config vite.nohmr.config.ts --port 5333 --strictPort --host 127.0.0.1 > $S/vite.log 2>&1 &); sleep 3
(TRAILER_URL=http://127.0.0.1:5333/ TRAILER_OUT=$S/jogo/ TW=${3:-1280} TH=${4:-720} setsid nohup node tools/trailer/steam/bancada.mjs $1 $2 > $S/bancada2.log 2>&1 &); for i in $(seq 1 100); do grep -q "pronta\|rror" $S/bancada2.log && break; sleep 1; done; cat $S/bancada2.log
