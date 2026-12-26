S=/tmp/claude-0/s/744101831698/scratchpad; cd $S/pub/apps/sentenca; rm -f $S/p434/resumo
r() { n=$1; shift; "$@" > $S/p434/$n.log 2>&1; echo "$n saida=$?" >> $S/p434/resumo; }
r verificar npm run verificar &
(r conf $S/vez.sh timeout 280 node $S/p434/v.mjs conf 844 390 pt; r nao $S/vez.sh timeout 280 node $S/p434/v.mjs nao 1280 720 en) &
(r denovo $S/vez.sh timeout 280 node $S/p434/v.mjs denovo 1280 720 es; r volta $S/vez.sh timeout 400 node tools/verify_c7_jogo.mjs --url http://127.0.0.1:5341/ --so volta) &
wait
