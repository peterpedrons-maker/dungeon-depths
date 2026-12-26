// anda de verdade nas duas salas e anota cada som, com a hora do relógio do som
import { createRequire } from 'node:module';
const { chromium } = createRequire('/opt/node22/lib/node_modules/')('playwright');
const qual = process.argv[2]; const tema = process.argv[3] === '1';
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--mute-audio', '--autoplay-policy=no-user-gesture-required'] });
setTimeout(() => { console.log('TEMPO'); process.exit(1); }, 175000).unref();
const page = await b.newPage({ viewport: { width: 480, height: 270 } });
const erros = []; page.on('pageerror', (e) => erros.push(e.message)); page.on('console', (m) => m.type() === 'error' && erros.push(m.text()));
await page.route(/scene\/audio\.ts/, async (r) => {
  const x = await r.fetch(); let s = await x.text();
  const antes = s;
  s = s.replace(/\n\s+play\(name([^)]*)\) \{\n/, (m) => m + '    (globalThis.__k ??= []).push([+(performance.now()/1000).toFixed(2), arguments[0], arguments[2] ?? "", +(arguments[1] ?? 1).toFixed(2)]); globalThis.__sfx = this;\n');
  if (s === antes) console.log('NAO PEGOU O play');
  await r.fulfill({ response: x, body: s });
});
await page.goto(`http://127.0.0.1:5321/?titulo=0&intro=0&splash=0&lang=pt&cap6=1&ir=${qual}${tema ? '&tema14=1' : ''}`, { waitUntil: 'domcontentloaded', timeout: 60000 });
await page.waitForFunction(() => window.__mdd?.rooms && (window.__c6nem || window.__c6passo), null, { timeout: 90000 });
const nome = qual === 'nemninguem' ? 'Nem Ninguém' : 'Passo Curto';
await page.waitForFunction(() => window.__mdd.state().room >= 0, null, { timeout: 60000 });
await page.waitForTimeout(3000); await page.keyboard.press('Shift');
const i = await page.evaluate((n) => window.__mdd.rooms().findIndex((r) => JSON.stringify(r).includes(n)), nome);
const ate = async (f, ms) => { try { await page.waitForFunction(f, null, { timeout: ms }); return true; } catch { return false; } };
const vai = (x, z, tx, tz) => page.evaluate(([i, x, z, tx, tz]) => window.__mdd.placeIn(i, x, z, Math.atan2(-(tx - x), -(tz - z)), 0, 0), [i, x, z, tx, tz]);
const pega = async (r) => { const k = await page.evaluate(() => (globalThis.__k ?? []).splice(0)); console.log('==', r, k.map(([t, n, q, v]) => `${t}:${n}${q ? '/' + q : ''}${v !== 1 ? '@' + v : ''}`).join(' ')); };
if (qual === 'nemninguem') {
  await vai(-4.6, -6, -5.84, -6); await page.waitForTimeout(1500); await pega('chegou');
  console.log('aviso', await ate(() => window.__mdd.inv().prompt === 'Pegar a folha', 20000)); await page.keyboard.press('e');
  console.log('le', await ate(() => window.__c6nem().fase === 'le', 20000)); await page.waitForTimeout(3000);
  await page.evaluate(() => window.__mdd.diary(false));
  console.log('aberta', await ate(() => window.__c6nem().fase === 'aberta', 30000)); await page.waitForTimeout(2500); await pega('folha e laje');
} else {
  const esc = () => page.evaluate(() => { const s = globalThis.__sfx; return s ? { on: s.escOn, v: +s.escV.toFixed(2), i: s.escI, tema: window.__c6passo().tema, f: window.__c6passo().f, t: +s.ac.currentTime.toFixed(1), st: s.ac.state, p: +(performance.now()/1000).toFixed(1) } : null; });
  await vai(6.2, -9.6, 3.5, -13); await page.waitForTimeout(500); await page.keyboard.down('w');
  console.log('começa', await ate(() => window.__c6passo().f !== 'espera', 40000)); await page.keyboard.up('w');
  console.log('fala', await ate(() => window.__c6passo().f === 'fala', 40000)); await pega('ate a fala');
  await page.waitForTimeout(8000); for (let k = 0; k < 20 && (await page.evaluate(() => window.__c6passo().f)) === 'fala'; k++) { await page.keyboard.press('e'); await page.waitForTimeout(400); }
  console.log(JSON.stringify(await esc())); await page.waitForTimeout(1500); console.log(JSON.stringify(await esc()));
  console.log('lado', await ate(() => window.__c6passo().f === 'lado', 60000)); await page.waitForTimeout(800); await pega('depois da frase'); console.log(JSON.stringify(await esc()));
  // sai a pé pela porta de entrada; e volta
  await vai(6.4, -9.5, 12, -9.5); await page.keyboard.down('w');
  await page.evaluate((i) => (window.__r14 = i), i);
  console.log('saiu', await ate(() => window.__mdd.state().room !== window.__r14, 30000)); await page.keyboard.up('w');
  for (let k = 0; k < 4; k++) { console.log(JSON.stringify(await esc())); await page.waitForTimeout(500); }
  await vai(5.5, -9.5, 0, -11); for (let k = 0; k < 3; k++) { await page.waitForTimeout(900); console.log('volta', JSON.stringify(await esc())); }
}
console.log('ERROS', erros.length, erros.slice(0, 4)); await b.close(); process.exit(0);
