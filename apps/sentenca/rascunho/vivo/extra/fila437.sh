S=/tmp/claude-0/s/744101831698/scratchpad; cd $S/pub/apps/sentenca; U="--url http://127.0.0.1:5341/"
r() { n=$1; s=$(date +%s); shift; $S/vez.sh timeout 2400 "$@" > $S/p437/$n.log 2>&1; echo "$n saida=$? $(( $(date +%s)-s ))s" >> $S/p437/resumo; }
export -f r; export S
(timeout 2400 npm run verificar > $S/p437/verificar.log 2>&1; echo "verificar saida=$?" >> $S/p437/resumo) &
cat <<L | xargs -P 3 -I{} bash -c '{}' 
r col0 env PARTE=0 node tools/_col.mjs --cap7 $U
r col1 env PARTE=1 node tools/_col.mjs --cap7 $U
r col2 env PARTE=2 node tools/_col.mjs --cap7 $U
r metades node tools/verify_metades.mjs $U
r c5salvo node tools/verify_c5_salvo.mjs $U
r c6portoes node tools/verify_c6_portoes_jogo.mjs $U
r c5gema4 node tools/verify_c5_gema4_jogo.mjs $U
r c6gema4 node tools/verify_c6_gema4_jogo.mjs $U
r c6jogo node tools/verify_c6_jogo.mjs $U
r c5jogo node tools/verify_c5_jogo.mjs $U
r c7anda node tools/verify_c7_anda.mjs $U
r relatorios node tools/verify_relatorios.mjs $U
r recusa node tools/verify_recusa.mjs $U
r automira node tools/verify_automira.mjs $U
r c6maos node tools/verify_c6_maos.mjs $U
r c6escadas node tools/verify_c6_escadas.mjs $U
r c6giz node tools/verify_c6_giz.mjs $U
r nao node tools/verify_nao_jogo.mjs $U
r entao node tools/verify_entao_jogo.mjs $U
r col6 node tools/_col.mjs --volta6 $U
L
wait; echo FIM >> $S/p437/resumo
