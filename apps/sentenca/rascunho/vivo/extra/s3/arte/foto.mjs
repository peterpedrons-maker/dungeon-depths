// node foto.mjs <prefixo> <vistas> ; env: CEL=1, BIG=1, JS (antes), DEP (depois da vista), W=ms
import { createRequire } from 'node:module';
const { chromium } = createRequire('/opt/node22/lib/node_modules/')('playwright');
const [, , pref, quais = 'ent,cor'] = process.argv;
const E = process.env;
const VS = { ent: [-6.9, -14, 3, 0, 2.6, -2], entE: [-6.9, -14, 3, 3.2, 3, -1.3], entO: [-6.9, -14, 3, -5.2, 3, -1.3], cor: [0, -12.0, 0, -1, 2.9, -1.3], corE: [0, -12, 0, 3.2, 2.9, -1.3], corO: [0, -12, 0, -5.2, 2.9, -1.3], pe: [-5.6, -7.6, 0, 1, 1, -5],
  bal: [-1, -6.6, 0, -1, 3.4, -1.3], perto: [-1, -4.6, 0, 3.2, 3, -1.3], pertoP: [-1.4, -4.8, 0, -5.2, 2.6, -1.3], volta: [0, -3.2, 0, 0, 2, -14], leste: [-4, -9, 0, 8, 3, -9], norte: [2, -6, 0, 1, 2.6, -18], oeste: [4, -9, 0, -8, 2.4, -9], ne: [-3, -5, 0, 7, 2.6, -16], tras: [-5.6, -16.9, 0, -7.4, 0.6, -15.6], placa: [-7, -17.5, 0, -7, 0.2, -15],
  teto: [-4.6, -4.6, 0, -5.0, 7.8, -0.6], porta: [-1, -3.4, 0, -1, 1.6, 0], alto: [6.5, -16.5, 5, -2, 0, -5], praP: [-5.2, -3.6, 0, -5.2, 0.8, -1.75], nic: [-5.4, -5, 0, -8, 1.4, -4.4], chao: [0, -11.6, 0, 3, 0, -5], tetoC: [0, -12, 0, -5, 7.6, -0.6], prancha: [6.6, -10, 0, -5, 3.4, -1.5], ...(E.VX ? JSON.parse(E.VX) : {}) };
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--mute-audio'] }).catch(() => chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--mute-audio'] }));
const c = await b.newContext(E.CEL ? { viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true, deviceScaleFactor: 1 } : { viewport: E.BIG ? { width: 1920, height: 1080 } : { width: 1280, height: 720 }, deviceScaleFactor: 1 });
await c.addInitScript(() => { const W = window.WebSocket; window.WebSocket = function (u, p) { if (String(p).includes('vite')) return { addEventListener() {}, removeEventListener() {}, send() {}, close() {}, readyState: 0 }; return new W(u, p); }; });
if (E.QUAL) await c.addInitScript((q) => localStorage.setItem('mdd-config-v1', JSON.stringify({ quality: q, shadows: q === 'baixa' ? 'desligadas' : 'altas' })), E.QUAL);
const p = await c.newPage();
p.on('pageerror', (e) => console.log('ERRO', e.message));
p.on('console', (m) => { const t = m.text(); if (/Shader Error|VALIDATE_STATUS|ERROR: /.test(t)) console.log('SHADER', t.slice(0, 1500)); });
await p.goto('http://127.0.0.1:5321/?ir=frionospes&cap5=1&titulo=0&intro=0&splash=0&lang=pt' + (E.BENCH ? '&bench=1' : ''), { waitUntil: 'domcontentloaded' });
await p.waitForFunction(() => window.__mdd?.entao && window.__mdd.boot().mode === 'play' && window.__c5frio, null, { timeout: 50000 });
if (!E.HUD) { await p.addStyleTag({ content: 'body *:not(canvas):not(:has(canvas)){visibility:hidden!important}' }); await p.evaluate(() => window.__mdd.noHud?.(true)); }
await p.waitForTimeout(+(E.W0 ?? 2500));
const i = await p.evaluate(() => window.__mdd.rooms().findIndex((r) => JSON.stringify(r).includes('Frio nos')));
if (E.JS) console.log(JSON.stringify(await p.evaluate(E.JS)));
if (E.RASTRO) {
  // a 2ª corrida da solução (C1 já caído, o eco faz de peso): dado posto, empurrado, e a corrente puxada
  const S = await p.evaluate(() => window.__c5frio().SALA);
  const ids = S.solucao[E.RASTRO];
  const vai = (x, z, a, h, d) => p.evaluate((q) => window.__mdd.placeIn(...q), [i, x, z, Math.atan2(-(a - x), -(d - z)), Math.atan2(h - 1.6, Math.hypot(a - x, d - z)), 0]);
  await vai(1, -11.4, 0, 0, -10);
  await p.waitForTimeout(400);
  await p.keyboard.press('5'); await p.keyboard.press('g');
  const ate = (a) => p.waitForFunction((s) => window.__mdd.entao().dado?.ids.join() === s, a, { timeout: 12000 }).catch(() => console.log('NAO', a));
  await ate(ids[0]);
  for (let k = 1; k < ids.length; k++) { await p.evaluate((id) => window.__mdd.entaoEmpurra(id), ids[k]); await ate(ids.slice(0, k + 1).join()); }
}
if (E.PUXA) await p.evaluate(() => { window.__c5frio().puxa(); });
if (E.W) await p.waitForTimeout(+E.W);
for (const n of quais.split(',')) {
  const [x, z, f, a, h, d] = VS[n];
  await p.evaluate((q) => window.__mdd.placeIn(...q), [i, x, z, Math.atan2(-(a - x), -(d - z)), Math.atan2(h - 1.6 - f, Math.hypot(a - x, d - z)), f]);
  await p.waitForTimeout(+(E.WV ?? 900));
  if (E.DEP) { console.log(JSON.stringify(await p.evaluate(E.DEP))); await p.waitForTimeout(+(E.WD ?? 300)); }
  await p.screenshot({ path: `${E.OUT ?? 'b'}/${pref}_${n}.png` });
  const q = await p.evaluate(() => window.__mdd.perf());
  console.log(n, q.calls, q.tris);
}
await b.close();
