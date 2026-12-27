S=/tmp/claude-0/s/744101831698/scratchpad; cd $S/pub/apps/sentenca; U="--url http://127.0.0.1:5341/"
while pgrep -f fila437.sh >/dev/null || pgrep -f filma_plano >/dev/null; do sleep 5; done
r() { n=$1; s=$(date +%s); shift; timeout 2400 "$@" > $S/p437b/$n.log 2>&1; echo "$n saida=$? $(( $(date +%s)-s ))s" >> $S/p437b/resumo; }
export -f r; export S
cat <<L | xargs -P 2 -I{} bash -c '{}'
r colA node tools/_colA.mjs $U
r relatorios node tools/verify_relatorios.mjs $U
r c7anda node tools/verify_c7_anda.mjs $U
r c5salvo node tools/verify_c5_salvo.mjs $U
r c6gema4 node tools/verify_c6_gema4_jogo.mjs $U
r recusa node tools/verify_recusa.mjs $U
r c6jogo node tools/verify_c6_jogo.mjs $U
r c5jogo node tools/verify_c5_jogo.mjs $U
L
echo FIM >> $S/p437b/resumo
