cd /home/user/dungeon-depths/apps/sentenca; W=/tmp/claude-0/s/744101831698/scratchpad/c6arte/s15/w; U=http://127.0.0.1:5321/
node tools/verify_c6_escadas.mjs --so passos --url $U > $W/t_esc.log 2>&1; echo "saiu $?" >> $W/t_esc.log
node tools/verify_colisao.mjs --cap6 --sala 109 --url $U > $W/t_col1.log 2>&1; echo "saiu $?" >> $W/t_col1.log
node tools/verify_colisao.mjs --cap6 --sala 109 --resolvidas --url $U > $W/t_col2.log 2>&1; echo "saiu $?" >> $W/t_col2.log
node tools/verify_c6_jogo.mjs --url $U --sala vintepassos > $W/t_jogo.log 2>&1; echo "saiu $?" >> $W/t_jogo.log
node tools/verify_c6_limiar.mjs > $W/t_lim.log 2>&1; echo "saiu $?" >> $W/t_lim.log
echo fim > $W/t_fim
