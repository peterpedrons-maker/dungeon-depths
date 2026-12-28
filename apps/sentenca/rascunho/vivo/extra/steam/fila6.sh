cd /home/user/dungeon-depths/apps/sentenca; export TW=1280 TH=720 FPS=30 TRAILER_OUT=/tmp/claude-0/s/744101831698/scratchpad/steam/d6/
for x in "$@"; do g=grava; case $x in puz_*) g=grava_puzzle;; esac; node tools/trailer/steam/$g.mjs $x > /tmp/claude-0/s/744101831698/scratchpad/steam/d6/$x.log 2>&1; done; echo fim >> /tmp/claude-0/s/744101831698/scratchpad/steam/d6/fila
