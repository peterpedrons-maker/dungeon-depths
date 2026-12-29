import { execSync } from 'node:child_process'; import { createRequire } from 'node:module'; import { mkdtempSync } from 'node:fs';
const { _electron } = createRequire(execSync('npm root -g').toString().trim() + '/')('playwright');
const A='/home/user/dungeon-depths/apps/sentenca/instalavel/';
const el=await _electron.launch({executablePath:A+'node_modules/electron/dist/electron',args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--mute-audio',A+'fora/app'],env:{...process.env,SENTENCA_PASTA:mkdtempSync('/tmp/sr-')}});
const p=await el.firstWindow(); await p.getByRole('button',{name:'Português',exact:true}).first().click({timeout:60000}); await p.getByRole('button',{name:'Configurações',exact:true}).first().click({timeout:60000}); await p.waitForTimeout(600); await p.getByRole('tab',{name:'Gráficos'}).click();
const v=async n=>console.log(n, JSON.stringify(await p.evaluate(()=>[innerWidth,innerHeight,devicePixelRatio,screen.width])), JSON.stringify(await el.evaluate(({BrowserWindow,screen})=>{const w=BrowserWindow.getAllWindows()[0];const d=screen.getPrimaryDisplay();return {z:w.webContents.getZoomFactor(),b:w.getContentSize(),f:w.isFullScreen(),sf:d.scaleFactor,size:d.size}})));
await v('inicio'); console.log(JSON.stringify(await p.evaluate(()=>window.instalado.resolucao())));
await p.evaluate(()=>window.instalado.poeResolucao(1280,720)); await p.waitForTimeout(2500); await v('720'); execSync(`ffmpeg -y -loglevel error -f x11grab -video_size 1920x1080 -i ${process.env.DISPLAY} -frames:v 1 /tmp/claude-0/s/744101831698/scratchpad/reso/tela.png`);
await el.close();
