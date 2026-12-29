export NODE_PATH=$(npm root -g); cd "$(dirname "$0")"; while pgrep -f "passa.cjs 2 " >/dev/null; do sleep 3; done
node pico.cjs 1 32-33,24-25,17-18,8-9 45 > k1.log 2>&1 & node pico.cjs 1 34-35,37-38,46-47,26-27,11-12 45 > k2.log 2>&1 & wait
