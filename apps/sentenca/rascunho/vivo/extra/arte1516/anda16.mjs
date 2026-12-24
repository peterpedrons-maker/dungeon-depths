// uso: node foto.mjs sala prefixo [cel] nome:x,z,ax,ay,az[,pes] | S:nome:s[,dyaw[,pitch]] | B:nome:s,dyaw,pitch (na beirada) | js:... | t:ms   (NOTA, HUD, QUAL, ESP, W, H)
import { createRequire } from 'node:module';
const { chromium } = createRequire('/home/user/dungeon-depths/apps/sentenca/tools/x.mjs')('playwright');
const [sala, pre, ...r] = process.argv.slice(2);
const cel = r[0] === 'cel' ? r.shift() : '';
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--mute-audio'] });
const ct = await b.newContext(cel ? { viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true, deviceScaleFactor: 1 } : { viewport: { width: +(process.env.W||960), height: +(process.env.H||540) } });
if (process.env.QUAL) await ct.addInitScript((q) => localStorage.setItem('mdd-config-v1', JSON.stringify({ quality: q, shadows: 'desligadas' })), process.env.QUAL);
const p = await ct.newPage();
p.on('pageerror', (e) => console.log('ERRO', e.message));
p.on('console', (m) => (m.type() === 'error' || /Shader|VALIDATE/.test(m.text())) && !/404|ERR_/.test(m.text()) && console.log('console', m.text().slice(0, 900)));
await p.goto(`http://127.0.0.1:5321/?cap5=1&ir=${sala}&titulo=0&intro=0&splash=0&lang=pt`, { waitUntil: 'domcontentloaded' });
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

await p.evaluate(([i]) => window.__mdd.placeIn(i, -6.4, -2.75, Math.PI/2, 0, 0), [i]);
const loc = () => p.evaluate((i) => { const s = window.__mdd.state(), o = window.__mdd.w(i, 0, 0, 0); return [+(s.x-o[0]).toFixed(2), +(s.z-o[2]).toFixed(2), +window.__mdd.feet().toFixed(1), window.__c5cinco().cabine, s.room]; }, i);
await p.evaluate(([i]) => window.__mdd.placeIn(i, -13.6, -1.95, Math.PI/2, 0, 0), [i]);
await p.waitForFunction(() => window.__c5cinco().cabine >= 23.99, null, { timeout: 90000 });
console.log(JSON.stringify(await loc())); await tira('0');
for (let k = 1; k < 12; k++) { await p.keyboard.down('w'); await p.waitForTimeout(260); await p.keyboard.up('w'); await p.waitForTimeout(500); console.log(JSON.stringify(await loc())); await tira(String(k).padStart(2,'0')); }
await b.close();
