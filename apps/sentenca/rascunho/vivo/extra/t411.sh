cd /tmp/claude-0/s/744101831698/scratchpad/pub/apps/sentenca
r(){ n=$1; shift; "$@" > /tmp/claude-0/s/744101831698/scratchpad/t411/$n.log 2>&1; echo "saída $?" >> /tmp/claude-0/s/744101831698/scratchpad/t411/$n.log; }
(r colA node tools/verify_colisao.mjs --url http://127.0.0.1:5341/; r recusa node tools/verify_recusa.mjs --url http://127.0.0.1:5341/; r relat node tools/verify_relatorios.mjs --url http://127.0.0.1:5341/) &
(r colB node tools/verify_colisao.mjs --cap5 --url http://127.0.0.1:5341/; r col20 node tools/verify_colisao.mjs --volta5 --sala 20 --detalhe --url http://127.0.0.1:5341/; r automira node tools/verify_automira.mjs --url http://127.0.0.1:5341/; r gema node tools/verify_gema.mjs --url http://127.0.0.1:5341/) &
(r jogo node tools/verify_c5_jogo.mjs --url http://127.0.0.1:5341/; r g4 node tools/verify_c5_gema4_jogo.mjs --url http://127.0.0.1:5341/; r salvo node tools/verify_c5_salvo.mjs --url http://127.0.0.1:5341/; r entao node tools/verify_entao_jogo.mjs --url http://127.0.0.1:5341/; r metades node tools/verify_metades.mjs --url http://127.0.0.1:5341/) &
wait; touch /tmp/claude-0/s/744101831698/scratchpad/t411/FIM
