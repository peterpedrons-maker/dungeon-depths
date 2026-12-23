f=$1; S=/tmp/claude-0/s/744101831698/scratchpad/cap4/v; if node tools/$f > $S/$f.log 2>&1; then echo "ok $f"; else echo "FALHOU $f"; fi
