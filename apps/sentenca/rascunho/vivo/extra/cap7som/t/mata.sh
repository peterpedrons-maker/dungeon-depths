#!/bin/bash
# para só os meus testes
for p in $(pgrep -f "cap7som/t/(hora|parede2)\.mjs"); do pkill -TERM -P $p 2>/dev/null; kill $p 2>/dev/null; done; exit 0
