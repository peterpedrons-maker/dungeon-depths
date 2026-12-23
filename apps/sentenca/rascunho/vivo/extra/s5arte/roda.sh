#!/bin/bash
# roda.sh pref vistas [cel] : em segundo plano, com registro
cd /tmp/claude-0/s/744101831698/scratchpad/s5arte
node foto.mjs "$@" > log_$1.txt 2>&1; echo FIM >> log_$1.txt
