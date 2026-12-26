import { createRequire } from 'node:module';
const { chromium } = createRequire('/home/user/dungeon-depths/apps/sentenca/tools/x.mjs')('playwright');
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--mute-audio'] });
const p = await (await b.newContext({ viewport: { width: 480, height: 270 } })).newPage();
p.on('pageerror', (e) => console.log('ERRO', e.message.slice(0, 400)));
await p.goto(`http://127.0.0.1:5347/?cap7=1&ir=${process.argv[2]}&titulo=0&intro=0&splash=0&lang=pt`, { waitUntil: 'domcontentloaded' });
await p.waitForFunction(() => window.__mdd?.nao && window.__mdd.boot().mode === 'play', null, { timeout: 240000 });
await p.waitForTimeout(2500);
const quadros = () => p.evaluate(() => new Promise((ok) => { let n = 0; const t = performance.now(); const f = () => (++n, performance.now() - t > 3000 ? ok(n / 3) : requestAnimationFrame(f)); f(); }));
const fps = await quadros(); console.log('quadros/s', fps); await p.evaluate((k) => (window.__timeScale = k), Math.min(5, Math.max(1, 20 / fps)));
const i = await p.evaluate(() => window.__mdd.state().room);
await p.evaluate(() => window.__mdd.noHud?.(true)); await p.addStyleTag({ content: 'body *:not(canvas):not(:has(canvas)){visibility:hidden!important}' });
const est = () => p.evaluate(() => window.__descida7.cena.estado());
const foto = (n) => p.screenshot({ path: `c_${n}.png`, timeout: 90000 }).catch(() => console.log('sem foto', n));
// anda por posições, a 2 m/s, a olhar para o muro à frente
const vai = (z0, z1, s, olho) => p.evaluate(([i, z0, z1, s, olho]) => new Promise((ok) => { let z = z0, t = performance.now(); const f = () => { const n = performance.now(); z -= ((n - t) / 1000) * s; t = n; const pe = z > -11.8 ? 0 : -0.49 * (-11.8 - z); window.__mdd.placeIn(i, 2, Math.max(z1, z), olho, -0.12, pe); z > z1 ? requestAnimationFrame(f) : ok(z); }; f(); }), [i, z0, z1, s, olho]);
if (process.argv[2] === 'descida') {
await vai(-1.3, -5, 1.2, -0.55); console.log('a', await est()); await foto('conta1');
await vai(-5, -13.5, 1.4, -0.55); console.log('b', await est()); await foto('conta2');
await vai(-13.5, -22.8, 1.6, -0.6); await p.evaluate(([i]) => (window.__timeScale = 1.2, window.__mdd.placeIn(i, 1.2, -22.3, -0.85, -0.1, -5.15)), [i]); console.log('c', await est()); await foto('conta3');
for (let k = 0; k < 20; k++) { await p.waitForTimeout(700); const e = await est(); console.log(k, JSON.stringify(e)); await foto('fim' + k); if (e.fim === 9) { await p.waitForTimeout(1200); await foto('fimx'); break; } }
// o Escrivão
await p.evaluate(([i]) => window.__mdd.placeIn(i, 2, -20, Math.PI, 0.45, -4.0), [i]); await p.waitForTimeout(3000); console.log('mureta', await est()); await foto('mur');
} else {
// o Juiz, a sério
await p.evaluate(([i]) => window.__mdd.placeIn(i, 0, 25.5, 0, 0, 0), [i]); await p.waitForTimeout(1500);
for (const z of [22, 20.8, 18, 14, 10.5, 8, 5, 3.4]) { await p.evaluate(([i, z]) => window.__mdd.placeIn(i, 0.5, z, 0, 0.12, 0), [i, z]); await p.waitForTimeout(z < 9 ? 2200 : 700); console.log(z, JSON.stringify(await p.evaluate(() => window.__juiz7.fase()))); await foto('z' + z); }
const t0 = Date.now();
while (Date.now() - t0 < 400000) { const e = await p.evaluate(() => window.__juiz7.fase()); if (e.abre >= 1) break; await p.waitForTimeout(2000); }
await p.waitForTimeout(3500); console.log('fim', JSON.stringify(await p.evaluate(() => window.__juiz7.fase())), (Date.now() - t0) / 1000); await foto('juizfim');
}
await b.close();
