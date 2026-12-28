#!/bin/bash
# mata só a minha bancada (bench.mjs) e os navegadores filhos dela
for p in $(pgrep -f "node .*bench.mjs"); do pkill -9 -P $p; kids=$(pgrep -P $p); kill -9 $p $kids 2>/dev/null; done; true
