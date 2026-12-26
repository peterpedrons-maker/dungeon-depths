S=/tmp/claude-0/s/744101831698/scratchpad; cd $S/pub/apps/sentenca
r() { n=$1; shift; s=$(date +%s); "$@" > $S/p436/$n.log 2>&1; echo "$n saida=$? $(( $(date +%s)-s ))s" >> $S/p436/resumo; }
J="$S/vez.sh timeout 900 node tools/verify_c7_jogo.mjs --url http://127.0.0.1:5341/ --so"
r verificar npm run verificar &
(r lancar $J lancar; r denovo $J denovo; r gema $S/vez.sh timeout 400 node tools/verify_gema.mjs --url http://127.0.0.1:5341/) &
(r volta $J volta --finais lancar; r lousa $J lousa; r recarrega $J recarrega) &
wait; echo FIM >> $S/p436/resumo
