while pgrep -f varre.cjs >/dev/null; do sleep 3; done
export NODE_PATH=$(npm root -g); cd "$(dirname "$0")"
node cpu.cjs 1 38,34,24 > c1.txt 2>&1 & node cpu.cjs 1 33,4,18 > c2.txt 2>&1 & wait
