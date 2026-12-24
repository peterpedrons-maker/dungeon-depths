// uso: node foto.mjs sala prefixo [cel|deit] nome:x,z,ax,ay,az[,pes] | js:... | t:ms     (NOTA=1 põe o Escrivão; HUD=1 deixa a interface; QUAL=baixa)
import { createRequire } from 'node:module';
const { chromium } = createRequire('/home/user/dungeon-depths/apps/sentenca/tools/x.mjs')('playwright');
const [sala, pre, ...r] = process.argv.slice(2);
const cel = r[0] === 'cel' || r[0] === 'deit' ? r.shift() : '';
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--mute-audio'] });
const ct = await b.newContext(cel ? { viewport: cel === 'cel' ? { width: 390, height: 844 } : { width: 844, height: 390 }, hasTouch: true, isMobile: true, deviceScaleFactor: 1 } : { viewport: { width: +(process.env.W||960), height: +(process.env.H||540) } });
if (process.env.QUAL) await ct.addInitScript((q) => localStorage.setItem('mdd-config-v1', JSON.stringify({ quality: q, shadows: 'desligadas' })), process.env.QUAL);
const p = await ct.newPage();
p.on('pageerror', (e) => console.log('ERRO', e.message));
p.on('console', (m) => (m.type() === 'error' || /Shader|VALIDATE/.test(m.text())) && !/404|ERR_/.test(m.text()) && console.log('console', m.text().slice(0, 900)));
if (process.env.ANTES) await p.route('**/rooms/c5parapeito.ts*', async (r) => { const q = await r.fetch({ url: 'http://127.0.0.1:5321/src/scene/rooms/zz_antigo12.ts' }); await r.fulfill({ response: q }); });
await p.goto(`http://127.0.0.1:5321/?cap5=1&ir=${sala}&titulo=0&intro=0&splash=0&lang=pt`, { waitUntil: 'domcontentloaded' });
await p.waitForFunction(() => window.__mdd?.entao && window.__mdd.boot().mode === 'play', null, { timeout: 55000 });
if (process.env.NOTA) await p.evaluate((f) => f.split(',').forEach((x) => window.__mdd.setFlag(x)), process.env.NOTA);
await p.evaluate(()=>new Promise(k=>{const t0=performance.now();let a=t0,n=0;const f=()=>{const t=performance.now();n=t-a<500?n+1:0;a=t;n>=8||t-t0>25000?k():requestAnimationFrame(f)};requestAnimationFrame(f)}));
if (!process.env.HUD) { await p.addStyleTag({ content: 'body *:not(canvas):not(:has(canvas)){visibility:hidden!important}' }); await p.evaluate(() => window.__mdd.noHud?.(true)); }
const i = await p.evaluate(() => window.__mdd.state().room);
for (const v of r) {
  if (v.startsWith('js:')) { console.log(JSON.stringify(await p.evaluate(v.slice(3)))); continue; }
  if (v.startsWith('t:')) { await p.waitForTimeout(+v.slice(2)); continue; }
  const [n, c] = v.split(':');
  const [x, z, ax, ay, az, pes = 0] = c.split(',').map(Number);
  await p.evaluate(([i, x, z, a, b, c, f]) => window.__mdd.placeIn(i, x, z, Math.atan2(-(a - x), -(c - z)), Math.atan2(b - 1.6 - f, Math.hypot(a - x, c - z)), f || undefined), [i, x, z, ax, ay, az, pes]);
  await p.waitForTimeout(+(process.env.ESP||900));
  await p.screenshot({ path: `${pre}_${n}.png`, timeout: 60000 });
  const f = await p.evaluate(() => window.__mdd.perf());
  console.log(n, f.calls, Math.round(f.tris / 1000) + 'k');
}
await b.close();
