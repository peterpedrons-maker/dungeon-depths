export PORTA=5317
node fotos.mjs depois v,c,b > fin_depois.txt 2>&1
node fotos.mjs depois v,b,c 1,A,C,F,8 cel >> fin_depois.txt 2>&1
echo pronto > lote2.ok