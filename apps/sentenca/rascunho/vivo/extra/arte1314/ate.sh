# ate.sh script prefixo: repete até a foto existir
cd /tmp/claude-0/s/744101831698/scratchpad/arte1314
for k in 1 2 3; do rm -f t/$2.png; bash $1 $2 2>&1 | grep -v "^    at\|^$\|log: \[\]\|^}\|Node.js\|Traceback\|File \"\|Image.py\|\^\^" ; [ -f t/$2.png ] && break; sleep 5; done
