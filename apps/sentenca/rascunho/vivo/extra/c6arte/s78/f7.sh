#!/bin/bash
# uso: f7.sh prefixo [passos extra]
cd /tmp/claude-0/s/744101831698/scratchpad/c6arte
p=$1; shift
(W=${W:-960} H=${H:-540} timeout 288 node tira2.mjs ${IR:-letramiuda} s78/a/$p "$@" 2>&1 | tail -${N:-16})
