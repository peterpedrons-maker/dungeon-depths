cd /home/user/dungeon-depths/apps/sentenca; export TW=1280 TH=720 FPS=30 TRAILER_OUT=/tmp/claude-0/s/744101831698/scratchpad/steam/mundo2/
for p in puz_relogio puz_cinza puz_lanterna puz_entulho; do [ -s /tmp/claude-0/s/744101831698/scratchpad/steam/mundo2/clips/$p.mp4 ] || timeout 900 node tools/trailer/steam/grava_puzzle.mjs $p; done
echo FIM6
