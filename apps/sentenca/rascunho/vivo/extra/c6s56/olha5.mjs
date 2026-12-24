import { createRequire } from 'node:module';
const { chromium } = createRequire('/home/user/dungeon-depths/apps/sentenca/package.json')('playwright');
const [,, busca, saida, ...pts] = process.argv; // pts: x,z,yaw,pitch,feet
const b = await chromium.launch({ args: ['--use-gl=angle','--use-angle=swiftshader','--ignore-gpu-blocklist','--enable-unsafe-swiftshader','--mute-audio'] });
const p = await b.newPage({ viewport: { width: 960, height: 540 } });
p.on('pageerror', e => console.log('ERRO', e.message));
await p.addInitScript(() => { const g = Storage.prototype.getItem; const r = JSON.stringify(Object.fromEntries(Array.from({ length: 40 }, (_, k) => [`q${k}`, { tries: 1, ok: true, wait: false }]))); Storage.prototype.getItem = function (k) { if (/quiz/.test(k)) return r; const v = g.call(this, k); if (/progress/.test(k)) { try { const j = JSON.parse(v ?? '{"flags":{},"burned":{}}'); if (window.__FL ?? true) j.flags.cidade6 = true; return JSON.stringify(j); } catch { return v; } } return v; }; });
await p.goto(`http://127.0.0.1:5321/?${busca}&titulo=0&intro=0&splash=0&lang=pt`, { waitUntil: 'domcontentloaded' });
await p.waitForFunction(() => window.__mdd?.nao && window.__mdd.boot().mode === 'play', null, { timeout: 200000 });
await p.addStyleTag({ content: '.hint,.lockhint,[class*=hint],[class*=lock]{display:none!important}' });
const i = await p.evaluate(() => window.__mdd.state().room);
console.log(i, JSON.stringify(await p.evaluate(() => window.__mdd.flags?.().cidade6)));
await p.evaluate(() => window.__mdd.milestone?.('cidade6') ?? window.__mdd.setFlag?.('cidade6'));
await p.waitForTimeout(2500);
await p.evaluate(() => { const f = () => document.querySelectorAll('div').forEach((d) => { if (/^Clique para jogar|^WASD anda . clique/.test(d.textContent) && d.textContent.length < 160) d.style.display = 'none'; }); f(); setInterval(f, 100); });
for (const [k, q] of pts.entries()) { const [x,z,yaw,pitch,feet] = q.split(',').map(Number);
  await p.evaluate(([i,x,z,y,t,f]) => window.__mdd.placeIn(i,x,z,y,t,f), [i,x,z,yaw,pitch,feet||0]); await p.waitForTimeout(1500);
  await p.screenshot({ path: `${saida}_${k}.png`, timeout: 60000 }); console.log(k); }
await b.close();
