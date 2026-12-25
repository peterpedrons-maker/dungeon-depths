import { createRequire } from 'node:module';
const { chromium } = createRequire('/home/user/dungeon-depths/apps/sentenca/package.json')('playwright');
const [,, busca, saida, script] = process.argv; // script JS (async) com p, ev
const b = await chromium.launch({ args: ['--use-gl=angle','--use-angle=swiftshader','--ignore-gpu-blocklist','--enable-unsafe-swiftshader','--mute-audio'] });
const p = await b.newPage({ viewport: { width: 800, height: 450 } });
p.on('pageerror', e => console.log('ERRO', e.message));
await p.addInitScript(() => { const g = Storage.prototype.getItem; const r = JSON.stringify(Object.fromEntries(Array.from({ length: 40 }, (_, k) => [`q${k}`, { tries: 1, ok: true, wait: false }]))); Storage.prototype.getItem = function (k) { return /quiz/.test(k) ? r : g.call(this, k); }; });
await p.goto(`${process.env.BASE ?? "http://127.0.0.1:5321/"}?${busca}&titulo=0&intro=0&splash=0&lang=pt`, { waitUntil: 'domcontentloaded' });
await p.waitForFunction(() => window.__mdd?.nao && window.__mdd.boot().mode === 'play', null, { timeout: 200000 });
await p.evaluate(() => new Promise((ok) => { const t0 = performance.now(); let ant = t0, bons = 0; const f = () => { const t = performance.now(); bons = t - ant < 350 ? bons + 1 : 0; ant = t; if (bons >= 12 || t - t0 > 90000) ok(); else requestAnimationFrame(f); }; requestAnimationFrame(f); }));
await p.evaluate(() => { const f = () => document.querySelectorAll('div').forEach((d) => { if (/^Clique para jogar|^WASD anda . clique/.test(d.textContent) && d.textContent.length < 160) d.style.display = 'none'; }); f(); setInterval(f, 100); });
const i = await p.evaluate(() => window.__mdd.state().room);
const ev = (f, a) => p.evaluate(f, a);
const poe = (x,z,yaw,pitch,feet=0) => ev(([i,x,z,y,t,f]) => window.__mdd.placeIn(i,x,z,y,t,f), [i,x,z,yaw,pitch,feet]);
const foto = (k) => p.screenshot({ path: `${saida}_${k}.png`, timeout: 60000 });
const ate = (f, a, ms = 30000) => p.waitForFunction(f, a, { timeout: ms, polling: 30 }).then(() => true, () => false);
const w = (ms) => p.waitForTimeout(ms);
await new Function('p','ev','poe','foto','w','i','ate','console', `return (async()=>{${script}})()`)(p,ev,poe,foto,w,i,ate,console);
await b.close();
