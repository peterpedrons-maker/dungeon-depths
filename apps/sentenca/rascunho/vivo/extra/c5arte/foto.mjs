// node foto.mjs <prefixo> <pedramolhada|escorregao> <vistas|todas> [cel] ; env QUAL, RASTRO=ids, PUXA=1, HUD=1
import { createRequire } from 'node:module';
const { chromium } = createRequire('/opt/node22/lib/node_modules/')('playwright');
const [, , pref, ir, quais = 'todas', cel = ''] = process.argv;
const VS = {
  // x, z, pés, olha para (a, b, c)
  pedramolhada: {
    entrada: [-2.5, -15.4, 1, 0, 0.2, -6], grade: [-0.5, -10, 0, 0, 0, -5], grade_l: [3.5, -10.2, 0, 1, 0, -5], grade_o: [-5.6, -10.4, 0, -2, 0, -5], alav: [-1, -12.6, 0, -2.2, 0.2, -9.5], volta: [0, -9.6, 0, -2.5, 1.6, -16],
    corr: [-2.5, -20, 1, -2.5, 1.2, -10], corr2: [-2.5, -17.5, 1, -2.5, 2.2, -30], calha: [-1, -5.5, 0, 1, 2.9, 0], tampa2: [6.4, -4.2, 0, 3, 0.3, -0.4], norte: [3, -6.5, 0, -4, 2, -16],
    dentro: [-5.6, -8, 0, 1, 0, -3], tampa: [2.5, -3.8, 0, 3.5, 0.2, -0.5], porta: [0, -4, 0, 7.5, 1.5, -4], sulco: [-5.6, -4, 0, -6.6, 0, 0], oeste: [-4.5, -12, 0, -7.4, 0.6, -14], leste: [2, -13, 0, 7, 0.8, -10.5], teto: [-2.5, -15.4, 1, 0, 6, -6], verga: [-2, -13.5, 0, -2, 3.6, -9],
  },
  escorregao: {
    calha: [-1, -5.5, 0, 1, 3.5, 0], entrada: [-6.2, -6, 2, 0, 0, -9], norte: [-6.2, -6.6, 2, 1, 0, -14], sul: [-5.8, -5.4, 2, 0, 0, -2.5], alav: [-0.3, -9.4, 0, 6, 3.2, -14], porta: [2.6, -10, 0, 6.4, 1.8, -14], lajes_n: [0.4, -10.4, 0, 0.6, 0, -14.4], lajes_s: [0, -7.6, 0, 0, 0, -2], verga: [1.2, -13, 0, 7, 3.6, -13.4], dentro_no: [5, -5, 0, -5, 1, -12], dentro_se: [-5.5, -12.5, 0, 5, 1, -3], leste: [-3, -9, 0, 7, 1.2, -5], volta: [3.5, -11, 0, -7, 2.4, -6],
  },
};
const V = VS[ir];
const lista = quais === 'todas' ? Object.keys(V) : quais.split(',');
const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--mute-audio'] });
const context = await browser.newContext(cel ? { viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true, deviceScaleFactor: 1 } : { viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });
await context.addInitScript(() => { const W = window.WebSocket; window.WebSocket = function (u, p) { if (String(p).includes('vite')) return { addEventListener() {}, removeEventListener() {}, send() {}, close() {}, readyState: 0 }; return new W(u, p); }; });
if (process.env.QUAL) await context.addInitScript((q) => localStorage.setItem('mdd-config-v1', JSON.stringify({ quality: q, shadows: q === 'baixa' ? 'desligadas' : 'altas' })), process.env.QUAL);
const page = await context.newPage();
page.on('pageerror', (e) => console.log('ERRO', e.message));
page.on('console', (m) => { const t = m.text(); if (/Shader Error|VALIDATE_STATUS|ERROR: /.test(t)) console.log('SHADER', t.slice(0, 1500)); });
await page.goto(`http://127.0.0.1:5321/?cap5=1&ir=${ir}&splash=0&titulo=0&intro=0&lang=pt`, { waitUntil: 'load' });
await page.waitForFunction(() => window.__mdd?.entao && window.__mdd.boot().mode === 'play', null, { timeout: 100000 });
if (!process.env.HUD) await page.addStyleTag({ content: 'body *:not(canvas):not(:has(canvas)){visibility:hidden!important}' });
await page.waitForTimeout(5000);
const i = await page.evaluate((n) => window.__mdd.rooms().findIndex((r) => JSON.stringify(r).includes(n)), ir === 'pedramolhada' ? 'Pedra Molhada' : 'Escorregão');
const poe = ([x, z, f, a, b, c]) => page.evaluate(([i, x, z, f, a, b, c]) => window.__mdd.placeIn(i, x, z, Math.atan2(-(a - x), -(c - z)), Math.atan2(b - 1.6 - f, Math.hypot(a - x, c - z)), f), [i, x, z, f, a, b, c]);
if (process.env.JS) console.log(JSON.stringify(await page.evaluate(process.env.JS)));
if (!process.env.HUD) await page.evaluate(() => window.__mdd.noHud(true));
if (process.env.RASTRO) {
  const ids = process.env.RASTRO.split(',');
  const de = process.env.DE.split(',').map(Number);
  const nome = ir === 'pedramolhada' ? '__c5molhada' : '__c5escorregao';
  const [x, z] = await page.evaluate(([n, id]) => window[n]().SALA.paradas.find((p) => p.id === id).p, [nome, ids[0]]);
  await poe([de[0], de[1], 0, x, 0, z]);
  await page.waitForTimeout(500);
  await page.keyboard.press('5');
  await page.keyboard.press('g');
  const ate = (a) => page.waitForFunction((s) => window.__mdd.entao().dado?.ids.join() === s, a, { timeout: 15000 }).catch(() => console.log('NAO CHEGOU', a));
  await ate(ids[0]);
  for (let k = 1; k < ids.length; k++) { await page.evaluate((id) => window.__mdd.entaoEmpurra(id), ids[k]); await ate(ids.slice(0, k + 1).join()); }
}
if (process.env.PUXA) {
  await page.evaluate(([n, id]) => { window[n]().puxa(); window.__mdd.entaoAconteceu?.(id); }, [ir === 'pedramolhada' ? '__c5molhada' : '__c5escorregao', 'L']);
  await page.waitForTimeout(+process.env.PUXA * 1000);
}
for (const n of lista) {
  await poe(V[n]);
  await page.waitForTimeout(1300);
  await page.screenshot({ path: `bruto/${pref}_${ir[0]}_${n}.png` });
  const p = await page.evaluate(() => window.__mdd.perf());
  console.log(n, p.calls, p.tris);
}
await browser.close();
