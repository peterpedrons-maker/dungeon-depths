// node foto.mjs <prefixo> <vistas|todas|cena> [cel] ; env QUAL, HUD=1
import { createRequire } from 'node:module';
const { chromium } = createRequire('/opt/node22/lib/node_modules/')('playwright');
const [, , pref, quais = 'todas', cel = ''] = process.argv;
const D = '/tmp/claude-0/s/744101831698/scratchpad/s6arte/bruto/';
const V = {
  // x, z, pés, olha para (a, b, c)
  chega: [-9.2, -3, 3, 8.9, 3.4, -6.6], entrada: [-7.6, -3, 3, 8.9, 2.6, -6.6], beira: [-7, -1.4, 3, 6, 0, -9], sacsul: [-7.4, -2.4, 3, 2, 1.6, -18],
  escada: [-8.9, -9, 1.6, 6, 2.4, -6], margem: [0.2, -15.2, 1, 8.9, 4.6, -6.6], folha: [0.2, -15.2, 1, 1.4, 1, -15.6], para: [1.4, -14.4, 1, 8.9, 3.6, -6.6], lingua: [3, -14, 1, 8, 2.4, -9.5],
  norte: [0, -14, 1, 0, 4, 0], volta: [6, -15.6, 1, -10, 4.5, -3], porta: [1, -13.8, 1, 2, 2.4, -18], leste: [4, -14, 1, -10, 3, -6], alto: [-1, -14.4, 1, 3, 11, -6], oeste: [2, -13.6, 1, 10, 3, -4], sul_e: [-4, -13.6, 1, -10, 2, -18], sul_o: [3, -13.6, 1, 10, 2, -18], argola: [2.6, -13.5, 1, 4.1, 4.6, -2], cuia: [-3, -14.7, 1, -3, 1, -13.5], chao: [-8.6, -12.4, 1, 1, 1, -16.5], sac: [-7.4, -4.4, 3, -10, 4.2, -2], agua: [0, -13.6, 1, 2, 0.6, -8],
};
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--mute-audio'] });
const context = await browser.newContext(cel ? { viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true, deviceScaleFactor: 1 } : { viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });
if (process.env.QUAL) await context.addInitScript((q) => localStorage.setItem('mdd-config-v1', JSON.stringify({ quality: q, shadows: q === 'baixa' ? 'desligadas' : 'altas' })), process.env.QUAL);
const page = await context.newPage();
page.on('pageerror', (e) => (console.log('ERRO', e.message), process.exit(1)));
page.on('console', (m) => { const t = m.text(); if (/Shader Error|VALIDATE_STATUS|ERROR: /.test(t)) console.log('SHADER', t.slice(0, 1500)); });
const t0 = Date.now();
await page.goto(`http://127.0.0.1:5321/?cap5=1&ir=aguaparada&splash=0&titulo=0&intro=0&lang=pt${process.env.EXTRA ?? ''}`, { waitUntil: 'domcontentloaded' });
await page.waitForFunction(() => window.__mdd?.entao && window.__mdd.boot().mode === 'play', null, { timeout: 100000 });
await page.waitForTimeout(3500);
console.log('abriu', Date.now() - t0);
if (!process.env.HUD) { await page.addStyleTag({ content: 'body *:not(canvas):not(:has(canvas)){visibility:hidden!important}' }); await page.evaluate(() => window.__mdd.noHud?.(true)); }
const i = await page.evaluate(() => window.__mdd.rooms().findIndex((r) => JSON.stringify(r).includes('Água Parada')));
const poe = ([x, z, f, a, b, c], s = i) => page.evaluate(([i, x, z, f, a, b, c]) => window.__mdd.placeIn(i, x, z, Math.atan2(-(a - x), -(c - z)), Math.atan2(b - 1.6 - f, Math.hypot(a - x, c - z)), f), [s, x, z, f, a, b, c]);
const tira = async (n) => { await page.screenshot({ path: `${D}${pref}_${n}.png`, timeout: 90000 }); const p = await page.evaluate(() => window.__mdd.perf()); console.log(n, p.calls, p.tris); };
await page.evaluate((i) => { const r = window.__mdd.resolve; if (r) r(i); }, i - 1).catch(() => 0);
const fase = (f, ms = 60000) => page.waitForFunction((f) => window.__c5agua().f === f, f, { timeout: ms, polling: 30 });
const lista = quais === 'todas' ? Object.keys(V) : quais.split(',');
for (const n of lista) {
  if (n === 'cena') {
    await poe(V.margem); await fase('tenta'); await page.waitForTimeout(900); await tira('c1tenta');
    await fase('solta'); await page.waitForTimeout(700); await tira('c2solta');
    for (const [k, t] of [[3, 1.9], [4, 2.7], [5, 3.6]]) { await page.waitForFunction((t) => window.__c5agua().f !== 'solta' || window.__c5agua().t > t, t, { timeout: 60000, polling: 30 }); await tira('c' + k + 'corre'); }
    await fase('chao'); await page.waitForTimeout(800); await tira('c6chao'); await poe(V.para); await page.waitForTimeout(500); await tira('c6para'); await poe(V.folha); await page.waitForTimeout(900); await tira('c6folha');
    await page.keyboard.press('e'); await fase('le'); await page.waitForFunction(() => window.__mdd.newPage() === null, null, { timeout: 60000 }); await page.waitForTimeout(1000);
    await page.evaluate(() => window.__mdd.diary(false)); await fase('volta'); await poe(V.margem); await fase('pergunta'); await page.waitForTimeout(1800); await tira('c7pergunta');
    await fase('vai'); await page.waitForTimeout(1300); await tira('c8vai'); await page.waitForTimeout(1100); await tira('c9vai'); await fase('letra'); await page.waitForTimeout(1200); await tira('c10vazia');
    await page.waitForFunction(() => window.__c5agua().doorK >= 1, null, { timeout: 60000 }); await poe(V.porta); await page.waitForTimeout(900); await tira('c11porta');
    continue;
  }
  if (n.startsWith('v:')) { const [, q, nm] = n.split(':'); await poe(q.split('/').map(Number)); await page.waitForTimeout(900); await tira(nm); continue; }
  if (n.startsWith('w:')) { const [, q, nm] = n.split(':'); await poe(q.split('/').map(Number), i - 1); await page.waitForTimeout(1300); await tira(nm); continue; }
  await page.evaluate(() => window.__c5agua().recarrega()); await poe(V[n]);
  await page.waitForTimeout(900);
  await tira(n);
}
console.log('fim', Date.now() - t0);
await browser.close();
