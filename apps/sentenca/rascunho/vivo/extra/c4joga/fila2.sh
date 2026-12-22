while [ ! -f fila1.fim ]; do sleep 2; done
node varre.mjs nave 2 antes 6 > v_nave_f2.log 2>&1
echo a > f2antes.fim
while [ ! -f vai2.fim ]; do sleep 2; done
for r in debaixodotemplo nave entulho obraparada; do node varre.mjs $r 4 depois 4 > w_$r.log 2>&1; done
echo FIM > fila2.fim
