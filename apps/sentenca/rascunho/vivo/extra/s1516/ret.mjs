import { createRequire } from 'node:module'; import { execSync } from 'node:child_process';
const { chromium } = createRequire(execSync('npm root -g').toString().trim() + '/')('playwright');
const b = await chromium.launch({ args: ['--use-gl=angle','--use-angle=swiftshader','--ignore-gpu-blocklist','--enable-unsafe-swiftshader','--mute-audio'] });
const page = await b.newPage({ viewport: { width: 320, height: 180 } });
page.on('pageerror', e => console.log('ERRO', e.message));
await page.goto(`http://127.0.0.1:5321/?cap5=1&ir=frionospes&titulo=0&intro=0&splash=0&lang=pt`, { waitUntil: 'domcontentloaded' });
await page.waitForFunction(() => window.__mdd?.entao && window.__mdd.boot().mode === 'play', null, { timeout: 90000 });
await page.waitForTimeout(6000);
const [i,j] = await page.evaluate(() => ['Frio nos P','Cinco L'].map(n=>window.__mdd.rooms().findIndex(r => r.n.includes(n))));
const est=()=>page.evaluate((j)=>{const s=window.__mdd.state(),o=window.__mdd.w(j,0,0,0);return JSON.stringify({x:+(s.x-o[0]).toFixed(2),z:+(s.z-o[2]).toFixed(2),pes:+window.__mdd.feet().toFixed(2),sala:s.room,cab:window.__c5cinco().cabine})},j);
// 1. antes da face 6: a laje fecha
await page.evaluate(([i])=>window.__mdd.placeIn(i,-1,4.1,-Math.PI/2,0,0),[i]); await page.keyboard.down('w'); await page.waitForTimeout(3500); console.log('fechada', await est());
await page.keyboard.up('w');
// 2. com a face 6, e o elevador embaixo (como depois de carregar um jogo salvo)
await page.evaluate(([i])=>{for(const f of ['atravessar','cap5','fim5'])window.__mdd.setFlag(f);window.__mdd.placeIn(i,-1,4.05,-Math.PI/2,0,0);},[i]);
await page.keyboard.down('w'); for(let k=0;k<20;k++){await page.waitForTimeout(1500);console.log(await est());} await page.keyboard.up('w');
await b.close();
