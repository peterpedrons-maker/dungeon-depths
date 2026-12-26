S=/tmp/claude-0/s/744101831698/scratchpad; cd /home/user/dungeon-depths/apps/sentenca
timeout 500 node tools/verify_c7_jogo.mjs --so rato --url http://127.0.0.1:5350/ > $S/c7arte/jogo_ratoH.log 2>&1 &
P=$!; : > $S/c7arte/rssH.log; while kill -0 $P 2>/dev/null; do echo "$(date +%T) $(tail -n 1 $S/c7arte/jogo_ratoH.log | cut -c1-50) $(ps --ppid $P -o pid= | xargs -I{} pstree -p {} 2>/dev/null | grep -o '([0-9]*)' | tr -d '()' | xargs -r ps -o rss= -p 2>/dev/null | sort -n | tail -1)" >> $S/c7arte/rssH.log; sleep 5; done
