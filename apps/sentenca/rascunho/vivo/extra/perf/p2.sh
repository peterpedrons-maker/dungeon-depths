export NODE_PATH=$(npm root -g); cd "$(dirname "$0")"
(node varre.cjs 2 0 25 s1 > u1.log 2>&1; node passa.cjs 1 0 25 > w1.log 2>&1) &
(node varre.cjs 2 26 60 s1 > u2.log 2>&1; node passa.cjs 1 26 60 > w2.log 2>&1) &
wait
node passa.cjs 2 0 25 > w3.log 2>&1 & node passa.cjs 2 26 60 > w4.log 2>&1 & wait
