cd /tmp/claude-0/s/744101831698/scratchpad; export NODE_PATH=$(npm root -g)
(timeout 170 node px.cjs a "&pxv" $1 & timeout 170 node px.cjs d "" $1 & wait); (timeout 170 node px.cjs a "&pxv" $2 & timeout 170 node px.cjs d "" $2 & wait); echo FIM
