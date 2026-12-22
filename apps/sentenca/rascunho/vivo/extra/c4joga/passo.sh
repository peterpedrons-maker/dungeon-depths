# passo.sh N: espera até ter N linhas em varre.txt
for i in $(seq 1 57); do [ $(wc -l < varre.txt) -ge $1 ] && break; sleep 1; done; tail -n 12 varre.txt; pgrep -fa "node varre" | cut -c1-70
