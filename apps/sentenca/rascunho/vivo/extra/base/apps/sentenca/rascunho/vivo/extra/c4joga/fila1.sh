while pgrep -f "node varre.mjs" >/dev/null || pgrep -f "varre.mjs debaixo" >/dev/null; do sleep 2; [ -f v_debaixo.log ] && grep -q RESUMO v_debaixo.log && break; done
while pgrep -f "node varre.mjs" >/dev/null; do sleep 2; done
for r in obraparada pedrasolta porcimadascasas patiopartido verde pedramaisvelha portasiguais colunasdeitadas; do node varre.mjs $r 4 antes 4 > v_$r.log 2>&1; done
node varre.mjs osqueficaram 4 antes 4 > v_osqueficaram.log 2>&1
node varre.mjs entulho 3 antes 6 > v_entulho_f3.log 2>&1
node varre.mjs debaixodotemplo 2 antes 4 > v_debaixo_f2.log 2>&1
echo FIM > fila1.fim
