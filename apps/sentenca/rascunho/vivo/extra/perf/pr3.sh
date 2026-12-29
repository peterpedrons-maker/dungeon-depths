export NODE_PATH=$(npm root -g); cd "$(dirname "$0")"; sleep 15; while pgrep -f "passa.cjs 2 " >/dev/null; do sleep 3; done; sleep 60; while [ $(pgrep -fc "node pico.cjs") -ge 2 ]; do sleep 3; done
node pico.cjs 2 70-71,71-72,89-90,99-100,100-101,106-107 45 > k3.log 2>&1
