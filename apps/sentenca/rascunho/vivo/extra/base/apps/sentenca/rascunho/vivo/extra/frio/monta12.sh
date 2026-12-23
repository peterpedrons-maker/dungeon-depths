S=/tmp/claude-0/s/744101831698/scratchpad/frio
node $S/gera12.mjs > $S/bloco12.txt
python3 - <<'P'
import re
p='/home/user/dungeon-depths/apps/sentenca/docs/cap5/puzzles.md'; s=open(p).read()
b=open('/tmp/claude-0/s/744101831698/scratchpad/frio/bloco12.txt').read().rstrip()
s=re.sub(r'<!-- CALHAS:s12 -->\n```json\n.*?\n```',lambda m:b,s,flags=re.S)
open(p,'w').write(s)
P
