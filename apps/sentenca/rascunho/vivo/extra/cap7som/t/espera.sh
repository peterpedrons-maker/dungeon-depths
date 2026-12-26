#!/bin/bash
cd /tmp/claude-0/s/744101831698/scratchpad/cap7som/t
while pgrep -f "hora.mjs|parede2.mjs" >/dev/null; do sleep 5; done
cat hora1.log hora2.log hora3.log | cut -c1-6000
