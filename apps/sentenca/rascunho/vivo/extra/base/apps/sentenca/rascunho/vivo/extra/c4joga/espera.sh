# espera até `s` segundos por RESUMO em um log
for i in $(seq 1 ${2:-56}); do grep -q RESUMO $1 2>/dev/null && break; sleep 1; done; cut -c1-700 $1 | tail -${3:-20}
