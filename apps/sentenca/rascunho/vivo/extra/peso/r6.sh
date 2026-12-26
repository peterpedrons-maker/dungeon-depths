cd /home/user/dungeon-depths/apps/sentenca; V=/tmp/claude-0/s/744101831698/scratchpad/vez.sh; P=/tmp/claude-0/s/744101831698/scratchpad/peso
$V timeout 500 node tools/verify_metades.mjs --url http://127.0.0.1:5396/ > $P/foto5/vm.log 2>&1
$V timeout 900 node tools/verify_c5_salvo.mjs --url http://127.0.0.1:5396/ > $P/foto5/vs.log 2>&1
cd $P; for k in novo cimaT baixoT baixoL; do for d in dist_a dist_b2; do $V timeout 200 node salvo.mjs $d cel $k - ; done; done > foto5/tempos.log 2>&1
for k in baixoT baixoL; do for d in dist_a dist_b2; do BUSCA='&cap7=1' $V timeout 200 node salvo.mjs $d cel $k - ; done; done > foto5/tempos7.log 2>&1
echo FIM >> foto5/tempos7.log
