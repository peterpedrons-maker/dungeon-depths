while pgrep -f corre2.sh >/dev/null; do sleep 3; done
cd /home/user/dungeon-depths/apps/sentenca
$S/vez.sh timeout 1800 node tools/verify_c7_jogo.mjs --so lancar > $S/sec/v1.log 2>&1
$S/vez.sh timeout 1800 node tools/verify_c7_jogo.mjs --so volta --finais lancar > $S/sec/v2.log 2>&1
