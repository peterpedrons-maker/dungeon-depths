cd /tmp/claude-0/s/744101831698/scratchpad/hist4; while ! grep -q FIM vid.log; do sleep 2; done
for a in 0 40 80 120; do ts=$(node -e "console.log(Array.from({length:Math.min(40,156-$a)},(_,i)=>(($a+i)/24).toFixed(4)).join(','))"); node seq5.mjs 5 $ts; done; echo FIM5 >> vid.log
