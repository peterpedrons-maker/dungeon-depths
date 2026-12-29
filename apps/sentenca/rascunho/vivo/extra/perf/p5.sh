export NODE_PATH=$(npm root -g); cd "$(dirname "$0")"; node dif.cjs 2 71,100,106-107,111 > d3.log 2>&1
node passa.cjs 1 0 60 > y1.log 2>&1 & node passa.cjs 2 61 111 > y2.log 2>&1 & wait
