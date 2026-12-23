// node foto.mjs <prefixo> <vistas,...|todas> [cel] ; env QUAL, HUD=1, SEMMAT
import { createRequire } from 'node:module';
const { chromium } = createRequire('/opt/node22/lib/node_modules/')('playwright');
const [, , pref, quais = 'todas', cel = ''] = process.argv;
const D = '/tmp/claude-0/s/744101831698/scratchpad/s5arte/bruto/';
const V = {
  // x, z, pés, olha para (a, b, c)
  meio: [0, -9, 0, 0, 3, 0], fundo: [0, -14, 0, 0, 3, 0],

};
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--mute-audio'] });
const context = await browser.newContext(cel ? { viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true, deviceScaleFactor: 1 } : { viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });
if (process.env.QUAL) await context.addInitScript((q) => localStorage.setItem('mdd-config-v1', JSON.stringify({ quality: q, shadows: q === 'baixa' ? 'desligadas' : 'altas' })), process.env.QUAL);
const page = await context.newPage();
page.on('pageerror', (e) => (console.log('ERRO', e.message), process.exit(1)));
page.on('console', (m) => { const t = m.text(); if (/Shader Error|VALIDATE_STATUS|ERROR: /.test(t)) console.log('SHADER', t.slice(0, 1500)); });
const t0 = Date.now();
await page.goto(`http://127.0.0.1:5321/?cap5=1&ir=frionospes&splash=0&titulo=0&intro=0&lang=pt`, { waitUntil: 'domcontentloaded' });
await page.waitForFunction(() => window.__mdd?.entao && window.__mdd.boot().mode === 'play', null, { timeout: 100000 });
await page.waitForTimeout(2500);
console.log('abriu', Date.now() - t0);
if (!process.env.HUD) { await page.addStyleTag({ content: 'body *:not(canvas):not(:has(canvas)){visibility:hidden!important}' }); await page.evaluate(() => window.__mdd.noHud?.(true)); }
const i = await page.evaluate(() => window.__mdd.rooms().findIndex((r) => JSON.stringify(r).includes('Frio nos Pés')));
const poe = ([x, z, f, a, b, c]) => page.evaluate(([i, x, z, f, a, b, c]) => window.__mdd.placeIn(i, x, z, Math.atan2(-(a - x), -(c - z)), Math.atan2(b - 1.6 - f, Math.hypot(a - x, c - z)), f), [i, x, z, f, a, b, c]);
const quadros = () => page.evaluate(() => new Promise((ok) => { let n = 0; const t = performance.now(); const f = () => (++n < 4 ? requestAnimationFrame(f) : ok(Math.round((performance.now() - t) / 4))); requestAnimationFrame(f); }));
const tira = async (n) => { if (process.env.MS) console.log('ms/quadro', await quadros()); await page.screenshot({ path: `${D}${pref}_${n}.png`, timeout: 90000 }); const p = await page.evaluate(() => window.__mdd.perf()); console.log(n, p.calls, p.tris); };
const T = (k) => page.evaluate((k) => window.__c5ferro().toca(k), k);
const lista = quais === 'todas' ? [...Object.keys(V), 'painel'] : quais.split(',');
for (const n of lista) {
  if (n === 'painel' || n === 'troca' || n === 'gastos' || n === 'solta') {
    await poe(V.bancada);
    await page.waitForTimeout(700);
    await page.keyboard.press('e');
    await page.waitForFunction(() => window.__mdd.painel().k >= 1, null, { timeout: 20000 }).catch(() => console.log('sem painel'));
    await page.waitForTimeout(500);
    if (n === 'painel') await tira(n);
    if (n === 'troca') {
      for (const k of ['n3', 'acima', 'n0']) await T(k);
      await page.waitForTimeout(500);
      await tira('frase');
      await T('manivela');
      for (let k = 0; k < 6; k++) { await page.waitForTimeout(250); await tira('troca' + k); }
      await page.waitForFunction(() => !window.__c5ferro().movendo, null, { timeout: 20000 });
    }
    if (n === 'gastos') {
      for (const [a, b, c] of [['n3', 'acima', 'n0'], ['n4', 'acima', 'n3'], ['n2', 'abaixo', 'n5'], ['n1', 'abaixo', 'n5']]) {
        if ((await page.evaluate(() => window.__c5ferro().ordem)).startsWith('bc') && a === 'n3') continue;
        for (const k of [a, b, c, 'manivela']) await T(k);
        await page.waitForFunction(() => !window.__c5ferro().movendo, null, { timeout: 30000 });
      }
      await page.waitForTimeout(2500);
      await tira('gastos');
    }
    await page.keyboard.press('e');
    await page.waitForFunction(() => !window.__mdd.painel().on && window.__mdd.painel().k === 0, null, { timeout: 20000 }).catch(() => 0);
    if (n === 'gastos') for (const v of ['frente', 'sul_o', 'peso', 'lado_o']) { await poe(V[v]); await page.waitForTimeout(900); await tira('g_' + v); }
    if (n === 'solta') { await poe(V.frente); await page.waitForTimeout(300); await page.evaluate(() => window.__c5ferro().solta()); for (let k = 0; k < 8; k++) { await page.waitForTimeout(900); await tira('solta' + k); } }
    continue;
  }
  await poe(V[n]);
  await page.waitForTimeout(900);
  await tira(n);
}
console.log('fim', Date.now() - t0);
await browser.close();
