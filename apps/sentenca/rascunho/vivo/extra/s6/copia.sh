#!/bin/bash
# copia o jogo de trabalho para a cópia de teste, e liga a s6 nela
W=/tmp/claude-0/s/744101831698/scratchpad/wt6; cd /home/user/dungeon-depths/apps/sentenca
mkdir -p $W; rm -rf $W/src $W/tools
cp -r src tools $W/; cp *.json *.ts index.html $W/ 2>/dev/null
ln -sfn $PWD/node_modules $W/node_modules; ln -sfn $PWD/public $W/public
cd $W
python3 - <<'P'
import re,json
p='src/scene/engine/constants.ts'; s=open(p).read()
if 'c5aguaparada' not in s:
    s=s.replace("import { buildC5Abismo }","import { buildC5AguaParada } from '../rooms/c5aguaparada';\nimport { buildC5Abismo }",1)
    s=s.replace(", buildC5Abismo]",", buildC5AguaParada, buildC5Abismo]",1); open(p,'w').write(s)
p='src/scene/planta_cap5.json'; d=json.load(open(p))
if not any(x['n']=='Água Parada' for x in d['salas']):
    i=[x['n'] for x in d['salas']].index('O Abismo')
    d['salas'].insert(i,{"n":"Água Parada","d":"S","x":26.0,"z":98.0,"andar":"K","saida":["B",2.0],"entrada":["L",-3.0],"y":-109.0}); json.dump(d,open(p,'w'),ensure_ascii=False,indent=1)
p='src/story/roomnames.ts'; s=open(p).read()
if "'Água Parada'" not in s:
    s=s.replace("  'O Abismo': T(","  'Água Parada': T('Água Parada', 'Still Waters', 'Aguas Mansas'),\n  'O Abismo': T(",1); open(p,'w').write(s)
p='src/story/autos.ts'; s=open(p).read()
if "'Água Parada'" not in s:
    s=s.replace("  Ferrugem: 'forte',","  'Água Parada': 'ficar',\n  Ferrugem: 'forte',",1); open(p,'w').write(s)
P
