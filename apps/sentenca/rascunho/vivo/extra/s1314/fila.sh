#!/bin/bash
# espera a vez e corre um comando de cada vez
exec 9>/tmp/claude-0/s/744101831698/scratchpad/s1314/lock; flock 9
until [ $(ps ax -o args | grep "[r]emote-debugging-pipe" | grep -cv -- "--type=") -lt 2 ]; do sleep 3; done
"${@:2}" > /tmp/claude-0/s/744101831698/scratchpad/s1314/$1.txt 2>&1; echo "fim $?" >> /tmp/claude-0/s/744101831698/scratchpad/s1314/$1.txt
