while ps -eo args | grep -q "^node um.mjs"; do sleep 1; done
node um.mjs debaixodotemplo 4 'F1:-9.7,-0.7,0;B5:8.3,-6.2,0;F1:-9.9,-1.6,0;B4:8.3,-6.4,0' 3 > r_13.log 2>&1
node um.mjs patiopartido 4 'g2:-5,-5.7,1' 3 > r_7.log 2>&1
node um.mjs nave 4 'LW2:-6.2,-22.7,0;Q3:-0.2,-7.2,0' 3 > r_4.log 2>&1
node um.mjs porcimadascasas 4 'hO:4.8,-3.2,0' 3 > r_6.log 2>&1
