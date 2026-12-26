// node prova.mjs <pasta> <W> <H> <quadros por segundo a guardar> [touch]  (o relógio anda sempre a 1/24)   env CFG, FMT=jpg|png, DE=plano ATE=plano
import { createRequire } from 'node:module';
import fs from 'node:fs';
const { chromium } = createRequire('/home/user/dungeon-depths/apps/sentenca/')('playwright');
const [out, W, H, FG, touch] = process.argv.slice(2);
const F = 24, cada = Math.round(F / +FG);
fs.rmSync(out, { recursive: true, force: true }); fs.mkdirSync(out, { recursive: true });
const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--mute-audio'] });
const page = await b.newPage({ viewport: { width: +W, height: +H }, hasTouch: !!touch, isMobile: !!touch, deviceScaleFactor: 1 });
page.on('pageerror', (e) => console.log('erro', e.message.slice(0, 300)));
page.on('console', (m) => m.type() === 'error' && console.log('console', m.text().slice(0, 300)));
if (process.env.CFG) await page.addInitScript((c) => localStorage.setItem('mdd-config-v1', c), process.env.CFG);
if (process.env.MEM) await page.addInitScript((m) => Object.defineProperty(navigator, 'deviceMemory', { get: () => m }), +process.env.MEM);
await page.goto('http://127.0.0.1:5321/?cap7=1&ir=paredelisa&titulo=0&intro=0&splash=0&lang=pt', { waitUntil: 'domcontentloaded' });
await page.waitForFunction(() => window.__mdd?.boot && window.__mdd.boot().mode === 'play', null, { timeout: 240000 });
await page.evaluate(() => void window.__mdd.fim('lancar'));
await page.waitForFunction(() => window.__mdd.fim()?.i >= 0, null, { timeout: 200000 });
await page.evaluate(() => void window.__mdd.fim(undefined, 0, 0, true));
await page.waitForFunction(() => window.__mdd.fimPreparo()?.acabou && !window.__mdd.fimPreparo().faltam, null, { timeout: 400000 });
const pr = await page.evaluate(() => { const p = window.__mdd.fimPreparo(); return { ms: p.ms, malhasMB: p.malhasMB, imagensMB: p.imagensMB, falhou: p.falhou, placa: p.placa }; });
console.log('preparo', JSON.stringify(pr));
await page.evaluate(async () => { const { Sfx } = await import('/src/scene/audio.ts'); window.__log = []; window.__k = 0; Sfx.prototype.final = function (id, k, v) { window.__log.push([+window.__k.toFixed(3), k, v ?? 1]); }; });
const pl = await page.evaluate(() => window.__mdd.fim().planos.map((p) => p[0]));
const i0 = process.env.DE ? pl.indexOf(process.env.DE) : 0, i1 = process.env.ATE ? pl.indexOf(process.env.ATE) : pl.length - 1;
await page.evaluate((i) => void window.__mdd.fim(undefined, i, 0, true), i0);
await page.waitForFunction((i) => window.__mdd.fim()?.i === i, i0, { timeout: 250000 });
await page.waitForTimeout(1500);
await page.addStyleTag({ content: '[class*=skip], [class*=pular] { display: none !important }' });
await page.evaluate(() => window.__mdd.noHud?.(true));
const D = await page.evaluate(() => window.__mdd.fim().planos.map((p) => p[1])); console.log(JSON.stringify(D));
let loc = 0, pi = i0; // (o relógio do filme ao centésimo: o resto de um quadro passa para o plano seguinte)
const fmt = process.env.FMT ?? 'jpg'; const nomes = []; let k = 0, g = 0, antes = null; const t0 = Date.now();
for (; k < 3000; k++) {
  const passos = [];
  if (k) { let r = 1 / F; while (r > 1e-6) { const falta = D[pi] - loc; if (r >= falta - 1e-6 && pi < D.length - 1) { passos.push(falta + 1e-4); r -= falta; loc = 0; pi++; } else { passos.push(r); loc += r; r = 0; } } if (pi === D.length - 1 && loc >= D[pi] - 0.02) break; }
  const e = await page.evaluate(([k, F, foto, passos]) => new Promise((ok) => { window.__k = k / F; passos.forEach((d) => window.__mdd.fimPasso(d, 100 + k / F)); const e = window.__mdd.fim(); foto ? requestAnimationFrame(() => requestAnimationFrame(() => ok(e))) : requestAnimationFrame(() => ok(e)); }), [k, F, k % cada === 0, passos]);
  if (!e || e.i > i1 || (e.i === pl.length - 1 && e.t >= 14.96) || (antes && e.i < antes.i)) break;
  if (antes?.i !== e.i) console.log(e.plano, 'entra aos', (k / F).toFixed(2), 's; relógio', Math.round((Date.now() - t0) / 1000));
  antes = e;
  if (k % cada === 0) { await page.screenshot({ path: `${out}/${String(g).padStart(5, '0')}.${fmt}`, ...(fmt === 'jpg' ? { type: 'jpeg', quality: 95 } : {}), timeout: 180000 }); nomes.push(`${e.plano} ${(+e.t).toFixed(1)}`); g++; }
}
const log = await page.evaluate(() => window.__log);
fs.writeFileSync(out + '/log.json', JSON.stringify(log)); fs.writeFileSync(out + '/nomes.json', JSON.stringify(nomes));
console.log('quadros', k, 'sons', JSON.stringify(log));
console.log('no fim', JSON.stringify(await page.evaluate(() => { const p = window.__mdd.fimPreparo(); return p && { malhasMB: p.malhasMB, imagensMB: p.imagensMB, placa: p.placa }; })));
await b.close();
