import { createRequire } from 'node:module';
const { chromium } = createRequire('/home/user/dungeon-depths/apps/sentenca/package.json')('playwright');
const [,, busca, saida, ...pts] = process.argv;
const b = await chromium.launch({ args: ['--use-gl=angle','--use-angle=swiftshader','--ignore-gpu-blocklist','--enable-unsafe-swiftshader','--mute-audio'] });
const p = await b.newPage({ viewport: { width: 960, height: 540 } });
p.on('pageerror', e => console.log('ERRO', e.message)); p.on('console', m => m.type()==='error' && console.log('C', m.text().slice(0,200)));
await p.goto(`http://127.0.0.1:5321/?${busca}&titulo=0&intro=0&splash=0&lang=pt`, { waitUntil: 'domcontentloaded' });
await p.waitForFunction(() => window.__mdd?.nao && window.__mdd.boot().mode === 'play', null, { timeout: 200000 });
await p.waitForTimeout(4000);
const i = await p.evaluate(() => window.__mdd.state().room);
console.log('sala', i, JSON.stringify(await p.evaluate(() => window.__mdd.state())).slice(0,300));
for (const [k, q] of pts.entries()) { const [x,z,yaw,pitch,feet] = q.split(',').map(Number);
  await p.evaluate(([i,x,z,y,t,f]) => window.__mdd.placeIn(i,x,z,y,t,f), [i,x,z,yaw,pitch,feet||0]); await p.waitForTimeout(1200);
  await p.screenshot({ path: `${saida}_${k}.png`, timeout: 60000 }); }
await b.close();
