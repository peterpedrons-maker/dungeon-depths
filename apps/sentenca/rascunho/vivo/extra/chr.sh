cd /tmp/claude-0/s/744101831698/scratchpad; export NODE_PATH=$(npm root -g)
timeout 200 node ch.cjs pedramolhada 0,-0.35,0 0.6,-0.5,2 -0.8,-0.2,4 & timeout 200 node ch.cjs bemencerado 0,-0.35,0 0.6,-0.5,2 -0.8,-0.2,4 & wait; echo FIM
