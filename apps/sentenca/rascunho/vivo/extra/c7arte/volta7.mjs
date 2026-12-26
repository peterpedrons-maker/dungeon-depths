// sair a meio e voltar: a linha espera por ele; e, em tempo real, o que a luz da cadeira faz
import { createRequire } from 'node:module';
const { chromium } = createRequire('/home/user/dungeon-depths/apps/sentenca/tools/x.mjs')('playwright');
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--mute-audio'] });
const p = await (await b.newContext({ viewport: { width: 480, height: 270 } })).newPage();
p.on('pageerror', (e) => console.log('ERRO', e.message.slice(0, 400)));
await p.goto('http://127.0.0.1:5349/?cap7=1&ir=juiz&titulo=0&intro=0&splash=0&lang=pt', { waitUntil: 'domcontentloaded', timeout: 200000 });
await p.waitForFunction(() => window.__mdd?.boot && window.__mdd.boot().mode === 'play' && window.__juiz7, null, { timeout: 400000 });
const i = await p.evaluate(() => window.__mdd.state().room);
const f = () => p.evaluate(() => ({ ...window.__juiz7.fase(), z: +window.__mdd.where(window.__mdd.state().room).z.toFixed(1), sala: window.__mdd.state().room }));
await p.evaluate((i) => window.__mdd.placeIn(i, 0, 0.4, 0, 0.3, 0), i);
await p.waitForFunction(() => window.__juiz7.fase().linhas > 6, null, { timeout: 260000 });
console.log('a meio', JSON.stringify(await f()));
await p.evaluate((i) => window.__mdd.placeIn(i, 0, 19, 0, 0, 0), i); await p.waitForTimeout(1500);
const a = await f(); await p.waitForTimeout(12000); const c = await f();
console.log('fora', JSON.stringify(a), JSON.stringify(c), a.linhas === c.linhas ? 'PAROU' : 'NAO PAROU');
await p.evaluate((i) => window.__mdd.placeIn(i, 0, 0.4, 0, 0.3, 0), i); await p.waitForTimeout(9000);
console.log('voltou', JSON.stringify(await f()));
await b.close();
