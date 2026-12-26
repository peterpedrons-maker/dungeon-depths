#!/bin/bash
# espera por 8,5 GB livres (três medidas seguidas), no máximo 6 minutos, e corre
n=0; for i in $(seq 72); do m=$(free -m | awk 'NR==2{print $7}'); if [ $m -gt 8500 ]; then n=$((n+1)); else n=0; fi; [ $n -ge 3 ] && break; sleep 5; done
exec "$@"
