cd /tmp/claude-0/s/744101831698/scratchpad/arte1516; P=$1; shift
timeout 170 node foto.mjs cincolinhas t/$P "$@" 2>&1 | tail -20
L=""; for a in "$@"; do case $a in js:*|t:*) ;; *) L="$L t/${P}_${a%%:*}.png";; esac; done
python3 folha.py t/$P.png $L
