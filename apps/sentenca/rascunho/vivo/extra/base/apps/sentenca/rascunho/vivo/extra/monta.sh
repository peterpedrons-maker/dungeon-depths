# monta.sh <arquivos...> : instantâneo do HEAD + estes arquivos da pasta de trabalho, em $S/pub (lista em $S/pub/lista)
set -e; S=/tmp/claude-0/s/744101831698/scratchpad; cd /home/user/dungeon-depths; rm -rf $S/pub; mkdir $S/pub; git archive HEAD apps/sentenca ':!apps/sentenca/rascunho' | tar x -C $S/pub; P=$S/pub/apps/sentenca; cd apps/sentenca
for f in "$@"; do mkdir -p $P/$(dirname $f); cp -p $f $P/$f; echo $f >> $S/pub/lista; done; ln -s $PWD/node_modules $P/node_modules
