../vez.sh timeout 700 node prova.mjs p2 844 390 1 touch > p2.log 2>&1
CFG='{"quality":"baixa","shadows":"desligadas"}' ../vez.sh timeout 700 node prova.mjs p3 640 360 1 > p3.log 2>&1
CFG='{"reduceMotion":true,"reduceFlash":true}' ../vez.sh timeout 700 node prova.mjs p4 640 360 1 > p4.log 2>&1
