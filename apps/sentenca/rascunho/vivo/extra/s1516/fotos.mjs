import { createRequire } from 'node:module'; import { execSync } from 'node:child_process';
const { chromium } = createRequire(execSync('npm root -g').toString().trim() + '/')('playwright');
// uso: node fotos.mjs <ir> <Nome> <hook> "x,z,ax,ay,az,feet;..." prefixo
const [,, ir, nome, hook, pontos, pre] = process.argv;
const b = await chromium.launch({ args: ['--use-gl=angle','--use-angle=swiftshader','--ignore-gpu-blocklist','--enable-unsafe-swiftshader','--mute-audio'] });
const page = await b.newPage({ viewport: { width: 800, height: 450 } });
page.on('pageerror', e => console.log('ERRO', e.message)); page.on('console', m => m.type()==='error' && console.log('C', m.text().slice(0,300)));
await page.goto(`http://127.0.0.1:5321/?cap5=1&ir=${ir}&titulo=0&intro=0&splash=0&lang=pt`, { waitUntil: 'domcontentloaded' });
await page.waitForFunction(() => window.__mdd?.entao && window.__mdd.boot().mode === 'play', null, { timeout: 90000 });
await page.waitForTimeout(9000);
const i = await page.evaluate(n => window.__mdd.rooms().findIndex(r => JSON.stringify(r).includes(n)), nome);
console.log('sala', i, JSON.stringify(await page.evaluate(h => { const { SALA, ...r } = window[h]?.() ?? {}; return r; }, hook)));
let k = 0;
for (const p of pontos.split(';')) { const [x,z,ax,ay,az,f=0] = p.split(',').map(Number);
  await page.evaluate(([i,x,z,a,b,c,f]) => window.__mdd.placeIn(i,x,z,Math.atan2(-(a-x),-(c-z)),Math.atan2(b-1.6-f,Math.hypot(a-x,c-z)),f),[i,x,z,ax,ay,az,f]);
  await page.waitForTimeout(1800); await page.evaluate(() => { for (const e of document.querySelectorAll('div,p,span')) if (/^(Clique para jogar|WASD anda)/.test(e.textContent.trim()) && e.textContent.length < 160) e.style.display = 'none'; }); await page.screenshot({ path: `${pre}${k++}.png` }); }
await b.close();
