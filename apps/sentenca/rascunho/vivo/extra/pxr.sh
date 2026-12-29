cd /tmp/claude-0/s/744101831698/scratchpad; export NODE_PATH=$(npm root -g)
for s in "$@"; do (timeout 170 node px.cjs a "&pxv" $s & timeout 170 node px.cjs d "" $s & wait); done; echo FIM
