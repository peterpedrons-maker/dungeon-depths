// node foto.mjs <prefixo> <vistas,...|todas> [cel] ; env QUAL, HUD=1, SEMMAT
import { createRequire } from 'node:module';
const { chromium } = createRequire('/opt/node22/lib/node_modules/')('playwright');
const [, , pref, quais = 'todas', cel = ''] = process.argv;
const D = '/tmp/claude-0/s/744101831698/scratchpad/s5arte/bruto/';
const V = {
  // x, z, pés, olha para (a, b, c)
  entrada: [7.2, -16.25, 2, 0, 3.0, -1], frente: [0, -9, 0, 0, 3.6, 0], bancada: [0, -5.65, 0, 0, 1.0, -4.5], perto: [1.6, -5.7, 0, 1.0, 4.2, -1], calhas: [-3.2, -5.2, 0, -1.5, 4.6, -1], lado_l: [6.8, -4.4, 0, 0, 3, -1], lado_o: [-6.4, -4.8, 0, 0, 3, -1],
  peso: [-5.4, -4.4, 0, -5.2, 2.6, 0], sul_o: [-4.6, -5.4, 0, -6.9, 0.6, 0], norte: [1, -7, 0, -3, 2.4, -18], volta: [-5.5, -6.5, 0, 7, 2.4, -14.5], porta: [2, -6.6, 0, 8, 1.8, -4], teclas: [-1.2, -5.5, 0, -1.6, 0.9, -4.5], oeste: [3, -9, 0, -8, 2, -9], tacas: [2.6, -3.2, 0, 1.2, 1.0, -1], topo: [0, -5.4, 0, 0, 6.8, -1], banco: [-1.7, -9.6, 0, -3.2, 0.3, -8.6], monte: [-4.4, -13.6, 0, -6.9, 0.9, -16.8], engr: [-5, -9.4, 0, -8, 1.2, -9.6], rack: [-1.4, -14.6, 0, -1.4, 2, -18], bocais: [1.4, -3.1, 0, 1.2, 6.6, -0.95], trancas: [5.4, -5.4, 0, 8, 4.1, -4], tecl2: [2.6, -5.5, 0, 2.7, 1.0, -4.4], mani: [-3.2, -5.5, 0, -3.3, 1.0, -4.4], peso2: [-5.2, -3.0, 0, -5.1, 4.4, -0.4], frente2: [2.5, -7.4, 0, 0.6, 2.4, -1], alav: [5.6, -6.4, 0, 5, 0.8, -4], leste: [-3, -11, 0, 8, 2.5, -10],
};
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--mute-audio'] });
const context = await browser.newContext(cel ? { viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true, deviceScaleFactor: 1 } : { viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });
if (process.env.QUAL) await context.addInitScript((q) => localStorage.setItem('mdd-config-v1', JSON.stringify({ quality: q, shadows: q === 'baixa' ? 'desligadas' : 'altas' })), process.env.QUAL);
const page = await context.newPage();
page.on('pageerror', (e) => (console.log('ERRO', e.message), process.exit(1)));
page.on('console', (m) => { const t = m.text(); if (/Shader Error|VALIDATE_STATUS|ERROR: /.test(t)) console.log('SHADER', t.slice(0, 1500)); });
const t0 = Date.now();
await page.goto(`http://127.0.0.1:5321/?cap5=1&ir=ferrugem&splash=0&titulo=0&intro=0&lang=pt`, { waitUntil: 'domcontentloaded' });
await page.waitForFunction(() => window.__mdd?.entao && window.__mdd.boot().mode === 'play', null, { timeout: 100000 });
await page.waitForTimeout(2500);
console.log('abriu', Date.now() - t0);
if (!process.env.HUD) { await page.addStyleTag({ content: 'body *:not(canvas):not(:has(canvas)){visibility:hidden!important}' }); await page.evaluate(() => window.__mdd.noHud?.(true)); }
const i = await page.evaluate(() => window.__mdd.rooms().findIndex((r) => JSON.stringify(r).includes('Ferrugem')));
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
