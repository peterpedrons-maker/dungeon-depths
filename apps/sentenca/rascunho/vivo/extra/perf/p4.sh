export NODE_PATH=$(npm root -g); cd "$(dirname "$0")"; while pgrep -f "node pico.cjs" >/dev/null; do sleep 2; done
node passa.cjs 1 0 60 > z1.log 2>&1 & node passa.cjs 2 61 111 > z2.log 2>&1 & wait
