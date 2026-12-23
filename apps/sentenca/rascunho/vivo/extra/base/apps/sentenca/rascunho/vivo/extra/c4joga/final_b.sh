while ps -eo args | grep -q "^node s17.mjs"; do sleep 1; done
SOSOL=1 SEED=11 node s16.mjs > f16.log 2>&1
SEED=11 node s15.mjs > f15.log 2>&1
SEED=11 node s17.mjs > f17.log 2>&1
echo > final_b.fim
