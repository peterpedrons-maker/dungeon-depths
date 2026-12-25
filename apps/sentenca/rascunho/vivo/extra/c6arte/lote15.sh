cd /home/user/dungeon-depths/apps/sentenca; L=/tmp/claude-0/s/744101831698/scratchpad/c6arte/s910; rm -f $L/l15_fim
timeout 1500 node tools/verify_c6_jogo.mjs --sala vistacansada > $L/m_vistacansada.log 2>&1
timeout 1000 node tools/verify_colisao.mjs --url http://127.0.0.1:5321/ --cap6 --sala 103 > $L/m_col9.log 2>&1
echo fim > $L/l15_fim
