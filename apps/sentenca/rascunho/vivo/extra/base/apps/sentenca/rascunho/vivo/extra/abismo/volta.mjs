// uso: node foto.mjs <prefixo> <vistas,...|todas> [aceso|apagado|ambos] [cel] [query extra]
import { createRequire } from 'node:module';
const { chromium } = createRequire('/opt/node22/lib/node_modules/')('playwright');
const [, , pref, quais = 'todas', luz = 'ambos', cel = '', extra = ''] = process.argv;
// x, z, pés, yaw (0 = norte), pitch
export const V = {
  beira: [-3.2, -26.45, 24, Math.PI, -0.55], beira_l: [6, -26.45, 24, Math.PI * 0.8, -0.75], beira_o: [-7, -26.45, 24, Math.PI * 1.22, -0.8], beira_baixo: [2.5, -26.42, 24, Math.PI, -1.05], beira_reta: [0, -28.5, 24, Math.PI, -0.15],
  beira_oeste: [9, -26.45, 24, Math.PI * 0.62, -0.3],
  par: [4, 0.9, 11, 0, -0.35], par_o: [5.2, 0.9, 11, 0.5, -0.45], par_n: [2.5, 0.9, 11, 0, 0.35], par_boca: [8, 0.2, 11, -0.3, -0.3], par_tras: [2, 2.8, 11, -1.4, -0.1],
  fundo: [8.2, -9, 0, 1.2, 0.05], fundo_cima: [6.5, -6, 0, 0.7, 0.75], fundo_gate: [1.5, -4.6, -0.5, 1.55, 0.08], fundo_l: [2.5, -11, 0.6, -1.5, 0.12], fundo_queda: [4.6, -15.5, 0, 0.75, 0.22], fundo_sul: [6.5, -14, 0, 2.6, 0.45],
  calha_n: [10.5, -14, 8.9, 0, -0.1], calha_q: [5, -24.5, 6.8, 1.57, -0.05], calha_o: [-10.5, -20, 4.2, 3.14, -0.1],
};
const lista = quais === 'todas' ? Object.keys(V) : quais.split(',');
const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--mute-audio'] });
const context = await browser.newContext(cel ? { viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true, deviceScaleFactor: 1 } : { viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });
await context.addInitScript(() => { const W = window.WebSocket; window.WebSocket = function (u, p) { if (String(p).includes('vite')) return { addEventListener() {}, removeEventListener() {}, send() {}, close() {}, readyState: 0 }; return new W(u, p); }; });
if (process.env.QUAL) await context.addInitScript((q) => localStorage.setItem('mdd-config-v1', JSON.stringify({ quality: q, shadows: q === 'baixa' ? 'desligadas' : 'altas' })), process.env.QUAL);
const page = await context.newPage();
page.on('pageerror', (e) => console.log('ERRO', e.message));
page.on('console', (m) => { const t = m.text(); if (/Shader Error|VALIDATE_STATUS|ERROR: /.test(t)) console.log('SHADER', t.slice(0, 1500)); else if (m.type() === 'error') console.log('console', t.slice(0, 300)); });
const t0 = Date.now();
await page.goto(`http://127.0.0.1:5321/?vitrine=abismo&splash=0&titulo=0&intro=0&lang=pt${extra}`, { waitUntil: 'load' });
await page.waitForFunction(() => window.__mdd?.state?.() && window.__abismo, null, { timeout: 100000 });
await page.addStyleTag({ content: 'body *:not(canvas):not(:has(canvas)){visibility:hidden!important}' });
await page.waitForTimeout(5000);

// o PIOR de uma volta inteira (com o dado e o giz na mão), 12 rumos x 2 inclinações
const P = { beira: [5.5, -26.5, 24, [-0.6, 0]], parapeito: [4, 0.9, 11, [-0.35, 0.3]], fundo: [8.2, -9, 0, [0.05, 0.6]] };
for (const on of [false, true]) { await page.evaluate((o) => window.__abismo.acende(o), on); await page.waitForTimeout(1500);
  for (const [n, [x, z, f, ps]] of Object.entries(P)) { let c = 0, tr = 0; const ms = [];
    for (const p of ps) for (let k = 0; k < 8; k++) { await page.evaluate(([x, z, y, p, f]) => window.__mdd.placeIn(0, x, z, y, p, f), [x, z, (k * Math.PI) / 4, p, f]); await page.waitForTimeout(350); const i = await page.evaluate(() => window.__mdd.perf()); c = Math.max(c, i.calls); tr = Math.max(tr, i.tris); }
    console.log(pref, on ? 'aceso' : 'apagado', n, 'chamadas', c, 'tri', tr); } }
await browser.close();
