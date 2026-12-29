export NODE_PATH=$(npm root -g); cd "$(dirname "$0")"; while pgrep -f "passa.cjs 1 " >/dev/null; do sleep 3; done; pkill -f p2.sh; pkill -f "passa.cjs 2"
(node varre.cjs 2 61 86 s1 > u1.log 2>&1; node passa.cjs 2 61 86 > w3.log 2>&1) &
(node varre.cjs 2 87 111 s1 > u2.log 2>&1; node passa.cjs 2 87 111 > w4.log 2>&1) &
wait
