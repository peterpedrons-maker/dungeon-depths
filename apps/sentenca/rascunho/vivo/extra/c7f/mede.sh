cd /home/user/dungeon-depths/apps/sentenca
node tools/verify_c7_jogo.mjs --so $1 > /tmp/claude-0/s/744101831698/scratchpad/c7f/$1.log 2>&1 &
p=$!
: > /tmp/claude-0/s/744101831698/scratchpad/c7f/mem.txt
while kill -0 $p 2>/dev/null; do
 ps -eo pid,ppid,rss,args | awk -v P=$p 'BEGIN{}{pp[$1]=$2;r[$1]=$3;a[$1]=$0} END{for(i in pp){q=i;while(q in pp&&q!=P)q=pp[q];if(q==P&&a[i]~/chrome/){t="main";if(match(a[i],/--type=[a-z-]+/))t=substr(a[i],RSTART+7,RLENGTH-7);m[t]+=r[i]/1024}} s="";for(t in m)s=s t " " int(m[t]) "  "; print s}' | tr '\n' ' ' >> /tmp/claude-0/s/744101831698/scratchpad/c7f/mem.txt
 echo "livre $(free -m | awk 'NR==2{print $7}') $(tail -1 /tmp/claude-0/s/744101831698/scratchpad/c7f/$1.log | cut -c1-60)" >> /tmp/claude-0/s/744101831698/scratchpad/c7f/mem.txt
 sleep 3; done
echo saida >> /tmp/claude-0/s/744101831698/scratchpad/c7f/$1.log
