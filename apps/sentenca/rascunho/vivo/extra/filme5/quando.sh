# espera por folga (carga instantanea) e mede; nao apaga nada
cd /tmp/claude-0/s/744101831698/scratchpad/filme5
for n in $(seq 1 90); do r=$(awk '{split($4,a,"/");print a[1]}' /proc/loadavg); l=$(awk '{print int($1)}' /proc/loadavg); if grep -q FIM prova_c.txt && [ $l -lt 5 ]; then break; fi; sleep 10; done
uptime; node mede_par.mjs 960 540 a:5:6 d:5:6 a:5:11 d:5:11 a:4:10 d:4:10; node mede_par.mjs 960 540 d:5:5 d:5:8 d:5:12 d:5:13 d:5:14 d:4:5 d:4:8 d:4:13 d:4:10; uptime; echo FIM
