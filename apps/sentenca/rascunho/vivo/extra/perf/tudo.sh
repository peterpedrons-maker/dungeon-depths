export NODE_PATH=$(npm root -g); cd "$(dirname "$0")"
(node varre.cjs 1 0 19 s1; node varre.cjs 2 0 16 s1) > tA.log 2>&1 &
(node varre.cjs 1 20 40 s1; node varre.cjs 2 17 33 s1) > tB.log 2>&1 &
(node varre.cjs 1 41 60 s1; node varre.cjs 2 34 60 s1) > tC.log 2>&1 &
wait; echo pronto
