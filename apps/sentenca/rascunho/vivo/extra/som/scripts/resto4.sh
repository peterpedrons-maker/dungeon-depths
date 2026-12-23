cd /tmp/claude-0/s/744101831698/scratchpad/som/scripts
timeout 300 node faixa.mjs ../faixa4.json ../wav
timeout 600 node vivo.mjs 'cap4=1&ir=museu' museu
ABRE=1 timeout 600 node vivo.mjs 'a=1' abertura
echo ACABOU4
