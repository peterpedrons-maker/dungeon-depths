// uso: node foto.mjs sala prefixo [cel] nome:x,z,ax,ay,az[,pes] | S:nome:s[,dyaw[,pitch]] | B:nome:s,dyaw,pitch (na beirada) | js:... | t:ms   (NOTA, HUD, QUAL, ESP, W, H)
import { createRequire } from 'node:module';
const { chromium } = createRequire('/home/user/dungeon-depths/apps/sentenca/tools/x.mjs')('playwright');
const [sala, pre, ...r] = process.argv.slice(2);
const cel = r[0] === 'cel' ? r.shift() : '';
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--mute-audio'] });
const ct = await b.newContext(cel ? { viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true, deviceScaleFactor: 1 } : { viewport: { width: +(process.env.W||960), height: +(process.env.H||540) } });
if (process.env.QUAL) await ct.addInitScript((q) => localStorage.setItem('mdd-config-v1', JSON.stringify({ quality: q, shadows: 'desligadas' })), process.env.QUAL);
if (process.env.GELO) await ct.addInitScript(() => { window.__timeScale = 0; let a = 7; Math.random = () => { a = (a * 1103515245 + 12345) & 0x7fffffff; return a / 0x7fffffff; }; });
const p = await ct.newPage();
p.on('pageerror', (e) => console.log('ERRO', e.message));
p.on('console', (m) => (m.type() === 'error' || /Shader|VALIDATE/.test(m.text())) && !/404|ERR_/.test(m.text()) && console.log('console', m.text().slice(0, 900)));
await p.goto(`http://127.0.0.1:5321/?${process.env.SEMCAP?'':'cap5=1&'}ir=${sala}&titulo=0&intro=0&splash=0&lang=pt`, { waitUntil: 'domcontentloaded' });
await p.waitForFunction(() => window.__mdd?.entao && window.__mdd.boot().mode === 'play', null, { timeout: 90000 });
if (process.env.NOTA) await p.evaluate((f) => f.split(',').forEach((x) => window.__mdd.setFlag(x)), process.env.NOTA);
await p.evaluate(() => window.__c5abismo?.acende?.(true));
const firme = (n = 6, max = 25000) => p.evaluate(([N, M])=>new Promise(k=>{const t0=performance.now();let a=t0,n=0;const f=()=>{const t=performance.now();n=t-a<500?n+1:0;a=t;n>=N||t-t0>M?k():requestAnimationFrame(f)};requestAnimationFrame(f)}), [n, max]);
if (!process.env.RAPIDO) await firme(8);
if (!process.env.HUD) { await p.addStyleTag({ content: 'body *:not(canvas):not(:has(canvas)){visibility:hidden!important}' }); await p.evaluate(() => window.__mdd.noHud?.(true)); }
const i = await p.evaluate(() => window.__mdd.state().room);
const tira = async (n) => {
  await p.screenshot({ path: `${pre}_${n}.png`, timeout: 60000 });
  const f = await p.evaluate(() => window.__mdd.perf());
  console.log(n, f.calls, Math.round(f.tris / 1000) + 'k');
};
for (const v of r) {
  if (v.startsWith('js:')) { console.log(JSON.stringify(await p.evaluate(v.slice(3)))); continue; }
  if (v.startsWith('t:')) { await p.waitForTimeout(+v.slice(2)); continue; }
  if (v.startsWith('F:')) { await tira(v.slice(2)); continue; }
  if (v.startsWith('L:')) { // L:nome:x,z,ax,ay,az,pes (parado no ar)
    const [, n2, c2] = v.split(':');
    const [x, z, ax, ay, az, pes = 0] = c2.split(',').map(Number);
    await p.evaluate(([i, x, z, a, b, c, f]) => { clearInterval(window.__hold); const g = () => window.__mdd.placeIn(i, x, z, Math.atan2(-(a - x), -(c - z)), Math.atan2(b - 1.6 - f, Math.hypot(a - x, c - z)), f || undefined); g(); window.__hold = setInterval(g, 4); }, [i, x, z, ax, ay, az, pes]);
    await p.waitForTimeout(+(process.env.ESP||900));
    await tira(n2);
    await p.evaluate(() => clearInterval(window.__hold));
    continue;
  }
  const m = /^([SB]):(\w+):(.*)$/.exec(v);
  if (m) {
    const [s, dy = 0, pt = -0.16] = m[3].split(',').map(Number);
    await p.evaluate(([i, s, dy, pt, na]) => { const o = window.__c5abismo.noS(s); const l = na ? 1.32 : 0; window.__mdd.placeIn(i, o.p.x + o.lat.x * l, o.p.z + o.lat.z * l, o.giro + dy, pt, o.p.y + (na ? 0.73 : 0)); }, [i, s, dy, pt, m[1] === 'B']);
    await p.waitForTimeout(+(process.env.ESP||700));
    await tira(m[2]);
    continue;
  }
  const [n, c] = v.split(':');
  const [x, z, ax, ay, az, pes = 0] = c.split(',').map(Number);
  await p.evaluate(([i, x, z, a, b, c, f]) => window.__mdd.placeIn(i, x, z, Math.atan2(-(a - x), -(c - z)), Math.atan2(b - 1.6 - f, Math.hypot(a - x, c - z)), f || undefined), [i, x, z, ax, ay, az, pes]);
  await p.waitForTimeout(+(process.env.ESP||900));
  await tira(n);
}
await b.close();
