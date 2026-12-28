until grep -q FIM7 /tmp/claude-0/s/744101831698/scratchpad/steam/seg7.log; do sleep 2; done
cd /home/user/dungeon-depths/apps/sentenca; export TW=1280 TH=720 FPS=30 TRAILER_OUT=/tmp/claude-0/s/744101831698/scratchpad/steam/novo/
timeout 900 node tools/trailer/steam/grava_puzzle.mjs puz_ponte puz_eco puz_corda prova=9
echo FIM8
