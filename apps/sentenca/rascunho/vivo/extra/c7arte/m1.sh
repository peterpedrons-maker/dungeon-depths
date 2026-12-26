S=/tmp/claude-0/s/744101831698/scratchpad/c7arte; cd $S; pkill -f "node serve9.mjs"; sleep 1; setsid nohup node serve9.mjs > serve9.log 2>&1 &
sleep 8; cd /tmp/claude-0/s/744101831698/scratchpad/c7arte
PORTA=5349 VW=800 VH=450 ../vez.sh timeout 1500 node p3.mjs M1 ${1:-entra,ela,mao} > m1.log 2>&1; echo fim >> m1.log
