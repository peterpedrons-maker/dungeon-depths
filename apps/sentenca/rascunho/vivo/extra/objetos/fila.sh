until grep -q ERROS jogar3.txt 2>/dev/null; do sleep 1; done
node jogar2.mjs > jogar2.txt 2>&1
node colsem.mjs sem > colsem.txt 2>&1
node colsem.mjs com >> colsem.txt 2>&1
node contar.mjs depois > conta_depois.txt 2>&1
node fotos.mjs depois v,c,b > fim.txt 2>&1
node fotos.mjs depois v,b,c 1,A,C,F,8 cel >> fim.txt 2>&1
echo pronto >> fim.txt
