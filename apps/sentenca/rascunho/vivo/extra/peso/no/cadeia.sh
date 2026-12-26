cd /tmp/claude-0/s/744101831698/scratchpad/peso/no
node varre.mjs ./depois3.mjs pc papelempe r/pc_d.json '^[56]:'
node varre.mjs ./antes.mjs cel papelempe r/cel_a.json '^[456]:'
node varre.mjs ./depois3.mjs cel papelempe r/cel_d.json '^[56]:'
for a in pc cel; do for v in antes:a depois3:d; do node varre.mjs ./${v%:*}.mjs $a arquivo6 r/arq_${a}_${v#*:}.json 'Arquivo Alto'; done; done
echo TUDO
