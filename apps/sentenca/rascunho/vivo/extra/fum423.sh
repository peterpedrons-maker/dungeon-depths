S=/tmp/claude-0/s/744101831698/scratchpad; cd $S; : > fum423.log
until grep -q "^fim" o2_resto.log; do sleep 5; done
for q in "s13 cap6=1&ir=nemninguem" "s14 cap6=1&ir=passocurto" "cap5 cap5=1" "normal x=1"; do set -- $q; timeout 400 node fumaca2.mjs $1_423 "$2&titulo=0&intro=0" >> fum423.log 2>&1; echo "$1 saida $?" >> fum423.log; done; echo fim >> fum423.log
