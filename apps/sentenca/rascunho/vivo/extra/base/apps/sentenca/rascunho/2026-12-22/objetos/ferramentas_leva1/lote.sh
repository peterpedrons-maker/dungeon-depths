for f in antes depois; do [ $f = antes ] && export PORTA=5327 || export PORTA=5317
node fotos.mjs $f v,c,b 1,2,3,4,5,6,7,8 > fin_$f.txt 2>&1
node fotos.mjs $f b 6 >> fin_$f.txt 2>&1
node fotos.mjs $f v,b,c 1,A,C,F,8 cel >> fin_$f.txt 2>&1
done
export PORTA=5317; node fotos.mjs depois v,c,b A,B,C,D,E,F >> fin_depois.txt 2>&1
echo pronto > lote.ok
