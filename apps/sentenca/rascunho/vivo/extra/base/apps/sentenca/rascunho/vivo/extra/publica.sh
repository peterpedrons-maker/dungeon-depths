# publica.sh <mensagem> : os arquivos de $S/pub/lista, com o conteúdo do instantâneo, num commit só; a pasta de trabalho não muda
set -e; cd /home/user/dungeon-depths; S=/tmp/claude-0/s/744101831698/scratchpad
# a demo da Vercel tem de montar com exatamente estes arquivos
(cd $S/pub/apps/sentenca && npm run build:demo > $S/demo.log 2>&1) || { echo 'A DEMO NÃO MONTA'; tail -8 $S/demo.log; exit 1; }
for f in $(sort -u $S/pub/lista); do p=apps/sentenca/$f; h=$(git hash-object -w $S/pub/$p); m=100644; [ -x $S/pub/$p ] && m=100755; git update-index --add --cacheinfo $m,$h,$p; done
git diff --cached --stat | tail -30
git commit -q -m "$1

Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_01UAtqhwPNkqQkST7VsZfnuj"
for i in 2 4 8 16; do git push -q origin HEAD:claude/criar-algo-9inrfg && break; sleep $i; done; git status -sb | head -1; git log --oneline -1
