cd /tmp/claude-0/s/744101831698/scratchpad/peso/no
until grep -q TUDO r/cadeia.log; do sleep 5; done
node varre.mjs ./antes.mjs pc papelempe r/pc_a2.json '^[456]:'
echo TUDO2
