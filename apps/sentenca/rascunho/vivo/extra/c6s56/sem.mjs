import { createRequire } from 'node:module';
const { chromium } = createRequire('/home/user/dungeon-depths/apps/sentenca/package.json')('playwright');
const b = await chromium.launch({ args: ['--use-gl=angle','--use-angle=swiftshader','--ignore-gpu-blocklist','--enable-unsafe-swiftshader','--mute-audio'] });
const p = await b.newPage({ viewport: { width: 320, height: 180 } });
const er = []; p.on('pageerror', e => er.push(e.message));
await p.goto(`http://127.0.0.1:5321/?${process.argv[2]}&titulo=0&intro=0&splash=0&lang=pt`, { waitUntil: 'domcontentloaded' });
await p.waitForFunction(() => window.__mdd && window.__mdd.boot().mode === 'play', null, { timeout: 200000 });
await p.waitForTimeout(2000);
console.log(process.argv[2], JSON.stringify(await p.evaluate(() => { const r = window.__mdd.rooms(); return [r.length, r.filter(x => /Retrato|Corrente de Ar|Papel em/.test(x.n)).length, r[window.__mdd.state().room].n]; })), 'erros', er.length, er.slice(0,2));
// no corredor do cais: a parede do leste segura
if (process.argv[2].includes('pedramolhada')) {
  const c = await p.evaluate(() => window.__mdd.rooms().findIndex(r => r.n.endsWith('Os Que Ficaram')));
  await p.evaluate(c => window.__mdd.placeIn(c, 2.5, 2, -Math.PI/2, 0, -6), c); await p.waitForTimeout(800);
  const x0 = await p.evaluate(() => window.__mdd.state().x); await p.keyboard.down('w'); await p.waitForTimeout(4000); await p.keyboard.up('w');
  console.log('andou para o leste no corredor do cais', (await p.evaluate(() => window.__mdd.state().x) - x0).toFixed(2), 'm');
}
await b.close();
