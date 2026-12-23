while ps -eo args | grep -q "^bash l2.sh"; do sleep 1; done
node um.mjs nave 4 'LW2:-6.2,-22.7,0;Q1:-3.7,-11.2,0;Q3:-0.2,-7.2,0' 3 > u_nave.log 2>&1
node um.mjs porcimadascasas 4 'hO:4.8,-3.2,0;e1:-0.2,-8.2,0;k3:-0.2,-10.7,0;k2:-0.2,-12.7,0' 3 > u_por.log 2>&1
node um.mjs pedrasolta 4 'a2:7.3,-6.2,0' 3 > u_ped.log 2>&1
