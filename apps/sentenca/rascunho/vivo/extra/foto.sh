# uma cópia parada do jogo, servida na 5331: os testes longos não veem o que eu mexo
D=$S0/foto; mkdir -p $D; pkill -9 -f "port 5331"; cd /home/user/dungeon-depths/apps/sentenca
find $D -mindepth 1 -maxdepth 1 ! -name node_modules -exec rm -rf {} +
cp -r src public tools index.html package.json tsconfig*.json vite*.ts $D/; mkdir -p $D/instalavel; cp instalavel/* $D/instalavel 2>/dev/null; ln -sfn $PWD/node_modules $D/node_modules
cd $D; setsid nohup node node_modules/vite/bin/vite.js --config vite.nohmr.config.ts --port 5331 --strictPort --host 127.0.0.1 > $S0/v5331.log 2>&1 < /dev/null &
