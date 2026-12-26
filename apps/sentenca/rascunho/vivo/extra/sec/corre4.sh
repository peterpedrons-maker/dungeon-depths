while pgrep -f corre3.sh >/dev/null; do sleep 3; done
../vez.sh timeout 3000 node prova.mjs p5 1280 720 24 > p5.log 2>&1
for f in conf denovo; do
../vez.sh timeout 1200 node comp.mjs 5333 $f h_$f > h_$f.log 2>&1
../vez.sh timeout 1200 node comp.mjs 5321 $f n_$f > n_$f.log 2>&1
done
