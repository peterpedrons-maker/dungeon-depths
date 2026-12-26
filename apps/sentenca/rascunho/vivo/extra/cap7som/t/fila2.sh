#!/bin/bash
cd /tmp/claude-0/s/744101831698/scratchpad/cap7som/t; for i in conf lancar; do timeout 420 node jogofim.mjs $i > jogofim_$i.log 2>&1; done
