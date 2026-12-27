S=/tmp/claude-0/s/744101831698/scratchpad; cd $S/pub/apps/sentenca; U="--url http://127.0.0.1:5341/"
export S U
r() { n=$1; s=$(date +%s); shift; timeout 1500 "$@" > $S/p437c/$n.log 2>&1; echo "$n saida=$? $(( $(date +%s)-s ))s" >> $S/p437c/resumo; }
export -f r
( for x in $(grep "^export\|" /dev/null; cat $S/salas6); do echo "r c6_$x node tools/verify_c6_jogo.mjs $U --sala $x"; done; for x in $(cat $S/salas5); do echo "r c5_$x node tools/verify_c5_jogo.mjs $U --sala $x"; done ) | xargs -P 3 -I{} bash -c '{}'
echo FIM >> $S/p437c/resumo
