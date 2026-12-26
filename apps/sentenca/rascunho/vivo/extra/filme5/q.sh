# q.sh plano quadros -> fq (só esses), com o código de agora
cd /tmp/claude-0/s/744101831698/scratchpad/filme5; bash junta.sh /home/user/dungeon-depths/apps/sentenca $PWD/novo.mjs 1 >/dev/null; cp novo.mjs t.mjs; PASTA=$(bash nova.sh); echo $PASTA
for a in "$@"; do p=${a%%:*}; ts=$(python3 -c "print(','.join(f'{i/24+1e-5:.5f}' for r in '${a#*:}'.split(',') for i in range(int(r.split('-')[0]),int(r.split('-')[-1])+1)))"); LARG=960 ALT=540 node pinta.mjs ./t.mjs ./$PASTA/ 5 $p@$ts; done
