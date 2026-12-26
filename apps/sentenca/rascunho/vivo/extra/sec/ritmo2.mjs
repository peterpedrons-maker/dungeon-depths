import { createRequire } from 'node:module';
const { chromium } = createRequire('/home/user/dungeon-depths/apps/sentenca/')('playwright');
const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
const page = await b.newPage({ viewport: { width: 480, height: 270 } });
page.on('pageerror', (e) => console.log('erro', e.message.slice(0, 300)));
page.on('console', (m) => m.type() === 'error' && console.log('console', m.text().slice(0, 300)));
if (process.env.CFG) await page.addInitScript((c) => localStorage.setItem('mdd-config-v1', c), process.env.CFG);
await page.goto('http://127.0.0.1:5321/?cap7=1&ir=paredelisa&titulo=0&intro=0&splash=0&lang=pt', { waitUntil: 'domcontentloaded' });
await page.waitForFunction(() => window.__mdd?.boot && window.__mdd.boot().mode === 'play', null, { timeout: 240000 });
await page.evaluate(() => {
  const o = WebGL2RenderingContext.prototype; window.__c = { prog: 0, tex: 0, buf: 0 }; window.__src = []; { const o2 = WebGL2RenderingContext.prototype.linkProgram; WebGL2RenderingContext.prototype.linkProgram = function (p) { const sh = this.getAttachedShaders(p).map((s) => this.getShaderSource(s)).join('\n@@\n'); window.__src.push([window.__mdd.fim()?.plano + ' ' + window.__mdd.fim()?.t, sh]); return o2.call(this, p); }; }
  for (const [k, f] of [['prog', 'linkProgram'], ['tex', 'texImage2D'], ['tex', 'texStorage2D'], ['buf', 'bufferData']]) { const a = o[f]; o[f] = function (...x) { window.__c[k]++; return a.apply(this, x); }; }
  void window.__mdd.fim('lancar');
});
await page.waitForFunction(() => window.__mdd.fim()?.planos?.length > 5, null, { timeout: 200000 });
await page.evaluate(() => void window.__mdd.fim(undefined, 0, 1, true));
await page.waitForFunction(() => window.__mdd.fimPreparo()?.acabou, null, { timeout: 300000 });
console.log('montado', JSON.stringify(await page.evaluate(() => { const p = window.__mdd.fimPreparo(); return { ms: p.ms, maior: p.maior, lentas: p.lentas.sort((a, b) => b[1] - a[1]).slice(0, 14) }; })));

await page.evaluate(() => { const o = WebGL2RenderingContext.prototype.linkProgram; window.__novos = []; WebGL2RenderingContext.prototype.linkProgram = function (p) { const sh = this.getAttachedShaders(p).map((s) => this.getShaderSource(s)); const n = /SHADER_NAME (\S*)/.exec(sh[0])?.[1]; const d = sh.map((x) => [...x.matchAll(/^#define (\S+)(.*)$/gm)].map((m) => m[1] + m[2]).filter((x) => /USE_|NUM_|FOG|DOUBLE|FLAT/.test(x)).join(' ')).join(' | '); window.__novos.push([window.__mdd.fim()?.t, n, d.slice(0, 400)]); return o.call(this, p); }; });
for (const volta of [1, 2]) {
  await page.evaluate(() => void window.__mdd.fim(undefined, 5, 0));
  await page.waitForFunction(() => window.__mdd.fim()?.i === 5 && window.__mdd.fim().t < 1, null, { timeout: 280000 });
  await page.evaluate(() => { window.__fim = 0; const L = (window.__L = []); let a = performance.now(); const f = () => { const n = performance.now(); const e = window.__mdd.fim(); L.push([e.t, Math.round(n - a), window.__c.prog, window.__c.tex, window.__c.buf]); a = n; if (e.i === 5 && e.t < 13) requestAnimationFrame(f); else window.__fim = 1; }; f(); });
  await page.waitForFunction(() => window.__fim, null, { timeout: 400000 });
  const L = await page.evaluate(() => window.__L);
  const med = L.map((x) => x[1]).sort((a, b) => a - b)[L.length >> 1];
  console.log('volta', volta, 'quadros', L.length, 'mediana', med, 'acima do dobro', JSON.stringify(L.filter((x, i) => { const v = L.slice(i + 1, i + 12).map((y) => y[1]).sort((a, b) => a - b); return x[1] > 1.6 * (v[v.length >> 1] ?? med) && x[1] > 60; })));
}
const dif = await page.evaluate((ini) => { const S = window.__src; const o = []; for (let i = 0; i < S.length; i++) { if (!S[i][0].startsWith('ar') ) continue; const A = S[i][1].split('\n'); let best = null; for (let k = 0; k < i; k++) { const B = new Set(S[k][1].split('\n')); const AA = new Set(A); const d = [...A.filter((l) => !B.has(l)).map((l) => '+' + l), ...[...B].filter((l) => !AA.has(l)).map((l) => '-' + l)]; if (!best || d.length < best[1].length) best = [k, d]; } o.push([S[i][0], best?.[0], best?.[1].slice(0, 12).map((l) => l.slice(0, 160))]); } return o; });
for (const x of dif) console.log(JSON.stringify(x));
await b.close();
