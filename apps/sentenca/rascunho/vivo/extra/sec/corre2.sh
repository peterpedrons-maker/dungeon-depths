while pgrep -f corre.sh >/dev/null; do sleep 3; done
../vez.sh timeout 900 node comp.mjs 5333 nao h_nao > h_nao.log 2>&1
../vez.sh timeout 900 node comp.mjs 5321 nao n_nao > n_nao.log 2>&1
