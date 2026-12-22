node leste.mjs > leste.txt 2>&1
node contar.mjs depois > conta_depois.txt 2>&1
node fotos.mjs depois v,c,b > fim.txt 2>&1
node fotos.mjs depois v,b,c 1,A,C,F,8 cel >> fim.txt 2>&1
echo pronto >> fim.txt
